import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {clipConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';
import {buildKeihanApproach,KEIHAN_CANAL_RING} from './keihan-approach.mjs';
import {createArchitecturalSurfaceLibrary} from './architectural-surface-library.mjs';
import {inariCanal} from './keihan-canal.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const architecture=createArchitecturalSurfaceLibrary();
const fixture=()=>buildKeihanApproach(new THREE.Group(),features,surfaces,{architecturalSurfaceLibrary:architecture});

test('Yokonawa to Fukakusa covers the complete channel with no duplicate cuts or extra public floors',()=>{
 const {canal,surfaceHeight,drawBatches}=fixture();
 assert.equal(drawBatches,8);
 assert.deepEqual(canal.bridges.map(b=>b.id),['way/223276673','way/1073484327','way/127324374']);
 for(const {a,b,id}of canal.bridges){
  assert.equal(surfaceHeight((a[0]+b[0])/2,(a[2]+b[2])/2),null);
  assert.ok(!surfaces.segments.some(s=>s.id===id));
 }
 assert.equal(canal.ring.length,33);
 assert.ok(Math.abs(canal.masks.reduce((sum,m)=>sum+polygonArea(m),0)-polygonArea(canal.ring))<1e-6);
 for(let i=0;i<canal.masks.length;i++){
  const mask=canal.masks[i];
  assert.ok(polygonArea(mask)>0);
  for(const prev of canal.masks.slice(0,i))assert.ok(Math.abs(polygonArea(clipConvex(prev,mask)))<1e-6);
 }
 for(const id of canal.bridges.map(b=>b.id)){
  const moved=features.paths.map(p=>p.id===id?{...p,points:p.points.map(([x,y,z])=>[x+.3,y,z])}:p);
  const old=inariCanal({paths:moved},canal.waterY,KEIHAN_CANAL_RING);
  assert.deepEqual(old.ring,KEIHAN_CANAL_RING);
  assert.equal(old.bridges.length,0);
 }
});

function area(positions){
 let sum=0;
 for(let j=0;j<positions.length;j+=9){
  sum+=Math.abs(polygonArea([0,3,6].map(i=>[positions[j+i],positions[j+i+2]])));
 }
 return sum;
}

test('one water surface reaches both bridges, retains its elevation across modes and stops at the mapped banks',()=>{
 const {canal,group}=fixture();
 const water=group.getObjectByName('Keihan approach water');
 const p=water.geometry.attributes.position,before=p.array.slice();
 const effect=water.material.userData.waterAppearance;
 assert.equal(effect.kind,'pond');
 assert.ok(Math.abs(area(before)-polygonArea(canal.ring))<.004);
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-canal.waterY)<1e-5);
 for(const mode of ['day','gold','night']){
  effect.setMode(mode);effect.update(4.6);
  assert.ok([...water.material.color].every(Number.isFinite));
  assert.deepEqual(p.array,before);
 }
 const ray=new THREE.Raycaster();
 for(const [x,z]of [[-244,-454],[-236,-335],[-223,-155],[-220,-85],[-217,-40],[-209,42],[-204,146],[-201,247]]){
  ray.set(new THREE.Vector3(x,38,z),new THREE.Vector3(0,-1,0));
  assert.ok(ray.intersectObject(water).length);
  ray.ray.origin.x+=11;
  assert.equal(ray.intersectObject(water).length,0);
 }
});

test('full-render cuts preserve every outside plane and replace both bank rims identically through either startup path',async()=>{
 const result=fixture(),surface=(x,z)=>32+(x+210)*.012-z*.001;
 const input=[];
 for(let z=-501;z<295;z+=17){
  const row=(x,k)=>[x,surface(x,k),k];
  input.push(...row(-265,z),...row(-186,z),...row(-186,z+17),...row(-265,z),...row(-186,z+17),...row(-265,z+17));
 }
 const out=result.clipTerrain(input),bank=result.group.getObjectByName('Keihan approach concrete'),p=bank.geometry.attributes.position;
 assert.equal(result.group.userData.bankRimFromRenderedTerrain,true);
 assert.ok(Math.abs(area(input)-area(out)-polygonArea(result.canal.ring))<1e-5);
 for(let i=0;i<out.length;i+=3)assert.ok(Math.abs(out[i+1]-surface(out[i],out[i+2]))<1e-7);
 for(let i=result.group.userData.bankRimVertexStart;i<p.count;i+=6)for(const j of [i,i+1]){
  assert.ok(Math.abs(p.getY(j)-surface(p.getX(j),p.getZ(j)))<1e-5);
 }
 assert.strictEqual(bank.material.map,architecture.getMaps('mineral').map);
 for(const key of ['uv','color'])assert.ok(bank.geometry.attributes[key].array.every(Number.isFinite));
 const asyncOut=await result.clipTerrainAsync(input,{yieldWork:async()=>{}});
 assert.deepEqual(asyncOut,out);
 assert.deepEqual(bank.geometry.attributes.position.array,p.array);
});

test('extending the cut never allocates triangle arrays outside the bounding strip',()=>{
 const result=fixture();
 const far=[-259,30,-212,-258,31,-202,-258,31,-217,-212,32,220,-219,32,230,-210,30,215];
 const values=new Float64Array(far);
 values.slice=()=>assert.fail('unrelated triangle');
 values[Symbol.iterator]=()=>assert.fail('whole input copy');
 assert.deepEqual(result.clipTerrain(values),far);
});

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/

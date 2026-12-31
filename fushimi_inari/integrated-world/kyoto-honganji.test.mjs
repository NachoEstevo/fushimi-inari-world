import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {insideRing} from './forest-floor.mjs';
import {centralSurface} from './kyoto-central-ground.mjs';
import {clearsWalls} from './kyoto-north-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {buildings,templeLevel,templePlan,templeRoute,walkSurface} from './kyoto-honganji-access.mjs';
import {templePrints,templeUV} from './kyoto-honganji-prints.mjs';
import {drawHonganji,replacesTempleShell} from './kyoto-honganji.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/central/'+id+'.json',import.meta.url)));
const source=read('survey'),ground=(x,z)=>heightAt(source.terrain,x,z);
const plan=templePlan(source);
const close=(a,b,epsilon)=>assert.ok(Math.abs(a-b)<epsilon,a+' differs from '+b);
function site(t){
 const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const blocks=[],cover=[],surface=centralSurface(source);
 function block(x,z,w,d){
  blocks.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawHonganji(group,surface,{material},block,cover,source);
 const release=surface.addWalls(blocks);
 const update=(x=-1191,z=-2656,time,options)=>app.update({position:{x,z,y:32.2}},time,options);
 const visible=()=>{
  const all=[];
  group.traverseVisible(o=>{if(o.isMesh)all.push(o);});
  return all;
 };
 const prepare=()=>{for(let i=0;i<9;i++)update();};
 t.after(()=>{release();app.dispose();material.dispose();});
 return {app,blocks,cover,group,material,surface,update,visible,prepare};
}

test('all replacements have surveyed partners and leave the other parcels intact',()=>{
 const matches=[];
 for(let i=1;i<=2;i++)for(let j=3;j<=4;j++){
  for(const parcel of read('bldg-'+i+'-'+j)){
   if(replacesTempleShell(parcel.x,parcel.z))matches.push(parcel);
  }
 }
 assert.equal(matches.length,Object.keys(buildings).length);
 assert.ok(matches.every(({u})=>u==='422'||u==='461'));
 assert.equal(replacesTempleShell(-1207.9,-2655.8),false);
 assert.equal(replacesTempleShell(-1225.36,-2733.88),false);
});

test('Karasuma sidewalk, Shichijō crossing and gate link stay clear all the way to the public court',t=>{
 const {surface,blocks}=site(t);
 const paths=source.paths,route=templeRoute(paths);
 assert.deepEqual(route[0],[-1201.249,-2243.756]);
 assert.deepEqual(route.at(-1),[-1230,-2655.91]);
 const [cx,,cz]=paths.find(p=>p.id==='way/891757264').points[1];
 assert.ok(route.some(([x,z])=>x===cx&&z===cz));
 const parcels=[];
 for(let j=3;j<=4;j++)for(const p of read('bldg-1-'+j).concat(read('bldg-2-'+j))){
  if(p.z< -2488&&!replacesTempleShell(p.x,p.z))parcels.push(p);
 }
 const solids=blocks.concat(filterSectorBuildings(parcels,surface.paths)).map(({p})=>p);
 let length=0,last;
 for(let i=1;i<route.length;i++){
  const [x,z]=route[i-1],[u,v]=route[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.2);
  length+=d;
  for(let j=1;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
   const level=templeLevel(a,b,ground,source);
   assert.notEqual(level,null);
   assert.ok(level!==undefined||surface.contains(a,b));
   if(b< -2490)assert.ok(clearsWalls(solids,a,b,.27));
   const y=level??surface.height(a,b);
   if(last!==undefined)close(y,last,.075);
   last=y;
  }
 }
 close(length,476.125,.01);
});

test('the water, bell plinths, sanctuary interiors and unmarked grounds are excluded',()=>{
 const at=(x,z)=>templeLevel(x,z,ground,source);
 for(const key of ['main','amida','bell','oldBell','water','northWing','gallery'])assert.equal(at(...buildings[key]),null,key);
 assert.equal(at(-1159.36,-2655.85),null);
 assert.equal(at(-1193,-2777.45),null);
 assert.equal(at(-1050,-2600),undefined);
 assert.equal(at(-1210,-2350),undefined);
 for(const z of [-2530,-2541,-2572,-2600,-2649,-2684,-2742,-2774,-2819]){
  for(let x=-1195.3;x<=-1191.4;x+=.24)if(insideRing(x,z,plan.moat))assert.equal(at(x,z),null);
 }
 for(const [x,z] of [[-1176,-2656],[-1166,-2648],[-1230,-2655.91],[-1250,-2578]]){
  close(at(x,z),walkSurface(x,z,ground),.001);
 }
});

test('three mapped approaches retain headroom and rendered paving agrees with the walker',t=>{
 const {group,prepare,cover}=site(t);prepare();
 const floor=group.getObjectByName('Kyoto · Hiroba and public court');
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,1);
 assert.equal(cover.length,3);
 for(const gate of plan.gates){
  const {x,left,axis}=gate;
  const ray=new THREE.Raycaster(new THREE.Vector3(x+.4,32.24,axis(x+.4)),new THREE.Vector3(-1,0,0),.01,x-left);
  assert.equal(ray.intersectObject(group,true).length,0);
  for(let a=x;a>=left;a-=.53){
   const b=axis(a),level=templeLevel(a,b,ground,source);
   assert.ok(Number.isFinite(level));
   down.ray.origin.set(a,level+.32,b);
   const hit=down.intersectObject(floor,false)[0];
   assert.ok(hit);
   close(hit.point.y,level,.03);
  }
 }
});

test('gate and hall ridge heights follow the temple dimensions above their local datum',t=>{
 const {group,prepare}=site(t);prepare();
 for(const [key,label,height] of [['main','Goei-dō',38],['amida','Amida-dō',29],['gate','Goei-dō-mon',27]]){
  const mesh=group.getObjectByName('Kyoto · '+label);
  mesh.geometry.computeBoundingBox();
  close(mesh.geometry.boundingBox.max.y-walkSurface(...buildings[key],ground),height,.24);
 }
});

test('the purification plinth matches the floor and the private bridgeheads stay behind the railing',t=>{
 const {group,prepare,surface}=site(t);prepare();
 const [x,z]=buildings.water;
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.4);
 for(const [a,b] of [[x+4,z],[x-4,z],[x,z+2.7],[x,z-2.7]]){
  assert.ok(surface.contains(a,b));
  const y=surface.height(a,b);
  down.ray.origin.set(a,y+.15,b);
  close(down.intersectObject(group,true)[0].point.y,y,.001);
 }
 for(const z of [-2777.499,-2819.845])assert.equal(surface.contains(-1191.61,z),false);
});

test('posts, waist rails and canopies do not intrude into public walking space',t=>{
 const {surface,visible,prepare}=site(t);prepare();
 // Cut actual mesh edges at a low and an eye-level plane relative to
 // the DEM. This also catches nearby walls meeting the court at an angle.
 for(const mesh of visible()){
  const index=mesh.geometry.index.array,p=mesh.geometry.attributes.position;
  for(let i=0;i<index.length;i++){
   const a=index[i],b=index[i%3===2?i-2:i+1];
   const x=p.getX(a),z=p.getZ(a),u=p.getX(b),v=p.getZ(b);
   const h=p.getY(a)-walkSurface(x,z,ground),k=p.getY(b)-walkSurface(u,v,ground);
   for(const height of [.21,.86,1.61,1.96]){
    if((h<=height)===(k<=height))continue;
    const fraction=(height-h)/(k-h);
    const cx=x+fraction*(u-x),cz=z+fraction*(v-z);
    assert.ok(!surface.contains(cx,cz),mesh.name+' at '+cx+','+cz);
   }
  }
 }
});

test('the fountain only updates a small vertex range close by and respects pause and reduced motion',t=>{
 const {group,update,prepare}=site(t);prepare();
 const floor=group.getObjectByName('Kyoto · Hiroba and public court');
 const position=floor.geometry.attributes.position;
 const start=position.version,before=position.array.slice();
 update(-1198,-2656,1);update(-1169,-2656,2,{blocked:true});update(-1169,-2656,3,{reducedMotion:true});
 assert.equal(position.version,start);
 update(-1169,-2656,4);
 assert.equal(position.version,start+1);
 assert.equal(position.updateRanges.length,1);
 const [{start:offset,count}]=position.updateRanges;
 assert.ok(count*4<8000&&count+offset===position.array.length);
 assert.deepEqual(position.array.subarray(0,offset),before.subarray(0,offset));
 assert.notDeepEqual(position.array.subarray(offset),before.subarray(offset));
 update(-1169,-2656,4.018);
 assert.equal(position.version,start+1);
 update(-1169,-2656,4.08);
 assert.equal(position.version,start+2);
 assert.equal(position.updateRanges.length,1);
});

test('bounded buffers are staged once, culled at distance and disposed without releasing city paint',t=>{
 const {material,group,app,visible,update}=site(t);
 assert.equal(app.remaining,7);
 update(-1216,-2243);assert.equal(visible().length,0);assert.equal(app.remaining,0);
 for(let i=1;i<=7;i++){update();assert.equal(visible().length,i);assert.equal(app.remaining,7-i);}
 const all=visible(),geometries=all.map(m=>m.geometry);
 let bytes=0,triangles=0,disposed=0,shared=0;
 material.addEventListener('dispose',()=>shared++);
 const n=new THREE.Vector3();
 for(const g of geometries){
  g.addEventListener('dispose',()=>disposed++);
  assert.ok(g.index.array instanceof Uint16Array);
  triangles+=g.index.count/3;bytes+=g.index.array.byteLength;
  const {normal,position}=g.attributes;
  assert.ok(g.index.array.every(k=>k<position.count));
  for(const a of Object.values(g.attributes)){
   assert.ok(a.array.every(Number.isFinite));bytes+=a.array.byteLength;
  }
  for(let i=0;i<normal.count;i++)assert.ok(n.fromBufferAttribute(normal,i).lengthSq()>.99);
 }
 assert.ok(bytes<3200000&&triangles<34000);
 assert.ok(all.every(m=>!m.castShadow));
 update(-450,-2461);assert.equal(visible().length,0);
 update();assert.deepEqual(visible().map(m=>m.geometry),geometries);
 app.dispose();app.dispose();
 assert.equal(shared,0);assert.equal(disposed,all.length);assert.equal(group.children.length,0);
});

test('gate plaque and public signs fit the independent 512² atlas',()=>{
 const doc=globalThis.document,labels=[];
 const ctx={save(){},restore(){},translate(){},beginPath(){},rect(){},clip(){},fillRect(){},arc(){},fill(){},
  fillText(value){labels.push(value);}};
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const map=templePrints();
  assert.equal(map.image.width,512);assert.equal(map.image.height,512);
  for(const coords of Object.values(templeUV))assert.ok(coords.every(k=>k>0&&k<1));
  assert.ok(labels.includes('真宗本廟')&&labels.includes('お東さん広場')&&labels.includes('HIGASHI HONGANJI'));
  map.dispose();
 }finally{
  if(doc===undefined)delete globalThis.document;else globalThis.document=doc;
 }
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

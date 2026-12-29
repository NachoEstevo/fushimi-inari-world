import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildNorthRail} from './kyoto-north-rail.mjs';
import {buildSectorBuildings} from './kyoto-sector-buildings.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const {terrain,rail,paths}=read('kyoto/north'),base=read('terrain');
const ground=(x,z)=>heightAt(z<=-1550?terrain:base,x,z);

test('Tōfukuji platforms, running tracks and viaduct use three bounded, shadow-free batches',()=>{
 const {group,stats,dispose}=buildNorthRail(rail,ground,paths);
 assert.equal(stats.platforms,4);
 assert.equal(stats.gantries,7);
 assert.equal(stats.tracks,rail.filter(r=>r.tags.railway==='rail'&&r.tags.tunnel!=='yes').length);
 assert.ok(stats.metres>7000&&stats.triangles<14500);
 assert.equal(stats.draws,3);
 const material=group.children[0].material;
 let released=0;
 material.addEventListener('dispose',()=>released++);
 for(const mesh of group.children){
  assert.equal(mesh.material,material);
  assert.equal(mesh.castShadow,false);
  assert.equal(mesh.receiveShadow,false);
  const g=mesh.geometry;
  g.addEventListener('dispose',()=>released++);
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
  assert.ok(g.index.array instanceof Uint16Array);
  assert.ok(g.index.array.every(k=>k<g.attributes.position.count));
  for(let i=0;i<g.attributes.normal.count;i++){
   const n=new THREE.Vector3().fromBufferAttribute(g.attributes.normal,i);
   assert.ok(n.lengthSq()>.99);
  }
 }
 dispose();
 assert.equal(group.children.length,0);
 assert.equal(released,4);
});

test('station entrance faces east toward Hommachi and shares a single disposable Japanese sign sheet',()=>{
 const original=globalThis.document,labels=[];
 const context={fillRect(){},fillText(text){labels.push(text);}};
 globalThis.document={createElement:()=>({getContext:()=>context})};
 try{
  const {group,stats,dispose}=buildNorthRail(rail,ground,paths);
  const station=group.children[0],texture=station.material.map;
  assert.ok(stats.signs>=9);
  assert.ok(labels.includes('東福寺駅')&&labels.includes('Tōfukuji Station')&&labels.includes('KH36'));
  assert.equal(texture.image.width,512);
  assert.equal(texture.image.height,512);
  const {position,normal,uv}=station.geometry.attributes;
  const front=[];
  for(let i=0;i<position.count;i++){
   if(position.getX(i)>-220.38&&uv.getX(i)<.9){
    assert.ok(Math.abs(position.getZ(i)+1572.46)<2.2);
    assert.ok(normal.getX(i)>.99);
    front.push([uv.getX(i),position.getZ(i)]);
   }
  }
  assert.equal(front.length,4);
  assert.ok(front[0][0]<front[1][0]&&front[0][1]>front[1][1]);
  let released=0;
  texture.addEventListener('dispose',()=>released++);
  dispose();
  assert.equal(released,1);
 }finally{
  if(original===undefined)delete globalThis.document;
  else globalThis.document=original;
 }
});

test('both Keihan lines remain beside their platforms even if one has no operator reference',()=>{
 const local=rail.filter(r=>r.tags.name==='京阪電気鉄道京阪本線');
 assert.equal(local.length,2);
 const {group,stats,dispose}=buildNorthRail(local,()=>33);
 assert.equal(stats.piers,0);
 assert.equal(stats.tracks,2);
 assert.equal(stats.signs,0);
 assert.equal(group.children.length,1);
 const g=group.children[0].geometry;
 g.computeBoundingBox();
 assert.ok(g.boundingBox.max.y<33.4);
 dispose();
});

test('the surveyed station entrance stays visible between shops at the Hommachi junction',()=>{
 const site=read('kyoto/bldg-1-0').filter(r=>Math.abs(r.x+218)<30&&Math.abs(r.z+1572)<24);
 const wallMaterial=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const station=buildNorthRail(rail,ground,paths);
 const buildings=buildSectorBuildings(site,{ground,paths,wallMaterial});
 assert.ok(site.some(r=>r.x===-228.35&&r.z===-1572.89));
 assert.ok(!buildings.records.some(r=>r.x===-228.35&&r.z===-1572.89));
 const eye=new THREE.Vector3(-205.482,ground(-205.482,-1572.499)+1.66,-1572.499);
 for(const h of [3.09,3.59,4.09])for(const d of [-2.13,0,2.13]){
  const target=new THREE.Vector3(-220.372,ground(-222.48,-1572.46)+h,-1572.46+d);
  const beam=new THREE.Raycaster(eye,target.clone().sub(eye).normalize());
  const [hit]=beam.intersectObjects([station.group,buildings.group]);
  assert.equal(hit.object,station.group.children[0]);
  assert.ok(hit.point.distanceTo(target)<.001);
 }
 buildings.dispose();station.dispose();wallMaterial.dispose();
});

test('piers clear the street below and tunnel tracks do not appear at surface level',()=>{
 const points=[[-510,0,-2000],[-480,0,-2000]];
 const elevated={points,tags:{railway:'rail',name:'東海道本線'}};
 const underground={points,tags:{railway:'rail',tunnel:'yes'}};
 const road={points:[[-497,0,-2008],[-497,0,-1992]],tags:{highway:'residential'}};
 const empty=buildNorthRail([underground],()=>0);
 assert.equal(empty.stats.draws,0);
 empty.dispose();
 const before=buildNorthRail([elevated],()=>0);
 const after=buildNorthRail([elevated,underground],()=>0,[road]);
 assert.equal(before.stats.piers,1);
 assert.equal(after.stats.tracks,1);
 assert.equal(after.stats.piers,0);
 before.dispose();after.dispose();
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

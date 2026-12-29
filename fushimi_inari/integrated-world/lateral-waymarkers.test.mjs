import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {buildLateralWaymarkers,distanceStoneGateExclusion,yotsutsujiMapDestinations} from './lateral-waymarkers.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const materials={stoneMat:new THREE.MeshStandardMaterial()};
test('Kiyotaki marker retains its surveyed OSM owner and leaves mapped route clear',()=>{
 const root=new THREE.Group(),colliders=[],before=JSON.stringify(features);
 const r=buildLateralWaymarkers(root,features,{height:()=>139.46},materials,colliders);
 assert.equal(r.markers.length,5);assert.equal(r.markers[0].id,'node/11789242337');
 assert.deepEqual(r.markers[0].point,[1013.966,139.46,-284.087]);
 assert.equal(r.markers[0].pathId,'way/1269260660');assert.ok(r.markers[0].clearance>.6);
 assert.equal(colliders.length,5);assert.equal(JSON.stringify(features),before);
 assert.equal(buildLateralWaymarkers(root,features,{height:()=>0},materials,colliders),r);
 assert.equal(colliders.length,5);
});
test('missing mapped ownership or unsafe route clearance omits the marker',()=>{
 const marker=features.pois.find(p=>p.id==='node/11789242337');
 const p=marker.point,unsafe={...features,pois:[marker],paths:[{id:'way/1269260660',tags:{width:'2'},points:[[p[0]-2,p[1],p[2]],[p[0]+2,p[1],p[2]]]}]};
 for(const f of [{...features,pois:[]},unsafe]){
 const colliders=[],r=buildLateralWaymarkers(new THREE.Group(),f,{height:()=>0},materials,colliders);
 assert.equal(r.markers.length,0);assert.equal(colliders.length,0);
 }
});
test('source-owned Kandakara and Yotsutsuji landmarks accompany three continuous existing branches',()=>{
 const r=buildLateralWaymarkers(new THREE.Group(),features,{height:()=>0},materials,[]);
 assert.deepEqual(r.markers.filter(m=>m.kind!=='distance').map(m=>m.id),['node/11789242337','node/11780081678','node/9673171295']);
 assert.equal(r.connections.length,3);
 assert.ok(r.markers.every(m=>m.clearance>=.6));
 for(const c of r.connections){
  assert.ok(c.destination&&c.source.startsWith('https://'));
  const paths=c.pathIds.map(id=>features.paths.find(p=>p.id===id));assert.ok(paths.every(Boolean));
  for(let i=1;i<paths.length;i++)assert.ok(paths[i].nodeIds.some(n=>paths[i-1].nodeIds.includes(n)),c.id);
 }
});

test('junction map destinations refer to existing named mapped locations',()=>{
 const destinations=yotsutsujiMapDestinations(features);
 assert.deepEqual(destinations.map(d=>d.name),['熊鷹社','御膳谷奉拝所','一ノ峰','三ノ峰']);
 for(const d of destinations){
  const source=features.pois.find(p=>p.id===d.id);
  assert.equal(source.tags.name,d.name);assert.deepEqual(source.point,d.point);
 }
 assert.deepEqual(yotsutsujiMapDestinations({...features,pois:[]}),[]);
});

test('upper distance stones use the complete surveyed inscription at their own node and embed into the bank',()=>{
 const root=new THREE.Group(),colliders=[];
 const terrainHeight=(x,z)=>210+.23*x+.36*z;
 const result=buildLateralWaymarkers(root,features,{height:()=>-100,terrainHeight},materials,colliders);
 const stones=result.markers.filter(m=>m.kind==='distance');
 assert.deepEqual(stones.map(s=>s.id),['node/11803952618','node/11803953649']);
 for(const s of stones){
  const src=features.pois.find(f=>f.id===s.id);
  const solid=colliders.find(c=>c.args.at(-1)===s.id+'_stone_waymarker');
  assert.deepEqual([s.point[0],s.point[2]],[src.point[0],src.point[2]]);
  assert.equal(s.inscription,src.tags.inscription);
  assert.ok(s.clearance>.6&&s.triangles<130);
  const [x,z,hw,hd,yaw,lo,hi]=solid.args;
  assert.ok(hi>s.point[1]+1&&hi<s.point[1]+1.4);
  for(const u of [-hw,hw])for(const v of [-hd,hd]){
   const y=terrainHeight(x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v);
   assert.ok(y>lo&&y<=s.point[1]);
  }
 }
});

test('registered distance stones displace only the overlapping inferred gate on the summit ascent',()=>{
 const result=buildLateralWaymarkers(new THREE.Group(),features,{height:()=>197},materials,[]);
 const exclude=distanceStoneGateExclusion(result.markers);
 // Trail measurements from the real instanced gates: the post nearest each
 // stone, including the thick Ninomine gate whose centre is safely clear.
 const stations=[
  ['sannomine-ninomine:69',945.4563,-3.4955,.16344],
  ['sannomine-ninomine:70',946.7950,-3.7130,.27884],
  ['sannomine-ninomine:71',948.9180,-2.8671,.27635],
  ['ninomine-summit:5',1049.3245,1.7061,.20696]
 ];
 const omitted=stations.flatMap(([id,x,z,radius])=>{
  const reason=exclude({posts:[{x,z,radius}]});return reason?[[id,reason]]:[];
 });
 assert.deepEqual(omitted,[['sannomine-ninomine:70','node/11803953649-distance-stone']]);
 assert.equal(distanceStoneGateExclusion([])({posts:[{x:946.7950,z:-3.7130,radius:.27884}]}),null);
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

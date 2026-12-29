import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildEntranceNeighborhood} from './entrance-neighborhood.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildCanalNeighborhood} from './keihan-canal-houses.mjs';
import {canalSurvey} from './keihan-canal-survey.mjs';
import {inariCanal} from './keihan-canal.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {finishCrossingShoulders} from './keihan-street-ground.mjs';
import {canalUtilityLines} from './inari-utility-lines.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const approach={canal:inariCanal(features,29.52,[])};
const root=new THREE.Group();
const crown=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial(),1);
crown.name='Irregular open pine tiers with fine radial needle fans';
root.add(crown);
const east=buildEntranceNeighborhood(root,features,surfaces.terrainHeight,{entryStoneMat:new THREE.MeshStandardMaterial()},[],surfaces);
const street=buildKeihanStreetContext(root,features,surfaces,{},[]);
const record=buildCanalNeighborhood(root,features,surfaces,approach,street);
const group=root.getObjectByName('Kamo Canal · mapped houses and banks');

test('each canal lot has exactly one owner, retaining the distinct heritage hut and arrival facades',()=>{
 assert.equal(canalSurvey.size,111);
 assert.equal(record.measuredHeights,87);
 assert.equal(record.builtIds.length,canalSurvey.size);
 assert.deepEqual(new Set(record.builtIds),new Set(canalSurvey.keys()));
 for(const id of record.builtIds){
  assert.ok(!street.builtIds.includes(id)&&!east.builtIds.includes(id),id);
 }
 assert.ok(record.builtIds.includes('way/360055801'));
 assert.ok(record.builtIds.includes('way/360055802'));
 assert.ok(!record.builtIds.includes('way/360055803'));
 assert.equal(buildCanalNeighborhood(root,features,surfaces,approach,street),record);
});

test('six bounded sectors share existing surface and crown materials, with no new lights or update loops',()=>{
 assert.equal(record.drawBatches,12);
 assert.ok(record.triangles-record.canopyTriangles-record.serviceTriangles<29000);
 assert.ok(record.serviceTriangles>0&&record.serviceTriangles<2500);
 assert.ok(record.triangles-record.canopyTriangles<31500);
 const material=street.group.children.find(m=>m.material?.map===merchantPrintTexture(root)).material;
 let instances=0;
 for(const m of group.children){
  assert.ok(m.isMesh&&!m.isLight&&!m.castShadow);
  if(m.isInstancedMesh){
   assert.equal(m.material,crown.material);assert.equal(m.geometry,crown.geometry);
   instances+=m.count;continue;
  }
  assert.equal(m.material,material);
  const g=m.geometry;
  g.computeBoundingBox();
  assert.ok(g.boundingBox.max.z-g.boundingBox.min.z<172);
  for(const key of ['position','color','normal','uv'])assert.ok(g.attributes[key].array.every(Number.isFinite));
  const n=g.attributes.normal;
  for(let i=0;i<n.count;i+=3)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98,m.name+' '+i);
 }
 assert.equal(instances,177+12); // Existing tree sprays plus the low bank crowns.
 assert.equal(record.canopyTriangles,12*instances);
 assert.equal(record.update,undefined);
});

test('eleven street posts stay off the pavement and each span belongs to exactly one sector',()=>{
 const parts=[],ground=surfaces.terrainHeight;
 const owners=record.builtIds.map(id=>({id:Number(id.slice(4))}));
 const section=(a,b)=>canalUtilityLines(parts,a,b,ground,street,owners);
 const triangles=section(-342,-224)+section(-224,-112)+section(-112,4);
 assert.equal(triangles,record.serviceTriangles);
 assert.equal(parts.length,3);
 assert.equal(canalUtilityLines([],4,103,ground,street,owners),0);
 assert.equal(canalUtilityLines([],-341,-112,ground,street,[]),0);
 assert.equal(canalUtilityLines([],-343,4,ground,{records:[]},owners),0);
 const posts=[[-231.454,-107.92],[-233.473,-132.501],[-234.17,-149.93],[-236.22,-176.18],
  [-238.77,-200.2],[-241.27,-229.63],[-242.36,-255.6],[-243.04,-281.12],
  [-196.26,-79.44],[-182.66,-88.38],[-161.742,-79.56]];
 for(const [x,z] of posts){
  assert.ok(!surfaces.sample(x,z));
  const y=ground(x,z);
  let poleOwners=0;
  for(const g of parts){
   const p=g.attributes.position;
   let base=false,top=false;
   for(let i=0;i<p.count;i++){
    if(Math.hypot(p.getX(i)-x,p.getZ(i)-z)>.159)continue;
    if(p.getY(i)<y-.27)base=true;
    if(p.getY(i)>y+9.15)top=true;
   }
   if(base&&top)poleOwners++;
  }
  assert.equal(poleOwners,1);
 }
 parts.forEach(g=>g.dispose());
});

test('a missing span, displaced frontage, prior owner or revised religious lot retains its previous representation',()=>{
 const root=new THREE.Group(),street=buildKeihanStreetContext(root,features,surfaces,{},[]);
 assert.equal(buildCanalNeighborhood(root,features,surfaces,{canal:{bridges:[]}},street).built,false);
 const lots=features.buildings.filter(b=>canalSurvey.has(b.id)).slice(0,4);
 const [a,b,c,d]=lots;
 const moved={...a,points:a.points.map(([x,y,z])=>[x+.59,y,z])};
 const shrine={...b,tags:{religion:'shinto'}};
 const other=new THREE.Group();other.userData.sourceIds=[c.id];root.add(other);
 const out=buildCanalNeighborhood(root,{buildings:[moved,shrine,c,d,d]},surfaces,approach,street);
 assert.deepEqual(out.builtIds,[d.id]);assert.equal(out.drawBatches,6);
 assert.equal(out.canopyTriangles,0);
});

test('mineral shoulders preserve road geometry and stop outside the mapped gardens and canal',()=>{
 const g=new THREE.BufferGeometry();
 const samples=[[-241,-88],[-210,-83],[-152,20],[-147,16],[-153,59],[-228,-4],[-230,47],
  [-147,23],[-148,27],[-143,17],[-253,59],[-215,-90],[-113,5]];
 const p=new THREE.Float32BufferAttribute(samples.flatMap(([x,z])=>[x,32,z]),3),before=p.array.slice();
 const w=new THREE.Float32BufferAttribute(samples.map(()=>0),1);
 g.setAttribute('position',p);g.setAttribute('entranceGround',w);
 finishCrossingShoulders(g,features);
 assert.deepEqual(p.array,before);
 for(const [i,s]of samples.entries())assert.equal(w.getX(i),i<7?1:0,s.join(' '));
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

import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {buildEntranceNeighborhood} from './entrance-neighborhood.mjs';
import {parkingEdge} from './pilgrim-parking-edge.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {mapShopLight} from './evening-street.mjs';

const geography=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=geography('features'),terrain=geography('terrain'),barriers=geography('sources/entrance-barriers');
const ids=[305215301,795552102,795552103,795552619,795552622].map(n=>'way/'+n);
const local={...features,buildings:features.buildings.filter(b=>ids.includes(b.id))};
const records=entranceNeighborhoodLayout(local).records;
const floor=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z)),ground=floor.terrainHeight;

test('unchanged parking parcels own five roof outlines and retain the alley below the overhangs',()=>{
 assert.deepEqual(records.map(r=>r.id).sort(),[...ids].sort());
 for(const spec of records){
  const before=JSON.stringify(spec.points);
  const {parts,walls,eaveHeight}=parkingEdge(spec,0,ground,null,[]);
  assert.equal(JSON.stringify(spec.points),before);
  assert.ok(eaveHeight>2.5&&eaveHeight<spec.height);
  const roof=parts[0].attributes.position;
  let peak=0;
  for(let i=0;i<roof.count;i++)peak=Math.max(peak,roof.getY(i));
  assert.ok(Math.abs(peak-spec.height)<.001);
  for(const [x,,z]of spec.points){
   let corner=false;
   for(let i=0;i<roof.count;i++)if(Math.hypot(roof.getX(i)-x,roof.getZ(i)-z)<.001)corner=true;
   assert.ok(corner,spec.id+' '+[x,z]);
  }
  for(const [i,[x,,z]]of walls.entries()){
   const [u,,v]=walls[(i+1)%walls.length];
   const at=t=>ground(x+t*(u-x),z+t*(v-z));
   const bottom=Math.min(at(0),at(.5),at(1))-.04;
   for(let j=0;j<=100;j++)assert.ok(at(j/100)>bottom,spec.id);
  }
  for(const g of parts)g.dispose();
 }
});

test('moved footprints and missing or changed survey controls keep the ordinary fallback',()=>{
 const buildings=local.buildings.map(b=>({...b,points:b.points.map(([x,y,z])=>[x+.37,y,z])}));
 const paths=local.paths.filter(p=>p.id!=='way/305218202');
 for(const f of [{buildings,paths:local.paths},{buildings:local.buildings,paths}]){
  const {records}=entranceNeighborhoodLayout(f);
  assert.equal(records.length,1);
  assert.equal(records[0].id,'way/305215301');
  if(f.buildings===buildings)assert.equal(records[0].parking,undefined);
 }
 const shed=records.find(r=>r.parking==='shed'),solids=[];
 const {parts}=parkingEdge(shed,0,ground,{ways:[]},solids);
 assert.equal(solids.length,0);
 for(const g of parts)g.dispose();
});

test('the same opaque print batch lights selected panes and leaves all service lanes clear',()=>{
 const root=new THREE.Group(),solids=[],material=new THREE.MeshStandardMaterial();
 const {group,builtIds}=buildEntranceNeighborhood(root,local,ground,{entryStoneMat:material},solids,floor,barriers);
 assert.deepEqual([...builtIds].sort(),[...ids].sort());
 const prints=group.children.filter(m=>m.material.map===merchantPrintTexture(root));
 assert.equal(prints.length,1);
 const lit=mapShopLight(prints[0]);
 assert.ok(lit>0&&lit<60);
 let triangles=0;
 for(const m of group.children){
  assert.equal(m.material.transparent,false);
  const {position,normal}=m.geometry.attributes;
  triangles+=position.count/3;
  for(const attr of Object.values(m.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
  for(let i=0;i<normal.count;i++)assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
 }
 assert.ok(triangles<3800&&group.children.length===5);
 assert.ok(solids.length<=40);
 const world=new SpatialCollisionWorld();
 for(const c of solids)if(c.type==='box')world.addBox(...c.args);else world.addCylinder(...c.args);
 for(const id of [305218202,626313861,626313863,1158580997]){
  const points=local.paths.find(p=>p.id==='way/'+id).points;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i],w=Math.hypot(u-x,v-z),n=Math.ceil(w/.112);
   for(const side of [-1.5,0,1.5])for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n+(v-z)*side/w,b=z+(v-z)*j/n-(u-x)*side/w;
    const p=world.resolvePlayer(a,floor.height(a,b)+1.7,b);
    assert.ok(Math.hypot(a-p.x,b-p.z)<1e-7,id+' '+[a,b]);
   }
  }
 }
 for(const m of group.children){m.geometry.dispose();m.material.dispose();}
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildCanalNeighborhood} from './keihan-canal-houses.mjs';
import {inariCanal} from './keihan-canal.mjs';
import {canalSurvey} from './keihan-canal-survey.mjs';
import {buildHommachiShops} from './hommachi-shops.mjs';
import {northTrace} from './hommachi-verge.mjs';
import {lotFinish} from './inari-parking-art.mjs';
import {appendInariBackground} from './inari-background.mjs';
import {hommachiCells} from './hommachi-print.mjs';
import {printSize,printBounds} from './keihan-merchant-print.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {installKeihanStreetCommerce} from './keihan-street-commerce.mjs';
import {installDrinkMachineService} from './drink-machine-service.mjs';
import {createVendingOcclusion} from './vending-occlusion.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const terrain=read('terrain'),features=read('features'),original=JSON.stringify(features.buildings);
const paths=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),solids=[];
const parking={group:new THREE.Group(),pools:[],streetMaterial:lotFinish()};
const fleet=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({map:new THREE.Texture()}));
fleet.name='JR Inari · parked cars';parking.group.add(fleet);
const street=buildKeihanStreetContext(root,features,paths,{},solids);
const n=solids.length;
const shops=buildHommachiShops(root,features,paths,street,parking,solids);
const owner=root.children.find(c=>c.userData===shops);
const approach={canal:inariCanal(features,29.52,[])};
const canal=buildCanalNeighborhood(root,features,paths,approach,street);

test('north frontage takes only the six shared canal shells, before distant finishes run',()=>{
 assert.equal(shops.builtIds.length,25);
 assert.equal(shops.extra.length,3);
 assert.equal(new Set(shops.extra.map(id=>id.split('_')[1])).size,2);
 const ids=new Set(shops.builtIds);
 assert.ok(canal.built&&canal.builtIds.every(id=>!ids.has(id)));
 assert.equal(canal.builtIds.length+6,canalSurvey.size);
 for(const id of canalSurvey.keys())assert.ok(ids.has(id)||canal.builtIds.includes(id));
 assert.equal(appendInariBackground(features.buildings.filter(b=>ids.has(b.id)),paths.terrainHeight,assert.fail,b=>ids.has(b.id)),0);
 assert.ok(street.builtIds.every(id=>!ids.has(id)));
 assert.equal(JSON.stringify(features.buildings),original);
 assert.equal(solids.length,shops.collidersAdded+n);
 assert.equal(buildHommachiShops(root,features,paths,street,parking,solids),shops);
 assert.equal(solids.length,shops.collidersAdded+n);
 assert.equal(parking.pools.length,18);
 assert.equal(owner.getObjectByName(fleet.name).material.map,fleet.material.map);
});

test('drifted traces retain previous owners. A missing spice shop cannot spawn a replacement or its sign',()=>{
 const moved=structuredClone(features);
 moved.paths.find(p=>p.id==='way/57832384').points[3][0]+=.15;
 const r=new THREE.Group(),q=[];
 assert.equal(buildHommachiShops(r,moved,paths,street,parking,q).built,false);
 assert.equal(q.length+r.children.length,0);
 const b=structuredClone(features.buildings.find(b=>b.id==='way/776488804'));
 b.points[0][0]+=.34;
 assert.equal(buildHommachiShops(r,{paths:features.paths,buildings:[b]},paths,street,parking,q).built,false);
 assert.equal(q.length+r.children.length,0);
});

test('the shared print keeps padded tiles distinct, including the clock and the four shades',()=>{
 const cells=[...hommachiCells,...['terrace','kyotoBank','floral','spiceLabel'].filter(k=>!hommachiCells.has(k)).map(k=>{
  const [u,v,s,t]=printBounds(k),[w,h]=printSize;return [k,[u*w,(1-t)*h,(s-u)*w,(t-v)*h]];
 })];
 for(const [i,[key,[x,y,w,h]]]of cells.entries()){
  const [u,v,s,t]=printBounds(key);
  assert.ok(w>6&&h>6&&u>0&&v>0&&u<s&&v<t&&s<1&&t<1,key);
  for(const [name,[a,b,c,e]]of cells.slice(i+1)){
   assert.ok(x+w<=a||y+h<=b||a+c<=x||b+e<=y,key+' / '+name);
  }
 }
});

test('the bank name clears the lower lip across the full width of the sign',()=>{
 owner.updateMatrixWorld(true);
 const [u,v,s,t]=printBounds('shinkin');
 for(const offset of [-1.32,0,1.32]){
  const ray=new THREE.Raycaster(new THREE.Vector3(-158.1,37.531,-233.34+offset),new THREE.Vector3(-1,0,0),0,4);
  const hit=ray.intersectObject(owner,true)[0];
  assert.ok(hit?.uv&&hit.uv.x>u&&hit.uv.x<s&&hit.uv.y>v&&hit.uv.y<t);
 }
});

test('all buildings, merchandise and hardware are finite, static and within their street budget',()=>{
 assert.ok(shops.drawBatches<=7&&shops.triangles<24000,JSON.stringify(shops));
 const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
 for(const o of owner.children){
  assert.ok(o.isMesh&&!o.isLight);
  const {attributes:g,index}=o.geometry;
  for(const attr of Object.values(g))assert.ok(attr.array.every(Number.isFinite),o.name);
  const point=i=>index?index.getX(i):i;
  for(let i=0;i<(index??g.position).count;i+=3){
   a.fromBufferAttribute(g.position,point(i));b.fromBufferAttribute(g.position,point(i+1));c.fromBufferAttribute(g.position,point(i+2));
   assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-17,o.name+' '+a.toArray());
  }
 }
});

function worldOf(shapes){
 const w=new SpatialCollisionWorld();
 for(const c of shapes)c.type==='box'?w.addBox(...c.args):w.addCylinder(...c.args);
 return w;
}
test('the two walking strips, parked car and both cross streets retain their grade and clearance',()=>{
 const world=worldOf(solids);
 const {axis}=northTrace(features,paths);
 let count=0;
 for(let j=0;j<1340;j++){
  const z=-128-j*.1,[centre,y]=axis(z);
  for(const u of [-2.3,-1.13,0,1.13,2.3]){
   const x=centre+u,q=world.resolvePlayer(x,y+1.7,z);count++;
   assert.ok(Math.hypot(q.x-x,q.z-z)<.00001,[x,z].join(','));
   assert.ok(Math.abs(y-paths.height(x,z))<.021,z+' crown');
  }
 }
 assert.equal(count,6700);
 for(const [x,z,dx,dz]of [[-157.161,-230.943,1,.0364],[-157.024,-264.428,1,.0334]]){
  const a=paths.height(x,z);
  let y=a;
  for(let j=0;j<=130;j++){
   const u=x+j*.1*dx,v=z+j*.1*dz,h=paths.height(u,v);
   if(j<=30)assert.ok(Math.abs(h-a)<.0035);
   assert.ok(Math.abs(h-y)<.009,[u,v,h-y].join(','));
   const q=world.resolvePlayer(u,h+1.7,v);
   assert.ok(Math.hypot(q.x-u,q.z-v)<.001);
   y=h;
  }
 }
});

test('every observed white machine offers all buttons and a reachable collection tray',()=>{
 const assembly={root,colliders:solids.slice(),hommachiShops:shops,legacy:{interactables:[]}};
 const commerce=installKeihanStreetCommerce(assembly);
 const camera=new THREE.PerspectiveCamera(58,16/9,.1,200),obstacles=worldOf(assembly.colliders);
 const input=createProximityInteractions({targets:assembly.legacy.interactables,camera,obstacles});
 const blocked=createVendingOcclusion(assembly.colliders,commerce.machines);
 const service=installDrinkMachineService({commerce,camera,walker:{mode:'walk',pause(){}},document:null});
 try{
  assert.equal(commerce.machines.length,3);
  for(const m of commerce.machines){
   const {id,position:[x,,z]}=m.spec;
   const eye=camera.position.set(x-2.461,paths.height(x-2.461,z)+1.67,z);
   const focus=m.group.userData.interactable.focus;
   camera.lookAt(focus.x,focus.y,focus.z);camera.updateMatrixWorld();
   assert.equal(input.find(true)?.name,id);
   for(const button of [...m.productButtons,m.collectionTarget]){
    const t=m.group.localToWorld(new THREE.Vector3(...button.position));
    assert.equal(blocked(eye,t,m),false);
    const ray=new THREE.Raycaster(eye,t.clone().sub(eye).normalize(),.02,eye.distanceTo(t)-.015);
    assert.equal(ray.intersectObject(owner,true).length,0,id+' obstructed by scenery');
   }
   assert.ok(service.order(id,'green-tea'));
   for(let j=0;j<18;j++)service.update(.1);
   assert.ok(m.can.visible);
   assert.equal(input.run().event.machineId,id);
   assert.equal(m.can.visible,false);
  }
 }finally{service.dispose();commerce.dispose();}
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildHommachiShops} from './hommachi-shops.mjs';
import {lotFinish} from './inari-parking-art.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {planKeihanStreetLife,installKeihanStreetLife,streetPersonClearance} from './keihan-street-life.mjs';

const read=name=>readFileSync(new URL('../'+name,import.meta.url));
const features=JSON.parse(read('geography/features.json')),terrain=JSON.parse(read('geography/terrain.json'));
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),colliders=[],parking={pools:[],streetMaterial:lotFinish()};
const street=buildKeihanStreetContext(root,features,surfaces,{},colliders);
const hommachiShops=buildHommachiShops(root,features,surfaces,street,parking,colliders);
const base={root,colliders,surfaces,walkHeight:surfaces.height,isWalkable:(x,z)=>!!surfaces.sample(x,z),hommachiShops};
const obstacles=new SpatialCollisionWorld();
for(const c of colliders)obstacles[c.type==='box'?'addBox':'addCylinder'](...c.args);
const neighbor='hommachi-neighbor';

async function visit(t){
 const legacy={interactables:[]},camera=new THREE.PerspectiveCamera(52,1.72,.05,1100);
 const requests=[],life=installKeihanStreetLife({...base,legacy},{loadAsset:async name=>{
  requests.push(name);
  const b=read('assets/models/visitors/'+name+'.glb');
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }});
 t.after(()=>{life.dispose();assert.equal(legacy.interactables.length,0);});
 const seller=life.people.find(p=>p.state.kind==='otani');
 const guest=life.people.find(p=>p.state.route?.zone===neighbor);
 let time=0;
 function advance(dt=1/30,mode='day',blocked=false){
  life.update(camera,time+=dt,{light:mode,blocked});root.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 }
 const greeting=createProximityInteractions({targets:legacy.interactables,camera,obstacles,now:()=>time*1000});
 camera.position.set(850,175,0);advance();
 assert.equal(life.stats.assetRequests,0);
 camera.position.set(-159.9,36.44,-216.46);camera.lookAt(seller.state.x,36.14,seller.state.z);
 advance();await life.ready;advance();
 assert.equal(life.stats.active,2);
 assert.equal(life.stats.loadErrors,0);
 assert.equal(requests.length,3);
 return {life,seller,guest,camera,greeting,advance};
}

test('Hommachi assigns only the real open bay and a clear stretch of the east verge',()=>{
 const {vendors,routes}=planKeihanStreetLife(base);
 const seller=vendors.find(v=>v.kind==='otani'),route=routes.find(r=>r.zone===neighbor),clear=streetPersonClearance(base);
 assert.ok(clear(seller.x,seller.z,.29,seller.y));
 assert.ok(route.points.length>38);
 for(const [x,y,z]of route.points){
  assert.ok(clear(x,z,.36,y));assert.equal(surfaces.sample(x,z).segment.id,'way/57832384');
  assert.ok(Math.abs(y-surfaces.height(x,z))<.025);
  assert.equal(route.paving(x,z),surfaces.height(x,z)+.012);
  assert.equal(route.paving(x-.59,z),surfaces.height(x-.59,z));
 }
 const none=planKeihanStreetLife({...base,hommachiShops:{}});
 assert.equal(none.vendors.some(v=>v.kind==='otani'),false);
 assert.equal(none.routes.some(r=>r.zone===neighbor),false);
 const barred=planKeihanStreetLife({...base,colliders:[...colliders,{type:'box',args:[seller.x,seller.z,.51,.51,0,33,38]}]});
 assert.equal(barred.vendors.some(v=>v.kind==='otani'),false);
 const blocked=planKeihanStreetLife({...base,colliders:[...colliders,{type:'box',args:[-154.91,-208,.49,12,0,33,38]}]});
 assert.ok(blocked.vendors.some(v=>v.kind==='otani'));
 assert.equal(blocked.routes.some(r=>r.zone===neighbor),false);
});

test('conversation crosses the open sill, never the pane or the back wall',async t=>{
 const {seller,camera,greeting,advance}=await visit(t);
 assert.equal(greeting.find(),seller.root);
 assert.equal(seller.interaction.data.prompt,'Ask about tea');
 assert.equal(seller.root.userData.presentServing,undefined);
 const ray=new THREE.Raycaster(camera.position,new THREE.Vector3(-1,0,0),0,1.97);
 const shops=root.children.find(c=>c.userData===hommachiShops);
 assert.equal(ray.intersectObject(shops).length,0);
 for(const [x,z]of [[-159.99,-218.62],[-163.47,-216.42]]){
  camera.position.set(x,36.43,z);camera.lookAt(seller.state.x,36.25,seller.state.z);advance();
  assert.equal(greeting.find(true),null);
 }
 camera.position.set(-159.9,36.43,-216.46);camera.lookAt(-155,36,-216.49);advance();
 assert.equal(greeting.find(true),null);
});

test('the posed fingers settle on the actual nearest lid and leave it undisturbed',async t=>{
 const {seller,advance,greeting}=await visit(t);
 const {mid:[x,z],normal:[nx,nz],floor}=hommachiShops.teaShop;
 const u=-.28+.605/3,v=-.468;
 const at=new THREE.Vector3(x+u*nz+v*nx,floor+1.16,z-u*nx+v*nz);
 const ray=new THREE.Raycaster(at,new THREE.Vector3(0,-1,0),0,.31);
 const hit=ray.intersectObject(root.children.find(c=>c.userData===hommachiShops))[0].point;
 const top=seller.root.worldToLocal(hit.clone());
 const lid=new THREE.Box3().setFromCenterAndSize(top.clone().add(new THREE.Vector3(0,-.01,0)),new THREE.Vector3(.084,.02,.082));
 const hand=[];
 seller.model.traverseVisible(mesh=>{
  if(!mesh.isSkinnedMesh)return;
  const joints=mesh.geometry.attributes.skinIndex;
  for(let i=0;i<joints.count;i++)if(mesh.skeleton.bones[joints.getX(i)].name==='FistR')hand.push([mesh,i]);
 });
 const point=new THREE.Vector3(),frame=seller.root.matrixWorld.clone().invert();
 let touches=0,near=1,clearance=1,alignment=Math.PI;
 assert.match(greeting.run().message,/Uji tea/);
 assert.equal(greeting.run(),null);
 for(let step=0;step<74;step++){
  advance();
  let gap=1;
  for(const [mesh,i] of hand){
   mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).applyMatrix4(frame);
   gap=Math.min(gap,lid.distanceToPoint(point));
   if(lid.containsPoint(point))assert.ok(point.y>=top.y-.002);
   if(point.x<-.33)clearance=Math.min(clearance,point.y-.712);
  }
  if(gap<.005){
   const eyes=seller.model.getObjectByName('Blink').getWorldPosition(new THREE.Vector3());
   const gaze=seller.bones.Head.bone.getWorldDirection(new THREE.Vector3());
   alignment=Math.min(alignment,gaze.angleTo(hit.clone().sub(eyes)));touches++;
  }
  near=Math.min(near,gap);
  if(step===73)assert.ok(gap>.18);
 }
 assert.ok(touches>=5&&near<.002&&clearance>.09);
 assert.ok(alignment<.1,'look at the tin when the fingers rest on its lid');
});

test('the neighbor watches the awning, stays on the verge when approached and remembers the reply',async t=>{
 const {seller,guest,greeting,camera,advance,life}=await visit(t);
 assert.ok(guest.stop);
 assert.match(guest.interaction.data.directAction(),/blue awning/);
 assert.match(greeting.run().message,/At home/);
 for(let i=0;i<73;i++)advance();
 assert.match(guest.interaction.data.directAction(),/end/);
 assert.equal(seller.interaction.progress(),null);
 const views=[];
 for(let i=0;i<900;i++){
  advance();
  if(!guest.looking||Math.abs(guest.torsoTurn)<.105)continue;
  const eyes=guest.model.getObjectByName('Blink').getWorldPosition(new THREE.Vector3());
  const sight=guest.bones.Head.bone.getWorldDirection(new THREE.Vector3());
  views.push(sight.angleTo(new THREE.Vector3(...guest.landmark).sub(eyes)));
 }
 assert.ok(views.length>20&&views.sort((a,b)=>a-b)[Math.floor(views.length/2)]<.07);
 const {x,z,route}=guest.state;
 for(let i=0;i<50;i++){
  camera.position.set(x,36.45,z+3-i*.104);advance();
  assert.ok(route.points.some(([u,,v])=>Math.hypot(guest.state.x-u,guest.state.z-v)<.11));
  assert.notEqual(guest.state.state,'yield');
  assert.ok(base.isWalkable(guest.state.x,guest.state.z));
 }
 camera.position.set(580,90,-82);advance();
 assert.equal(life.stats.animated,0);
 assert.equal(life.stats.active,0);
 assert.equal(greeting.find(),null);
});

test('both outfits keep every posed vertex in their shared culling sphere and disappear behind the eye',async t=>{
 const {seller,guest,advance,camera}=await visit(t);
 const point=new THREE.Vector3();
 for(let frame=0;frame<190;frame++){
  if(frame%70===1)for(const p of [seller,guest])p.interaction.data.directAction();
  advance(.05);
  if(frame%7)continue;
  for(const p of [seller,guest]){
   let hull;
   p.model.traverseVisible(o=>{
    if(!o.isMesh)return;
    assert.ok(o.frustumCulled);
    hull??=o.boundingSphere;assert.equal(o.boundingSphere,hull);
    const positions=o.geometry.attributes.position;
    for(let i=0;i<positions.count;i++)assert.ok(hull.containsPoint(o.getVertexPosition(i,point)));
   });
  }
 }
 const clip=new THREE.Frustum();
 for(const [actor,other]of [[seller,guest],[guest,seller]]){
  camera.lookAt(actor.state.x,actor.state.y+1.28,actor.state.z);camera.updateMatrixWorld(true);
  clip.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const p of [actor,other])p.model.traverseVisible(o=>{if(o.isMesh)assert.equal(clip.intersectsObject(o),p===actor);});
 }
});

test('starting at the counter works after dark and memory stays with that visit',async t=>{
 const first=await visit(t);
 first.advance(.05,'night');
 assert.match(first.greeting.run().message,/Evening tea/);
 assert.equal(first.seller.interaction.gesture,'tin');
 const before=first.seller.interaction.progress();
 for(let i=0;i<62;i++)first.advance(.05,'night',true);
 assert.equal(first.seller.interaction.progress(),before);
 assert.match(first.guest.interaction.data.directAction(),/Did she show you/);
 const next=await visit(t);
 assert.match(next.guest.interaction.data.directAction(),/blue awning/);
 assert.match(next.greeting.run().message,/At home/);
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

import {batchStaticScene} from './spatial-static-batches.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import * as THREE from 'three';
import {refinePeakSanctuaries} from './peak-sanctuaries.mjs';
import {refineShrineRoofs} from './shrine-roofs.mjs';
import {refinePeakLanterns} from './shrine-lanterns.mjs';
import {refineIchinomine} from './ichinomine-refinements.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';

function canvas(){
 const texts=[];
 return {width:1024,height:320,texts,getContext:()=>({save(){},restore(){},scale(){},translate(){},moveTo(){},lineTo(){},stroke(){},fill(){},
  fillRect(){},arc(){},beginPath(){},ellipse(){},fillText(text){texts.push(text);},createLinearGradient(){return {addColorStop(){}};}})};
}
function sanctuary(zone){
 const root=new THREE.Group(),owner=new THREE.Group(),compound=new THREE.Group(),canopy=new THREE.Group();
 const summit=zone==='summit',w=summit?5.2:4.2,d=summit?3.6:3.1,h=summit?3.25:2.95;
 owner.userData.zone=zone;root.add(owner);owner.add(compound);compound.add(canopy);
 compound.position.z=summit?-1.2:-1;canopy.position.set(0,1.02,-1.35);
 function add(parent,geometry,x,y,z){
  const o=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial());
  o.position.set(x,y,z);parent.add(o);return o;
 }
 const box=(parent,width,height,depth,...p)=>add(parent,new THREE.BoxGeometry(width,height,depth),...p);
 const cylinder=(parent,r,t,h,...p)=>add(parent,new THREE.CylinderGeometry(r,t,h,12),...p);
 const lights=[],treads=[];
 for(let i=0;i<6;i++)treads.push(box(compound,summit?4.8:3.6,.17,.4,0,.085+.17*i,2.1-.36*i));
 for(const side of [-1,1]){
  const x=(summit?2.76:2.16)*side;
  box(compound,.68,1.26,2.61,x,.63,1.17);
  box(compound,.76,.52,.76,x,1.14,2.12);
  cylinder(compound,.28,.32,.12,x,1.46,2.12);
  add(compound,new THREE.SphereGeometry(.32),x,1.78,2.12);
  const lamp=new THREE.Group();lamp.position.set(x+side*.99,0,2.45);compound.add(lamp);
  box(lamp,.62,.45,.62,0,.225,0);box(lamp,.22,1.65,.22,0,1.25,0);box(lamp,.68,.14,.68,0,2.12,0);
  box(lamp,.48,.52,.48,0,2.45,0);lights.push(box(lamp,.36,.40,.36,0,2.45,0));
  box(lamp,.86,.24,.86,0,2.82,0);add(lamp,new THREE.ConeGeometry(.1,.22,8),0,3.04,0);
  for(const s of [-1,1]){
   const u=side*w*.44,v=s*d*.42;
   cylinder(canopy,.22,.26,.24,u,.12,v);
   cylinder(canopy,.15,.17,h,u,.24+h/2,v);
   cylinder(canopy,.175,.175,.12,u,h-.18,v);
  }
  box(canopy,w+.35,.26,.26,0,h+.05,d*.42*side);
  box(canopy,.28,.32,.4,w*.45*side,h+1.08,0);
  box(canopy,1.15,.88,.65,side*w*.28,.44,-.15);
  for(let i=-1;i<=1;i++)cylinder(canopy,.05,.08,.26,side*w*.28+i*.32,1.01,-.15);
 }
 box(canopy,w+1.45,.42,d+1.35,0,h+.42,0);
 box(canopy,w+.65,.36,d+.55,0,h+.78,0);
 box(canopy,w+.90,.24,.34,0,h+1.05,0);
 box(canopy,2.35,.52,1.15,0,h+.62,d*.46);
 box(canopy,.55,.34,.12,0,h+.6,d*.98);
 box(canopy,.62,1.12,.12,0,h+.18,d*.52);
 const cloth=add(canopy,new THREE.PlaneGeometry(w*.86,1.08,32,4),0,h-.58,d*.44);
 cloth.material.map=new THREE.CanvasTexture(canvas());
 const bell=add(canopy,new THREE.SphereGeometry(.22,16,16),0,h-.65,d*.36);
 const rope=cylinder(canopy,.055,.085,1.65,0,h-1.52,d*.36);
 const chest=box(canopy,1.45,.68,.82,0,.34,d*.32);
 const counts={animated:0,audio:0};
 canopy.userData.interactable={title:zone,onTrigger(){counts.audio++;}};
 const action={label:'Ring the bell',run(){counts.audio++;counts.animated++;return 'The bell rings gently.';}};
 for(const part of [bell,rope])part.userData.interactable={title:'Suzu · shrine bell',actions:[action]};
 refineShrineRoofs(owner);refinePeakLanterns(owner);refineIchinomine(owner,{}, {createCanvas:canvas});
 const materials={entryStoneMat:new THREE.MeshStandardMaterial(),vermilionMat:new THREE.MeshStandardMaterial(),blackNemakiMat:new THREE.MeshStandardMaterial()};
 const colliders=[],build=()=>refinePeakSanctuaries(root,materials,null,null,colliders);
 return {root,owner,compound,canopy,chest,cloth,lights,treads,bell,rope,counts,colliders,build};
}

for(const zone of ['summit','ninomine','sannomine']){
 test(zone+' uses the existing cloth, lamp owners, steps and moving bell without duplicate fittings',()=>{
  const f=sanctuary(zone),map=f.cloth.material.map;
  const before=f.treads.map(o=>[o.uuid,o.geometry.uuid,...o.position.toArray()]);
  const stats=f.build()[zone];assert.ok(stats?.connected);
  assert.equal(f.chest.parent,null);
  assert.ok(f.lights.every(o=>o.parent?.parent===f.compound));
  assert.deepEqual(f.treads.map(o=>[o.uuid,o.geometry.uuid,...o.position.toArray()]),before);
  assert.ok(f.treads.every(o=>o.parent===f.compound));
  assert.equal(f.cloth.material.map,map);
  if(zone!=='summit'){
   const flags=f.compound.getObjectByName('Nobori · paired dedications');
   assert.equal(flags.material.map,map);
   assert.equal(map.image.texts.slice(0,6).join(''),zone==='sannomine'?'納神大菊白奉':'納神大木青奉');
   for(let i=0;i<flags.geometry.attributes.uv.count;i++)assert.ok(flags.geometry.attributes.uv.getX(i)>.781||flags.geometry.attributes.uv.getY(i)<.24);
  }
  assert.ok(stats.worship+stats.approach<9600);
  const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
  f.owner.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.color||o.geometry.index)return;
   const p=o.geometry.attributes.position;
   for(let i=0;i<p.count;i+=3){
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
    assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7,o.name+' face '+(i/3));
   }
  });
  assert.deepEqual(f.build(),{builtIds:[]});
  assert.equal(f.colliders.length,zone==='sannomine'?4:0);
  assert.equal(stats.guardians>0,zone==='sannomine');
 });
}

test('Sannomine posts follow a rotated terrace and preserve the 3.6 m stair opening',()=>{
 const f=sanctuary('sannomine');
 f.owner.position.set(882.601,190.879,-84.163);f.owner.rotation.y=-.227;
 f.build();
 for(const {type,args:[x,z,r,min,max,name]} of f.colliders.filter(c=>c.type==='cylinder')){
  const p=f.compound.worldToLocal(new THREE.Vector3(x,min,z));
  assert.equal(type,'cylinder');assert.equal(name,'sannomine_gate');
  assert.ok(Math.abs(p.x)-r>1.8);assert.ok(Math.abs(p.z-1.469)<1e-6);
  assert.ok(Math.abs(p.y)<1e-6&&max-min>5);
 }
 for(const {args:[x,z,half,depth,yaw,min,max,name]} of f.colliders.filter(c=>c.type==='box')){
  const p=f.compound.worldToLocal(new THREE.Vector3(x,min,z));
  assert.equal(name,'sannomine_guardian');assert.ok(Math.abs(yaw+.227)<1e-6);
  assert.ok(Math.abs(p.x)-half>4.28&&Math.abs(p.x)+half<6.25);
  assert.ok(p.z-depth>.72&&p.z+depth<1.92&&max-min>2.59);
 }
});

test('an E press rings once, rejects a repeat inside the cooldown and honors reduced motion on the next ring',()=>{
 const f=sanctuary('ninomine');f.build();let now=0;
 const camera=new THREE.PerspectiveCamera();camera.position.set(0,2.35,1.26);
 const trigger=createProximityInteractions({targets:[f.canopy,f.bell,f.rope],camera,now:()=>now});
 const original=globalThis.matchMedia;
 try{
  globalThis.matchMedia=()=>({matches:false});
  assert.equal(trigger.find(),f.canopy);
  assert.equal(trigger.run().message,'The bell rings gently.');
  now=300;assert.equal(trigger.run(),null);
  assert.deepEqual(f.counts,{animated:1,audio:1});
  now=1900;assert.equal(trigger.run().message,'The bell rings gently.');
  globalThis.matchMedia=()=>({matches:true});
  now=3850;assert.equal(trigger.run().message,'The bell rings gently.');
  assert.deepEqual(f.counts,{animated:2,audio:3});
 }finally{if(original)globalThis.matchMedia=original;else delete globalThis.matchMedia;}
});

test('a missing chest, unrelated group or shrine outside the three peaks changes nothing',()=>{
 for(const zone of ['sannomine','mitsurugi','okusha']){
  const f=sanctuary(zone);if(zone==='sannomine')f.chest.removeFromParent();
  const order=f.canopy.children.map(o=>o.uuid);
  assert.deepEqual(f.build(),{builtIds:[]});
  assert.equal(f.colliders.length,0);
  assert.deepEqual(f.canopy.children.map(o=>o.uuid),order);
 }
});

test('the Ichinomine braid clears the original moving cylinder along each diagonal',()=>{
 const f=sanctuary('summit');f.build();
 const p=f.rope.getObjectByName('Suzu · bound cloth and tassel').geometry.attributes.position;
 const {height,radiusTop,radiusBottom}=f.rope.geometry.parameters;
 let samples=0;
 for(let i=0;i<p.count;i+=3){
  const y=(p.getY(i)+p.getY(i+2))*.5;
  if(y<-.18)continue;
  const r=Math.hypot(p.getX(i)+p.getX(i+2),p.getZ(i)+p.getZ(i+2))*.5;
  const cylinder=radiusBottom+(radiusTop-radiusBottom)*(.5+y/height);
  assert.ok(r>cylinder+.002);
  samples++;
 }
 assert.ok(samples>300);
});

test('the rear grove batches with its own stair, never a neighbouring sanctuary or a moving bell',()=>{
 const zones=['sannomine','ninomine'],fixtures=zones.map(sanctuary);
 const root=new THREE.Group(),retained=new Set();
 fixtures.forEach((f,i)=>{
  f.owner.position.set(44+48*i,0,-52);root.add(f.owner);
 });
 const map=new THREE.Texture();
 const materials={entryStoneMat:new THREE.MeshStandardMaterial(),vermilionMat:new THREE.MeshStandardMaterial(),
  blackNemakiMat:new THREE.MeshStandardMaterial(),architecturalSurfaceLibrary:{getMaps:()=>({map})}};
 const positions=terrainTriangles({cols:12,rows:10,xmin:10,zmin:-100,step:10},()=>false,()=>0);
 const surfaces={segments:[{a:[44,0,-43],b:[92,0,-43],width:3}]};
 refinePeakSanctuaries(root,materials,surfaces,positions,[],{});
 const sameSite=fixtures.map((f,i)=>{
  f.canopy.traverse(o=>retained.add(o));
  const approach=f.compound.getObjectByName('Haisho · granite stepsides and lamp trim');
  const trees=root.getObjectByName(zones[i]+' · rear woodland trunks and wayside cover');
  assert.equal(trees.material,approach.material);
  assert.notEqual(approach.material,f.canopy.getObjectByName('Haisho · roof, structure and offerings').material);
  return approach.material;
 });
 assert.notEqual(sameSite[0],sameSite[1]);
 const batched=batchStaticScene(root,retained);
 for(const material of sameSite)assert.equal(batched.meshes.filter(m=>m.material===material).length,1);
 for(const f of fixtures){
  assert.equal(f.rope.parent,f.canopy);
  assert.ok(f.rope.getObjectByName('Suzu · bound cloth and tassel'));
 }
});

test('Ninomine slope reuses the foliage budget and keeps the path, podium and view above the shrubs clear',()=>{
 const {owner,root}=sanctuary('ninomine');
 const dem=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
 const x=1039.792,z=-15.821,y=heightAt(dem,x,z);
 owner.position.set(x,y,z);owner.rotation.y=.7167205846141584;
 const positions=terrainTriangles({cols:8,rows:8,xmin:1010,zmin:-50,step:10},()=>true,(u,v)=>{
  const t=THREE.MathUtils.smoothstep(Math.hypot(x-u,z-v)/12,.7,1.3);
  return THREE.MathUtils.lerp(y,heightAt(dem,u,v),t)-.06;
 });
 const surfaces={segments:[{a:[1042.07,0,-3.739],b:[1042.127,0,-4.141],width:1.8}]};
 const materials={entryStoneMat:new THREE.MeshStandardMaterial(),vermilionMat:new THREE.MeshStandardMaterial(),
  blackNemakiMat:new THREE.MeshStandardMaterial()};
 const {ninomine}=refinePeakSanctuaries(root,materials,surfaces,positions,[],{});
 const grove=root.getObjectByName('ninomine · rear woodland');
 assert.equal(ninomine.plants,19);
 assert.equal(grove.count,28);
 const p=grove.geometry.attributes.position,inv=owner.matrixWorld.clone().invert();
 const pose=new THREE.Matrix4(),q=new THREE.Vector3();
 let tips=0,highest=-Infinity;
 for(let i=0;i<grove.count;i++){
  grove.getMatrixAt(i,pose);pose.premultiply(inv);
  if(q.setFromMatrixPosition(pose).z<1.5)continue;
  tips++;
  for(let j=0;j<p.count;j++){
   q.fromBufferAttribute(p,j).applyMatrix4(pose);
   assert.ok(Math.abs(q.x)>6.25,'leaves cross the court');
   highest=Math.max(highest,q.y);
  }
 }
 assert.equal(tips,6);
 assert.ok(highest>1&&highest<1.4,'the hillside should be visible below eye height');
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

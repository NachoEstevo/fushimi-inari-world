import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {refineEntranceObjects} from './entrance-refinements.mjs';
import {refineTemizuyaDetails} from './temizuya-details.mjs';
import {installPrecinctLife} from './precinct-life.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';

function fixture(t){
 const root=new THREE.Group(),g=new THREE.Group();
 g.position.set(-11.898,40.782,-14.041);g.rotation.y=-1.51;
 g.userData.zone='temizuya';root.add(g);
 const basin=new THREE.Mesh(new THREE.BoxGeometry(2.2,.86,1.25));
 basin.position.y=.65;basin.userData.interactable={title:'Temizuya'};
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.98));
 pool.rotation.x=-Math.PI/2;pool.position.y=1.09;g.add(basin,pool);
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
 try{refineEntranceObjects(g,{});refineTemizuyaDetails(g);}
 finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
 const legacy={interactables:[basin]},cups=g.children.filter(o=>o.userData.ladle);
 let time=0,sound=0;
 t.mock.method(performance,'now',()=>time);
 const life=installPrecinctLife(root,legacy,{water:()=>sound++});
 const camera=new THREE.PerspectiveCamera(54,1.9,.02,600);
 camera.position.copy(g.localToWorld(new THREE.Vector3(0,2.005,1.03)));
 camera.lookAt(g.localToWorld(new THREE.Vector3(0,1.17,.05)));
 camera.updateMatrixWorld(true);
 const tick=ms=>{time=ms;life.update(camera);};
 const effects=()=>g.children.filter(o=>o.name==='Temizu · ladle water');
 const pour=o=>o.userData.interactable.actions[0].run();
 return {root,g,legacy,cups,pool,camera,tick,pour,effects,sound:()=>sound};
}

test('either cup can be picked from the front and sides of the solid stone basin',t=>{
 const {g,cups,legacy,camera,tick,pour,sound}=fixture(t);
 const obstacles=new SpatialCollisionWorld();
 obstacles.addBox(g.position.x,g.position.z,1.2,.75,g.rotation.y,g.position.y,g.position.y+1.5,'temizuya_basin');
 const q=createProximityInteractions({targets:legacy.interactables,camera,obstacles});
 for(const aspect of [1364/720,390/844,844/390]){
  camera.aspect=aspect;camera.updateProjectionMatrix();
  for(const x of [0,-.54,.54,-1.3,1.3]){
   camera.position.copy(g.localToWorld(new THREE.Vector3(x,2.005,1.03)));
   for(const cup of cups){
    camera.lookAt(cup.getObjectByName('rolled-ladle-rim').getWorldPosition(new THREE.Vector3()));
    const at=q.find(true)?.userData.interactable;
    assert.equal(at?.actions[0],cup.userData.interactable.actions[0]);
    assert.match(at.prompt,cup.position.x<0?/dark handle/:/light handle/);
   }
  }
 }
 camera.lookAt(g.localToWorld(new THREE.Vector3(1.3,2,4)));
 assert.equal(q.find(true),null);
 tick(0);
 assert.match(pour(legacy.interactables[0]),/pouring/);
 assert.match(pour(cups[0]),/Returning/);assert.equal(sound(),1);
});

// Include the long flat part of the grip between its original corner
// vertices. A bounding box alone misses the crosswise bamboo support.
function samples(cup){
 const points=[];
 for(const mesh of cup.children){
  const p=mesh.geometry.attributes.position;
  mesh.updateMatrix();
  for(let i=0;i<p.count;i++){
   points.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrix));
  }
  if(mesh.geometry.parameters.depth!==.85)continue;
  for(let k=0;k<=128;k++){
   const z=.03+k*(.765-.03)/128;
   for(const x of [-.0175,.0175])points.push(new THREE.Vector3(x,-.0115,z));
  }
 }
 return points;
}

test('lift, dip, inward pour and return clear the rack, its centre spine, spout and visitor',t=>{
 const {cups,tick,pour}=fixture(t);
 const sets=cups.map(samples),point=new THREE.Vector3();
 for(const cup of cups)pour(cup);
 let clearance=1,head=1,front=0,dipped=0;
 for(let k=0;k<=367;k++){
  tick(k*1000/120);
  for(const [i,cup] of cups.entries()){
   for(const p of sets[i]){
    point.copy(p).applyQuaternion(cup.quaternion).add(cup.position);
    const {x,y,z}=point;
    front=Math.max(front,z);
    head=Math.min(head,Math.hypot(2.005-y,1.03-z));
    clearance=Math.min(clearance,
     Math.hypot(y-1.174,z-.496)-.036,Math.hypot(y-1.171,z+.068)-.028,
     Math.hypot(y-1.174,z+.42)-.036,Math.hypot(y-1.111,x)-.032,
     Math.hypot(y-1.111,Math.abs(x)-.94)-.032,
     Math.hypot(x-.68,y-1.22,Math.max(z+.169,0))-.04,
     (i?x:-x)-.15,z+.44);
    if(y<.96){
     dipped++;
     assert.ok(Math.abs(x)<.91&&z>0&&z<.425);
    }
   }
  }
 }
 assert.ok(dipped>100&&clearance>-.0001,'clearance '+clearance);
 assert.ok(front<.846&&head>.28,'front '+front+' head '+head);
});

test('level surface, falling jet and spreading rings are a bounded batch in the pavilion frame',t=>{
 const {cups,tick,pour,effects,pool}=fixture(t);
 pour(cups[1]);
 const [water]=effects(),{geometry}=water,{position,color}=geometry.attributes;
 assert.equal(water.castShadow,false);assert.ok(water.material.forceSinglePass);
 assert.ok(position.array.byteLength+color.array.byteLength+geometry.index.array.byteLength<11000);
 let peak=0,previous=1,spread=0;
 for(let ms=0;ms<=3120;ms+=5){
  tick(ms);
  const n=geometry.drawRange.count;
  assert.ok(n<=geometry.index.count);
  assert.equal(water.visible,n>0);
  peak=Math.max(peak,n);
  let high=0;
  for(let i=0;i<n;i++)high=Math.max(high,geometry.index.getX(i));
  assert.ok(high<position.count);
  for(let i=0;i<=high&&n;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
   // Bead tips can be submerged during impact. The jet itself
   // must fall entirely inside the open quarter of the rack.
   assert.ok(y>=pool.position.y-.01&&y<1.405);
   assert.ok(Math.abs(x)<.88&&Math.abs(z)<.465);
   if(y>1.04){
    assert.ok(Math.hypot(x,y-1.111)>.032);
    assert.ok(Math.hypot(z+.068,y-1.171)>.028);
    assert.ok(Math.hypot(z-.496,y-1.174)>.036);
   }
  }
  if(ms===1380){
   const lip=cups[1].getObjectByName('rolled-ladle-rim');
   const centre=lip.position.clone().applyQuaternion(cups[1].quaternion).add(cups[1].position);
   assert.ok(Math.abs(centre.y-position.getY(0)-.0603)<.001);
   for(let i=1;i<=high;i++)if(position.getY(i)>1.08)assert.equal(position.getY(i),position.getY(0));
  }
  if(ms===2020){
   let bottom=2;
   for(let i=0;i<=high;i++)bottom=Math.min(bottom,position.getY(i));
   assert.ok(Math.abs(bottom-pool.position.y)<.002);
  }
  if(ms>=2660&&ms<=2810&&n){
   const radius=Math.abs(position.getX(1)-position.getX(25))/2;
   if(radius>previous)spread++;
   previous=radius;
  }
 }
 assert.ok(spread>10&&peak>240);
});

test('the batch survives replay, finishes after a checkpoint jump and stays out of static geometry',t=>{
 const {root,g,legacy,cups,tick,pour,effects,sound,camera}=fixture(t);
 const retained=new Set();
 for(const item of legacy.interactables)item.traverse(child=>retained.add(child));
 batchStaticScene(root,retained);
 const homes=cups.map(o=>[o.position.clone(),o.quaternion.clone()]);
 for(let i=0;i<50;i++)tick(i*20);
 assert.equal(effects().length,0);
 const initial=g.children.length;
 let first;
 for(let cycle=1;cycle<=6;cycle++){
  const time=cycle*4000;
  tick(time);for(const cup of cups)pour(cup);
  tick(time+2000);assert.ok(effects().every(mesh=>mesh.visible));
  first??=effects();
  camera.position.set(800,91,-27);tick(time+3100);
  assert.equal(g.children.length,initial+2);
  for(const [i,o]of cups.entries()){
   assert.ok(o.position.equals(homes[i][0])&&o.quaternion.equals(homes[i][1]));
   assert.equal(effects()[i],first[i]);assert.equal(first[i].visible,false);
  }
 }
 assert.equal(sound(),12);
});

test('reduced motion identifies the cup with a still surface, without lifting or spilling',t=>{
 const {cups,tick,pour,effects}=fixture(t),o=cups[0];
 const home=o.position.clone(),q=o.quaternion.clone();
 const original=globalThis.document;
 globalThis.document={getElementById:id=>id==='arrival-reduced-menu'?{checked:true}:null};
 try{
  pour(o);tick(940);
  const [water]=effects();
  assert.ok(water.visible);
  const p=water.geometry.attributes.position;
  const positions=p.array.slice();
  tick(1930);
  assert.ok(o.position.equals(home)&&o.quaternion.equals(q));
  assert.deepEqual(p.array,positions);
  tick(3200);assert.equal(water.visible,false);
 }finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});

test('an aimed portrait pour stays on its own side without steering the camera',t=>{
 const {cups,g,camera,tick,pour}=fixture(t);
 camera.aspect=390/844;camera.updateProjectionMatrix();
 camera.position.copy(g.localToWorld(new THREE.Vector3(0,2.005,1.03)));
 for(const [i,cup] of cups.entries()){
  const t0=i*3500,side=i?1:-1;
  tick(t0);
  camera.lookAt(g.localToWorld(new THREE.Vector3(cup.position.x,1.186,.075)));
  camera.updateMatrixWorld(true);
  const view=camera.quaternion.clone(),lip=cup.getObjectByName('rolled-ladle-rim');
  pour(cup);
  for(let ms=10;ms<=3060;ms+=10){
   tick(t0+ms);
   const centre=lip.getWorldPosition(new THREE.Vector3());
   if(ms>=1620&&ms<2280)assert.ok(Math.abs(centre.clone().project(camera).x)<.68);
   const local=g.worldToLocal(centre);
   assert.ok(local.x*side>.25&&local.x*side<.72);
   const tip=new THREE.Vector3(0,0,.765).applyQuaternion(cup.quaternion).add(cup.position);
   assert.ok(tip.x*side<1.2&&tip.z<.84&&Math.hypot(tip.y-2.005,tip.z-1.03)>.28);
  }
  assert.ok(camera.quaternion.equals(view));
 }
});

test('the leading water falls from the old lip, with gravitational acceleration',t=>{
 const {cups,tick,pour,effects}=fixture(t),cup=cups[1];
 pour(cup);tick(1682);
 const n=new THREE.Vector3(0,1,0).applyQuaternion(cup.quaternion);
 const lip=cup.getObjectByName('rolled-ladle-rim').position.clone().applyQuaternion(cup.quaternion).add(cup.position);
 const height=lip.y-.117*Math.hypot(n.x,n.z)+.003*n.y;
 const g=effects()[0].geometry;
 for(const ms of [100,150,200]){
  tick(1682+ms);
  let y=Infinity;
  for(let i=0;i<g.drawRange.count;i++)y=Math.min(y,g.attributes.position.getY(g.index.getX(i)));
  const age=ms/1000,fall=.24*age+.5*9.81*age*age;
  assert.ok(Math.abs(y-(height-fall))<.001);
 }
});

test('centred portrait view keeps both simultaneous streams off the middle crossbar',t=>{
 const {cups,g,camera,tick,pour,effects}=fixture(t);
 camera.aspect=320/568;camera.updateProjectionMatrix();
 for(const cup of cups)pour(cup);
 let peak=0;
 for(let ms=1600;ms<2410;ms+=5){
  tick(ms);
  for(const [index,{geometry}] of effects().entries()){
   const side=index?1:-1,p=geometry.attributes.position;
   const lip=cups[index].getObjectByName('rolled-ladle-rim');
   const point=lip.getWorldPosition(new THREE.Vector3()).project(camera);
   if(ms>=1650&&ms<=2190)assert.ok(Math.abs(point.x)<1);
   for(let i=0;i<geometry.drawRange.count;i++){
    const j=geometry.index.getX(i),x=side*p.getX(j),y=p.getY(j),z=p.getZ(j);
    if(y<1.04)continue;
    peak++;
    assert.ok(x>0&&Math.hypot(x,y-1.111)>.032);
    assert.ok(Math.hypot(z+.068,y-1.171)>.028&&Math.hypot(z-.496,y-1.174)>.036);
   }
  }
 }
 assert.ok(peak>1000);
 assert.equal(g.children.filter(o=>o.userData.ladle).length,2);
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

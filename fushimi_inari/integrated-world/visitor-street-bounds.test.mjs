import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installKeihanStreetLife,STREET_PATROLS} from './keihan-street-life.mjs';

async function fitting(t){
 const camera=new THREE.PerspectiveCamera(55,16/9,.1,60);
 const root=new THREE.Group(),assembly={root,walkHeight:()=>0,surfaces:{height:()=>0},isWalkable:()=>true};
 const zones=[...STREET_PATROLS.map(([site])=>site),'hommachi-neighbor'];
 const routes=zones.map((zone,i)=>({zone,points:Array.from({length:54},(_,j)=>[1.46*(i-7),0,-4+j*.21])}));
 const counters=['senbei','soft-serve','grill','ina','yatai','otani'];
 const vendors=counters.map((kind,i)=>({kind,id:kind,x:(i-2.5)*2,y:0,z:8.45,yaw:0}));
 const life=installKeihanStreetLife(assembly,{plan:{routes,vendors,omitted:[]},loadAsset:async file=>{
  const b=readFileSync(new URL('../assets/models/visitors/'+file+'.glb',import.meta.url));
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }});
 t.after(()=>life.dispose());
 let clock=0;
 function step(){life.update(camera,clock+=.05);root.updateMatrixWorld(true);}
 camera.position.set(0,1.68,7);step();await life.ready;step();
 assert.equal(life.stats.loadErrors,0);
 assert.equal(life.stats.active,life.people.length);
 return {people:life.people,step,root};
}

test('street bounds contain every outfit throughout gait, greetings and counter reach',async t=>{
 const {people,step,root}=await fitting(t);
 const vertex=new THREE.Vector3(),seen=new Set();
 function check(){
  for(const p of people){
   let hull;
   p.model.traverseVisible(o=>{
    if(!o.isMesh)return;
    hull??=o.boundingSphere;
    assert.equal(o.boundingSphere,hull);
    assert.equal(o.frustumCulled,true);
    let largest=0;
    for(let i=0;i<o.geometry.attributes.position.count;i++){
     largest=Math.max(largest,o.getVertexPosition(i,vertex).distanceToSquared(hull.center));
    }
    assert.ok(largest<hull.radius**2,p.root.name+' · '+o.material.name);
   });
  }
 }
 for(let frame=0;frame<53;frame++){step();if(frame%13===0)check();}
 for(let turn=0;turn<3;turn++){
  for(const p of people){
   p.interaction.data.directAction();
   seen.add(p.interaction.gesture);
  }
  for(let frame=0;frame<48;frame++){step();if(frame===11||frame===19||frame===26)check();}
 }
 for(const gesture of ['bow','wave','incline','nod','tin'])assert.ok(seen.has(gesture));
 const order={phase:'preparing',progress:0};
 for(const p of people.filter(p=>p.root.userData.presentServing)){
  const spread=['senbei','soft-serve'].includes(p.state.kind);
  const stock=p.root.localToWorld(new THREE.Vector3(.58,1.04,.27));
  const serving=new THREE.Group();root.add(serving);
  serving.position.copy(p.root.localToWorld(new THREE.Vector3(spread?.61:0,.96,.51)));
  assert.ok(p.root.userData.presentServing(order,serving,stock.toArray()));
 }
 for(let frame=0;frame<=31;frame++){
  order.progress=frame/31;step();
  if(frame===6||frame===16||frame===24||frame===31)check();
 }
});

test('an outfit crossing either screen edge stays whole and has an independent sun pass',async t=>{
 const {people}=await fitting(t);
 const view=new THREE.PerspectiveCamera(56,1.63,.09,100);
 const sun=new THREE.OrthographicCamera(-2,2,2,-2,.1,100);
 const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4();
 function count(p,camera){
  camera.updateMatrixWorld(true);
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  let visible=0,total=0;
  p.model.traverseVisible(o=>{
   if(!o.isMesh)return;
   if(camera===sun)assert.ok(o.castShadow);
   if(frustum.intersectsObject(o))visible++;
   total++;
  });
  return [visible,total];
 }
 for(const p of people){
  const {x,y,z}=p.root.position;
  for(const side of [-1,1]){
   view.position.set(x+side*4/view.projectionMatrix.elements[0],y+1,z+4);
   const [shown,total]=count(p,view);
   assert.ok(total>=4&&shown===total);
  }
  view.position.set(x,y+1,z-4);
  assert.equal(count(p,view)[0],0);
  sun.position.set(x+6,y+7,z-4);sun.lookAt(x,y+1,z);
  const [shadow,total]=count(p,sun);assert.equal(shadow,total);
 }
});

test('the merchants share tailored geometry but only the pedestrian in a cardigan needs a raised strap',async t=>{
 const {people}=await fitting(t);
 const part=(id,material)=>{
  let piece;
  const person=people.find(p=>(p.state.kind??p.state.route.zone)===id);
  person.model.traverseVisible(o=>{if(o.material?.name===material)piece=o;});
  return piece;
 };
 for(const name of ['Clothes','Hair']){
  const tea=part('otani',name),seller=part('senbei',name);
  assert.equal(tea.geometry,seller.geometry);
  assert.notEqual(tea.material,seller.material);
  assert.equal(tea.material.map,seller.material.map);
 }
 const plain=part('east-food-street','Satchel'),raised=part('hommachi-neighbor','Satchel');
 assert.equal(plain.material,raised.material);
 const a=plain.geometry.attributes.position,b=raised.geometry.attributes.position;
 let changed=0;
 for(let i=0;i<a.count;i++){
  if(a.getZ(i)===b.getZ(i))continue;
  assert.ok(a.getY(i)>1.47&&a.getZ(i)>.06&&b.getZ(i)-a.getZ(i)>.018);
  changed++;
 }
 assert.ok(changed>0&&changed<a.count*.25);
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

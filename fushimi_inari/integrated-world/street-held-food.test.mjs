import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {appendStreetFood} from './keihan-street-food.mjs';
import {createStreetHeldFood} from './street-held-food.mjs';

test('replacing a snack during a bite restores Eat; blocked views pause consumption and disposal borrows GPU resources',()=>{
 const nodes=[],listeners=new Map(),doc={body:{append(){}},defaultView:{addEventListener:(t,f)=>listeners.set(t,f),removeEventListener:t=>listeners.delete(t)},createElement(tag){const n={tag,hidden:false,disabled:false,append(){},remove(){},blur(){}};nodes.push(n);return n;}};
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),geometry=new THREE.BoxGeometry(.1,.1,.1),material=new THREE.MeshStandardMaterial();let disposed=0;
 geometry.addEventListener('dispose',()=>disposed++);material.addEventListener('dispose',()=>disposed++);
 const commerce={createServing(){const group=new THREE.Group();group.add(new THREE.Mesh(geometry,material));return group;}};
 const food=createStreetHeldFood({scene,camera,commerce,document:doc}),eat=nodes.find(n=>n.textContent==='Eat');
 assert.equal(food.collect({kind:'soft-serve',itemId:'tofu'}),true);assert.equal(food.eat(),true);assert.equal(eat.disabled,true);
 food.update(.1);assert.equal(food.collect({kind:'senbei',itemId:'fox-senbei'}),true);assert.equal(eat.disabled,false);assert.equal(food.stats.eating,false);
 assert.equal(food.eat(),true);for(let i=0;i<20;i++)food.update(.1,{blocked:true});assert.equal(food.stats.bites,2);assert.equal(food.group.visible,false);
 for(let i=0;i<12;i++)food.update(.1);assert.equal(food.stats.bites,1);assert.equal(eat.disabled,false);
 food.eat();for(let i=0;i<12;i++)food.update(.1);assert.equal(food.stats.carrying,false);assert.equal(food.group.visible,false);
 food.dispose();food.dispose();assert.equal(scene.children.length,0);assert.equal(listeners.size,0);assert.equal(disposed,0);geometry.dispose();material.dispose();
});


test('a failing consumption listener cannot count another bite or leave the animation busy',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();let notices=0;
 const food=createStreetHeldFood({scene,camera,document:null,commerce:{createServing(){return new THREE.Group();}},onConsume(){notices++;throw Error('listener');}});
 food.collect({kind:'senbei',itemId:'fox-senbei'});food.eat();
 for(let i=0;i<15;i++)try{food.update(.1);}catch(error){assert.equal(error.message,'listener');}
 assert.equal(notices,1);assert.equal(food.stats.bites,1);assert.equal(food.stats.eating,false);food.dispose();
});


test('all servings fit above narrow phone prompts without covering the thumb pad',()=>{
 const camera=new THREE.PerspectiveCamera(45,1,.2,12000),scene=new THREE.Scene();
 const material=new THREE.MeshBasicMaterial(),items=[];
 const commerce={createServing(kind,itemId){
  const model=new THREE.Group();
  appendStreetFood({put:g=>model.add(new THREE.Mesh(g,material))},kind,itemId,{packaged:true});
  items.push({kind,itemId});return model;
 }};
 const food=createStreetHeldFood({scene,camera,commerce,document:null});
 const point=new THREE.Vector3();
 for(const [w,h] of [[320,568],[390,844],[540,720],[844,390],[1364,720]]){
  camera.aspect=w/h;camera.updateProjectionMatrix();
  for(const item of items){
   food.collect(item);food.update(0);
   for(const raised of [false,true]){
    if(raised){food.eat();for(let i=0;i<11;i++)food.update(.05);}
    scene.updateMatrixWorld(true);
    food.group.traverseVisible(o=>{
     if(!o.isMesh)return;
     const p=o.geometry.attributes.position;
     for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(camera);
      assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<1&&Math.abs(point.z)<1,item.kind+' in frame');
      if(!raised&&w<h)assert.ok(point.y>-.40&&point.y<.60&&point.x>0,item.kind+' above touch actions');
     }
    });
   }
  }
 }
 food.group.traverse(o=>o.geometry?.dispose());food.dispose();material.dispose();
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

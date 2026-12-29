import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Group,Mesh,BoxGeometry,MeshBasicMaterial,PerspectiveCamera} from 'three';
import {createZenHeldDrink} from './zen-held-drink.mjs';

test('each selected product is held, sips pause through UI and background time cannot finish a drink',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),events=[],drink=createZenHeldDrink({scene,camera,document:null,onConsume:event=>events.push(event)});
 assert.equal(drink.sip(),false);assert.equal(drink.preparationRoots.length,8);
 for(const productId of ['green-tea','water','coffee','citrus','hojicha','sports','milk-tea','corn-soup']){
  drink.collect({productId});assert.equal(drink.stats.productId,productId);assert.equal(drink.group.children.filter(c=>c.visible).length,1);assert.equal(drink.group.children.find(c=>c.visible).userData.productId,productId);
 }
 for(let i=0;i<3;i++){
  assert.equal(drink.sip(),true);assert.equal(drink.sip(),false);drink.update(2,{blocked:true});assert.equal(drink.stats.sips,3-i);
  drink.update(NaN);drink.update(30);assert.equal(drink.stats.sipping,true);assert.equal(drink.stats.sips,3-i);
  for(let j=0;j<14;j++)drink.update(.1);assert.equal(drink.stats.sips,2-i);
 }
 assert.equal(events.length,3);assert.equal(events[2].remaining,0);assert.equal(drink.sip(),false);drink.stow();assert.equal(drink.stats.visible,false);drink.dispose();assert.equal(scene.children.length,0);drink.dispose();
});

test('handed drinks reuse commerce resources, reset on replacement and never dispose borrowed geometry',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),geo=new BoxGeometry(),mat=new MeshBasicMaterial();let disposed=0;
 geo.addEventListener('dispose',()=>disposed++);mat.addEventListener('dispose',()=>disposed++);
 const commerce={createDrink(id){const model=new Group();model.userData.productId=id;model.add(new Mesh(geo,mat));return model;}};
 const drink=createZenHeldDrink({scene,camera,commerce,document:null});drink.collect({productId:'coffee'});drink.sip();drink.update(.1);drink.collect({productId:'water'});
 assert.equal(drink.stats.sipping,false);assert.equal(drink.stats.sips,3);drink.dispose();drink.dispose();assert.equal(disposed,0);assert.equal(scene.children.length,0);geo.dispose();mat.dispose();
});


test('the drink silhouette stays inside the default 45 degree view and clear of the near plane',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(45,16/9,.2,12000),drink=createZenHeldDrink({scene,camera,document:null});
 for(const aspect of [16/9,320/568,390/844,540/720])for(const productId of ['green-tea','water','coffee','citrus','hojicha','sports','milk-tea','corn-soup']){
  camera.aspect=aspect;camera.updateProjectionMatrix();
  drink.collect({productId});drink.update(0);camera.updateMatrixWorld(true);
  for(const raised of [false,true]){
   if(raised){drink.sip();for(let i=0;i<14;i++)drink.update(.05);}
   scene.updateMatrixWorld(true);
   drink.group.traverseVisible(object=>{
    if(!object.isMesh)return;
    const position=object.geometry.attributes.position,point=object.position.clone();
    for(let i=0;i<position.count;i++){
     point.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld).project(camera);
     assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<1&&Math.abs(point.z)<1,productId+' remains clickable in frame');
     if(!raised&&aspect<1)assert.ok(point.y>-.40&&point.y<.60&&point.x>0,productId+' above touch actions');
    }
   });
  }
 }drink.dispose();
});

test('opening precedes the first completed sip, pauses with overlays and resets for a new vessel',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),events=[],progress=[];
 const commerce={createDrink(id){const model=new Group();model.userData.setOpenProgress=v=>progress.push([id,v]);return model;}};
 const drink=createZenHeldDrink({scene,camera,commerce,document:null,onOpen:e=>events.push(['open',e]),onConsume:e=>events.push(['sip',e])});
 drink.collect({productId:'coffee'});drink.sip();for(let i=0;i<3;i++)drink.update(.1);assert.equal(events.length,0);drink.update(30,{blocked:true});assert.equal(events.length,0);
 drink.update(.1);assert.equal(events[0][0],'open');assert.equal(events[0][1].kind,'can');assert.equal(drink.stats.sips,3);for(let i=0;i<10;i++)drink.update(.1);
 assert.equal(events[1][0],'sip');drink.sip();for(let i=0;i<14;i++)drink.update(.1);assert.equal(events.filter(e=>e[0]==='open').length,1);
 drink.collect({productId:'water'});assert.equal(drink.stats.opened,false);assert.deepEqual(progress.at(-1),['water',0]);drink.sip();drink.update(.1);drink.stow();for(let i=0;i<20;i++)drink.update(.1);assert.equal(events.filter(e=>e[0]==='open').length,1);drink.dispose();
});

test('the carried bottle settles after walking and reduced motion keeps the opening and consumption events',()=>{
 const camera=new PerspectiveCamera(45,390/844,.2,12000),scene=new Scene(),events=[];
 const motion={matches:false},doc={defaultView:{matchMedia:()=>motion,addEventListener(){},removeEventListener(){}},createElement:()=>null};
 const drink=createZenHeldDrink({scene,camera,document:doc,commerce:{createDrink(){return new Group();}},
  onOpen:()=>events.push('open'),onConsume:()=>events.push('consume')});
 drink.collect({productId:'water'});drink.update(0);
 const depth=drink.group.position.z;
 for(let i=0;i<20;i++)drink.update(.02);
 const rest=drink.group.position.clone(),turn=drink.group.quaternion.clone();
 assert.ok(rest.z>depth);
 for(let i=0;i<22;i++){camera.position.x+=.025;drink.update(.02);}
 assert.ok(drink.group.quaternion.angleTo(turn)>.002);
 for(let i=0;i<80;i++)drink.update(.02);
 assert.ok(drink.group.position.clone().sub(camera.position).distanceTo(rest)<1e-6);
 motion.matches=true;drink.collect({productId:'water'});drink.sip();
 for(let i=0;i<70;i++){
  camera.position.x-=.025;drink.update(.02);
  assert.ok(drink.group.position.clone().sub(camera.position).distanceTo(rest)<1e-6);
  assert.ok(drink.group.quaternion.angleTo(turn)<1e-6);
 }
 assert.deepEqual(events,['open','consume']);drink.dispose();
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

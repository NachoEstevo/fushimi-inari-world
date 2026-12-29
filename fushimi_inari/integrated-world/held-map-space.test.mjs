import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,MeshBasicMaterial,PerspectiveCamera,Scene,Vector3} from 'three';
import {createZenHeldDrink} from './zen-held-drink.mjs';
import {createStreetHeldFood} from './street-held-food.mjs';
import {appendStreetFood} from './keihan-street-food.mjs';

function windowWithMap(t){
 const scene=new Scene(),camera=new PerspectiveCamera(45,4/3,.2,12000),motion={matches:false};
 const resize=new Set(),material=new MeshBasicMaterial();
 const view={
  matchMedia:()=>motion,
  addEventListener(key,cb){if(key==='resize')resize.add(cb);},
  removeEventListener(key,cb){if(key==='resize')resize.delete(cb);}
 };
 let rect;
 const map={hidden:false,reads:0,parentElement:{getBoundingClientRect(){map.reads++;return map.hidden?{...rect,left:rect.left+167,width:83}:rect;}}};
 const panel={getBoundingClientRect:()=>({left:view.innerWidth-175})};
 const doc={defaultView:view,body:{append(){}},createElement:()=>({append(){},remove(){}}),getElementById:id=>id==='nav-content'?map:panel};
 const food=createStreetHeldFood({scene,camera,document:doc,commerce:{createServing(kind,id){
  const model=new Group();
  appendStreetFood({put:g=>model.add(new Mesh(g,material))},kind,id,{packaged:true});return model;
 }}});
 const drink=createZenHeldDrink({scene,camera,document:doc});
 function size(w,h,inset=20){
  view.innerWidth=w;view.innerHeight=h;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  const top=w<560?67:h-257;
  const width=w>=560&&w<=650?Math.min(250,w-2*inset-272):250;
  rect={left:w-inset-width,top,bottom:top+239,width};
  for(const cb of resize)cb();
  return rect;
 }
 t.after(()=>{
  food.group.traverse(o=>o.geometry?.dispose());
  food.dispose();drink.dispose();material.dispose();
  assert.equal(resize.size,0);
 });
 return {scene,camera,map,motion,size,food,drink};
}

test('the pocket follows the map smoothly, with one layout read on expansion or resize',t=>{
 const {drink,size,map,motion,scene,camera}=windowWithMap(t);
 size(1024,768);map.hidden=true;
 drink.collect({productId:'water'});
 for(let i=0;i<40;i++)drink.update(1/60);
 const p=drink.group.position,start=p.clone();
 assert.equal(map.reads,1);
 scene.updateMatrixWorld(true);
 const vertex=new Vector3();
 drink.group.traverseVisible(o=>{
  if(!o.isMesh)return;
  const attr=o.geometry.attributes.position;
  for(let i=0;i<attr.count;i++){
   vertex.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld).project(camera);
   assert.ok((vertex.x+1)*512<1024-175,'clear of the buttons when collapsed');
  }
 });
 map.hidden=false;drink.update(1/60);
 assert.ok(start.distanceTo(p)<.006&&p.x<start.x);
 for(let i=0;i<25;i++)drink.update(1/60);
 const inset=(start.clone().project(camera).x-p.clone().project(camera).x)*512;
 assert.ok(inset>70,'moves at least 70 px inward from the pocket controls');
 assert.equal(map.reads,2);
 const settled=p.clone();
 size(831,551);drink.update(1/60);
 assert.ok(p.distanceTo(settled)<.006);assert.equal(map.reads,3);
 size(1024,768);motion.matches=true;
 drink.update(1/60);assert.ok(p.distanceTo(settled)<1e-7);
 map.hidden=true;drink.update(1/60);assert.ok(p.distanceTo(start)<1e-7);
});

test('a drink, senbei and tall cone stay clear of the expanded map and inside the viewport',t=>{
 const {scene,camera,food,drink,size}=windowWithMap(t),v=new Vector3();
 for(const [w,h,inset]of [[320,568,10],[568,320,47],[844,390,47],[768,1024,12],[830,550,12],[831,551,12],[1024,768],[1280,720],[1440,900]]){
  const r=size(w,h,inset);
  for(const item of [{productId:'water'},{kind:'senbei',itemId:'fox-senbei'},{kind:'ina',itemId:'matcha'}]){
   const actor=item.productId?drink:food;
   assert.ok(actor.collect(item));
   for(let i=0;i<10;i++)actor.update(.05);
   for(let step=0;step<=14;step++){
    if(step===1)assert.ok(item.productId?drink.sip():food.eat());
    actor.update((item.productId?.70:.55)/14);
    scene.updateMatrixWorld(true);
    let count=0;
    actor.group.traverseVisible(o=>{
     if(!o.isMesh)return;
     const attr=o.geometry.attributes.position;
     for(let i=0;i<attr.count;i++){
      v.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld).project(camera);
      const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
      assert.ok(x>0&&x<w&&y>0&&y<h,'visible in frame');
      assert.ok(x<r.left||y<r.top||y>r.bottom,'away from the map');
      count++;
     }
    });
    assert.ok(count>0);
   }
   actor.stow();
  }
 }
});

test('only opening the map while carrying a serving reveals it, and the second tap cancels',t=>{
 const {food,size,map,motion}=windowWithMap(t);
 size(568,320,47);
 const animations=[];
 map.parentElement.animate=(frames,options)=>{
  const animation={frames,duration:options.duration,cancel(){this.cancelled=true;}};
  animations.push(animation);return animation;
 };
 assert.ok(food.collect({kind:'ina',itemId:'matcha'}));
 const setOpen=open=>{map.hidden=!open;food.update(.016);};
 setOpen(true);
 assert.equal(animations.length,0,'do not hide a map that is already open');
 setOpen(false);setOpen(true);setOpen(true);
 assert.equal(animations.length,1);
 assert.equal(animations[0].duration,240);
 setOpen(false);
 assert.ok(animations[0].cancelled);
 setOpen(true);
 assert.equal(animations.length,2);
 setOpen(false);motion.matches=true;
 setOpen(true);
 assert.equal(animations.length,2,'respect reduced motion');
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

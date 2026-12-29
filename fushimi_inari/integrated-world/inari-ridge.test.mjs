import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';

const skip=!['180','186','187'].includes(THREE.REVISION);
const read=()=>JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
test('the eastward profiles follow the terrain, fade at both edges and fit one small draw',{skip},async()=>{
 const {ridgeProfiles}=await import('./inari-ridge.mjs');
 const t=read();
 assert.equal(ridgeProfiles({...t,cols:5}),null);
 const g=ridgeProfiles(t);
 assert.ok(g.index.count/3<=4000);
 const {position:p,ridge:layers}=g.attributes;
 assert.equal(layers.count,p.count);
 const slices=new Set();
 for(let i=1;i<p.count;i+=2){
  const x=p.getX(i),z=p.getZ(i);
  const h=heightAt(t,x,z);
  slices.add(x);
  assert.ok(p.getY(i)>=h-.001&&p.getY(i)<h+14);
  assert.ok(p.getY(i)>p.getY(i-1));
  assert.ok(layers.getZ(i)>=0&&layers.getZ(i)<=1);
  if(z===t.zmin)assert.equal(layers.getZ(i),0);
 }
 const order=[...slices];
 assert.equal(order.length,8);
 assert.deepEqual(order,[...order].sort((a,b)=>b-a));
 g.dispose();
});

test('the ridge shares one isolated target, respects the viewing direction and invalidates stationary shots',{skip},async()=>{
 const {createInariRidge}=await import('./inari-ridge.mjs');
 const {createCityHorizonPass}=await import('./city-horizon-pass.mjs');
 const camera=new THREE.PerspectiveCamera(58,16/9,.05,150);
 camera.position.set(-157,35,32);camera.lookAt(0,45,32);
 const root=new THREE.Group(),worldScene=new THREE.Scene();
 worldScene.add(root);worldScene.fog=new THREE.Fog('#ddeeff',97.5,142.5);root.visible=false;
 const ridge=createInariRidge(camera,read());
 const targets=new Set();
 let bound=null,count=0;
 const renderer={
  autoClear:true,getClearColor:x=>x,getViewport:x=>x,getScissor:x=>x,
  getDrawingBufferSize:x=>x.set(2840,1720),getRenderTarget:()=>bound,
  getScissorTest:()=>false,getClearAlpha:()=>1,getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
  setRenderTarget:t=>{bound=t;},setClearColor(){},setScissor(){},setScissorTest(){},setViewport(){},clear(){},
  render(s,c){
   assert.notEqual(s,worldScene);
   assert.equal(s.children.length,2);
   assert.ok(c.far>=1550);
   assert.notEqual(root.visible,ridge.mesh.visible);
   targets.add(bound);count++;
  }
 };
 const pass=createCityHorizonPass({renderer,worldScene,root,camera,ridge});
 try{
  pass.render();assert.equal(count,1);assert.equal(bound,null);
  assert.ok(pass.stats.width*pass.stats.height<=262144);
  ridge.update();pass.render();assert.equal(count,1);
  ridge.set('day','aozora');pass.render();assert.equal(count,2);
  camera.lookAt(-237,35,32);pass.render();
  assert.equal(count,2);assert.equal(pass.stats.active,false);
  camera.position.set(180,57,-2);ridge.update();pass.render();
  assert.equal(count,2);assert.equal(ridge.mesh.visible,false);
  root.visible=true;camera.position.set(801,165,-215);ridge.update();pass.render();
  assert.equal(count,3);assert.equal(targets.size,1);
  assert.equal(camera.far,150);
 }finally{pass.dispose();ridge.dispose();}
 assert.equal(root.parent,worldScene);
 assert.equal(ridge.mesh.parent,null);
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

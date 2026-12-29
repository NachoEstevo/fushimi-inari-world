import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {merchantDisplay,lacquerTray} from './keihan-merchant-display.mjs';
import {printBounds} from './keihan-merchant-print.mjs';
import {merchandiseBay} from './keihan-urasando-display.mjs';
import {gyoza,inariSushi,nigiri} from './counter-food.mjs';

const display=()=>merchantDisplay([0,0],[0,1],0);
function bay(kind){
 const d=display();
 merchandiseBay(d,2.6,kind,0);
 return new THREE.Mesh(d.finish());
}

test('a front-sided street view sees each toasted face before the rear shelf',()=>{
 const counter=bay('senbei'),step=(2.6-.21-.18)/6;
 const ray=new THREE.Raycaster(new THREE.Vector3(0,.944,0),new THREE.Vector3(0,0,-1),0,.32);
 for(let i=0;i<6;i++){
  ray.ray.origin.x=step*(i-2.5);
  const hit=ray.intersectObject(counter)[0];
  assert.ok(hit&&hit.distance>.12&&hit.distance<.24);
  assert.ok(hit.face.normal.z>.6);
 }
});

test('gyoza, nigiri and tofu pockets have visible sides all the way down to the tray',()=>{
 const v=new THREE.Vector3();
 for(const [draw,...args] of [[gyoza],[nigiri,1],[inariSushi,.065,1]]){
  const d=display();draw(d,0,0,0,...args);
  const mesh=new THREE.Mesh(d.finish());
  mesh.geometry.computeBoundingBox();
  assert.equal(mesh.geometry.boundingBox.min.y,0);
  for(const side of [-1,1]){
   const ray=new THREE.Raycaster(v.set(side*.2,.035,0),new THREE.Vector3(-side,0,0),0,.2);
   const hit=ray.intersectObject(mesh)[0];
   assert.ok(hit&&side*hit.face.normal.x>.5);
  }
 }
});

test('round dishes carry a single continuous print across seams and alternate rotations',()=>{
 for(const id of ['broth','teaFoam','riceBowl']){
  const d=display();lacquerTray(d,0,.8,0,1.1,3,'#fef1de','#92b465',id);
  const geometry=d.finish(),{position:p,uv,normal}=geometry.attributes;
  const [l,b,r,t]=printBounds(id),texels=new Map(),top=[];
  for(let i=0;i<p.count;i++){
   if(p.getY(i)<.92||normal.getY(i)<.99)continue;
   const u=uv.getX(i),v=uv.getY(i),key=p.getX(i)+'/'+p.getZ(i);
   assert.ok(u>l-1e-7&&u<r+1e-7&&v>b-1e-7&&v<t+1e-7);
   if(texels.has(key))assert.deepEqual(texels.get(key),[u,v]);
   texels.set(key,[u,v]);
   if(p.getZ(i)>.078&&Math.abs(p.getX(i)*3/1.1-Math.round(p.getX(i)*3/1.1))<1e-5)top.push(u);
  }
  assert.equal(texels.size,24);
  assert.equal(new Set(top).size,3);
 }
});

test('counter stock stays inside the recess in one finite opaque geometry',()=>{
 for(const kind of ['senbei','sweets','griddle','strawberries','mochi','bowls','torii','offerings']){
  const geometry=bay(kind).geometry,{position:p,normal,uv}=geometry.attributes;
  assert.equal(geometry.groups.length,0);
  assert.ok(p.count/3<660,kind);
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs(p.getX(i))<=1.301&&p.getY(i)>=0&&p.getY(i)<=2.631,kind);
   if(p.getY(i)<1.4)assert.ok(p.getZ(i)<=0,kind);
   assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99,kind);
   assert.ok(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1,kind);
  }
 }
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

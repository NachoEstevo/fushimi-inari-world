import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {foodFront} from './keihan-merchant-food.mjs';
import {printBounds,teaCurtain} from './keihan-merchant-print.mjs';
import {dessertCounter,coaster} from './keihan-dessert-counter.mjs';
import {dangoCounter,sauceBottles} from './keihan-grill-counter.mjs';

function fixtures(draw,width){
 const d=merchantDisplay([0,0],[0,1],0);
 draw(d,width);
 return new THREE.Mesh(d.finish());
}

test('the ice cream shop has a backed staff opening and a readable pair of printed cup stacks',()=>{
 const width=4.32,center=width/2-.94;
 const mesh=fixtures(dessertCounter,width);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,0,-1));
 function sample(x,y,id){
  ray.ray.origin.set(x,y,0);
  const hit=ray.intersectObject(mesh)[0];
  assert.ok(hit,id);
  const [u,v,s,t]=printBounds(id);
  assert.ok(hit.uv.x>u&&hit.uv.x<s&&hit.uv.y>v&&hit.uv.y<t,id);
  return hit.distance;
 }
 assert.ok(sample(0,1.47,'screen')>1.33,'the staff strip remains open');
 assert.ok(sample(center-.0185,1.671,'teaCup')>1);
 assert.ok(sample(center+.1425,1.671,'soyCup')>1);
 assert.ok(sample(center+.08,1.85,'tile')>1.34);
});

test('the two flavours rest on coloured coasters at the same height',()=>{
 const matcha=coaster('matcha'),tofu=coaster('tofu');
 assert.notDeepEqual(matcha.attributes.color.array,tofu.attributes.color.array);
 for(const g of [matcha,tofu]){
  g.computeBoundingBox();assert.equal(g.boundingBox.min.y,0);
  assert.ok(g.index.count/3<90);
  const ray=new THREE.Raycaster(new THREE.Vector3(.013,.18,.01),new THREE.Vector3(0,-1,0));
  const hits=ray.intersectObject(new THREE.Mesh(g));
  assert.equal(hits.length,1);
  assert.ok(Math.abs(hits[0].point.y-.016)<1e-6);
 }
});

test('the grates support the existing skewers, and each condiment faces the customer',()=>{
 const w=3.43,grates=fixtures(dangoCounter,w);
 for(const x of [w*.18,-w*.17]){
  const ray=new THREE.Raycaster(new THREE.Vector3(x,1.18,-.43),new THREE.Vector3(0,-1,0),0,.13);
  const hit=ray.intersectObject(grates)[0];
  assert.ok(hit&&Math.abs(hit.point.y-1.111)<1e-6);
 }
 const labels=[];
 sauceBottles({cylinder(){},put(g,key){
  assert.equal(key,'print');
  labels.push(new THREE.Mesh(g));
 }},w,1.02);
 const regions=new Set();
 for(let i=0;i<3;i++){
  const ray=new THREE.Raycaster(new THREE.Vector3(w-.27-i*.09,1.085,0),new THREE.Vector3(0,0,1));
  const hit=ray.intersectObjects(labels)[0];
  assert.ok(hit&&hit.distance<.332);
  assert.ok(hit.uv.x>.95&&hit.uv.x<1&&hit.uv.y>.13&&hit.uv.y<.5);
  regions.add(hit.uv.y);
 }
 assert.equal(regions.size,3);
});


test('folded noren preserve each print through the crease in the original four triangles per panel',()=>{
 const d=merchantDisplay([0,0],[0,1],0);
 d.noren(0,2,-.3,2,.54,5,'#f6e4ca');
 const {position,uv}=d.finish().attributes;
 assert.equal(position.count,5*4*3);
 const [u,,v]=printBounds('linen');
 for(let i=0;i<position.count;i+=12){
  assert.ok(Math.abs(uv.getX(i)-u)<1e-6&&Math.abs(uv.getX(i+7)-v)<1e-6);
  for(const [a,b]of [[i+1,i+6],[i+2,i+10]]){
   assert.equal(uv.getX(a),uv.getX(b));
   assert.equal(uv.getY(a),uv.getY(b));
   assert.deepEqual(new THREE.Vector3().fromBufferAttribute(position,a),new THREE.Vector3().fromBufferAttribute(position,b));
  }
  assert.ok(position.getZ(i+1)>position.getZ(i)&&position.getZ(i+1)>position.getZ(i+7));
 }
});

test('the four drops share one inscription and are hung from the Kyōzuan ceiling',()=>{
 const mesh=fixtures((d,w)=>foodFront(d,w,'soft-serve'),4.32);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,0,-1));
 function sample(x,y){
  ray.ray.origin.set(x,y,0);
  const hit=ray.intersectObject(mesh)[0];
  assert.ok(hit&&Math.abs(hit.distance-.818)<.04,'expected serving window detail at '+[x,y]);
  return hit;
 }
 for(const side of [-1,1])for(const y of [2.244,2.27,2.45,2.572]){
  sample(side*.7185,y);
 }
 assert.equal(new Set(teaCurtain).size,4);
 for(let i=0;i<4;i++){
  const [u,,v]=printBounds(teaCurtain[i]);
  const x=((i+.5)/4-.5)*1.391;
  const hit=sample(x,2.061);
  assert.ok(Math.abs((hit.uv.x-u)/(v-u)-.5)<.005);
  assert.ok(sample(x,2.236).distance<hit.distance,'bar overlaps the hem');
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

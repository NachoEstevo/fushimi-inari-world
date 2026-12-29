import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {printBounds} from './keihan-merchant-print.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {signArt} from './keihan-sign-layout.mjs';
import {mapShopLight,installEveningStreet} from './evening-street.mjs';
import {shopPrints,windowBox,letteringBox} from './evening-shop-print.mjs';
import {indexStaticTriangles,packStaticVectors} from './static-vertex-index.mjs';

const litAt=(uv,i)=>uv.getY(i)<.13||Math.abs(uv.getX(i)-.938)>.0001;
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,`${a} versus ${b}`);
function row(){
 const d=merchantDisplay([-254,-85],[.6,.8],32);
 for(let i=0;i<64;i++)d.panel(i*1.8,4,.12,1.3,1.22,'window');
 d.panel(1,1,.15,2.22,.45,'blinds'); // ventilation, not a room
 d.panel(3,1,.15,1.7,1.45,'board');
 d.panel(4,2,.25,2.4,.56,'ramen');
 d.panel(6,1.1,.21,.281,.295,'lantern');
 return d.finish();
}

test('lettering is inset, and eight rooms occupy a separate strip of the same texture',()=>{
 const rooms=Array.from({length:8},(_,i)=>windowBox(i));
 for(const [i,[u,v,s,t]]of rooms.entries()){
  assert.ok(u>0&&u<s&&s<1&&v>0&&v<t);
  if(i)assert.ok(rooms[i-1][2]<u);
 }
 for(const id of shopPrints){
  const [u,v,s,t]=letteringBox(id);
  assert.ok(u>0&&u<s&&s<1&&t<1&&v<t&&v>rooms[0][3]);
 }
});

test('shop windows stay coherent on both triangles, also across normalized sector merges',()=>{
 const regular=row(),packed=row();
 // Avoid +0/-0 or rounding differences in the two derived face normals.
 const {normal}=packed.attributes;
 for(let i=0;i<normal.count;i++)normal.setXYZ(i,.6,0,.8);
 indexStaticTriangles(packed);packStaticVectors(packed);
 assert.ok(packed.index&&packed.attributes.uv.normalized);
 const originals=[regular,packed].map(g=>g.attributes.uv.array.slice());
 const proposals=[];
 const faces=mapShopLight(new THREE.Mesh(regular),false,proposals);
 assert.equal(faces,mapShopLight(new THREE.Mesh(packed)));
 assert.ok(faces>34&&faces<106);
 const a=regular.attributes.uv1,b=packed.attributes.uv1;
 assert.ok(a.normalized&&a.array instanceof Uint16Array);
 for(let i=0;i<a.count;i++){
  const j=packed.index.getX(i);
  near(a.getX(i),b.getX(j));near(a.getY(i),b.getY(j));
  if(i%6)assert.equal(litAt(a,i),litAt(a,i-i%6));
 }
 for(const i of [384,390])assert.ok(!litAt(a,i));
 for(const i of [396,402])assert.ok(litAt(a,i));
 assert.deepEqual(regular.attributes.uv.array,originals[0]);
 assert.deepEqual(packed.attributes.uv.array,originals[1]);
 assert.equal(proposals.length,2);
 assert.ok(proposals.every(p=>Number.isFinite(p.x+p.z)&&Math.abs(p.nx-.6)<1e-4));
});

test('split windings choose the same room, and existing secondary UVs survive',()=>{
 const g=row();
 const chunks=[];
 for(let j=0;j<2;j++){
  const m=g.clone();
  m.setIndex(Array.from({length:192},(_,i)=>6*Math.floor(i/3)+j*3+i%3));
  mapShopLight(new THREE.Mesh(m));
  chunks.push(m.attributes.uv1);
 }
 for(let i=0;i<384;i+=6){
  near(chunks[0].getX(i),chunks[1].getX(i+5));
  near(chunks[0].getY(i),chunks[1].getY(i+5));
 }
 const saved=chunks[1];
 g.setAttribute('uv1',saved);
 assert.equal(mapShopLight(new THREE.Mesh(g)),0);
 assert.equal(g.attributes.uv1,saved);
});

test('every backlit legend retains both triangles, including exact grid boundaries',()=>{
 const d=merchantDisplay([0,0],[0,1],0);
 const ids=shopPrints.filter(id=>!['window','glass','blinds','screen'].includes(id));
 // Exercise each actual format. A single generic aspect would select a
 // counter card instead of the fascia on shops with several print layouts.
 for(const [i,id]of ids.entries()){
  const aspect=signArt.get(id)?.aspect;
  d.panel(i*1.8,2,.1,1.417,aspect?1.417/aspect:.721,id);
 }
 for(const pack of [false,true]){
  const g=d.finish();if(pack)packStaticVectors(g);
  assert.equal(g.attributes.uv.normalized,pack);
  mapShopLight(new THREE.Mesh(g));
  for(const [i,id]of ids.entries()){
   const v=g.attributes.uv1;
   for(let j=0;j<6;j++)assert.ok(litAt(v,i*6+j),id+' vertex '+j+' / packed '+pack);
   const [u,,s]=printBounds(id);
   near(v.getX(i*6),u);near(v.getX(i*6+3),s);
  }
 }
});

test('a world with no canvas does not gain lights or lose its fallback materials',()=>{
 const scene=new THREE.Scene(),root=new THREE.Group();scene.add(root);
 const mesh=new THREE.Mesh(row(),new THREE.MeshStandardMaterial());
 root.add(mesh);
 const s=installEveningStreet(scene,{root},[]);
 for(const mode of ['night','gold','day'])s.setMode(mode);
 assert.equal(s.stats.faces,0);assert.equal(scene.children.length,1);
 assert.equal(mesh.material.emissiveMap,null);
 assert.equal(mesh.geometry.attributes.uv1,undefined);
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

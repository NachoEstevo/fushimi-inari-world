import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {refineTemizuyaCanopy} from './temizuya-canopy.mjs';
import {roofHeight} from './roof-profile.mjs';

const expected=(x,z)=>2.85+roofHeight(z/2.3,1.05)+.10*Math.pow(Math.abs(x/3.1),6);
function fixture(){
 const context={fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}};
 const previousDocument=globalThis.document;
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>context})};
 const group=new THREE.Group(),material=new THREE.MeshStandardMaterial();
 group.add(new THREE.Mesh(new THREE.BoxGeometry(6.2,.55,4.6),material),new THREE.Mesh(new THREE.BoxGeometry(6.4,.24,.45),material));
 for(const x of [-2.1,2.1])for(const z of [-1.4,1.4]){
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,2.65,12),material);
  post.position.set(x,1.45,z);group.add(post);
 }
 const basin=new THREE.Mesh(new THREE.BoxGeometry(2.2,.86,1.25),material);basin.name='retained basin';group.add(basin);
 try{refineTemizuyaCanopy(group);}finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;}
 return {group,basin,details:group.getObjectByName('Temizuya photo-backed canopy')};
}
test('canopy width subdivisions match the curved rafter height at interior vertices',()=>{
 const {details}=fixture(),top=details.children.find(m=>m.material.metalness===.38),p=top.geometry.getAttribute('position'),normal=top.geometry.getAttribute('normal');
 const xs=new Set();let interior=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);xs.add(x.toFixed(4));
  assert.ok(Math.abs(p.getY(i)-expected(x,z))<1e-6);
  assert.ok(normal.getY(i)>0,'top winding must face upward');
  if(Math.abs(x)<.01){interior++;assert.ok(Math.abs(p.getY(i)-(expected(3.1,z)-.1))<1e-6,'centre does not inherit corner lift');}
 }
 assert.equal(xs.size,25);assert.ok(interior>0);assert.equal(p.count,24*32*6);
});
test('soffit tracks the same surface below the roof with downward normals',()=>{
 const {details}=fixture(),soffit=details.children.find(m=>m.material.side===THREE.DoubleSide&&m.material.metalness===0),p=soffit.geometry.getAttribute('position'),n=soffit.geometry.getAttribute('normal');
 // Soffit is first in the paper batch; later shide retain their own orientation.
 for(let i=0;i<24*32*6;i++){
  assert.ok(Math.abs(p.getY(i)-(expected(p.getX(i),p.getZ(i))-.085))<1e-6);
  assert.ok(n.getY(i)<0,'soffit winding must face downward');
 }
});
test('canopy refinement keeps basin identity and is idempotent',()=>{
 const {group,basin,details}=fixture(),count=group.children.length,geometries=details.children.map(m=>m.geometry);
 refineTemizuyaCanopy(group);
 assert.equal(group.children.length,count);assert.equal(group.getObjectByName('retained basin'),basin);assert.equal(group.getObjectByName(details.name),details);
 assert.deepEqual(details.children.map(m=>m.geometry),geometries);assert.equal(details.children.length,5);
});

test('crossbeams connect the inherited posts to purlins and the curved rafters',()=>{
 const {group,details}=fixture(),red=details.children.find(m=>m.material.color.getHexString()==='b33924');
 const posts=group.children.filter(m=>m.geometry?.type==='CylinderGeometry');
 assert.equal(posts.length,4);
 for(const post of posts)assert.ok(Math.abs(post.position.y+post.geometry.parameters.height/2-2.775)<1e-10);
 const p=red.geometry.getAttribute('position');
 // A box contributes all eight corner positions to the merged static batch.
 const has=(x,y,z)=>{
  for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<1e-5&&Math.abs(p.getY(i)-y)<1e-5&&Math.abs(p.getZ(i)-z)<1e-5)return true;
  return false;
 };
 for(const z of [-1.4,1.4]){
  const top=expected(0,z)-.175,bottom=top-.15;
  for(const x of [-2.1,2.1]){
   assert.ok(has(x-.12,2.785,z-.12),'support overlaps crossbeam top at 2.79m');
   assert.ok(has(x+.12,bottom+.005,z+.12),'support overlaps purlin underside');
  }
  assert.ok(has(-2.325,top,z-.09)&&has(2.325,top,z+.09),'purlin spans the posts');
  // Rafter boxes are 0.07 m thick and are centred 0.14 m below the roof.
  assert.ok(Math.abs(top-(expected(0,z)-.14-.035))<1e-10);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {refineShrineOfferings} from './shrine-offerings.mjs';

test('legacy offerings in every peak compound gain open centers without moving or losing interaction',()=>{
  for(const zone of ['mitsurugi','sannomine','ninomine','summit']){
    const group=new THREE.Group();group.userData.zone=zone;
    const material=new THREE.MeshStandardMaterial({color:0xd94816});
    const offering=new THREE.Mesh(new THREE.BoxGeometry(.36,.42,.06),material);
    offering.position.set(2,3,4);offering.rotation.x=-.18;
    const interact=()=>true;offering.userData.onInteract=interact;group.add(offering);
    offering.updateMatrix();const matrix=offering.matrix.clone();
    refineShrineOfferings(group);
    assert.equal(offering.geometry.type,'BufferGeometry',zone);
    assert.equal(offering.material,material);assert.equal(offering.userData.onInteract,interact);
    offering.updateMatrix();assert.deepEqual(offering.matrix.elements,matrix.elements);
    // Test local geometry: the former solid plate blocked this center ray.
    const local=new THREE.Mesh(offering.geometry,material);local.updateMatrixWorld();
    const ray=new THREE.Raycaster(new THREE.Vector3(0,0,1),new THREE.Vector3(0,0,-1));
    assert.equal(ray.intersectObject(local).length,0,zone+' center must remain open');
    ray.set(new THREE.Vector3(.115,0,1),new THREE.Vector3(0,0,-1));
    assert.ok(ray.intersectObject(local).length>0,zone+' post remains present');
    const geometry=offering.geometry;refineShrineOfferings(group);assert.equal(offering.geometry,geometry);
  }
});

test('other zones, near-signature boxes and near-signature stones retain their geometry',()=>{
  for(const zone of ['precinct','gozendani','summit']){
    const group=new THREE.Group();group.userData.zone=zone;
    const sizes=zone==='summit'?[[.36,.42,.07],[.54,1.24,.27]]:[[.36,.42,.06]];
    for(const size of sizes){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size));group.add(mesh);}
    const geometries=group.children.map(mesh=>mesh.geometry);refineShrineOfferings(group);
    assert.deepEqual(group.children.map(mesh=>mesh.geometry),geometries,zone);
  }
});


test('inherited otsuka retain placement and identity, with rounded crowns and bounded geometry',()=>{
 for(const zone of ['kumataka','mitsurugi','sannomine','ninomine','summit']){
  const group=new THREE.Group();group.userData.zone=zone;
  const size=zone==='kumataka'?[.56,1.1,.30]:[.54,1.24,.26];
  const original=new THREE.MeshStandardMaterial({map:new THREE.Texture()});
  const stele=new THREE.Mesh(new THREE.BoxGeometry(...size),original);
  if(zone==='kumataka')stele.position.set(-9.2,.55,-8.5);
  stele.userData.interactable={title:'retained'};group.add(stele);
  stele.updateMatrix();const matrix=stele.matrix.clone();
  refineShrineOfferings(group);stele.updateMatrix();
  assert.deepEqual(stele.matrix.elements,matrix.elements);
  assert.equal(stele.userData.interactable.title,'retained');
  assert.notEqual(stele.material.map,original.map,'specific legacy deity must not repeat');
  const p=stele.geometry.attributes.position;
  assert.deepEqual(stele.geometry.parameters,{width:size[0],height:size[1],depth:size[2]});
  assert.ok(p.count<=50);assert.ok(stele.geometry.index.count/3<=70);
  const atCentre=[],atEdge=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   assert.ok(Math.abs(x)<=size[0]/2+1e-6&&Math.abs(z)<=size[2]/2+1e-6&&Math.abs(y)<=size[1]/2+1e-6);
   if(Math.abs(x)<1e-5)atCentre.push(y);
   if(Math.abs(x)>.9*size[0]/2)atEdge.push(y);
  }
  assert.ok(Math.max(...atCentre)-Math.max(...atEdge)>.1,'crown must have a visibly rounded silhouette');
  const geometry=stele.geometry,material=stele.material;refineShrineOfferings(group);
  assert.equal(stele.geometry,geometry);assert.equal(stele.material,material);
 }
});

test('Kumataka matching uses exact inherited location, and identical stones share resources',()=>{
 const group=new THREE.Group();group.userData.zone='kumataka';
 const mat=new THREE.MeshStandardMaterial(),make=(x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.56,1.1,.3),mat);m.position.set(x,.55,z);group.add(m);return m;};
 const a=make(-9.2,-8.5),b=make(-9.2,-1),unrelated=make(2,3),before=unrelated.geometry;
 refineShrineOfferings(group);
 assert.equal(a.geometry,b.geometry);assert.equal(a.material,b.material);assert.equal(unrelated.geometry,before);
});


test('all zones lazily share one stone atlas while headless use cannot poison browser materials',()=>{
 const original=new THREE.MeshStandardMaterial({map:new THREE.Texture(),normalMap:new THREE.Texture(),roughnessMap:new THREE.Texture()});
 const make=zone=>{const g=new THREE.Group();g.userData.zone=zone;const m=new THREE.Mesh(new THREE.BoxGeometry(.54,1.24,.26),original);g.add(m);refineShrineOfferings(g);return m;};
 const previous=globalThis.document;delete globalThis.document;
 try{
  const headless=make('summit');assert.equal(headless.material.map,null);
  let canvases=0;const text=Array.from({length:8},()=>[]);
  globalThis.document={createElement:()=>{canvases++;return {getContext:()=>({fillRect(){},fillText(s,x,y){if(this.fillStyle==='#474a43')text[Math.floor(x/64)+Math.floor(y/256)*4].push(s);}})};}};
  const a=make('summit'),b=make('ninomine'),c=make('mitsurugi');
  assert.ok(a.material.map);assert.equal(a.material,b.material);assert.equal(a.material,c.material);
  assert.notEqual(a.material,headless.material);assert.equal(canvases,1);assert.deepEqual(text.map(chars=>chars.join('')),['奉納','稲荷大神','大神','','末広大神','青木大神','白菊大神','']);
  assert.equal(a.material.map.image.width,256);assert.equal(a.material.map.image.height,512);
  assert.equal(a.material.normalMap,null);assert.equal(a.material.roughnessMap,null);
  assert.ok(original.map&&original.normalMap&&original.roughnessMap,'borrowed source maps remain intact');
  const other=new THREE.MeshStandardMaterial(),group=new THREE.Group();group.userData.zone='sannomine';
  const d=new THREE.Mesh(new THREE.BoxGeometry(.54,1.24,.26),other);group.add(d);refineShrineOfferings(group);
  assert.notEqual(d.material,a.material);assert.equal(d.material.map,a.material.map);assert.equal(canvases,1);
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('site-specific inscriptions only appear on principal stones at the authored altar',()=>{
  for(const [zone,tile] of [['summit',4],['ninomine',5],['sannomine',6],['mitsurugi',7]]){
    const group=new THREE.Group();group.userData.zone=zone;
    const summit=zone==='summit';
    const size=summit?[1.15,2.65,.45]:[.92,2.15,.45];
    const stone=new THREE.Mesh(new THREE.BoxGeometry(...size));
    stone.position.set(0,summit?4.26:4.01,-6.25);
    const displaced=stone.clone();displaced.position.z+=1;
    const interaction={title:zone};stone.userData.interactable=interaction;
    group.add(stone,displaced);refineShrineOfferings(group);
    assert.equal(stone.geometry.type,'BufferGeometry');assert.equal(stone.userData.interactable,interaction);
    assert.equal(displaced.geometry.type,'BoxGeometry');
    const uv=stone.geometry.getAttribute('uv');
    for(let i=0;i<uv.count;i++){
      assert.equal(Math.floor(uv.getX(i)*4),tile%4);
      assert.equal(Math.floor((1-uv.getY(i))*2),Math.floor(tile/4));
    }
  }
});

test('small stones and votive offerings sit on the stonework that actually extends under each row',()=>{
  const group=new THREE.Group();group.userData.zone='ninomine';
  const compound=new THREE.Group();group.add(compound);
  function box(w,h,d,x,y,z){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));mesh.position.set(x,y,z);compound.add(mesh);return mesh;
  }
  box(9.2,1.02,8.2,0,.51,-3.85);
  for(let i=0;i<3;i++)box(6.6-i*1.2,.68,3.6-i,0,1.36+i*.68,-5.6-i*.35);
  const buried=box(.54,1.24,.26,1.2,2,-6.1);
  const elevated=box(.54,1.24,.26,3.4,3.55,-6.1);
  const farEdge=box(.54,1.24,.26,3.2,3.55,-7.99);
  const offering=box(.36,.42,.06,3.40,2,-5.88);
  const fox=new THREE.Mesh(new THREE.ConeGeometry(.16,.52,6));fox.position.set(3.4,2.3,-5.8);
  const bib=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.15,8));bib.position.set(3.4,2.23,-5.8);
  compound.add(fox,bib);
  const cloth=bib.material;
  refineShrineOfferings(group);
  assert.equal(fox.material,buried.material,'small stone shares the existing stele batch');
  assert.equal(bib.material,cloth);
  for(const [mesh,l,b,r,t] of [[fox,.75,.5,1,1],[bib,.59,.18,.91,.68]]){
    const uv=mesh.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)assert.ok(uv.getX(i)>l&&uv.getX(i)<r&&uv.getY(i)>b&&uv.getY(i)<t);
  }
  for(const [mesh,h,top] of [[buried,.62,3.06],[elevated,.62,1.02],[farEdge,.62,1.02],[offering,.21,1.02],[fox,.26,1.02]]){
    assert.ok(Math.abs(mesh.position.y-h-top)<.009);
  }
  assert.ok(Math.abs(fox.position.y-bib.position.y-.07)<1e-6);
  const heights=compound.children.map(o=>o.position.y);
  refineShrineOfferings(group);assert.deepEqual(compound.children.map(o=>o.position.y),heights);
});

test('matched stone kitsune share the carved silhouettes and retain separate cloth owners',()=>{
 const make=zone=>{
  const group=new THREE.Group();group.userData.zone=zone;
  const stone=new THREE.Mesh(new THREE.ConeGeometry(.16,.52,6));
  const cloth=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.15,8));
  stone.position.set(1,.32,-5);cloth.position.set(1,.25,-5);
  const unmatched=stone.clone();unmatched.position.x+=.1;
  const foreign=cloth.clone();foreign.position.x-=.1;
  group.add(stone,cloth,unmatched,foreign);
  const before=group.children.map(o=>[o.material.uuid,...o.position.toArray()]);
  refineShrineOfferings(group);
  assert.deepEqual(group.children.map(o=>[o.material.uuid,...o.position.toArray()]),before);
  assert.equal(unmatched.geometry.type,'ConeGeometry');
  assert.equal(foreign.geometry.type,'CylinderGeometry');
  return {group,stone,cloth};
 };
 const {group,stone,cloth}=make('summit'),other=make('sannomine');
 for(const [a,b] of [[stone,other.stone],[cloth,other.cloth]]){
  const g=a.geometry;assert.equal(g,b.geometry);
  assert.equal(g.type,'BufferGeometry');assert.ok(g.index.count/3<150);
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  assert.ok(min.x>=-.16&&max.x<=.16&&min.z>=-.16&&max.z<=.16);
  assert.ok(min.y>=-.26&&max.y<=.26);
  const n=g.attributes.normal;
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.99);
 }
 const p=stone.geometry.attributes.position,tips=new Set();
 for(let i=0;i<p.count;i++)if(p.getY(i)>.24)tips.add(Math.sign(p.getX(i)));
 assert.equal(tips.size,2);
 refineShrineOfferings(group);
 assert.equal(stone.geometry,other.stone.geometry);
 assert.equal(cloth.geometry,other.cloth.geometry);
 assert.equal(make('kumataka').stone.geometry.type,'ConeGeometry');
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

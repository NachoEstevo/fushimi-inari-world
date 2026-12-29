import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildOkushaHillside} from './okusha-hillside.mjs';
import {okushaCobbles} from './okusha-cobbles.mjs';
import {omokaruCobbleLayoutR96,omokaruRearFenceR96} from './restboundary-r96.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {segmentDistance} from './forest-floor.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const height=(x,z)=>62.395+.015*(x-260)+.009*(z-60);
const terrain=[];
for(let z=40;z<110;z+=10)for(let x=230;x<310;x+=10){
 const p=(u,v)=>[u,height(u,v),v],a=p(x,z),b=p(x,z+10),c=p(x+10,z),d=p(x+10,z+10);
 terrain.push(...a,...b,...c,...c,...b,...d);
}
const surfaces=makePathSurfaces(features,height);
function fixture(){
 const root=new THREE.Group(),north=new THREE.Group();
 north.userData.okushaNorthBoundaryR103=true;root.add(north);
 return {root,north};
}

test('two small mapped footprints and the woodland share a bounded set of static meshes',()=>{
 const {root,north}=fixture(),before=JSON.stringify(features);
 const r=buildOkushaHillside(root,features,surfaces,{},terrain);
 assert.deepEqual(r.builtIds,['way/305214605','way/305214612']);
 assert.equal(r.batches,3);
 assert.ok(r.bank>3000&&r.bank<3500&&r.foliage<6000&&r.triangles<10000);
 assert.equal(r.triangles,r.bank+r.foliage+r.architecture);
 assert.ok(r.plants.length>=34&&r.plants.length<=38);
 for(const p of r.plants)assert.ok(Math.abs(height(p.x,p.z)-p.y)<1e-5);
 assert.equal(root.children[0],north);assert.equal(north.children.length,0);
 assert.equal(JSON.stringify(features),before);
 assert.equal(buildOkushaHillside(root,features,surfaces,{},terrain),null);
 const group=root.children.at(-1);assert.equal(group.children.length,3);
 let triangles=0;
 for(const mesh of group.children){
  assert.ok(mesh.isMesh&&!mesh.material.transparent&&mesh.receiveShadow);
  const position=mesh.geometry.attributes.position;
  triangles+=position.count/3*(mesh.count??1);
  for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 }
 assert.equal(triangles,r.triangles);
});

test('the wall, building details, trunks and leaf edges stay outside walking widths',()=>{
 const {root}=fixture();
 buildOkushaHillside(root,features,surfaces,{},terrain);
 const paths=surfaces.segments.filter(({a,b})=>Math.max(a[0],b[0])>=236&&Math.min(a[0],b[0])<=305&&
  Math.max(a[2],b[2])>=38&&Math.min(a[2],b[2])<=106)
  .map(({a,b,width})=>({a:[a[0],a[2]],b:[b[0],b[2]],r:width*.5}));
 const point=new THREE.Vector3(),matrix=new THREE.Matrix4();
 let least=Infinity,stems=0;
 for(const mesh of root.children.at(-1).children){
  const positions=mesh.geometry.attributes.position;
  for(let i=0;i<(mesh.count??1);i++){
   if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix);else matrix.identity();
   for(let j=0;j<positions.count;j++){
    point.fromBufferAttribute(positions,j).applyMatrix4(matrix);
    const {x,y,z}=point;
    if(y>height(x,z)+2.5)continue;
    if(y<height(x,z)-.1)stems++;
    for(const p of paths)least=Math.min(least,segmentDistance(x,z,p.a,p.b)-p.r);
   }
  }
 }
 assert.ok(stems>12);
 assert.ok(least>.13,`nearest walk edge ${least} m`);
});

test('the reduced Omokaru wall uses the existing stone map with finite outward normals',()=>{
 const map=new THREE.Texture(),materials={entryStoneMat:{map}};
 const [a,b]=omokaruRearFenceR96.points;
 const stones=omokaruCobbleLayoutR96(Math.hypot(a[0]-b[0],a[1]-b[1]));
 const {geometry,material,triangles}=okushaCobbles([{a,b,seats:[62.39,62.4],stones,rows:7}],materials);
 assert.equal(material.map,map);assert.equal(material.transparent,false);assert.ok(triangles<3300);
 const {position,normal}=geometry.attributes,p=new THREE.Vector3(),q=p.clone(),r=p.clone(),n=p.clone();
 for(let i=0;i<position.count;i+=3){
  p.fromBufferAttribute(position,i);q.fromBufferAttribute(position,i+1);r.fromBufferAttribute(position,i+2);
  n.fromBufferAttribute(normal,i);
  assert.ok(Math.abs(n.length()-1)<1e-5);
  assert.ok(q.sub(p).cross(r.sub(p)).dot(n)>1e-7);
 }
});

test('missing terrain, a changed building and a crossing route suppress only unsupported parts',()=>{
 const {root}=fixture();
 assert.equal(buildOkushaHillside(root,features,surfaces,{},[]),null);
 assert.equal(buildOkushaHillside(new THREE.Group(),features,surfaces,{},terrain),null);
 assert.equal(root.children.length,1);
 const buildings=features.buildings.map(b=>b.id==='way/305214605'?{...b,points:[]}:b);
 const routes={segments:[...surfaces.segments,{a:[264,62,60],b:[275,62,60],width:1}]};
 const r=buildOkushaHillside(root,{...features,buildings},routes,{},terrain);
 assert.deepEqual(r.builtIds,['way/305214612']);assert.equal(r.bank,0);
 assert.equal(r.batches,2);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {createSuehiroyaSummit} from './suehiroya-summit.mjs';
const buildings=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url))).buildings;
const source=buildings.find(b=>b.id==='way/626313732'),ring=source.points.slice(0,-1);
function fixture(){const texture=new THREE.Texture(),materials={vermilionMat:new THREE.MeshStandardMaterial({normalMap:texture}),plasterMat:new THREE.MeshStandardMaterial({normalMap:texture}),flagstoneMat:new THREE.MeshStandardMaterial({map:texture,normalMap:texture}),roofMat:new THREE.MeshStandardMaterial({roughnessMap:texture})};return {texture,materials};}
const inside=(x,z)=>{let yes=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[2]>z)!==(b[2]>z)&&x<(b[0]-a[0])*(z-a[2])/(b[2]-a[2])+a[0])yes=!yes;}return yes;};
test('Suehiro-ya owns only its exact sourced footprint and faces Ichinomine with a single-storey frontage',()=>{
 const f=fixture(),before=JSON.stringify(source),result=createSuehiroyaSummit({buildings,ground:()=>229,walkHeight:()=>231,materials:f.materials});
 assert.deepEqual([...result.builtIds],['way/626313732']);assert.equal(result.stats.floor,231);assert.equal(result.stats.storeys,1);assert.equal(result.stats.front.edge,0);
 assert.ok(Math.abs(result.stats.roofMax-231-4.45)<1e-6&&result.stats.roofMin-231>=2.8);assert.ok(result.stats.batches<=8);
 assert.equal(result.stats.extraLights,0);assert.equal(result.stats.skylights,3);assert.ok(result.stats.roofFrontRun<=8.1);assert.equal(result.stats.references.length,2);assert.equal(JSON.stringify(source),before);
 const roof=result.group.getObjectByName('Suehiro-ya pitched metal roof');assert.ok(roof);
 const p=roof.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);assert.ok(inside(x,z)||ring.some((q,j)=>{const b=ring[(j+1)%ring.length],dx=b[0]-q[0],dz=b[2]-q[2],t=Math.max(0,Math.min(1,((x-q[0])*dx+(z-q[2])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-q[0]-dx*t,z-q[2]-dz*t)<.0003;}),'roof never extends beyond mapped roof boundary');}
 assert.ok(result.stats.front.outward[1]<-.99,'front faces the shrine on the lower-Z side');
 result.dispose();f.texture.dispose();Object.values(f.materials).forEach(m=>m.dispose());
});
test('borrowed maps survive idempotent cleanup and all finishes remain in bounded shared batches',()=>{
 const f=fixture(),result=createSuehiroyaSummit({buildings,ground:()=>229,walkHeight:()=>231,materials:f.materials});
 const meshes=[];result.group.traverse(o=>{if(o.isMesh)meshes.push(o);});assert.equal(meshes.length,result.stats.batches);
 let disposedMaterials=0,disposedGeometries=0,disposedSource=0;
 const materials=new Set(meshes.map(m=>m.material));for(const material of materials)material.addEventListener('dispose',()=>disposedMaterials++);
 for(const mesh of meshes)mesh.geometry.addEventListener('dispose',()=>disposedGeometries++);
 for(const source of [f.texture,...Object.values(f.materials)])source.addEventListener('dispose',()=>disposedSource++);
 result.dispose();result.dispose();assert.equal(disposedMaterials,materials.size);assert.equal(disposedGeometries,meshes.length);assert.equal(disposedSource,0);
});

test('the offering display has tied pouches and peaked tablets resting on the shelves',()=>{
 const result=createSuehiroyaSummit({buildings,ground:()=>229,walkHeight:()=>231,materials:{}});
 assert.equal(result.stats.offeringPouches,6);assert.equal(result.stats.offeringTablets,6);
 assert.ok(result.stats.batches<=8);assert.ok(result.stats.triangles<5000);
 const goods=result.group.children.find(mesh=>mesh.material.name==='Suehiro-ya neutral display goods');
 const p=goods.geometry.attributes.position,uv=goods.geometry.attributes.uv;
 assert.equal(p.count,uv.count);for(const value of uv.array)assert.ok(Number.isFinite(value));
 for(const y of [.88,1.25,1.61]){
  let touches=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-(231+y+.0175))<.0001)touches++;
  assert.ok(touches>=8,'goods meet the top of each shelf');
 }
 assert.ok(p.count>500,'display contains shaped goods, not the old twelve boxes');
 result.dispose();
});
test('missing identity or canonical walking support fails closed without claiming another building',()=>{
 for(const options of [{buildings:[],walkHeight:()=>231},{buildings,walkHeight:()=>NaN}]){
  const result=createSuehiroyaSummit({...options,ground:()=>229,materials:{}});assert.equal(result.builtIds.size,0);assert.equal(result.group.children.length,0);result.dispose();
 }
});

test('shared architectural finishes use metre UVs without taking ownership of maps',()=>{
 const f=fixture(),wood=new THREE.Texture(),plaster=new THREE.Texture(),bump=new THREE.Texture();
 let textureDisposals=0;for(const map of [wood,plaster,bump])map.addEventListener('dispose',()=>textureDisposals++);
 f.materials.architecturalSurfaceLibrary={getMaps(kind){return {map:kind==='timber'?wood:plaster,bumpMap:bump,roughnessMap:bump};}};
 const result=createSuehiroyaSummit({buildings,ground:()=>229,walkHeight:()=>231,materials:f.materials});
 const frames=result.group.children.find(mesh=>mesh.material.name==='Suehiro-ya natural timber frames');
 assert.equal(result.stats.sharedArchitecturalSurfaces,true);assert.equal(frames.material.map,wood);assert.equal(frames.material.normalMap,null);
 const p=frames.geometry.attributes.position,uv=frames.geometry.attributes.uv;
 for(let i=0;i<p.count;i++){
  const normal=frames.geometry.attributes.normal,ax=Math.abs(normal.getX(i)),ay=Math.abs(normal.getY(i)),az=Math.abs(normal.getZ(i));
  const expected=ay>=ax&&ay>=az?[p.getX(i),p.getZ(i)]:ax>=az?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)];
  assert.ok(Math.abs(uv.getX(i)-expected[0])<.002&&Math.abs(uv.getY(i)-expected[1])<.002);
 }
 result.dispose();assert.equal(textureDisposals,0);
 for(const map of [wood,plaster,bump,f.texture])map.dispose();for(const material of Object.values(f.materials))material.dispose?.();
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

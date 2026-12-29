import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildOfficePondSurfaces,officePondSurfaceIds} from './office-pond-surfaces.mjs';
import {clipConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';
const fixture=()=>{const root=new THREE.Group(),height=(x,z)=>10+.13*x+.07*z;return {root,network:{terrainHeight:height,height,segments:[]},features:{water:[{id:officePondSurfaceIds[0],points:[[1,0,1],[5,0,1],[5,0,3],[3,0,3],[3,0,5],[1,0,5],[1,0,1]],tags:{natural:'water'}}]}};};
function terrain(x0,x1,z0,z1,height,step=1){const out=[];for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step)for(const [px,pz]of [[x,z],[x,z+step],[x+step,z],[x+step,z],[x,z+step],[x+step,z+step]])out.push(px,height(px,pz),pz);return out;}
test('mapped ponds produce separate horizontal opaque planes without changing terrain or walking samplers',()=>{const f=fixture(),oldHeight=f.network.height,oldTerrain=f.network.terrainHeight,r=buildOfficePondSurfaces(f.root,f.features,f.network),p=f.root.getObjectByName('Office pond level water').geometry.attributes.position;assert.deepEqual(r.builtIds,[officePondSurfaceIds[0]]);assert.equal(f.root.children[0].children.length,2);assert.equal(f.root.getObjectByName('Office pond level water').material.transparent,false);for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-r.ponds[0].waterLevel)<1e-6);assert.equal(f.network.height,oldHeight);assert.equal(f.network.terrainHeight,oldTerrain);assert.equal(r.materialBatches,2);});
test('terrain clipping removes exact concave pond area and preserves every retained original triangle plane',()=>{const f=fixture(),r=buildOfficePondSurfaces(f.root,f.features,f.network),input=terrain(0,6,0,6,f.network.terrainHeight),output=r.clipTerrain(input),ring=r.ponds[0].ring,cuts=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]).map(t=>t.map(i=>ring[i]));let area=0;for(let i=0;i<output.length;i+=9){const tri=[0,1,2].map(k=>[output[i+k*3],output[i+k*3+2]]);area+=Math.abs(polygonArea(tri));for(const cut of cuts)assert.ok(Math.abs(polygonArea(clipConvex(tri,cut)))<1e-8);for(let k=0;k<3;k++)assert.ok(Math.abs(output[i+k*3+1]-f.network.terrainHeight(...tri[k]))<1e-9);}assert.ok(Math.abs(area-(36-12))<1e-7);assert.ok(r.shorelineSegments>10);assert.equal(input.length,36*18);});
test('coarse sloping terrain cannot pierce water and exact retained shoreline edges seat the liner',()=>{const f=fixture(),r=buildOfficePondSurfaces(f.root,f.features,f.network),input=[0,8,0,0,10,6,6,14,0,6,14,0,0,10,6,6,16,6],output=r.clipTerrain(input),pond=r.ponds[0],p=f.root.getObjectByName('Office pond basin and shoreline liner').geometry.attributes.position;assert.ok(output.length>18);let rim=0;for(let i=0;i<p.count;i++){const y=p.getY(i);if(Math.abs(y-pond.bedLevel)<1e-5)continue;assert.ok(y>=pond.waterLevel+.03999);const expected=8+p.getX(i)+p.getZ(i)/3;assert.ok(Math.abs(y-expected)<1e-5);rim++;}assert.ok(rim>8);});
test('repeated clipping and builder calls are stable without duplicate meshes or descending levels',()=>{const f=fixture(),r=buildOfficePondSurfaces(f.root,f.features,f.network),input=terrain(0,6,0,6,f.network.terrainHeight),a=r.clipTerrain(input),level=r.ponds[0].waterLevel,b=r.clipTerrain(input);assert.deepEqual(a,b);assert.equal(r.ponds[0].waterLevel,level);assert.equal(buildOfficePondSurfaces(f.root,f.features,f.network),r);assert.equal(f.root.children[0].children.length,2);assert.equal(f.root.children.length,1);});
test('actual mapped office ponds have horizontal planes, bounded terrain cuts and finite seated shoreline geometry',()=>{const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url))),root=new THREE.Group(),network={terrainHeight:(x,z)=>45+.03*x+.02*z},r=buildOfficePondSurfaces(root,features,network);assert.deepEqual(r.builtIds,officePondSurfaceIds);const input=terrain(69,86,-112,-62,(x,z)=>network.terrainHeight(x,z)-.06),out=r.clipTerrain(input);assert.ok(out.length>0);assert.ok(r.shorelineSegments>100);for(const mesh of root.children[0].children)for(const v of mesh.geometry.attributes.position.array)assert.ok(Number.isFinite(v));const water=root.getObjectByName('Office pond level water').geometry.attributes.position,levels=new Set(Array.from({length:water.count},(_,i)=>water.getY(i).toFixed(4)));assert.equal(levels.size,2);});
test('missing or invalid pond context creates no substitute and invalid terrain does not mutate existing geometry',()=>{const f=fixture();assert.deepEqual(buildOfficePondSurfaces(f.root,{water:[]},f.network).builtIds,[]);assert.equal(f.root.children.length,0);const r=buildOfficePondSurfaces(f.root,f.features,f.network),before=r.ponds[0].waterLevel;assert.throws(()=>r.clipTerrain([NaN,0,0]),/finite triangle/);assert.equal(r.ponds[0].waterLevel,before);});
test('stone liner clones existing material and provides metre-scale wall UVs without disposing shared texture',()=>{const f=fixture(),map=new THREE.Texture(),source=new THREE.MeshStandardMaterial({map}),sourceState=source.side;let disposals=0;map.addEventListener('dispose',()=>disposals++);const r=buildOfficePondSurfaces(f.root,f.features,f.network,{stoneMat:source}),mesh=f.root.getObjectByName('Office pond basin and shoreline liner');assert.notEqual(mesh.material,source);assert.equal(mesh.material.map,map);r.clipTerrain(terrain(0,6,0,6,f.network.terrainHeight));const p=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;assert.equal(uv.count,p.count);assert.ok(Array.from(uv.array).every(Number.isFinite));const i=p.count-6;assert.ok(Math.abs(Math.hypot(p.getX(i+2)-p.getX(i),p.getZ(i+2)-p.getZ(i))-(uv.getX(i+2)-uv.getX(i)))<1e-5);assert.ok(Math.abs((p.getY(i)-p.getY(i+1))-(uv.getY(i)-uv.getY(i+1)))<1e-5);r.clipTerrain(terrain(0,6,0,6,f.network.terrainHeight));assert.equal(source.side,sourceState);assert.equal(disposals,0);});

test('paced pond clipping preserves exact output, shore metadata and every native geometry attribute',async()=>{
 for(const typed of [false,true]){
  const sync=fixture(),paced=fixture(),a=buildOfficePondSurfaces(sync.root,sync.features,sync.network),b=buildOfficePondSurfaces(paced.root,paced.features,paced.network);
  const positions=terrain(0,6,0,6,sync.network.terrainHeight),input=typed?new Float32Array(positions):positions;
  const before=paced.root.getObjectByName('Office pond basin and shoreline liner').geometry;let time=0,yields=0;
  const output=await b.clipTerrainAsync(input,{clock:()=>time+=33,yieldWork:async()=>{yields++;assert.equal(paced.root.getObjectByName('Office pond basin and shoreline liner').geometry,before);assert.equal(b.shorelineSegments,0);await new Promise(setImmediate);}});
  assert.ok(yields>0);assert.deepEqual(output,a.clipTerrain(input));assert.equal(JSON.stringify(b),JSON.stringify(a));
  for(const name of ['Office pond level water','Office pond basin and shoreline liner']){
   const old=sync.root.getObjectByName(name).geometry,next=paced.root.getObjectByName(name).geometry;
   for(const key of Object.keys(old.attributes))assert.deepEqual(next.attributes[key].array,old.attributes[key].array);
  }
 }
});
test('paced pond clipping scheduling failure leaves the original shore and its geometry intact',async()=>{
 const f=fixture(),record=buildOfficePondSurfaces(f.root,f.features,f.network),mesh=f.root.getObjectByName('Office pond basin and shoreline liner'),original=mesh.geometry,metadata=JSON.stringify(record),failure=Error('cancelled preparation');let time=0;
 await assert.rejects(record.clipTerrainAsync(terrain(0,6,0,6,f.network.terrainHeight),{clock:()=>time+=33,yieldWork:()=>Promise.reject(failure)}),error=>error===failure);
 assert.equal(mesh.geometry,original);assert.equal(JSON.stringify(record),metadata);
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

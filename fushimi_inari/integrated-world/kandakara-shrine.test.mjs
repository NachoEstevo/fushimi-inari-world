import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {createPublicWalkDomain} from './public-walk-domain.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {buildKandakaraShrine,kandakaraStepHeight} from './kandakara-shrine.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));

test('named footprint owns a bounded static shrine without new colliders or lights',()=>{
 const root=new THREE.Group(),before=JSON.stringify(features),stone=new THREE.MeshStandardMaterial();
 const normal=new THREE.Texture(),roughness=new THREE.Texture();
 const woodSource=new THREE.MeshStandardMaterial({normalMap:normal,roughnessMap:roughness});
 const roofSource=new THREE.MeshStandardMaterial({normalMap:normal,roughnessMap:roughness});
 const result=buildKandakaraShrine(root,features,{height:()=>81},{entryStoneMat:stone,vermilionMat:woodSource,copperRoofMat:roofSource});
 assert.deepEqual(result.builtIds,['way/626313677']);
 assert.equal(result.extraLights,0);assert.equal(result.extraColliders,0);
 assert.equal(result.dimensionsInferred,true);assert.equal(result.roofInferred,true);
 assert.equal(result.front,'west approach');assert.equal(result.shide,4);assert.equal(result.steps,3);assert.equal(result.stepRise,.15);
 assert.ok(result.approach);assert.equal(result.landingInferred,true);assert.equal(result.counterInferred,true);assert.ok(result.batches<=6);assert.ok(result.triangles<4300);
 assert.equal(JSON.stringify(features),before);
 assert.equal(buildKandakaraShrine(root,features,{height:()=>81},{}),result);
 const footprint=features.buildings.find(b=>b.id===result.builtIds[0]).points;
 const x=footprint.map(p=>p[0]),z=footprint.map(p=>p[2]);
 let visualStone=null,wood=null,roof=null,woodGeometry=null;
 root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;
  if(o.material.name==='Kandakara cut granite')visualStone=o.material;
  if(o.material.name==='Kandakara timber'){wood=o.material;woodGeometry=o.geometry;}
  if(o.material.name==='Kandakara dark roof')roof=o.material;
  for(let i=0;i<p.count;i++){
   const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   assert.ok([v.x,v.y,v.z].every(Number.isFinite));
   assert.ok(v.x>=Math.min(...x)-.06&&v.x<=Math.max(...x)+.06);
   assert.ok(v.z>=Math.min(...z)-.06&&v.z<=Math.max(...z)+.06);
  }
 });
 assert.ok(visualStone);assert.notEqual(visualStone,stone);
 assert.equal(wood.normalMap,normal);assert.equal(wood.roughnessMap,roughness);assert.equal(wood.normalScale.x,.16);
 assert.equal(wood.vertexColors,true);assert.equal(wood.map.colorSpace,THREE.SRGBColorSpace);assert.equal(wood.map.wrapS,THREE.RepeatWrapping);
 assert.equal(woodGeometry.attributes.color.count,woodGeometry.attributes.position.count);
 const shades=woodGeometry.attributes.color.array;assert.ok([...shades].every(v=>Number.isFinite(v)&&v>=.5&&v<=1));assert.ok(Math.min(...shades)<.7);
 const positions=woodGeometry.attributes.position,colors=woodGeometry.attributes.color,front=[],rear=[];
 for(let i=0;i<positions.count;i++)if(positions.getY(i)>82){if(positions.getX(i)<382.9)front.push(colors.getX(i));if(positions.getX(i)>386.8)rear.push(colors.getX(i));}
 assert.ok(front.length&&rear.length);assert.ok(front.reduce((a,b)=>a+b,0)/front.length>rear.reduce((a,b)=>a+b,0)/rear.length+.15,'timber recedes into shade behind the exposed frontage');
 assert.ok([...woodGeometry.attributes.uv.array].every(Number.isFinite));
 assert.equal(roof.normalMap,normal);assert.equal(roof.roughnessMap,roughness);assert.notEqual(roof,roofSource);
});
test('missing source footprint or invalid terrain does not claim ownership',()=>{
 for(const [f,s] of [[{...features,buildings:[]},{height:()=>81}],[features,{height:()=>NaN}]]){
  const result=buildKandakaraShrine(new THREE.Group(),f,s,{});
  assert.deepEqual(result.builtIds,[]);
 }
});

test('changed or malformed footprints leave the generic owner available',()=>{
 for(const points of [[[0,0,0],[1,0,0],[0,0,1],[0,0,0]],features.buildings.find(b=>b.id==='way/626313677').points.map(p=>[p[0]+10,p[1],p[2]])]){
  const input={...features,buildings:[{id:'way/626313677',points}]};
  const root=new THREE.Group();assert.deepEqual(buildKandakaraShrine(root,input,{height:()=>81},{}).builtIds,[]);assert.equal(root.children.length,0);
 }
});

test('the approach climbs each visible granite tread in both directions and stops clear of the table',()=>{
 const root=new THREE.Group(),base=81.65;
 const {approach:a}=buildKandakaraShrine(root,features,{height:()=>base},{});
 const point=(d,u=0)=>[a.x-a.tz*d+a.tx*u,base,a.z+a.tx*d+a.tz*u];
 const pathEnd=features.paths.find(p=>p.id==='way/1268326291').points.at(-1);
 const height=([x,,z])=>kandakaraStepHeight(a,x,z);
 const domain=createPublicWalkDomain({isWalkable:(x,z)=>Math.hypot(x-pathEnd[0],z-pathEnd[2])<.73||Number.isFinite(kandakaraStepHeight(a,x,z))});
 const granite=root.children[0].children.find(o=>o.material.name==='Kandakara cut granite');
 root.updateMatrixWorld(true);
 for(const u of [-.63,0,.63]){
  const steps=[.24,.63,1.18,1.48].map(d=>point(d,u));
  for(const [i,p] of steps.entries()){
   const h=height(p),ray=new THREE.Raycaster(new THREE.Vector3(p[0],85,p[2]),new THREE.Vector3(0,-1,0));
   assert.ok(Math.abs(h-(base+.15*Math.min(3,i+1)))<1e-7);
   assert.ok(Math.abs(ray.intersectObject(granite)[0].point.y-h)<.00002);
  }
  assert.deepEqual(domain.resolveMove(pathEnd,steps.at(-1)),steps.at(-1));
  assert.deepEqual(domain.resolveMove(steps.at(-1),pathEnd),pathEnd);
  assert.equal(height(point(1.6,u)),undefined);
 }
 assert.equal(height(point(1.2,1.1)),undefined);
 assert.equal(height(point(-.2)),undefined);
});

test('the porcelain jar appears on the tray once per visit to the world',()=>{
 const root=new THREE.Group(),targets=[],sounds=[];
 const {approach:a}=buildKandakaraShrine(root,features,{height:()=>81},{},targets,s=>sounds.push(s));
 const camera=new THREE.PerspectiveCamera(55,1.78,.05,100);
 camera.position.set(a.x+1.2,83.15,a.z);
 camera.lookAt(a.x+2.1,82.36,a.z);
 root.updateMatrixWorld(true);camera.updateMatrixWorld();
 const proximity=createProximityInteractions({targets,camera});
 const geo=targets[0].geometry;
 assert.ok(geo.drawRange.count<geo.attributes.position.count);
 assert.equal(proximity.find(),targets[0]);
 assert.match(proximity.run().message,/water/);
 assert.equal(geo.drawRange.count,geo.attributes.position.count);
 assert.equal(proximity.find(),null);assert.deepEqual(sounds,['porcelain']);
});

test('the front roof pitches symmetrically about the path, independent of the rear wings',()=>{
 const root=new THREE.Group();
 const {approach:a}=buildKandakaraShrine(root,features,{height:()=>81},{});
 root.updateMatrixWorld();
 const roof=root.children[0].children.find(m=>m.material.name==='Kandakara dark roof');
 const height=(u,d)=>{
  const start=new THREE.Vector3(a.x+a.tx*u-a.tz*d,90,a.z+a.tz*u+a.tx*d);
  return new THREE.Raycaster(start,new THREE.Vector3(0,-1,0)).intersectObject(roof)[0].point.y;
 };
 for(const d of [.12,2,4.22]){
  assert.ok(height(0,d)-height(2.24,d)>1.15);
  for(const offset of [.43,1.47,2.51])assert.ok(Math.abs(height(-offset,d)-height(offset,d))<.001);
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

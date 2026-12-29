import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createKeihanStationSpec} from './keihan-station-spec.mjs';
import {keihanTracks,southCurveX} from './keihan-rail-traces.mjs';
import {finishCrossingShoulders} from './keihan-street-ground.mjs';
import {createMappedBuildingFinishes} from './mapped-building-finishes.mjs';
import {appendKeihanRailBackground,keihanYardDetail} from './keihan-rail-background.mjs';
import {integratedTerrainTriangles} from './terrain-triangles.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const ground=(x,z)=>heightAt(terrain,x,z);
const [east,west]=keihanTracks(createKeihanStationSpec(features,makePathSurfaces(features,ground)));
const numbers=[831207513,831207514,831207515,831207516,831207475,831207458,831207519,831207517,831207523,831207534,831207369,831207322,831207368,223276582];
const buildings=features.buildings.filter(b=>numbers.includes(Number(b.id.slice(4))));
const segments=[{a:[-312,30,-126],b:[-311,30,-122]}];

test('only the exposed ends and returns use the mineral batch, leaving ownership and rail clearance intact',()=>{
 const before=JSON.stringify(buildings),result=createMappedBuildingFinishes({buildings,segments,ground});
 assert.equal(buildings.length,numbers.length);
 assert.equal(result.detailedIds.size,0);
 assert.equal(result.stats.railFaces,24);
 assert.ok(result.stats.triangles<1600);
 assert.equal(result.stats.extraLights,0);
 assert.equal(result.stats.perFrameWork,false);
 assert.equal(result.stats.materials,1);
 assert.ok(result.stats.batches<=2);
 assert.equal(JSON.stringify(buildings),before);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 result.group.traverse(o=>{
  if(!o.isMesh)return;
  assert.equal(o.material.name,'Mapped context mineral');
  const {position:p,uv,color}=o.geometry.attributes;
  assert.ok(color.normalized);
  assert.equal(color.count,p.count);
  assert.equal(uv.count,p.count);
  assert.ok(uv.array.every(Number.isFinite));
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);
   assert.ok(x>=-398&&x< -290);
   if(z> -80)assert.ok(x<west.xAt(z)-2.03||x>east.xAt(z)+2.03,'wall enters the ballast');
  }
  for(let i=0;i<p.count;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
   assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7);
  }
 });
 result.dispose();
});

test('the station background respects the selected route and all exclusions',()=>{
 const missing=[{a:[0,0,0],b:[1,0,0]}];
 for(const options of [{segments:missing},{omitBuilding:()=>true},{excludesBuilding:()=>true}]){
  const result=createMappedBuildingFinishes({buildings,segments,ground,...options});
  assert.equal(result.stats.triangles,0);
  assert.equal(result.stats.materials,0);
  assert.equal(result.stats.railFaces,undefined);
  result.dispose();
 }
});

test('each roadside wall reaches below its local ground and Pearl uses the street grade for its six floors',()=>{
 for(const building of buildings){
  const vertices=[];
  const faces=appendKeihanRailBackground([building],ground,(_,point)=>vertices.push(point),()=>false);
  let bases=0;
  for(let i=0;i<vertices.length;i+=6){
   const [x,y,z]=vertices[i],end=vertices[i+2];
   if(vertices[i+1][1]-y<5||y>=ground(x,z))continue;
   const onCorner=([u,,v])=>Math.hypot(x-u,z-v)<.1;
   if(!building.points.some(onCorner))continue;
   bases++;
   if(building.id==='way/223276582')assert.ok(y>27&&y<27.5);
   for(let j=0;j<=12;j++){
    const t=j/12;
    assert.ok(y<ground(x+(end[0]-x)*t,z+(end[2]-z)*t)-.08,building.id);
   }
  }
  assert.equal(bases,faces,building.id);
 }
});

test('both fascia boards and roof sheets meet at the corner visible over the south crossing',()=>{
 const b=buildings.find(b=>b.id==='way/831207513'),[x,,z]=b.points[0],tips=[];
 const roof=Math.max(...b.points.map(([x,,z])=>ground(x,z)))+6;
 appendKeihanRailBackground([b],ground,(_,[u,y,v])=>{
  const overhang=Math.hypot(u-x,v-z);
  if(Math.abs(y-roof)<.006&&overhang>.28&&overhang<.76)tips.push([u,v]);
 },()=>false);
 assert.ok(tips.length>=4);
 for(const [u,v]of tips)assert.ok(Math.hypot(u-tips[0][0],v-tips[0][1])<.0001);
});

test('changed outlines, changed heights and unusable floor data cannot acquire a second finish',()=>{
 for(const b of buildings){
  const moved=b.points.map(([x,y,z])=>[x+.08,y,z]);
  for(const bad of [{...b,points:moved},{...b,points:b.points.slice(1)},{...b,tags:{height:'5.2'}}]){
   assert.equal(appendKeihanRailBackground([bad],ground,()=>assert.fail(b.id),()=>false),0);
  }
 }
 assert.equal(appendKeihanRailBackground(buildings,()=>NaN,()=>assert.fail(),()=>false),0);
});

test('the two courts follow the curved railway without painting ballast, feet of fences or other properties',()=>{
 const positions=[],expected=[];
 for(const z of [-58,-51,-45,-36,-30,-23,-21,-12]){
  for(const [j,line]of [east,west].entries()){
   const x=line.xAt(z);
   assert.ok(Math.abs(x-southCurveX[j](z))<1e-6);
   const dir=j?-1:1;
   for(const [offset,weight]of [[0,0],[j?2.399:2.249,0],[3.317,1],[15,0]]){
    positions.push(x+dir*offset,30,z);
    expected.push(weight);
   }
  }
 }
 const mesh=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(positions,3);
 const k=new THREE.Float32BufferAttribute(new Float32Array(p.count),1);
 mesh.setAttribute('position',p);
 mesh.setAttribute('entranceGround',k);
 finishCrossingShoulders(mesh,features);
 assert.deepEqual(Array.from(k.array),expected);
 assert.deepEqual(Array.from(p.array),Array.from(new Float32Array(positions)));
 // The lane pinches at the first house south of Palace Inari. The last
 // sample there should be in the fade immediately beside the building.
 p.setXYZ(0,west.xAt(-19)-3.317,30,-19);
 finishCrossingShoulders(mesh,features);
 assert.ok(k.getX(0)>.92&&k.getX(0)<.94);
 k.array.fill(0);
 const missing=new Set(['way/831207513','way/831207519']);
 const changed={...features,buildings:features.buildings.filter(b=>!missing.has(b.id))};
 assert.deepEqual(keihanYardDetail(changed),[]);
 finishCrossingShoulders(mesh,changed);
 assert.ok(k.array.every(x=>x===0));
});

test('both graded strips survive sampling on the stitched DEM cells',()=>{
 const tile={xmin:-330,zmin:-70,cols:5,rows:11,step:10};
 const detailBounds=keihanYardDetail(features);
 const vertices=integratedTerrainTriangles(tile,[],()=>null,ground,{detailBounds});
 assert.ok(vertices.length/9<2900);
 const mesh=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(vertices,3);
 const k=new THREE.Float32BufferAttribute(new Float32Array(p.count),1);
 mesh.setAttribute('position',p);
 mesh.setAttribute('entranceGround',k);
 finishCrossingShoulders(mesh,features);
 const pavedEast=new Set(),pavedWest=new Set();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  if(k.getX(i)<=0)continue;
  const onEast=x-east.xAt(z)>2.249;
  assert.ok(onEast||west.xAt(z)-x>2.399);
  if(k.getX(i)>.8)(onEast?pavedEast:pavedWest).add(z);
 }
 assert.ok(pavedEast.size>=46);
 assert.ok(pavedWest.size>=65);
 mesh.dispose();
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

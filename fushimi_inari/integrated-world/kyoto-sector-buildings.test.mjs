import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {kyotoWalls} from './kyoto-wall-layout.mjs';
import {buildSectorBuildings,filterSectorBuildings} from './kyoto-sector-buildings.mjs';

const p=[[0,0],[6,0],[6,8],[0,8]],house={x:3,z:4,h:6,n:2,p,u:'411'};
const path=(a,b,tags={})=>({tags:{highway:'residential',...tags},points:[a,b]});
const road=path([-10,0,-3],[20,0,-3]);
const wallMaterial=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
const build=(b,paths=[],ground=()=>0)=>buildSectorBuildings([b],{ground,paths,wallMaterial});
const panels=finish=>Array.from({length:finish.count},(_,i)=>finish.array[4*i+3]%16);
function existing(profile,footprint=p,sacred=false){
 const walls=kyotoWalls([road]),ring=footprint.map(([x,z])=>[x,0,z]);
 walls.append('way/123',ring,{},ring.map(([x])=>9+x/6),8,sacred,profile);
 return walls.geometry().attributes;
}

test('the current map keeps its footprint and total height with a sealed survey-rise gable',()=>{
 for(const ring of [p,p.toReversed(),[...p.slice(1),p[0]]]){
  const {position,wallFinish}=existing({roofRise:2,levels:2},ring);
  assert.equal(position.count,14*3);
  const tiles=panels(wallFinish);
  let gables=0,slopes=0;
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
   if(i<24){assert.ok(y===9||y===16);continue;}
   if(y===18)assert.equal(x,3);else assert.equal(y,16);
   if(tiles[i]===11){assert.ok(z===0||z===8);gables++;}
   else {assert.ok(tiles[i]>=14);slopes++;}
  }
  assert.equal(gables,6);
  assert.equal(slopes,12);
 }
});

test('height profiles respect plausible storeys and fall back to a flat cap for unsuitable plans',()=>{
 const flat=existing({levels:2});
 assert.equal(flat.position.count,30);
 assert.ok(panels(flat.wallFinish).slice(0,24).every(id=>id<12));
 assert.ok(panels(existing({levels:12}).wallFinish).slice(0,24).every(id=>id>=12));
 for(const attrs of [
  existing({roofRise:2},p,true),existing({roofRise:7}),
  existing({roofRise:2},[[0,0],[6,0],[4,8],[0,8]]),
  existing({roofRise:2},[[0,0],[6,0],[6,4],[3,4],[3,8],[0,8]])
 ]){
  for(let i=0;i<attrs.position.count;i++)assert.ok([9,18].includes(attrs.position.getY(i)));
 }
});

test('visuals and collisions reject through streets, near misses, enclosed lanes and Tōfukuji platform roofs',()=>{
 const crossing=path([-40,0,4],[70,0,4]);
 for(const street of [
  crossing,path([2,0,2],[4,0,7],{highway:'footway'}),path([-20,0,4],[-.55,0,4]),
  path([-40,0,-.59],[70,0,-.59])
 ]){
  assert.deepEqual(filterSectorBuildings([house],[street]),[]);
  const result=build(house,[street]);
  assert.deepEqual(result.records,[]);
  assert.equal(result.group.children.length,0);
  result.dispose();
 }
 for(const tags of [{bridge:'yes'},{tunnel:'yes'},{highway:'proposed'}]){
  assert.deepEqual(filterSectorBuildings([house],[path(...crossing.points,tags)]),[house]);
 }
 assert.deepEqual(filterSectorBuildings([{...house,x:-251.77,z:-1585.47}],[]),[]);
 assert.deepEqual(filterSectorBuildings([house],[road]),[house]);
});

test('LOD2 keeps measured gable coordinates, cancels internal seams and seats all sides above a slope',()=>{
 const r=[
  0,6,0, 0,6,8, 3,8,8, 0,6,0, 3,8,8, 3,8,0,
  3,8,0, 3,8,8, 6,6,8, 3,8,0, 6,6,8, 6,6,0
 ];
 const result=build({...house,r},[],x=>9+x/6);
 const {position}=result.group.children[0].geometry.attributes;
 assert.equal(result.stats.roofs,1);
 assert.equal(result.stats.triangles,8+4+6*2);
 assert.ok(position.getY(0)<9);
 for(let i=0;i<r.length;i+=3){
  const k=24+i/3;
  assert.equal(position.getX(k),r[i]);
  assert.equal(position.getY(k),r[i+1]+10);
  assert.equal(position.getZ(k),r[i+2]);
 }
 result.dispose();
});

test('a stepped roof closes the vertical terrace edge, a partial mesh retains a backing plate',()=>{
 const r=[
  0,6,0, 0,6,8, 3,6,8, 0,6,0, 3,6,8, 3,6,0,
  3,9,0, 3,9,8, 6,9,8, 3,9,0, 6,9,8, 6,9,0
 ];
 const result=build({...house,r});
 const {position}=result.group.children[0].geometry.attributes;
 let closed=false;
 for(let i=0;i<position.count;i+=3){
  if([0,1,2].every(k=>position.getX(i+k)===3)
    &&position.getY(i)<6&&position.getY(i+2)===9)closed=true;
 }
 assert.ok(closed);
 assert.equal(build({...house,r:r.slice(0,9)}).stats.triangles,8+1+3*2+2);
 assert.equal(build({...house,r:[NaN,1]}).stats.triangles,10);
 result.dispose();
});

test('a street-facing shop has a distinct shaded entrance below repeating balconies, leaving the lane clear',()=>{
 for(const ring of [p,p.toReversed()]){
  const result=build({...house,p:ring,h:9,n:3,u:'413'},[road]);
  const mesh=result.group.children[0],{position,wallFinish}=mesh.geometry.attributes;
  const tiles=panels(wallFinish);
  let upper=0,lower=0,curtain=0,min=1,max=0;
  assert.equal(result.stats.fronts,1);
  for(let i=0;i<position.count;i++){
   const z=position.getZ(i),y=position.getY(i);
   if(y<2)assert.ok(z>=-.14);
   if(Math.abs(z+.136)<.001)curtain++;
   if(z!==0)continue;
   if(tiles[i]===12){assert.ok(y>=3);upper++;}
   if(tiles[i]===1){
    assert.ok(y<=3);lower++;
    min=Math.min(min,wallFinish.getX(i));max=Math.max(max,wallFinish.getX(i));
   }
  }
  assert.equal(lower,6);assert.equal(upper,6);assert.ok(curtain>0&&min<max);
  assert.ok(mesh.castShadow&&mesh.receiveShadow);
  let retired=0;
  mesh.geometry.addEventListener('dispose',()=>retired++);
  wallMaterial.addEventListener('dispose',()=>assert.fail('borrowed wall material disposed'));
  result.dispose();
  assert.equal(retired,1);
  assert.equal(result.group.children.length,0);
 }
});

test('the north survey remains one packed draw per nonempty cell with a bounded triangle budget',()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+name+'.json',import.meta.url)));
 const {terrain,paths}=read('north'),ground=(x,z)=>heightAt(terrain,x,z);
 let total=0,visible=0,measured=0,triangles=0;
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const source=read('bldg-'+i+'-'+j);
  const result=buildSectorBuildings(source,{ground,paths,wallMaterial});
  assert.equal(result.group.children.length,1);
  assert.equal(result.stats.buildings,result.records.length);
  const mesh=result.group.children[0],{position,wallFinish,uv}=mesh.geometry.attributes;
  assert.equal(mesh.material,wallMaterial);
  assert.equal(position.count,result.stats.triangles*3);
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(uv.normalized&&uv.array instanceof Uint16Array);
  assert.ok(wallFinish.normalized&&wallFinish.array instanceof Uint8Array);
  assert.equal(uv.count,position.count);
  assert.equal(wallFinish.count,position.count);
  total+=source.length;visible+=result.records.length;measured+=result.stats.roofs;
  triangles+=result.stats.triangles;
  result.dispose();
 }
 assert.ok(visible>.9*total&&measured>.95*visible);
 assert.ok(triangles<visible*96);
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

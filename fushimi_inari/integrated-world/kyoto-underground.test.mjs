import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {centralSurface,centralPaving} from './kyoto-central-ground.mjs';
import {localWalks} from './kyoto-city-walks.mjs';
import {undergroundPlan,passageFloor} from './kyoto-underground-access.mjs';
import {undergroundEntrance} from './kyoto-underground-entrance.mjs';
import {undergroundGallery} from './kyoto-underground.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {streetUV} from './kyoto-avenue-prints.mjs';
import {galleryUV} from './kyoto-underground-prints.mjs';
import {createZenWeather} from './zen-weather.mjs';
import {WALKING_EYE_HEIGHT as eye} from './walking-motion.mjs';

const survey=JSON.parse(readFileSync(new URL('../geography/kyoto/central/survey.json',import.meta.url)));
const surface=centralSurface(survey),{ground,underground:plan}=surface;
const down=new THREE.Vector3(0,-1,0),up=new THREE.Vector3(0,1,0);
const points=localWalks(ground,survey).sample('underground');

test('the Karasuma passage follows public stairs and keeps street and basement supports separate',()=>{
 assert.equal(plan.sections.length,23);
 assert.deepEqual(plan.wells.map(w=>[w.id,w.x,w.z]),[['4',-1206.796,-2213.633],['northwest',-1190.175,-2476.925]]);
 const distance=plan.sections.reduce((n,s)=>n+s.L,0);
 assert.ok(Math.abs(distance-327.15)<.01);
 const stairs=plan.sections.filter(s=>s.treads.length);
 assert.equal(stairs.length,3);
 // Above the north end of each gallery aisle, walking on the road must
 // never choose the ceiling or drop into the display cases below it.
 const x=-1176.564,z=-2309.77,y=ground(x,z)+.09;
 assert.equal(surface.height(x,z),y);
 assert.equal(surface.height(x,z,passageFloor),passageFloor);
 assert.ok(surface.contains(x,z,passageFloor+eye)&&surface.contains(x,z,y+eye));
 assert.equal(surface.contains(x,z,(passageFloor+y)/2+eye),false);
 assert.equal(surface.contains(x+5,z,passageFloor+eye),false);
 for(const s of plan.sections)for(const [x,z]of s.columns){
  assert.equal(surface.contains(x,z,passageFloor+eye),false);
 }
 for(const {point,L,r}of plan.wells){
  for(const d of [-1,1]){
   const [a,b]=point(L*.557,d*(r-.179));
   assert.equal(surface.contains(a,b,ground(a,b)+eye),false);
   assert.equal(surface.contains(a,b,passageFloor+eye),false);
  }
 }
 const partial=undergroundPlan({paths:survey.paths.filter(q=>q.id!=='way/891757299')},ground);
 assert.equal(partial.wells.length,0);
 assert.equal(partial.level(x,z,passageFloor),undefined);
});

test('the two clipped stair wells keep their surrounding pavement and cannot leak a patch of street',t=>{
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const ray=new THREE.Raycaster(new THREE.Vector3(),down,0,2);
 t.after(()=>material.dispose());
 for(const {point,start,end,r,cell:k}of plan.wells){
  const closed=centralPaving(k,surface.cells[k],ground,material);
  const open=centralPaving(k,surface.cells[k],ground,material,plan);
  t.after(()=>{closed.geometry.dispose();open.geometry.dispose();});
  assert.ok(open.geometry.index.count-closed.geometry.index.count<120);
  for(let i=0;i<=32;i++)for(let j=-5;j<=5;j++){
   const s=start+(end-start)*(.005+.99*i/32);
   const v=Math.abs(j)<5?j*r*.239:Math.sign(j)*(r+.018);
   const [x,z]=point(s,v);
   ray.ray.origin.set(x,ground(x,z)+1,z);
   const original=ray.intersectObject(closed)[0],cut=ray.intersectObject(open)[0];
   assert.ok(original);
   if(Math.abs(j)<5)assert.equal(cut,undefined);
   else assert.ok(cut&&Math.abs(original.distance-cut.distance)<.004);
  }
 }
});

function gallery(t){
 const scene=new THREE.Scene(),group=new THREE.Group(),cover=[];
 const activity=undergroundGallery(group,plan,cover);
 const camera=new THREE.PerspectiveCamera();
 const weather=createZenWeather({scene,camera,assembly:{streamedShelters:cover}});
 weather.setMode('drizzle');
 t.after(()=>{weather.dispose();activity.dispose();});
 function move(x,y,z){
  camera.position.set(x,y+eye,z);
  activity.update(camera);
  weather.update(.1,1);
  return weather.stats.shelter;
 }
 return {activity,move,group};
}

test('the complete interior is one local draw, resumes after culling and releases its buffers',t=>{
 const {activity,move,group}=gallery(t);
 move(-1176.568,30,-2344);
 assert.equal(group.children.length,0);
 move(-1218,30,-2213.6);
 assert.equal(group.children.length,1);
 const mesh=group.children[0],g=mesh.geometry;
 assert.ok(g.index.count/3<=6200&&activity.stats.bytes<560000);
 assert.equal(activity.stats.cases,35);
 assert.equal(activity.stats.columns,16);
 assert.equal(mesh.castShadow,false);
 for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
 assert.ok(g.attributes.uv.array.every(n=>n>=0&&n<=1));
 for(const key of Object.keys(galleryUV)){
  if(['paper','lamp','room'].includes(key))continue;
  const [x,y,u,v]=galleryUV[key];
  assert.ok(0<x&&x<u&&u<1&&0<y&&y<v&&v<1,key);
 }
 move(-1176.6,30,-2246);
 assert.equal(group.visible,false);
 move(-1176.6,passageFloor,-2246);
 assert.equal(group.visible,true);
 assert.equal(activity.stats.draws,1);
 let released=0;
 g.addEventListener('dispose',()=>released++);
 move(-1133,30,-2340);
 assert.equal(released,1);
 assert.equal(group.visible,false);
 move(-1176.6,passageFloor,-2340);
 assert.equal(group.visible,true);
 assert.notEqual(group.children[0],mesh);
});

test('every underground sample has headroom, dry shelter and a rendered floor within half a riser',t=>{
 const {move,group}=gallery(t);
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const portals=new THREE.Group();
 t.after(()=>{material.dispose();for(const m of portals.children)m.geometry.dispose();});
 let extra=0;
 for(const well of plan.wells){
  const p=railParts(streetUV);
  undergroundEntrance(p,well.cell,plan,ground);
  const mesh=p.flush(portals,material,'Entry '+well.id);
  extra+=mesh.geometry.index.count/3;
 }
 assert.ok(extra<1300);
 const ray=new THREE.Raycaster();
 let visits=0;
 for(const [x,y,z]of points){
  const rain=move(x,y,z);
  if(y>=29.88)continue;
  assert.ok(rain?.startsWith('karasuma-underground-'),[x,z]);
  assert.ok(group.visible);
  const floor=[...group.children,...portals.children];
  ray.ray.origin.set(x,y+.21,z);ray.ray.direction.copy(down);ray.far=.376;
  const hit=ray.intersectObjects(floor)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y)<.094,'Lost floor '+[x,y,z]);
  ray.ray.direction.copy(up);ray.far=1.869;
  assert.equal(ray.intersectObjects(floor).length,0,'Headroom '+[x,y,z]);
  visits++;
 }
 assert.ok(visits>700);
 assert.equal(move(-1176.6,30.19,-2347.48),null);
 assert.equal(move(-1226,30.05,-2190),null);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {centralSurface} from './kyoto-central-ground.mjs';
import {centralPlaces} from './kyoto-central.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {shichijoBridge,shichijoEntrances} from './kyoto-shichijo.mjs';
import {kawabata} from './kyoto-kawabata.mjs';
import {drawKamo} from './kyoto-kamo.mjs';
import {riverLoop} from './kyoto-river-walk.mjs';
import {createZenWeather} from './zen-weather.mjs';
import {WALKING_EYE_HEIGHT as eye} from './walking-motion.mjs';

const survey=JSON.parse(readFileSync(new URL('../geography/kyoto/central/survey.json',import.meta.url)));

function sceneAtBridge(t){
 const group=new THREE.Group(),s=centralSurface(survey),p=railParts(cityUV),cover=[];
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const river=drawKamo(group,s,material,material);
 const block=(x,z,w,d)=>s.addWalls([{p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])}]);
 shichijoBridge(p,cover);
 shichijoEntrances(p,s.ground,block);
 kawabata(p,s.ground,block);
 const bridge=p.flush(group,material,'Shichijō');
 group.updateMatrixWorld();
 const bank=group.getObjectByName('Kyoto · Kamo embankments');
 t.after(()=>{river.dispose();group.traverse(o=>o.geometry?.dispose());material.dispose();});
 return {group,s,river,cover,bank,bridge};
}

test('the towpath fits under the actual soffit and cannot step through either railing',t=>{
 const {s,bank,bridge}=sceneAtBridge(t);
 const ray=new THREE.Raycaster();
 const at=(x,y,z,mesh,dir)=>{
  ray.ray.origin.set(x,y,z);ray.ray.direction.set(0,dir,0);
  return ray.intersectObject(mesh)[0]?.point.y;
 };
 for(const x of [-461.55,-460.68,-459.81]){
  for(let z=-2475.11;z< -2457.91;z+=1.09){
   const y=s.height(x,z,29.16);
   assert.ok(s.contains(x,z,y+eye));
   assert.ok(Math.abs(at(x,y+eye,z,bank,-1)-y)<.04,'paving at '+[x,z]);
   assert.ok(at(x,y+.21,z,bridge,1)>y+1.97,'arch clearance at '+[x,z]);
  }
 }
 const x=-460.68,z=-2458.8;
 const below=s.height(x,z,29),above=s.height(x,z,33);
 assert.ok(above-below>3.75);
 assert.ok(s.contains(x,z,above+eye)&&s.contains(x,z,below+eye));
 assert.ok(!s.contains(x,-2457.65,above+eye)&&s.contains(x,-2457.65,below+eye));
 assert.ok(!s.contains(x,-2466,above+eye)&&s.contains(x,-2466,below+eye));
 assert.ok(!s.contains(x+1.12,z,below+eye)&&!s.contains(x-1.12,z,below+eye));
});

test('both stepped approaches have physical treads and the riverside stop sits on dry pavement',t=>{
 const {s,bank}=sceneAtBridge(t);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 for(const id of ['way/361127300','way/464674317']){
  const [[x,,z],[u,,v]]=survey.paths.find(p=>p.id===id).points;
  const start=s.height(x,z),end=s.height(u,v);
  assert.ok(start-end>3.45&&start-end<3.94);
  for(let j=0;j<=42;j++){
   const a=x+(u-x)*j/42,b=z+(v-z)*j/42,y=s.height(a,b);
   assert.ok(s.contains(a,b,y+eye));
   ray.ray.origin.set(a,y+eye,b);
   assert.ok(Math.abs(ray.intersectObject(bank)[0]?.point.y-y)<.18,'tread at '+[a,b]);
  }
 }
 const [x,y,z]=centralPlaces.find(p=>p.id==='kamo_walk').checkpoint;
 assert.ok(riverLoop.some(([u,v])=>u===x&&v===z));
 assert.ok(y-(28.2-(z+2466)*.0034)>1);
 assert.ok(Math.abs(s.height(x,z)-y)<.02);
});

test('rain stops below Shichijō and continues on the deck at the same coordinates',t=>{
 const {cover}=sceneAtBridge(t);
 const camera=new THREE.PerspectiveCamera();
 const weather=createZenWeather({scene:new THREE.Scene(),camera,assembly:{streamedShelters:cover}});
 t.after(()=>weather.dispose());
 weather.setMode('drizzle');
 for(const [y,z,expected]of [[30.85,-2458.8,'shichijo-bridge'],[34.7,-2458.8,null],[30.85,-2455,null]]){
  camera.position.set(-460.68,y,z);weather.update(.1,1);
  assert.equal(weather.stats.shelter,expected);
 }
});

test('the new trees leave both sidewalks open and the blue bridge sign is readable between the posts',t=>{
 const {s,bridge}=sceneAtBridge(t);
 for(const id of ['way/420052113','way/548816439','way/112550267','way/361226707']){
  const {points}=survey.paths.find(p=>p.id===id);
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.22);
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
    if(b<=-2340)assert.ok(s.contains(a,b),id+' blocked at '+[a,b]);
   }
  }
 }
 const {checkpoint:[x,y,z],lookAt}=centralPlaces.find(p=>p.id==='kamo');
 const camera=new THREE.PerspectiveCamera(45,16/9,.2,203);
 camera.position.set(x,y+eye,z);camera.lookAt(...lookAt);camera.updateMatrixWorld();
 const center=new THREE.Vector3(-455.36+.061,s.ground(-455.36,-2456.23)+3.67,-2456.23);
 const screen=center.clone().project(camera);
 assert.ok(Math.abs(screen.x)<.93&&Math.abs(screen.y)<.9&&screen.z<1);
 const ray=new THREE.Raycaster(camera.position,center.clone().sub(camera.position).normalize());
 assert.ok(ray.intersectObject(bridge)[0].point.distanceTo(center)<.002);
});

test('the river stays below its previous 95,558 triangles including all trees and one nearby moving flock',t=>{
 const {river,group}=sceneAtBridge(t);
 assert.equal(group.children.length,3);
 river.plant();river.plant();
 let calls=0,triangles=0;
 group.traverse(o=>{
  if(!o.isMesh)return;
  assert.equal(o.material.transparent,false);
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),o.name);
  calls++;triangles+=o.geometry.index.count/3;
 });
 assert.equal(calls,5);
 assert.ok(triangles<=95558,triangles+' triangles');
 const ducks=group.getObjectByName('Kyoto · Kamo ducks');
 assert.ok(!ducks.visible&&ducks.geometry.index.count/3<350);
 const camera=new THREE.PerspectiveCamera();
 camera.position.set(-457.5,30.91,-2430);
 let time=0;
 const tick=options=>river.animate(camera,time+=.064,options);
 tick({});tick({});
 assert.ok(ducks.visible);
 const frozen=ducks.position.clone();
 for(const options of [{blocked:true},{reducedMotion:true},{}])tick(options);
 assert.ok(frozen.equals(ducks.position));
 tick({});assert.ok(!frozen.equals(ducks.position));
 for(let j=0;j<1100;j++){
  tick({});const {x,y,z}=ducks.position;
  assert.ok(x> -484&&x< -474&&z> -2441&&z< -2432);
  assert.ok(Math.abs(y-(28.2-(z+2466)*.0034))<.004);
 }
 tick({light:'night'});assert.ok(!ducks.visible);
 camera.position.x=-660;tick({});assert.ok(!ducks.visible);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {castleUV} from './kyoto-nijo-art.mjs';
import {drawNijo} from './kyoto-nijo-castle.mjs';
import {nijoPlan,nijoLevel,replacesNijoShell,nijoRoute,nijoKeep,nijoGarden,nijoReturn,
 nijoLoop,nijoExit,nijoView,landingY,keepY} from './kyoto-nijo-access.mjs';
import {nijoPaving} from './kyoto-nijo-paving.mjs';
import {source,districtVisit,walk,checkSpace,checkBudget,near} from './kyoto-nijo-checks.mjs';

const plan=nijoPlan(source),sectors=['2-7','2-8','2-9','3-7','3-8','3-9','4-7','4-8','4-9'];
const trips=[nijoRoute,nijoKeep,nijoGarden,nijoReturn,nijoLoop,nijoExit].map(f=>f(source.paths));
const castle=t=>districtVisit(t,drawNijo,nijoLevel,replacesNijoShell,sectors,nijoPaving);

test('Nijō keeps two separate moats, island gardens and ten bridge crossings at their surveyed outlines',t=>{
 const {s,visit,road,cover,removed}=castle(t);
 assert.equal(removed,32);assert.equal(cover.length,8);
 assert.equal(plan.plots.size,92);assert.equal(nijoPlan(source),plan);
 assert.equal(plan.bridges.length,10);
 assert.deepEqual(plan.water.map(w=>w.holes.length),[1,1,3,2]);
 for(const {a,b}of plan.bridges){
  for(let i=0;i<=20;i++)assert.ok(s.contains(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20));
 }
 const water=visit(...nijoView).find(m=>m.name.includes('Nijō moats'));
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 for(const [i,[x,z]] of [[-2480,-5117],[-2385,-5195],[-2164,-5117],[-2234,-5370]].entries()){
  assert.equal(s.contains(x,z),false);
  down.ray.origin.set(x,50,z);
  const level=plan.water[i].y;
  near(down.intersectObject(water,false)[0].point.y,level,.001);
  assert.ok(down.intersectObject(road(x,z),false)[0].point.y<level);
 }
});

test('Karamon, Honmaru terrace and Seiryū-en connect to the eastern approach both ways',t=>{
 const {s}=castle(t),[approach,keep,garden,back,loop,exit]=trips;
 assert.deepEqual(approach[0],[-1935.166,-5074.599]);
 assert.deepEqual(approach.at(-1),keep[0]);assert.deepEqual(keep.at(-1),nijoView);
 assert.deepEqual(garden[0],nijoView);assert.deepEqual(garden.at(-1),back[0]);
 assert.deepEqual(back.at(-1),approach[0]);assert.deepEqual(loop[0],loop.at(-1));
 assert.deepEqual(exit[0],keep[0]);assert.deepEqual(exit.at(-1),loop[0]);
 near(s.height(...nijoView),keepY,.001);
 near(s.height(...plan.climb[1]),landingY,.001);near(s.height(...plan.climb[2]),landingY,.001);
 for(const line of trips)near(walk(s,line),walk(s,line.slice().reverse()),.0001);
 near(walk(s,loop),1820.153,.002);
});

test('the stone and grille samples stay separate and the palace remains visible from the keep',t=>{
 const {s,visit}=castle(t),[x,z]=nijoView,eye=s.height(x,z)+1.67;
 const [a,b,c,e]=castleUV.weathered,[i,j,k,l]=castleUV.grille;
 assert.ok(i>c||k<a||j>e||l<b);
 const scene=visit(x,z);
 for(const [u,v,y] of [[-2268,-5217,44],[-2274,-5208,47],[-2279,-5224,47]]){
  const line=new THREE.Raycaster(new THREE.Vector3(x,eye,z),new THREE.Vector3(u-x,y-eye,v-z).normalize());
  assert.match(line.intersectObjects(scene,false)[0].object.name,/Honmaru Palace/);
 }
});

test('the castle circuit has support and headroom across all gates, treads and bridges',t=>{
 checkSpace(castle(t),trips[4],/gravel|keep terrace|mon|gate|Garden/);
});

test('castle geometry streams by section, applies autumn once and stays within budget',t=>{
 const run=castle(t),{root,app,visit}=run,camera={position:{x:-2204.569,z:-5345.985}};
 assert.equal(root.children[0].children.length,0);
 app.update(camera);assert.equal(root.children[0].children.length,1);
 const list=visit(camera.position.x,camera.position.z);
 const maple=list.find(m=>m.name.includes('Seiryū-en maples')&&!m.geometry.attributes.honganjiLight);
 const {color}=maple.geometry.attributes,v=color.version,spring=color.array.slice();
 app.setLight(1,.7);app.update(camera,1,{season:'autumn'});
 assert.equal(color.version,v+1);assert.ok(color.array.some((n,i)=>n!==spring[i]));
 app.update(camera,2,{season:'autumn',reducedMotion:true});assert.equal(color.version,v+1);
 app.setLight(0);
 checkBudget(run,trips[4],24,52500,13800000);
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

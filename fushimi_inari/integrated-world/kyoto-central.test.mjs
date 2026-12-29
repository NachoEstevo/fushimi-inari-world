import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {installKyotoExpansion} from './kyoto-expansion.mjs';
import {centralPlaces,deckElevation} from './kyoto-central.mjs';
import {centralSurface} from './kyoto-central-ground.mjs';
import {cityWalkers} from './kyoto-central-visitors.mjs';
import {lastStep,squareX,stairHeight,stationStairs} from './kyoto-station-stairs.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {createZenWeather} from './zen-weather.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+name+'.json',import.meta.url)));
const north=load('north'),central=load('central/survey');
const destination=id=>centralPlaces.find(p=>p.id===id).checkpoint;

function viewer(t,intercept){
 const scene=new THREE.Scene(),events=[],requests=[];
 const ground=(x,z)=>heightAt(north.terrain,x,z);
 const assembly={ground,streetFinish:{aggregate:null},surfaces:{segments:[]},walkHeight:ground,isWalkable:()=>false};
 const material=new THREE.MeshBasicMaterial();
 const previous=globalThis.requestAnimationFrame;
 globalThis.requestAnimationFrame=fn=>queueMicrotask(fn);
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  const name=url.split('kyoto/')[1].replace('.json','');
  requests.push(name);
  return intercept?.(name,options)??{ok:true,json:async()=>load(name)};
 });
 const api=installKyotoExpansion({scene,assembly,features:{paths:[]},report:s=>events.push(s),
  pathGroup:scene,buildingGroup:scene,waterMaterial:material,wallMaterial:material});
 t.after(()=>{
  api.dispose();material.dispose();
  if(previous)globalThis.requestAnimationFrame=previous;
  else delete globalThis.requestAnimationFrame;
  assert.equal(scene.children.length,0);
 });
 return {api,assembly,scene,events,requests};
}

test('planning only loads the two surveys and shares the exact Hommachi junction',async t=>{
 const {api,requests,scene,assembly}=viewer(t);
 assert.deepEqual(central.walk[0],north.walk.at(-1));
 const approach=[north.walk[0]];
 const [bridge,station]=await Promise.all([api.route(approach,'shichijo'),api.route(approach,'kyoto_station')]);
 assert.deepEqual(requests,['north','central/survey']);
 assert.equal(scene.children.length,0);
 assert.equal(assembly.isWalkable(-498.44,-2458.57),false);
 assert.deepEqual(station.slice(0,bridge.length),bridge);
 assert.equal(bridge.at(-1)[0],central.walk[central.stops.shichijo][0]);
 assert.equal(station.at(-1)[0],central.walk.at(-1)[0]);
 assert.ok(station.some(([x,y,z])=>x< -497&&x> -500&&Math.abs(y-.09-deckElevation(x,z))<.001));
 await assert.rejects(api.route(approach,'somewhere'),/Unknown/);
});

async function sweep({api,assembly},points,high,maxJump){
 let previous,count=0;
 for(let i=1;i<points.length;i++){
  const [a,,b]=points[i-1],[u,,v]=points[i];
  const n=Math.ceil(Math.hypot(u-a,v-b)/.1);
  await api.update(a,b,high);
  for(let j=0;j<=n;j++){
   const x=a+(u-a)*j/n,z=b+(v-b)*j/n;
   const y=assembly.walkHeight(x,z,previous);
   if(!Number.isFinite(y)||!assembly.isWalkable(x,z))assert.fail('Blocked at '+[x,y,z]);
   if(previous!==undefined&&Math.abs(previous-y)>maxJump)assert.fail('Height discontinuity at '+[x,y,z]);
   previous=y;count++;
  }
 }
 return count;
}

test('streamed streets, approaches, handrails and shop props never cut the public route',async t=>{
 const state=viewer(t),{scene,api,events,assembly}=state;
 assert.ok(await sweep(state,central.walk,false,.05)>18000);
 assert.ok(await sweep(state,[central.walk.at(-1),[-1255.555,0,-2096],[lastStep+.94,0,-2096]],true,.07)>1600);
 for(const {checkpoint:[x,,z]}of centralPlaces){
  await api.update(x,z,true);
  assert.ok(assembly.isWalkable(x,z));
 }
 for(const mode of ['day','gold','night'])api.setMode(mode);
 for(const kind of ['station','avenue','river']){
  for(const {points}of cityWalkers(kind,assembly.walkHeight))await sweep(state,points,false,.06);
  scene.traverse(o=>{
   if(!o.geometry)return;
   for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),o.name);
  });
 }
 assert.ok(events.every(e=>e.central<=12&&e.failures===0));
 assert.ok(events.at(-1).released>0);
 await api.update(-300,-182,false);
 assert.equal(events.at(-1).active,0);
 assert.equal(assembly.kyotoCentralSurvey.buildings.length,0);
 assert.equal(scene.children.length,0);
});

test('the grand staircase climbs 35 m from the square and lights 125 distinct risers',()=>{
 const risers=[];
 stationStairs(railParts(cityUV),{riser(...args){risers.push(args);}});
 assert.equal(risers.length,125);
 assert.deepEqual(risers.map(r=>r[4]),Array.from({length:125},(_,i)=>i));
 assert.ok(Math.abs(stairHeight(lastStep+1,-2096)-stairHeight(squareX,-2096)-35)<.001);
 assert.equal(stairHeight(squareX,-2105),undefined);
 const bank=centralSurface(central);
 assert.ok(bank.contains(-498.44,-2458.57));
 assert.equal(bank.contains(-498.44,-2457.7),false);
 assert.equal(bank.contains(-498.44,-2455),false);
});

test('the walk along Shiokōji stages the facade, square and concourse separately',async t=>{
 const {api,scene,assembly}=viewer(t);
 const names=['curtain wall','Karasuma plaza','observation tower','atrium lattice','illuminated staircase'];
 const visible=name=>!!scene.getObjectByName('Kyoto · '+name);
 for(const [x,expected] of [[-795,0],[-845,1],[-890,2],[-930,3],[-950,4],[-1005,5]]){
  await api.update(x,-2249,true);
  assert.deepEqual(names.filter(visible),names.slice(0,expected));
 }
 await api.update(-1226,-2187,true);
 assert.ok(assembly.isWalkable(-1225,-2187));
 assert.ok(!assembly.isWalkable(-1222.09,-2187.33),'information board');
 assert.ok(!assembly.isWalkable(-1232.61,-2207),'arcade support');
 await api.update(-498,-2458,true);
 assert.ok(!names.some(visible));
});

test('the tower stop fits the hotel sign and mast inside the walking camera',()=>{
 const {checkpoint:[x,y,z],lookAt}=centralPlaces.find(a=>a.id==='kyoto_tower');
 const camera=new THREE.PerspectiveCamera(45,16/9,.2,203);
 camera.position.set(x,y+1.79,z);camera.lookAt(...lookAt);camera.updateMatrixWorld();
 for(const point of [[-1216.98,161,-2272.3],[-1216,58.1,-2245.34]]){
  const screen=new THREE.Vector3(...point).project(camera);
  assert.ok(Math.abs(screen.y)<.88&&Math.abs(screen.x)<.6&&screen.z<1);
 }
});

test('the rain follows built roofs while the plaza and top of the stairs stay open',async t=>{
 const {api,assembly}=viewer(t);
 const camera=new THREE.PerspectiveCamera(),scene=new THREE.Scene();
 const weather=createZenWeather({scene,camera,assembly});
 t.after(()=>weather.dispose());weather.setMode('drizzle');
 function shelter(x,z,y=31.8){
  camera.position.set(x,y,z);weather.update(.1,1);
  return weather.stats.shelter;
 }
 assert.equal(shelter(-1255,-2096),null);
 await api.update(-1255,-2096,true);
 assert.equal(shelter(-1255,-2096),'kyoto-atrium-10');
 assert.equal(shelter(-1255,-2116),'kyoto-central-gate');
 assert.equal(shelter(-1231,-2190),'karasuma-arcade-0');
 assert.equal(shelter(-1277,-2160),'karasuma-bus-1277.79');
 assert.equal(shelter(-1226,-2190),null);
 assert.equal(shelter(-1255,-2096,85),null);
 assert.equal(shelter(lastStep+1,-2096,79),null);
 assert.equal(weather.stats.shelterMaskSlots,4);
 assert.equal(weather.stats.draws,1);
 await api.update(-498,-2458,true);
 assert.equal(shelter(-1255,-2096),null);
});

test('a cancelled survey can finish late without moving the player or fetching meshes',async t=>{
 let release;
 const delay=new Promise(done=>release=done);
 const {api,scene,requests}=viewer(t,key=>key==='central/survey'?delay:undefined);
 const ctrl=new AbortController();
 const pending=api.prepareTravel(destination('kyoto_station'),true,ctrl.signal,{x:-300,z:-182});
 ctrl.abort();await pending;
 release({ok:true,json:async()=>central});
 await new Promise(done=>setImmediate(done));
 assert.deepEqual(requests,['central/survey']);
 assert.equal(scene.children.length,0);
});

test('a trip keeps the origin resident until commit, rolls back on a missing cell and can retry',async t=>{
 let fail=false;
 t.mock.method(console,'warn',()=>{});
 const {api,assembly,events}=viewer(t,name=>fail&&name.startsWith('central/bldg-1-2')?{ok:false,status:503}:undefined);
 const [x,,z]=destination('kamo'),goal=destination('kyoto_station'),[u,,v]=goal;
 await api.update(x,z,false);
 const old=()=>assembly.isWalkable(x,z),newPlace=()=>assembly.isWalkable(u,v);
 assert.ok(old());assert.equal(newPlace(),false);
 const trip=()=>api.prepareTravel(goal,false,new AbortController().signal,{x,z});
 fail=true;
 await assert.rejects(trip(),/arrival area/);
 assert.ok(old());assert.equal(newPlace(),false);
 await api.update(x,z,false);
 fail=false;
 await trip();
 assert.ok(old()&&newPlace());
 const retained=events.at(-1).active;
 await api.update(u,v,false);
 assert.ok(newPlace());assert.equal(old(),false);
 assert.ok(events.at(-1).active<retained);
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

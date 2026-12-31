import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {westSurface} from './kyoto-west-ground.mjs';
import {drawUmekoji,replacesUmekojiShell,umekojiLevel,umekojiRoute} from './kyoto-umekoji.mjs';
import {umekojiPlan,umekojiNorthRoute,umekojiStationRoute,turnX,turnZ} from './kyoto-umekoji-access.mjs';
import {bayAngles} from './kyoto-umekoji-roundhouse.mjs';
import {excursionRoute} from './kyoto-umekoji-excursion.mjs';
import {parkTrees} from './kyoto-umekoji-grounds.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/west/'+id+'.json',import.meta.url)));
const source=read('survey'),ground=(x,z)=>heightAt(source.terrain,x,z);
const plan=umekojiPlan(source),route=umekojiRoute(source.paths),parcels=[];
const north=umekojiNorthRoute(source.paths),station=umekojiStationRoute(source.paths);
const at=plan.landing.at;
const platform=[route[51],at(2.35,-15.34),at(2.35,-14.21),at(2.35,-2.72),at(2.35,-1.28),at(49,-1.28)];
for(let i=0;i<4;i++)for(let j=4;j<=5;j++)parcels.push(...read('bldg-'+i+'-'+j));
const replaced=b=>replacesUmekojiShell(b.x,b.z);
const close=(a,b,e)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b);

function site(t){
 const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const surface=westSurface(source),cover=[],walls=[];
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawUmekoji(group,surface,{material},block,cover,source,material);
 const release=surface.addWalls(walls);
 const update=([x,z],time=0,options={reducedMotion:true})=>app.update({position:{x,z,y:28}},time,options);
 function prepare(q){
  let prev=Infinity;
  do{update(q);assert.ok(app.remaining<prev);prev=app.remaining;}while(app.remaining);
  group.updateMatrixWorld(true);
 }
 const find=name=>group.getObjectByName('Umekōji · '+name);
 const visible=()=>{
  const list=[];group.traverseVisible(m=>{if(m.isMesh)list.push(m);});return list;
 };
 t.after(()=>{release();app.dispose();material.dispose();});
 return {app,group,surface,material,cover,update,prepare,find,visible};
}

test('park models take the place of only the matched buildings, with twenty surveyed engine bays',()=>{
 assert.equal(plan.outlines.size,7);
 assert.equal(parcels.filter(replaced).length,13);
 assert.equal(bayAngles(plan).length,20);
 assert.equal(replacesUmekojiShell(-2687.1,-2233),false);
 assert.equal(umekojiLevel(-1110,-2172,ground,{}),undefined);
 assert.deepEqual(route[0],[-2149.443,-2254.309]);
 assert.deepEqual(route.at(-1),[-2689.8,-2172.47]);
 assert.deepEqual(north[0],[-2640.512,-2439.299]);
 assert.deepEqual(station.slice(0,5),north.slice(0,5));
 assert.deepEqual(station.at(-1),[-2691.004,-2340.259]);
});

test('east and north approaches, JR entrance and SL observation ramp remain open after streaming',t=>{
 const {surface}=site(t);
 t.after(surface.addWalls(parcels.filter(p=>!replaced(p))));
 function walk(points,w=0){
  let length=0,prev;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.18);
   length+=d;
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n-w*(v-z)/d,b=z+(v-z)*j/n+w*(u-x)/d;
    assert.ok(surface.contains(a,b),'blocked at '+a+','+b);
    const y=surface.height(a,b);
    if(prev!==undefined&&j>0)close(y,prev,.09);
    prev=y;
   }
  }
  return length;
 }
 close(walk(route),869.02,.02);
 close(walk(station),252.58,.01);
 close(walk(north),518.06,.01);
 for(const line of [platform,station,north,...plan.streets.map(p=>p.line)])for(const w of [0,.67,-.67])walk(line,w);
 for(const q of [[turnX,turnZ],[-2687.5,-2232.8],...plan.steam,at(2.35,-.3),at(18,-2.19)]){
  assert.equal(surface.contains(...q),false,'unexpected walk on '+q);
 }
});

test('covered walk, historic entrance and exhibits leave open clearance for a pedestrian',t=>{
 const {group,surface,prepare,cover}=site(t);
 for(const point of [station.at(-1),route[9],route[26],route[36],platform.at(-1)])prepare(point);
 assert.ok(cover.every(c=>c.roofY>c.floor+3));
 const targets=[];
 group.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!m.name.includes('lawns'))targets.push(m);});
 const ray=new THREE.Raycaster(),hits=[];
 for(const line of [platform,station,route])for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],a=surface.height(x,z),b=surface.height(u,v);
  const d=ray.ray.direction.set(u-x,b-a,v-z);
  ray.far=d.length();d.normalize();
  for(const w of [-.67,0,.67])for(const h of [.32,1.61]){
   ray.ray.origin.set(x-w*d.z,a+h,z+w*d.x);
   hits.length=0;
   ray.intersectObjects(targets,false,hits);
   assert.equal(hits.length,0,hits[0]?.object.name+' near '+hits[0]?.point.toArray());
  }
 }
});

test('the excursion stays on 510 m of track with bounded speed and a stop at both ends',()=>{
 const rail=excursionRoute(plan.steam,ground);
 close(rail.length,510.272,.002);
 const start=rail.centre(0),end=rail.centre(rail.period/2);
 assert.ok(start>36&&end<rail.length-6);
 assert.equal(rail.centre(12),start);
 assert.equal(rail.centre(rail.period/2+12),end);
 const a={},b={};
 for(let i=1;i<=1600;i++){
  const dt=rail.period/1600,t=dt*i,d=rail.centre(t);
  assert.ok(Math.abs(d-rail.centre(t-dt))/dt<3.28);
  rail.pose(d,a);rail.pose(d-12.19,b);
  close(Math.hypot(a.x-b.x,a.z-b.z),12.19,.07);
  close(a.y,ground(a.x,a.z)+.281,.1);
 }
});

test('motion options pause the locomotive and both coaches without clock jumps',t=>{
 const {prepare,update,find}=site(t),q=platform.at(-1);prepare(q);
 const loco=find('SL Steam · locomotive'),coach=find('SL Steam · car 1');
 const start=loco.position.clone(),rear=coach.position.clone();
 for(let i=0;i<160;i++)update(q,i*.14,{});
 assert.ok(loco.position.distanceTo(start)>7&&coach.position.distanceTo(rear)>7);
 const stopped=loco.position.clone();
 for(const flag of ['blocked','reducedMotion'])for(let i=0;i<10;i++)update(q,50+i,{[flag]:true});
 assert.ok(stopped.equals(loco.position));
 update(q,500,{});assert.ok(stopped.equals(loco.position));
 update(q,500.1,{});close(stopped.distanceTo(loco.position),.327,.033);
});

test('park batches are incremental, bounded, distance culled and release only their own resources',t=>{
 const {group,prepare,material,app,visible,update}=site(t);
 assert.equal(visible().length,0);
 update(route[0]);assert.equal(visible().length,1);
 const trees=parkTrees(plan,source);
 assert.ok(trees.trees.length>275&&trees.shrubs.length>120);
 let draws=0,triangles=0;
 for(const q of [...route,...station,...platform,...route.slice().reverse()]){
  prepare(q);const list=visible();
  draws=Math.max(draws,list.length);
  triangles=Math.max(triangles,list.reduce((n,m)=>n+m.geometry.index.count/3*(m.isInstancedMesh?m.count:1),0));
 }
 assert.ok(draws<=19,'draws '+draws);
 assert.ok(triangles<64000,'triangles '+triangles);
 const meshes=new Set();let bytes=0,released=0,shared=false;
 group.traverse(m=>{
  if(!m.isMesh||meshes.has(m.geometry))return;
  const g=m.geometry;meshes.add(g);
  g.addEventListener('dispose',()=>released++);
  for(const a of Object.values(g.attributes)){
   bytes+=a.array.byteLength;
   if(a.array instanceof Float32Array)assert.ok(a.array.every(Number.isFinite));
  }
  bytes+=g.index.array.byteLength;
 });
 assert.ok(bytes<4450000,'bytes '+bytes);
 material.addEventListener('dispose',()=>shared=true);
 app.setLight(1);prepare([-1300,-2170]);assert.equal(visible().length,0);
 app.dispose();app.dispose();assert.equal(group.children.length,0);
 assert.equal(released,meshes.size);assert.equal(shared,false);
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

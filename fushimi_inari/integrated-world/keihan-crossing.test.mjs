import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createKeihanStationSpec} from './keihan-station-spec.mjs';
import {buildKeihanCrossing} from './keihan-crossing.mjs';
import {railTraces,keihanTracks} from './keihan-rail-traces.mjs';
import {crossingRoad} from './keihan-crossing-deck.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';

const load=file=>JSON.parse(readFileSync(new URL('../geography/'+file+'.json',import.meta.url),'utf8'));
const f=load('features'),terrain=load('terrain');
const surfaces=makePathSurfaces(f,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),colliders=[],spec=createKeihanStationSpec(f,surfaces),tracks=keihanTracks(spec);
const crossing=buildKeihanCrossing(root,spec,f,surfaces,colliders);
const [group]=root.children;
root.updateMatrixWorld(true);
const road=crossingRoad(surfaces.segments,'way/946510942');
const local=crossingRoad(surfaces.segments,'way/118026958');
const near=(a,b,e=.0004)=>assert.ok(Math.abs(a-b)<e,a+' != '+b);
function down(mesh,x,z,height=31,limit=3){
 const r=new THREE.Raycaster(new THREE.Vector3(x,height,z),new THREE.Vector3(0,-1,0),0,limit);
 return r.intersectObject(mesh,true)[0]?.point.y;
}

test('KH34 continues the exact two station axes through both recorded crossings',()=>{
 assert.equal(crossing.built,true);
 assert.equal(crossing.westGate,true);
 for(const [i,t]of tracks.entries()){
  assert.deepEqual(t.start,spec.track.local(-i*spec.track.trackSpacing,25));
  for(const [x,z]of railTraces[i].points)near(t.xAt(z),x,1e-8);
  for(const [j,r]of [road,local].entries()){
   for(const sign of [-1,1]){
    const xAt=z=>t.xAt(z)+sign*spec.track.gauge*.5;
    const north=r.edge('north',xAt),south=r.edge('south',xAt);
    near(north[0],xAt(north[2]));near(south[0],xAt(south[2]));
    for(const v of [north,south]){
     const q=v===north?1:-1;
     for(const d of [-.004,.004]){
      const z=v[2]+d*q;
      near(down(group,xAt(z),z),v[1]+.015,.002);
     }
    }
    const z=t.crossingZ[j];
    const rail=down(group,xAt(z),z);
    const joint=down(group,xAt(z)+.083,z);
    const block=down(group,xAt(z)+.31,z);
    assert.ok(rail>joint-.003&&joint>block-.01,'inset flangeway beside a metal rail head');
    assert.ok(Math.abs(rail-surfaces.height(xAt(z),z))<.04);
   }
  }
 }
 const middle=road.seams.find(s=>s.k===1);
 near(Math.hypot(middle.north[0]-middle.south[0],middle.north[2]-middle.south[2]),8.5,.002);
 near(middle.line,2.5);
});

test('rendered crossing surfaces are finite, bounded and use one material',()=>{
 assert.ok(crossing.triangles<25000);
 assert.equal(crossing.emitters.length,5);
 for(const p of crossing.emitters)assert.ok(p.length===3&&p.every(Number.isFinite));
 assert.doesNotThrow(()=>crossing.setMode('night'));
 assert.equal(group.children.length,3);
 const mats=new Set();
 group.traverse(o=>{
  assert.ok(!o.isLight&&!o.isInstancedMesh);
  if(!o.isMesh)return;
  mats.add(o.material);
  const g=o.geometry;
  assert.ok(g.index&&g.index.array instanceof Uint16Array);
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(g.attributes.uv.array.every(n=>n>=0&&n<=1));
  const norm=g.attributes.normal;
  for(let i=0;i<norm.count;i++){
   near(Math.hypot(norm.getX(i),norm.getY(i),norm.getZ(i)),1,.01);
   if(o.userData.publicWalkSupport)assert.ok(norm.getY(i)>.94);
  }
 });
 assert.equal(mats.size,1);
 const n=colliders.length;
 assert.equal(buildKeihanCrossing(root,spec,f,surfaces,colliders),crossing);
 assert.equal(root.children.length,1);assert.equal(colliders.length,n);
});

test('only sidewalks and the two clipped forecourts supply extra ground, never the right of way',()=>{
 const floor=createPublicFloorQuery(THREE,root,{entryStoneMat:new THREE.MeshBasicMaterial()},surfaces);
 const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:(x,z)=>!!floor(x,z)});
 for(const [x,z]of [[-322.67,-137.6],[-307.17,-130.837],[-302.31,-131.206]]){
  assert.ok(floor(x,z),'missing apron at '+[x,z]);assert.ok(domain.contains(x,z));
 }
 for(const s of road.seams.filter(s=>s.k===1))for(const k of [-3.79,3.69]){
  const [x,y,z]=s.at(k);
  assert.ok(domain.contains(x,z));near(floor(x,z)?.point.y,y,.004);
 }
 for(const t of tracks)for(const z of [-150,-141,-117,-97,-67,-55,-35]){
  assert.equal(floor(t.xAt(z),z),null);
  assert.equal(domain.contains(t.xAt(z),z),false);
 }
 assert.equal(floor(-320.3,-144),null);
 assert.equal(floor(-307.5,-142.97),null);
});

test('west footway reaches its own gate with headroom and no connection to either track',()=>{
 const world=new SpatialCollisionWorld();
 for(const c of colliders)world.addBox(...c.args);
 for(let i=0;i<=120;i++){
  const x=-320.992,z=-139.11-i*.1,y=crossing.surfaceHeight(x,z);
  assert.ok(Number.isFinite(y));near(y,down(group,x,z,y+.151,.31));
  const pos=world.resolvePlayer(x,y+1.49,z);near(pos.x,x);near(pos.z,z);
  const ray=new THREE.Raycaster(new THREE.Vector3(x,y+.14,z),new THREE.Vector3(0,1,0),0,1.89);
  assert.equal(ray.intersectObject(group,true).length,0);
 }
 near(crossing.surfaceHeight(-320.963,-139.105),surfaces.height(-320.963,-139.105));
 assert.equal(crossing.surfaceHeight(-319.0,-144),null);
 assert.equal(crossing.surfaceHeight(-321.0,-152.3),null);
 const gate=world.resolvePlayer(-321,spec.platformFloor+1,-151.78);assert.ok(gate.z> -151.63);
 for(const s of surfaces.segments.filter(s=>s.id==='way/946510942'&&s.a[0]<-296)){
  const [x,,z]=s.a,p=world.resolvePlayer(x,s.ya+1,z);near(p.x,x);near(p.z,z);
 }
});

test('missing basemap does not create an orphaned platform or widen a substitute road',()=>{
 const g=new THREE.Group(),list=[];
 for(const s of [{}, {...surfaces,segments:surfaces.segments.filter(s=>s.id!=='way/118026958')}]){
  assert.equal(buildKeihanCrossing(g,spec,f,s,list).built,false);
 }
 assert.equal(g.children.length,0);assert.equal(list.length,0);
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

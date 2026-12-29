import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPublicWalkDomain} from './public-walk-domain.mjs';
import {pathFrame} from './path-frame.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {forestFloor} from './forest-floor.mjs';
import {terrainTriangles,terrainSkinDepth} from './terrain-triangles.mjs';
import {registerKiyohashi} from './kiyohashi-grade.mjs';
import {registerKiyotaki} from './kiyotaki-grade.mjs';
import {buildKiyotaki} from './kiyotaki.mjs';
import {kiyotakiExterior,kiyotakiScreen,kiyotakiStones} from './kiyotaki-end.mjs';
import {kiyotakiChannel,kiyotakiWater} from './kiyotaki-stream.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
const ids=['way/1269260660','way/626313700','way/1270366956','way/1270366957','way/1270366955','way/626313702'];
const source={paths:features.paths.filter(p=>ids.includes(p.id)),water:features.water.filter(p=>['way/1385220898','way/626342315','way/1385220897','way/1385220904'].includes(p.id))};

function setup(){
 const network=makePathSurfaces(source,ground);
 const neighbor=registerKiyohashi(source,network),original=structuredClone(network.segments);
 const plan=registerKiyotaki(source,network),bed=mountainPathBed(network);
 const region={xmin:1030,zmin:-460,step:10,cols:8,rows:17};
 const positions=terrainTriangles(region,()=>true,(x,z)=>bed.height(x,z)-terrainSkinDepth);
 const root=new THREE.Group(),colliders=[];
 network.renderedFloor=forestFloor(positions);
 const report=buildKiyotaki(root,network,{},colliders,features);
 const world=new SpatialCollisionWorld();
 for(const c of colliders)world[c.type==='box'?'addBox':'addCylinder'](...c.args);
 return {network,neighbor,original,plan,root,colliders,report,world};
}

test('the concrete descent and the culvert must match before any grade or path is replaced',()=>{
 for(const change of [
  (a,b)=>{b.tags.tunnel='yes';},
  (a,b)=>{b.points[0][0]+=1;},
  a=>{a.tags.surface='earth';},
  a=>{a.tags.foot='private';},
  a=>{a.points[0][2]+=.19;},
  (a,b,p)=>{p.paths.find(s=>s.id===ids[1]).tags.access='private';},
  (a,b,p)=>{p.paths=p.paths.filter(s=>s.id!==ids[2]);}
 ]){
  const p=structuredClone(source);
  change(p.paths.find(a=>a.id===ids[0]),p.water.find(b=>b.id==='way/1385220898'),p);
  const network=makePathSurfaces(p,ground),before=structuredClone(network.segments),floor=network.terrainHeight;
  assert.equal(registerKiyotaki(p,network),null);
  assert.deepEqual(network.segments,before);assert.equal(network.terrainHeight,floor);
  assert.equal(buildKiyotaki(new THREE.Group(),network,{},[],features),null);
 }
});

const scene=setup();
test('a common flat fork meets the three grades and leaves the eastern bridge untouched',()=>{
 const {network,plan,neighbor,original}=scene;
 assert.equal(registerKiyotaki(source,network),plan);
 const {deck,up,down,east}=plan;
 assert.deepEqual([up[0].ya,up[0].yb,down[0].ya,down[0].yb,east.at(-4).ya,east.at(-1).yb],Array(6).fill(deck));
 const paving=new Set([...up.slice(0,9),...down,...east.slice(11)]);
 assert.equal(paving.size,115);
 assert.equal(network.segments.length,original.length);
 for(const [i,s]of network.segments.entries()){
  if(!paving.has(s)){assert.deepEqual(s,original[i]);continue;}
  const {ya,yb,crossing,...rest}=s;
  assert.equal(crossing,true);
  assert.deepEqual({...rest,ya:original[i].ya,yb:original[i].yb},original[i]);
  assert.ok(Math.abs(ya-yb)<.31*Math.hypot(s.a[0]-s.b[0],s.a[2]-s.b[2]));
 }
 for(const arm of [up,down,east])for(const [i,s]of arm.entries()){
  if(i)assert.ok(Math.abs(arm[i-1].yb-s.ya)<1e-6);
 }
 assert.equal(neighbor.west.length,11);assert.ok(neighbor.west.every(s=>!s.crossing));
 assert.equal(neighbor.span[0].ya,128.255);
});

test('native movement clears the portal feet and respects both parapets and the screen',()=>{
 const {plan,network,world}=scene;
 const domain=createPublicWalkDomain({surfaces:network});
 for(const s of [...plan.up.slice(0,9),...plan.down,...plan.east.slice(11)]){
  const {startNormal:n,endNormal:m}=pathFrame(network.segments,network.segments.indexOf(s));
  for(let i=0;i<=13;i++)for(const d of [-.65,-.316,0,.316,.65]){
   const t=i/13;
   const x=(s.a[0]+d*n[0])*(1-t)+(s.b[0]+d*m[0])*t,z=(s.a[2]+d*n[1])*(1-t)+(s.b[2]+d*m[1])*t;
   const y=s.ya+(s.yb-s.ya)*t;
   assert.ok(network.renderedFloor(x,z)<y-.016,[s.id,i,d,x,z,y,network.renderedFloor(x,z)].join());
   if(Math.abs(d)>.32)continue;
   assert.ok(domain.contains(x,z));
   assert.ok(Math.abs(network.height(x,z)-y)<.055);
   assert.deepEqual(world.resolvePlayer(x,y+1.7,z),{x,z});
  }
 }
 for(const sign of [-1,1]){
  const [x,z]=plan.xy(3.84,.61*sign);
  const p=world.resolvePlayer(x,plan.deck+1.7,z);
  assert.ok(Math.hypot(p.x-x,p.z-z)>.11);
  assert.equal(domain.contains(...plan.xy(3.84,1.28*sign)),false);
 }
 for(const [x,z] of [[1081.8,-439],[1082.54,-431.8],[1082.12,-424.6],[1077.114,-443.54]])assert.equal(domain.contains(x,z),false);
});

test('all eight seats and each sampled gate footprint reach below the rendered terrain',()=>{
 const {network,plan,root,report}=scene;
 assert.equal(report.feet.length,2);assert.equal(report.gates.length,8);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,1,0));
 for(const f of report.feet){
  const center=f.corners.reduce((c,[x,z])=>[c[0]+x/4,c[1]+z/4],[0,0]);
  for(const [x,z]of f.corners){
   const ground=network.renderedFloor(x,z);
   assert.ok(ground-f.bottom>.144);
   ray.ray.origin.set(x+(center[0]-x)*.012,ground-2,z+(center[1]-z)*.012);
   const hit=ray.intersectObject(root.children[0])[0];
   assert.ok(hit&&Math.abs(hit.point.y-f.bottom)<.001);
  }
 }
 assert.ok(network.renderedFloor(...plan.xy(plan.axis(0),0))<plan.deck-.91);
 for(const g of report.gates){
  assert.ok(g.headroom>=2);
  for(const [x,z,bottom,r]of g.feet)for(let i=0;i<36;i++){
   const h=network.renderedFloor(x+r*Math.sin(i*Math.PI/18),z+r*Math.cos(i*Math.PI/18));
   assert.ok(h-bottom>.074);
  }
 }
});

test('the visible wearing surface meets the simulated walk in every branch and across the narrow treads',()=>{
 const {network,root}=scene;
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.27);
 const decks=root.children.filter(o=>o.material.vertexColors&&!o.isInstancedMesh&&!o.material.userData.waterAppearance);
 for(const s of network.segments.filter(s=>s.crossing)){
  const {startNormal:n,endNormal:m}=pathFrame(network.segments,network.segments.indexOf(s));
  for(const t of [.093,.917])for(const d of [-.57,0,.57]){
   const x=(s.a[0]+d*n[0])*(1-t)+(s.b[0]+d*m[0])*t,z=(s.a[2]+d*n[1])*(1-t)+(s.b[2]+d*m[1])*t;
   const y=s.ya+(s.yb-s.ya)*t;
   ray.ray.origin.set(x,y+.105,z);
   const hit=ray.intersectObjects(decks,false)[0];
   const stepped=s.id===ids[0]&&d===0;
   assert.ok(hit&&Math.abs(hit.point.y-y)<(stepped?.059:.016),[s.id,s.distance,d,t,y,hit?.point.y].join());
  }
 }
});

test('a single outer facade follows the footprint and the assembly remains static and bounded',()=>{
 const {network,report,colliders,root}=scene;
 const initial=colliders.length;
 assert.equal(buildKiyotaki(root,network,{},colliders,features),report);
 assert.deepEqual(report.builtIds,['way/626313698']);assert.equal(report.marker.text,'清明舎へ一丁');
 assert.equal(colliders.length,initial);assert.equal(root.children.length,4);
 assert.equal(colliders.filter(c=>c.args.at(-1)==='kiyotaki_torii').length,16);
 assert.equal(colliders.filter(c=>c.args.at(-1)==='kiyotaki_screen').length,5);
 assert.doesNotThrow(()=>JSON.stringify(report));
 assert.ok(report.triangles+report.terminal+report.water+report.bank.triangles<18500);
 for(const o of root.children){
  assert.equal(o.userData.publicWalkSupport,undefined);
  for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
 }
 for(const {x,y,z}of report.bank.plants){
  assert.equal(y,network.renderedFloor(x,z));assert.equal(network.sample(x,z),null);
 }
 const b=structuredClone(features.buildings.find(p=>p.id===report.exterior.id));
 b.points[1][2]-=.19;
 assert.equal(kiyotakiExterior(precinctPanels(),[b],network.renderedFloor),null);
});

test('the water descends between the open reaches, follows the terrain cut and shares the existing clock',()=>{
 const {root,network,report,plan}=scene;
 const water=root.getObjectByName('Kiyotaki · open stream');
 assert.equal(water.geometry.attributes.position.count/3,report.water);
 assert.ok(report.water>0&&report.water<=160);
 const host=new THREE.Group(),previous=new THREE.Mesh(undefined,water.material);
 previous.name='Jikkoku · stream below the bridge';host.add(previous);
 assert.equal(kiyotakiWater(host,plan.stream,precinctPanels().face,network.renderedFloor),report.water);
 assert.equal(host.children[1].material,previous.material);
 const blocked=structuredClone(source.water);
 blocked.find(w=>w.id==='way/1385220904').tags.tunnel='culvert';
 assert.equal(kiyotakiChannel(blocked),null);
 let high=Infinity;
 for(const r of plan.stream.reaches){
  for(let j=0;j<50;j++){
   const z=r.z+(r.end-r.z)*j/50,x=r.axis(z),y=r.level(z);
   assert.ok(y<high);high=y;
   for(const u of [-.344,0,.344]){
    assert.equal(network.sample(x+u,z),null);
    if(z< -351.2&&z> -402.5)assert.ok(network.renderedFloor(x+u,z)<y-.10);
   }
  }
 }
});

test('the station reaches the terrain and its screen and tablets stay outside the public corridor',()=>{
 const {network,plan}=scene;
 const panel=precinctPanels(),root=new THREE.Group(),floor=network.renderedFloor;
 const station=kiyotakiExterior(panel,features.buildings,floor);
 kiyotakiScreen(panel,plan.down,floor,[]);
 kiyotakiStones(panel,plan.down,floor,[]);
 panel.finish(root,{},'outside');
 const p=root.children[0].geometry.attributes.position;
 for(let i=0;i<p.count;i++)assert.equal(network.sample(p.getX(i),p.getZ(i)),null);
 const ring=features.buildings.find(p=>p.id===station.id).points;
 const ray=new THREE.Raycaster();
 for(let j=0;j<4;j++){
  const [x,,z]=ring[j],[u,,v]=ring[j+1];
  const direction=new THREE.Vector3(z-v,0,u-x).normalize();
  for(let k=0;k<32;k++){
   const a=x+(u-x)*(k+.5)/32,b=z+(v-z)*(k+.5)/32;
   assert.equal(network.sample(a,b),null);
   ray.set(new THREE.Vector3(a,floor(a,b)-.003,b).addScaledVector(direction,-.081),direction);
   assert.ok(ray.intersectObject(root.children[0]).some(h=>Math.abs(h.distance-.081)<.001));
  }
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

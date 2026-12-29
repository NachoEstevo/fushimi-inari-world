import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildKeihanFrontages} from './keihan-frontages.mjs';
import {inariTerrace} from './keihan-bridge-terrace.mjs';
import {merchantPrintTexture,printBounds} from './keihan-merchant-print.mjs';
import {createInariStationArrivalSpec} from './inari-station-arrival-spec.mjs';
import {createKeihanJrCrossingSpec} from './keihan-jr-crossing-detail.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),colliders=[],street=buildKeihanStreetContext(root,features,surfaces,{},colliders);
const fronts=buildKeihanFrontages(root,features,surfaces,{},colliders);
const records=street.records.map(s=>s.bridgeFinish==='terrace'?{...s,bridgeFinish:'house'}:s);
const settlement=inariTerrace(records,features,surfaces,[]);
const forms=colliders.filter(c=>c.args.at(-1).startsWith('inari_terrace_'));
root.updateMatrixWorld(true);

test('one private terrace replaces the unmatched shell and retains the registered Hommachi street corners',()=>{
 const {rear,shell,stall}=settlement;
 assert.equal(street.builtIds.filter(id=>id===stall.id).length,1);
 assert.equal(street.records.find(s=>s.id===stall.id).bridgeFinish,'terrace');
 for(const s of [rear,stall]){
  const source=features.buildings.find(b=>b.id===s.id);
  assert.deepEqual(s.points,source.points.slice(0,-1));
 }
 assert.deepEqual(shell.map((p,i)=>p===rear.points[i]?null:i).filter(i=>i!==null),[4,5,6]);
 assert.deepEqual(rear.frontages.map(f=>f.edge),[1,15]);
 assert.ok(shell.slice(4,7).every(([x])=>x>-187.47));
 const pending=[];
 for(const i of [5,7]){
  const invalid=structuredClone(rear.points);
  invalid[i][0]+=.21;
  assert.equal(inariTerrace(records.map(s=>s===rear?{...s,points:invalid}:s),features,surfaces,pending),null);
 }
 assert.equal(inariTerrace(records,{paths:[]},surfaces,pending),null);
 assert.equal(inariTerrace(records,features,{height:()=>NaN},pending),null);
 assert.equal(inariTerrace(records,features,{height:(x,z)=>z===-106.14?NaN:33},pending),null);
 assert.equal(inariTerrace(records.filter(s=>s!==stall),features,surfaces,pending),null);
 assert.deepEqual(pending,[]);
 assert.equal(fronts.drawBatches,10);
 assert.ok(fronts.triangles<24000);
 let triangles=0;
 for(const key of ['stand','apron','fence','north','flats']){
  const {position,normal}=settlement[key].attributes;
  triangles+=position.count/3;
  for(let i=0;i<position.count;i++){
   assert.ok(Number.isFinite(position.getX(i)+position.getY(i)+position.getZ(i)));
   assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99,key+' '+i);
  }
 }
 assert.ok(triangles<1250);
});

test('the first visible terrace signs read correctly across the lane, with a solid behind each counter',()=>{
 const floor=settlement.stall.floor+.018,sheet=merchantPrintTexture(root);
 assert.equal(forms.length,4);
 for(const [u,h,id]of [[3.174,.466,'terrace'],[4.561,.812,'asahi'],[-.473,1.742,'burger'],[.989,2.355,'terrace-1']]){
  const [l,b,r,t]=printBounds(id);
  let xMin=l;
  for(const offset of [-.181,.181]){
   const start=new THREE.Vector3(-199.45,floor+h,-100.274+u+offset);
   const hit=new THREE.Raycaster(start,new THREE.Vector3(1,0,0),0,6).intersectObject(root,true)[0];
   assert.equal(hit?.object.material.map,sheet,id);
   assert.ok(hit.uv.x>xMin&&hit.uv.x<r&&hit.uv.y>b&&hit.uv.y<t,id);
   assert.ok(hit.face.normal.x<-.99);
   xMin=hit.uv.x;
  }
 }
 // The two wheel pairs and cabinet plinth are level on the apron.
 const apron=new THREE.Mesh(settlement.apron,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 for(const [x,z]of [[-195.36,-101.783],[-193.628,-101.783],[-195.36,-98.832],[-193.628,-98.832],[-195.36,-95.615]]){
  const p=new THREE.Vector3(x,floor-.073,z);
  const hit=new THREE.Raycaster(p,new THREE.Vector3(0,1,0),0,.11);
  assert.ok(Math.abs(hit.intersectObject(apron)[0].point.y-floor)<.001);
 }
 const returnEdge=new THREE.Raycaster(new THREE.Vector3(-197.05,33.16,-87),new THREE.Vector3(0,0,-1));
 assert.ok(returnEdge.intersectObject(apron)[0].face.normal.z>.99);
});

test('the full JR side lane stays clear and the fence stands outside the train and portal bases',()=>{
 const world=new SpatialCollisionWorld();
 for(const c of colliders){
  if(c.type==='box')world.addBox(...c.args);
  if(c.type==='cylinder')world.addCylinder(...c.args);
 }
 for(const {args:[x,z,,,,min]}of forms){
  const p=world.resolvePlayer(x,min+1.7,z);
  assert.ok(Math.hypot(p.x-x,p.z-z)>.275);
 }
 const [a,b]=features.paths.find(p=>p.id==='way/223276739').points.slice(-2);
 const laneX=z=>a[0]+(z-a[2])*(b[0]-a[0])/(b[2]-a[2]);
 for(let j=0;j<283;j++)for(const offset of [-1.14,0,1.14]){
  const z=-89.7-j*.1,x=laneX(z)+offset,p=world.resolvePlayer(x,surfaces.height(x,z)+1.7,z);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.00001);
 }
 const [x,z,,,yaw]=forms.find(c=>c.args.at(-1).includes('fence')).args;
 const railGap=(u,v)=>(x-u)*Math.sin(yaw)+(z-v)*Math.cos(yaw);
 const vertices=settlement.fence.attributes.position;
 for(let i=0;i<vertices.count;i++)assert.ok(laneX(vertices.getZ(i))-vertices.getX(i)>1.499);
 const spec=createKeihanJrCrossingSpec(features,surfaces,createInariStationArrivalSpec(features,surfaces));
 for(const track of spec.tracks)for(let j=40;j<=325;j++){
  const [u,,v]=track.at(-j/10).position;
  assert.ok(railGap(u,v)-spec.train.carWidth/2>.078+1.4);
 }
 // The support at station -20 uses the outer normal of the western track.
 const [nx,nz]=spec.tracks[0].at(-20).direction,[mx,,mz]=spec.tracks[1].at(-20).position;
 const gap=railGap(mx+nz*2.68,mz-nx*2.68);
 assert.ok(gap>.077+.245*(Math.abs(Math.cos(yaw))+Math.abs(Math.sin(yaw)))+.1);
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

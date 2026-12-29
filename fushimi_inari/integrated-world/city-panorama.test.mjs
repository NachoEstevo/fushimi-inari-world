import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installCityPanorama,CITY_PANORAMA_MAX_TRIANGLES,createPanoramaYield} from './city-panorama.mjs';

test('panorama skips missing terrain and keeps fallback heights above the real footprint',async()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})}),body:{dataset:{}}};
 const building=(id,x,tags)=>({id,tags,points:[[x,0,-270],[x+2,0,-270],[x+2,0,-268],[x,0,-270]]});
 const valid=building('valid',440,{height:'-2','building:levels':'0'}),missing=building('missing',420);
 const scene=new THREE.Scene();
 try{
  const panorama=installCityPanorama(scene,{buildings:[missing,valid]},x=>x<430?NaN:40,()=>false,{yieldWork:async()=>{}});
  for(const point of [[795,164,-216],[793,180,-315],[730,140,-270]]) {
   assert.ok(panorama.prewarmBounds.distanceToPoint(new THREE.Vector3(...point))<1e-9);
  }
  assert.ok(panorama.prewarmBounds.distanceToPoint(new THREE.Vector3(-305,32,-126))>800,'station is outside city admission');
  panorama.update({position:new THREE.Vector3(730,140,-270)},true);
  await panorama.prepare();
  const report=JSON.parse(document.body.dataset.panoramaDetail);
  assert.equal(report.buildings,1);assert.equal(report.triangles,7);assert.ok(report.triangles<=CITY_PANORAMA_MAX_TRIANGLES);
  let maxY=-Infinity,roofVertices=0;
  scene.traverse(object=>{if(!object.isMesh)return;
   const {position,color}=object.geometry.attributes;
   assert.equal(color.count,position.count);
   assert.ok(color.array.every(n=>Number.isFinite(n)&&n>=0&&n<=1));
   assert.ok(color.getY(0)<color.getY(2),'the street end of a facade falls into shade');
   assert.ok(color.getY(2)<color.getY(8),'different wall bearings get different amounts of sky light');
   assert.ok(color.getY(color.count-1)<color.getY(2),'a dark tile cap is distinct from the facade');
   assert.ok(Array.from(position.array).every(Number.isFinite));
   for(let i=0;i<position.count;i++)maxY=Math.max(maxY,position.getY(i));
   for(let i=0;i<position.count;i+=3)if([0,1,2].every(j=>position.getY(i+j)===46))roofVertices+=3;
  });
  assert.equal(maxY,46,'nonpositive imported heights fall back to inferred six metre envelope');
  assert.equal(roofVertices,3,'the exact triangular source footprint has a closed roof cap');
 }finally{
  scene.traverse(object=>{object.geometry?.dispose();if(object.material){object.material.map?.dispose();object.material.dispose();}});
  globalThis.document=previous;
 }
});


test('city roof completion stays within the explicit triangle budget',async()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})}),body:{dataset:{}}};
 const ring=Array.from({length:80},(_,i)=>[400+Math.cos(i*Math.PI/40)*8,0,-270+Math.sin(i*Math.PI/40)*8]);ring.push(ring[0]);
 const scene=new THREE.Scene();
 try{
  const panorama=installCityPanorama(scene,{buildings:Array.from({length:1801},(_,i)=>({id:String(i),tags:{},points:ring}))},()=>40,()=>false,{yieldWork:async()=>{}});
  panorama.update({position:new THREE.Vector3(730,140,-270)},true);
  await panorama.prepare();
  const report=JSON.parse(document.body.dataset.panoramaDetail);
  assert.ok(report.triangles<=CITY_PANORAMA_MAX_TRIANGLES);assert.ok(report.buildings<1800);
  assert.equal(report.triangles,report.buildings*(160+78),'each admitted footprint retains all walls and its complete roof');
 }finally{
  scene.traverse(object=>{object.geometry?.dispose();if(object.material){object.material.map?.dispose();object.material.dispose();}});
  globalThis.document=previous;
 }
});


test('preparation yields with atomic activation, deduplicates callers and allows an explicit retry',async()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})}),body:{dataset:{}}};
 const building={id:'mapped',tags:{},points:[[440,0,-270],[442,0,-270],[442,0,-268],[440,0,-270]]};
 const scene=new THREE.Scene();let panorama,fail=true,yields=0;
 panorama=installCityPanorama(scene,{buildings:[building]},()=>40,()=>false,{yieldWork:async()=>{
  yields++;assert.equal(panorama.group.children.length,0,'staged geometry is never attached before completion');
  assert.equal(panorama.group.visible,false);
  if(fail&&panorama.stats.stage==='buffers')throw Error('interrupted buffer work');
 }});
 try{
  const first=panorama.prepare();assert.equal(first,panorama.prepare());
  await assert.rejects(first,/interrupted buffer work/);
  assert.equal(panorama.stats.status,'failed');assert.equal(panorama.group.children.length,0);
  fail=false;await panorama.prepare();assert.equal(panorama.stats.status,'ready');
  assert.equal(panorama.stats.buildings,1);assert.ok(yields>5);assert.equal(panorama.group.visible,false,'ahead preparation does not activate the lookout');
  const ready=panorama.group.children[0];await panorama.prepare();assert.equal(panorama.group.children[0],ready);
  panorama.update({position:new THREE.Vector3(730,140,-270)},true);assert.equal(panorama.group.visible,true);
  assert.ok(Object.values(panorama.stats.cpuByStage).every(Number.isFinite));
 }finally{
  scene.traverse(object=>{object.geometry?.dispose();if(object.material){object.material.map?.dispose();object.material.dispose();}});globalThis.document=previous;
 }
});

test('automatic entry failure does not restart work every frame',async()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})}),body:{dataset:{}}};
 const scene=new THREE.Scene(),building={id:'mapped',tags:{},points:[[440,0,-270],[442,0,-270],[442,0,-268],[440,0,-270]]};
 let starts=0;
 const panorama=installCityPanorama(scene,{buildings:[building]},()=>{starts++;throw Error('terrain unavailable');},()=>false,{yieldWork:async()=>{}});
 const camera={position:new THREE.Vector3(730,140,-270)};
 try{
  panorama.update(camera,true);await assert.rejects(panorama.prepare(),/terrain unavailable/);
  for(let i=0;i<10;i++)panorama.update(camera,true);
  assert.equal(starts,1);assert.equal(panorama.group.visible,false);assert.equal(panorama.stats.status,'failed');
 }finally{globalThis.document=previous;}
});


test('panorama preparation waits for a render before exceeding its frame budget',async()=>{
 let clock=0;const frames=[],tasks=[];
 const yieldWork=createPanoramaYield({now:()=>clock,requestFrame:fn=>frames.push(fn),schedule:fn=>tasks.push(fn)});
 let finished=false;const first=yieldWork().then(()=>{finished=true;});
 await Promise.resolve();assert.equal(finished,false);assert.equal(frames.length,1);
 frames.shift()();await Promise.resolve();assert.equal(finished,false,'resume only after render callbacks');
 tasks.shift()();await first;
 clock=1;await yieldWork();assert.equal(frames.length,0,'work within budget may continue');
 clock=2.1;finished=false;const next=yieldWork().then(()=>{finished=true;});
 await Promise.resolve();assert.equal(finished,false);assert.equal(frames.length,1);
 frames.shift()();tasks.shift()();await next;assert.equal(finished,true);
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

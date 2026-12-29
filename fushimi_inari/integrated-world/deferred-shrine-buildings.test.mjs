import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createDeferredShrineBuildings,shrineBuildingIds} from './deferred-shrine-buildings.mjs';
import {bakeShrineBuildingFloors} from '../../scripts/bake-shrine-building-floors.mjs';

test('station startup makes no GLB request; precinct proximity loads each original once',async()=>{
 const calls=[],loader=createDeferredShrineBuildings({anchor:[0,2,0],load:async id=>{calls.push(id);return id;}});
 loader.update({x:-302,z:-169});await Promise.resolve();assert.deepEqual(calls,[]);
 loader.update({x:-180,z:0});loader.update({x:-179,z:0});
 assert.deepEqual(await loader.ensure(),shrineBuildingIds);assert.deepEqual(calls,shrineBuildingIds);
 loader.update({x:0,z:0});await loader.ensure();assert.equal(calls.length,4);
 assert.ok(Object.values(loader.stats().buildings).every(s=>s.status==='ready'));
});

test('a cancelled trip releases the player while shared shrine models finish once',async()=>{
 const controller=new AbortController(),calls=[];
 let resume,enter;
 const began=new Promise(resolve=>enter=resolve);
 const paused=new Promise(resolve=>resume=resolve);
 const loader=createDeferredShrineBuildings({anchor:[0,0,0],load:async id=>{
  calls.push(id);enter();await paused;return id;
 }});
 const trip=loader.ensureGrounds(controller.signal);
 await began;
 const walking=loader.ensure();
 controller.abort();
 await assert.rejects(trip,error=>error===controller.signal.reason);
 assert.deepEqual(calls,['romon']);
 resume();
 assert.deepEqual(await walking,shrineBuildingIds);
 assert.deepEqual(await loader.ensureGrounds(new AbortController().signal),shrineBuildingIds);
 assert.deepEqual(calls,shrineBuildingIds);
});

test('failed downloads report failure and only explicit ensure retries',async()=>{
 let attempts=0;const loader=createDeferredShrineBuildings({anchor:[0,0,0],load:async()=>{if(++attempts===1)throw Error('offline');return 'scene';}});
 await assert.rejects(loader.ensure('romon'),/offline/);assert.equal(loader.stats().buildings.romon.status,'failed');
 loader.update({x:999,z:999});assert.equal(attempts,1);
 assert.equal(await loader.ensure('romon'),'scene');assert.equal(attempts,2);
 await assert.rejects(loader.ensure('unknown'),/Unknown shrine/);
});

test('permanent floor bake matches current original GLBs and shared refinements exactly',async()=>{
 const saved=JSON.parse(await readFile(new URL('./shrine-building-floors.json',import.meta.url),'utf8'));
 assert.deepEqual(await bakeShrineBuildingFloors(),saved);
 for(const id of shrineBuildingIds){assert.ok(saved.buildings[id].length>0);assert.equal(saved.buildings[id].length%9,0);}
});

test('load and viewer preparation serialize, deduplicate and continue after a failed building',async()=>{
 let active=0,maximum=0;const calls=[];
 const loader=createDeferredShrineBuildings({anchor:[0,0,0],load:async id=>{
  active++;maximum=Math.max(maximum,active);calls.push(id);
  try{await new Promise(resolve=>setTimeout(resolve,5));if(id==='gehaiden')throw Error('bad transfer');return id;}
  finally{active--;}
 }});
 loader.update({x:0,z:0});
 const first=loader.ensure('romon');assert.equal(loader.ensure('romon'),first);
 const result=await Promise.allSettled(shrineBuildingIds.map(id=>loader.ensure(id)));
 assert.equal(maximum,1);assert.equal(active,0);assert.deepEqual(calls,shrineBuildingIds);
 assert.deepEqual(result.map(r=>r.status),['fulfilled','rejected','fulfilled','fulfilled']);
 assert.equal(loader.stats().buildings.honden.status,'ready');
 loader.update({x:0,z:0});await Promise.resolve();assert.equal(calls.length,4);
});

test('approach prefetch prepares once without activation and retains stage timings',async()=>{
 const calls=[];let yields=0;
 const loader=createDeferredShrineBuildings({anchor:[0,0,0],yieldWork:async()=>{yields++;},
  prefetch:async(id,timing)=>{calls.push(`prepare:${id}`);timing('parse',12);return {id};},
  load:async(id,scene,timing)=>{assert.equal(scene.id,id);calls.push(`activate:${id}`);timing('prepare',3);return scene;}});
 loader.update({x:-302,z:-169});await Promise.resolve();assert.deepEqual(calls,[]);
 loader.update({x:250,z:0});await loader.prefetch();
 assert.equal(calls.length,4);assert.ok(calls.every(c=>c.startsWith('prepare:')));
 assert.ok(Object.values(loader.stats().buildings).every(s=>s.status==='prepared'&&s.timings.parse===12));
 loader.update({x:200,z:0});await loader.ensure();
 assert.equal(calls.length,8);assert.equal(yields,8);
 assert.ok(Object.values(loader.stats().buildings).every(s=>s.status==='ready'&&s.timings.prepare===3));
});

test('failed prefetch does not strand the queue or retry on approach frames',async()=>{
 let attempts=0;
 const loader=createDeferredShrineBuildings({anchor:[0,0,0],prefetch:async id=>{if(id==='romon'&&++attempts===1)throw Error('offline');return id;},load:async(id,value)=>value});
 const results=await Promise.allSettled(shrineBuildingIds.map(id=>loader.prefetch(id)));
 assert.equal(results[0].status,'rejected');assert.equal(results[3].status,'fulfilled');
 loader.update({x:250,z:0});await Promise.resolve();assert.equal(attempts,1);
 assert.equal(await loader.ensure('romon'),'romon');assert.equal(attempts,2);
});

test('ready visuals activate before the next queued building starts expensive preparation',async()=>{
 const calls=[];let releaseSecond;
 const second=new Promise(resolve=>{releaseSecond=resolve;});
 let active=0,maximum=0;
 const loader=createDeferredShrineBuildings({anchor:[0,0,0],yieldWork:async()=>{},
  prefetch:async id=>{
   active++;maximum=Math.max(maximum,active);calls.push(`prepare:${id}`);
   try{if(id==='gehaiden')await second;return {id};}finally{active--;}
  },load:async(id,prepared)=>{assert.equal(prepared.id,id);assert.equal(active,0);calls.push(`activate:${id}`);return prepared;}});
 loader.update({x:0,z:0});
 const first=loader.ensure('romon');assert.equal(loader.ensure('romon'),first);
 assert.equal((await first).id,'romon');
 assert.deepEqual(calls.slice(0,2),['prepare:romon','activate:romon'],
  'first ready facade must not wait for the three remaining preparations');
 releaseSecond();await loader.ensure();
 assert.equal(maximum,1);assert.ok(Object.values(loader.stats().buildings).every(s=>s.status==='ready'));
 assert.deepEqual(calls,shrineBuildingIds.flatMap(id=>[`prepare:${id}`,`activate:${id}`]));
});

test('a failed task yield rejects its building and still drains later preparation',async()=>{
 let yields=0;
 const loader=createDeferredShrineBuildings({anchor:[0,0,0],
  yieldWork:async()=>{if(++yields===1)throw Error('scheduler failed');},
  prefetch:async id=>id,load:async(id,prepared)=>prepared});
 const results=await Promise.allSettled(shrineBuildingIds.map(id=>loader.ensure(id)));
 assert.equal(results[0].status,'rejected');assert.match(results[0].reason.message,/scheduler failed/);
 assert.ok(results.slice(1).every(r=>r.status==='fulfilled'));
 assert.equal(loader.stats().buildings.romon.status,'failed');
 assert.equal(await loader.ensure('romon'),'romon');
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

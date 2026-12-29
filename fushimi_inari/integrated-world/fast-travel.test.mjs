import test from 'node:test';
import assert from 'node:assert/strict';
import {districts,isTravelStop,travelDistance} from './fast-travel.mjs';
import {northPlaces} from './kyoto-expansion.mjs';
import {placeNameJa,SHRINE_JA} from './place-names-ja.mjs';
import {walkingPlace} from './exploration-menu.mjs';
import {createSectorPreparation} from './sector-preparation.mjs';

test('public trips have a single label and Japanese name and never admit a debug anchor',()=>{
 const stops=districts.flatMap(d=>d.stops),ids=new Set(stops.map(([id])=>id));
 assert.equal(ids.size,stops.length);
 for(const [id,label]of stops){
  assert.ok(isTravelStop(id)&&label);
  assert.notEqual(placeNameJa(id),SHRINE_JA);
 }
 for(const {id}of northPlaces)assert.ok(ids.has(id));
 for(const key of ['audit_kandakara','route_start','__proto__','unknown','overview',''])assert.equal(isTravelStop(key),false);
});

test('distance and place label use the arrival pavement, including the view of the tower',()=>{
 for(const anchor of northPlaces){
  const [x,,z]=anchor.checkpoint,position={x,z};
  assert.equal(travelDistance(position,anchor),'Here');
  assert.equal(walkingPlace(position,northPlaces),anchor.label);
 }
 const origin={x:0,z:0};
 assert.equal(travelDistance(origin,{target:[300,100,400]}),'500 m');
 assert.equal(travelDistance(origin,{target:[2100,0,800]}),'2.2 km');
 assert.equal(travelDistance({x:-24,z:2.69},{id:'romon',target:[2,45,0]}),'Here');
});

test('an abort between shader batches releases preparation without flagging a failed trip',async()=>{
 const controller=new AbortController(),history=[];
 const service=createSectorPreparation({
  prepare:async({signal})=>{controller.abort();signal.throwIfAborted();},
  commit:()=>assert.fail('cancelled'),report:state=>history.push(state.history.at(-1))
 });
 assert.equal(await service.request({id:'romon',signal:controller.signal}),false);
 assert.equal(service.busy,false);
 assert.equal(history.at(-1).status,'superseded');
 assert.equal(history.at(-1).error,undefined);
});

for(const phase of ['source','upload'])test('cancelling during '+phase+' never commits a stale destination',async()=>{
 const controller=new AbortController(),commits=[],paused=[];
 let report;
 const cancel=at=>async({signal})=>{if(signal&&phase===at)controller.abort();};
 const service=createSectorPreparation({
  prepareSources:cancel('source'),prepare:cancel('upload'),
  commit:({id})=>commits.push(id),onBusy:v=>paused.push(v),report:v=>report=v
 });
 assert.equal(await service.request({id:'kyoto_station',signal:controller.signal}),false);
 assert.equal(report.history.at(-1).status,'superseded');
 assert.equal(service.busy,false);
 assert.equal(await service.request({id:'romon'}),true);
 assert.deepEqual(commits,['romon']);
 assert.deepEqual(paused,[true,false,true,false]);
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

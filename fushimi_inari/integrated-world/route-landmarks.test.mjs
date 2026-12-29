import test from 'node:test';
import assert from 'node:assert/strict';
import {profileData} from './route-profile.mjs';
import {nearestRoutePoint,routeLandmarks,installLandmarkPicker} from './route-landmarks.mjs';

const path=[[0,10,0],[20,25,0],[20,25,0],[20,25,60]];
const {stations}=profileData(path);
test('shop entrances use horizontal setback and full walking distance up the slope',()=>{
 assert.deepEqual(nearestRoutePoint(path,stations,12,-2),{distance:15,error:4});
 assert.deepEqual(nearestRoutePoint(path,stations,26,24),{distance:49,error:36});
 assert.deepEqual(nearestRoutePoint(path,stations,20,78),{distance:85,error:324});
 assert.equal(nearestRoutePoint(path,stations,7,0,66).error,Infinity);
});

test('a nearer shop replaces a duplicate. Far streets, other floors and diagnostic pins stay off the route',()=>{
 const anchors=[
  ['finish',20,25,60],['gate',17,25,-4],['shop',20,25,0],
  ['audit_view1',20,25,24],['crossing',20,37,34],['lane',36,25,45],['start',0,10,0]
 ].map(([id,...target])=>({id,label:id,target}));
 const stops=routeLandmarks(path,stations,anchors);
 assert.deepEqual(stops.map(s=>[s.value,s.label]),[[0,'start'],[25,'shop'],[85,'finish']]);
 assert.deepEqual(routeLandmarks(path,[0,0,0,0],anchors).map(s=>s.value),[0,1]);
});

test('the arrows find their neighbours between stops and at each end after a route change',()=>{
 const elements={},original=globalThis.document;
 const get=id=>elements[id]??={};
 const next=get('route-next-stop'),prev=get('route-prev-stop'),select=get('route-stop');
 select.replaceChildren=(...options)=>{select.options=options;};
 globalThis.document={createElement:()=>({}),getElementById:get};
 try{
  const slider={},picker=installLandmarkPicker(slider);
  slider.oninput=()=>picker.sync(Number(slider.value));
  picker.refresh([{value:0,label:'Station'},{value:30,label:'Bridge',id:'kamo'},{value:81,label:'Temple'}]);
  assert.equal(picker.sync(30),'kamo');
  assert.equal(picker.sync(16),undefined);
  assert.equal(select.value,'');
  assert.equal(select.options[0].textContent,'Next · Bridge');
  next.onclick();assert.equal(slider.value,30);
  prev.onclick();assert.equal(slider.value,0);assert.ok(prev.disabled);
  select.value='81';select.onchange();assert.ok(next.disabled);
  picker.sync(55);prev.onclick();assert.equal(slider.value,30);
  picker.refresh([{value:0,label:'Shop'},{value:13,label:'Park'}]);
  picker.sync(0);next.onclick();
  assert.equal(slider.value,13);assert.ok(next.disabled);assert.equal(select.options.length,3);
 }finally{globalThis.document=original;}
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

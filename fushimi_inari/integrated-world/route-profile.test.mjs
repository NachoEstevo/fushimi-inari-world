import test from 'node:test';
import assert from 'node:assert/strict';
import {profileData,drawRouteProfile} from './route-profile.mjs';

const points=[[0,5,0],[0,8,4],[12,3,4],[12,3,4]];
test('the profile accounts for uneven segments, ascents, descents and repeated samples',()=>{
 const {stations,length,low,high}=profileData(points);
 assert.deepEqual([...stations],[0,5,18,18]);
 assert.equal(length,18);assert.equal(low,3);assert.equal(high,8);
});
test('a blank, flat or sloped route renders finite coordinates with a readable scale',()=>{
 const lines=[];
 const ctx={save(){},restore(){},clearRect(){},setLineDash(){},beginPath(){},closePath(){},
  stroke(){},fill(){},fillText(){},arc(){},moveTo(){},createLinearGradient:()=>({addColorStop(){}}),
  lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));lines.push([x,y]);}};
 const canvas={style:{},width:720,height:160,getContext:()=>ctx,setAttribute(k,v){this[k]=v;}};
 drawRouteProfile(canvas,[]);
 assert.equal(canvas.style.display,'none');assert.equal(lines.length,0);
 drawRouteProfile(canvas,points);
 assert.equal(canvas.style.display,'block');
 assert.match(canvas['aria-label'],/18 m.*3 m.*8 m/);
 assert.deepEqual(lines[3],[79+5/18*(706-79),21]);
 drawRouteProfile(canvas,[[0,30,0],[0,30,1450]]);
 assert.match(canvas['aria-label'],/1.45 km/);
 drawRouteProfile(canvas,[[0,20,0],[0,20,0]]);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceGuidedRoute,guidedDirection} from './guided-route-motion.mjs';
const points=[[0,0,0],[2,0,0],[2,0,2],[4,0,2]];
test('tour preserves corners rather than testing a diagonal shortcut',()=>{
 const swept=[];const r=advanceGuidedRoute(points,0,0,5,(a,b)=>{swept.push([a,b]);return true;});
 assert.deepEqual(swept,[[[0,0,0],[2,0,0]],[[2,0,0],[2,0,2]],[[2,0,2],[3,0,2]]]);
 assert.deepEqual(r.position,[3,0,2]);assert.equal(r.index,2);assert.equal(r.travelled,1);
});
test('a closed crossing stops tour progress and reopening resumes from that point',()=>{
 const r=advanceGuidedRoute(points,0,1,4,(a,b)=>b[2]===0);
 assert.equal(r.blocked,true);assert.deepEqual(r.position,[2,0,0]);assert.equal(r.index,1);assert.equal(r.travelled,0);assert.equal(r.arrived,false);
 const resumed=advanceGuidedRoute(points,r.index,r.travelled,3);
 assert.deepEqual(resumed.position,[3,0,2]);assert.equal(resumed.blocked,false);
});
test('closed final segment cannot signal arrival or jump to endpoint',()=>{
 const r=advanceGuidedRoute(points,2,.5,50,()=>false);
 assert.deepEqual(r.position,[2.5,0,2]);assert.equal(r.arrived,false);assert.equal(r.travelled,.5);
});
test('zero length corners terminate and arrival clamps to the last point',()=>{
 const r=advanceGuidedRoute([[0,0,0],[0,0,0],[0,3,4]],0,0,100);
 assert.deepEqual(r.position,[0,3,4]);assert.equal(r.arrived,true);assert.equal(r.travelled,0);
});

const heading=(path,distance)=>guidedDirection(path,advanceGuidedRoute(path,0,0,distance));

test('tour gaze follows arc length across a corner independently of resampling or frame cadence',()=>{
 const path=[[0,0,0],[0,0,-10],[10,0,-10]];
 const dense=[[0,0,0],[0,0,-1],[0,0,-7],[0,0,-9.999],[0,0,-10],[.03,0,-10],[.66,0,-10],[10,0,-10]];
 let prev=heading(path,0);
 for(let i=0;i<=1000;i++){
  const a=heading(path,i*.02),b=heading(dense,i*.02);
  assert.ok(Math.hypot(...a.map((v,k)=>v-b[k]))<1e-8);
  assert.ok(Math.hypot(...a.map((v,k)=>v-prev[k]))<.0071);
  prev=a;
 }
 assert.ok(prev[0]>.9999);
});

test('angles unwrap across south and remain finite on the landing of a switchback',()=>{
 const seam=[[-.2,0,-7],[0,0,0],[-.2,0,7]];
 assert.ok(heading(seam,5)[2]>.99);
 const hairpin=[[0,0,0],[0,1,-8],[0,1,-8],[0,1.5,0]];
 let prev=heading(hairpin,1);
 for(let i=1;i<700;i++){
  const v=heading(hairpin,1+i*.02);
  assert.ok(Math.abs(Math.hypot(v[0],v[2])-1)<1e-9);
  assert.ok(Math.hypot(...v.map((a,j)=>a-prev[j]))<.015);
  prev=v;
 }
 assert.ok(prev[2]>.99);
 assert.deepEqual(heading([[0,0,0],[0,0,0]],0),[0,0,-1]);
});

test('the last metre of a shop walk looks into the window on arrival, even on a repeated final point',()=>{
 const path=[[0,0,6],[0,0,0],[-1.74,0,0],[-1.74,0,0]];
 const [x,y,z]=heading(path,30);
 assert.ok(x<-.99999&&Math.abs(y)<1e-6&&Math.abs(z)<1e-6);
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

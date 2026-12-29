import test from 'node:test';
import assert from 'node:assert/strict';
import {farCrest,nearCrest} from './kyoto-skyline-data.mjs';
import {kyotoSkyline} from './kyoto-skyline.mjs';

test('the relief faces the correct bearings with a continuous seam at due west',()=>{
 const far=Buffer.from(farCrest,'base64'),near=Buffer.from(nearCrest,'base64');
 for(const heights of [far,near]){
  assert.equal(heights.length,1024);
  assert.ok(Math.max(...heights)<100);
  assert.ok(Math.abs(heights[0]-heights.at(-1))<4);
 }
 assert.ok(near[512]>72&&far[0]>48&&far[768]>39&&near[256]<9);
});

test('appearance changes reuse both silhouettes and fade down to the fog colour',()=>{
 const original=globalThis.Path2D,seen=[];
 globalThis.Path2D=class {
  pts=[];
  moveTo(x,y){this.pts.push([x,y]);}
  lineTo(x,y){this.pts.push([x,y]);}
  closePath(){}
 };
 const ctx={
  createLinearGradient(){return {stops:[],addColorStop(y,tint){this.stops.push([y,tint]);}};},
  fill(path){seen.push([path,this.fillStyle.stops]);}
 };
 try{
  const paint=kyotoSkyline();
  paint(ctx,'day','natural');paint(ctx,'gold','aozora');paint(ctx,'night','natural');
  assert.equal(new Set(seen.map(([path])=>path)).size,2);
  assert.equal(new Set(seen.map(([,s])=>s[0][1])).size,6);
  for(const [{pts},stops]of seen){
   assert.equal(pts[1][1],pts.at(-2)[1]);
   assert.deepEqual(pts.at(-1),[2048,512]);
   assert.ok(stops.at(-1)[1].endsWith('00'));
  }
 }finally{
  if(original===undefined)delete globalThis.Path2D;
  else globalThis.Path2D=original;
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

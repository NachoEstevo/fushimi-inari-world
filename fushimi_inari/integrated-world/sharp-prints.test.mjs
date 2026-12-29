import test from 'node:test';
import assert from 'node:assert/strict';
import {sharpPrint} from './sharp-prints.mjs';

function sheet(){
 const calls=[],context={scale:(x,y)=>calls.push(['scale',x,y])};
 const map={image:{width:512,height:256,getContext:()=>context},userData:{},version:0,released:0,
  dispose(){this.released++;},set needsUpdate(v){if(v)this.version++;}};
 return {map,calls,context};
}

test('High repaints a sheet with more pixels and Normal gives the memory back',()=>{
 const {map,calls,context}=sheet();let painted=0;
 assert.equal(sharpPrint(map,c=>{assert.equal(c,context);painted++;},2),map);
 assert.equal(painted,0,'the caller already painted the Normal sheet');
 assert.equal(map.userData.setSharp(false),false);
 assert.equal(map.userData.setSharp(true),true);
 assert.deepEqual([map.image.width,map.image.height,painted,map.released,map.version],[1024,512,1,1,1]);
 assert.deepEqual(calls.at(-1),['scale',2,2]);
 assert.equal(map.userData.setSharp(true),false,'no second repaint in the same mode');
 map.userData.setSharp(false);
 assert.deepEqual([map.image.width,map.image.height,painted],[512,256,2]);
 assert.deepEqual(calls.at(-1),['scale',1,1]);
});

test('a sheet without a canvas is left alone',()=>{
 const map={image:{data:new Uint8Array(4),width:1,height:1},userData:{}};
 assert.equal(sharpPrint(map,()=>assert.fail()),map);assert.equal(map.userData.setSharp,undefined);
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

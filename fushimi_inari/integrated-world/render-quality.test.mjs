import test from 'node:test';
import assert from 'node:assert/strict';
import {qualityPixelRatio,createRenderQuality} from './render-quality.mjs';
test('existing ratios stay unchanged and Ultra has a four-million-pixel ceiling',()=>{
 assert.equal(qualityPixelRatio('balanced',3,1920,1080),1.25);
 assert.equal(qualityPixelRatio('high',3,1920,1080),1.7);
 assert.equal(qualityPixelRatio('ultra',1,1280,720),1.5);
 for(const [w,h] of [[1920,1080],[3840,2160],[8000,4000]])assert.ok(w*h*qualityPixelRatio('ultra',3,w,h)**2<=4000000.001);
});
test('preset switches dispose old shadow targets and restore original texture filtering',async()=>{
 const oldDocument=globalThis.document;
 globalThis.document={body:{dataset:{}}};globalThis.innerWidth=1000;globalThis.innerHeight=700;globalThis.devicePixelRatio=2;
 let disposed=0,ratio=1;const texture={isTexture:true,image:{},anisotropy:4};
 const renderer={capabilities:{maxTextureSize:4096,getMaxAnisotropy:()=>16},setPixelRatio:v=>ratio=v,getPixelRatio:()=>ratio,setSize(){}};
 const sun={shadow:{map:{dispose:()=>disposed++},mapSize:{x:4096,set(x){this.x=x;}}}};
 const quality=createRenderQuality({renderer,scene:{traverse:f=>f({material:{map:texture}})},camera:{},sun});
 try{await quality.setMode('high');assert.equal(sun.shadow.mapSize.x,2048);assert.equal(disposed,1);assert.equal(texture.anisotropy,4);assert.equal(ratio,1.7);await quality.setMode('balanced');assert.equal(ratio,1.25);quality.dispose();}
 finally{globalThis.document=oldDocument;}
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

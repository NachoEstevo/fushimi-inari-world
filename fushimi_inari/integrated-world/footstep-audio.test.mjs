import test from 'node:test';
import assert from 'node:assert/strict';
import {createFootstepAudio} from './footstep-audio.mjs';
test('real output chain attenuates both surfaces and follows the volume control',async()=>{
 const destination={},gains=[],sources=[],stats=[];
 const ctx={state:'running',currentTime:0,destination,decodeAudioData:async()=>({}),
  createGain(){const node={gain:{value:1},connect(to){this.output=to;},disconnect(){}};gains.push(node);return node;},
  createBufferSource(){const node={connect(to){this.output=to;},disconnect(){},start(){},stop(){}};sources.push(node);return node;}};
 const audio=createFootstepAudio(ctx,{fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}),onStats:s=>stats.push(s)});
 await audio.load();audio.play(true);ctx.currentTime=1;audio.play(false);
 for(let i=0;i<2;i++){assert.equal(sources[i].output,gains[i]);assert.equal(gains[i].output,destination);assert.ok(Math.abs(gains[i].gain.value-.033)<1e-8);}
 audio.setVolume(0);assert.ok(gains.every(g=>g.gain.value===0));
 audio.setVolume(1);assert.ok(gains.every(g=>g.gain.value===.06));
 ctx.currentTime=2;audio.play(true);assert.equal(gains[2].gain.value,.06);
 assert.equal(stats.at(-1).effectiveGain,.06);assert.ok(.033/.18<.25);
});
function fixture(fail=false){const sources=[],urls=[];const ctx={currentTime:0,state:'running',destination:{},decodeAudioData:async b=>({id:b}),createGain:()=>({gain:{},connect(){},disconnect(){}}),createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){this.stopped=true;}};sources.push(s);return s;}};const audio=createFootstepAudio(ctx,{fetcher:async url=>{urls.push(url);return {ok:!fail,arrayBuffer:async()=>url};}});return {ctx,audio,sources,urls};}
test('loads once, alternates recorded feet/takes and rate limits without bursts',async()=>{const f=fixture();await Promise.all([f.audio.load(),f.audio.load()]);assert.equal(f.urls.length,12);assert.equal(f.audio.play(true),true);assert.match(f.sources[0].buffer.id,/StoneL1/);f.ctx.currentTime=.1;assert.equal(f.audio.play(true),false);f.ctx.currentTime=.5;f.audio.play(false);assert.match(f.sources[1].buffer.id,/SandR1/);f.ctx.currentTime=1;f.audio.play(true);assert.match(f.sources[2].buffer.id,/StoneL2/);f.audio.stop();assert.ok(f.sources.every(s=>s.stopped));});
test('failed or suspended audio never invents a fallback or retries per frame',async()=>{const f=fixture(true);await f.audio.load();for(let i=0;i<20;i++)assert.equal(f.audio.play(true),false);assert.equal(f.urls.length,12);const g=fixture();await g.audio.load();g.ctx.state='suspended';assert.equal(g.audio.play(true),false);assert.equal(g.sources.length,0);});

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

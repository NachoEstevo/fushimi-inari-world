import test from 'node:test';
import assert from 'node:assert/strict';
import {createRecordedAudio,gateSoundOffset} from './recorded-audio.mjs';

test('gate prefix trim preserves the attack and detects either stereo channel',()=>{
 const left=new Float32Array(1000),right=new Float32Array(1000);left.fill(.0001);right[240]=.6;
 const buffer={length:1000,sampleRate:1000,numberOfChannels:2,getChannelData:i=>[left,right][i]};
 assert.ok(Math.abs(gateSoundOffset(buffer)-.232)<1e-9);
 right[0]=.3;assert.equal(gateSoundOffset(buffer),0);
 right.fill(0);assert.equal(gateSoundOffset(buffer),0);
 right[700]=.6;assert.equal(gateSoundOffset(buffer),0,'never skips an unmeasured prefix beyond half a second');
 assert.equal(gateSoundOffset({duration:4}),0);
});
function fixture(fetcher=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)})){
 const sources=[],stats=[];const ctx={currentTime:0,destination:{},decodeAudioData:async()=>({duration:4}),
  createGain(){return {gain:{value:0,setTargetAtTime(){},cancelScheduledValues(){}},connect(){return this;},disconnect(){}};},
  createBufferSource(){const s={starts:0,stops:0,connect(){return this;},disconnect(){},start(when){this.starts++;this.when=when;},stop(){this.stops++;}};sources.push(s);return s;}};
 return {ctx,sources,stats,audio:createRecordedAudio(ctx,{fetcher,onStats:s=>stats.push(s)})};
}
const frame={position:[-302.6,32.7,-152],gate:{center:[-302.6,31,-151.4],width:4.5},arrival:{phase:'decelerating'},time:1};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('recordings load only after enable, use bounded loops, and mute stops them',async()=>{
 let requests=0;const f=fixture(async()=>{requests++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};});
 f.audio.update(frame);assert.equal(requests,0);f.audio.setEnabled(true);await flush();
 assert.equal(requests,5);for(let i=0;i<100;i++)f.audio.update({...frame,time:i});
 assert.equal(f.sources.length,1);assert.equal(f.sources[0].loop,true);
 f.audio.setEnabled(false);assert.equal(f.sources[0].stops,1);assert.equal(f.stats.at(-1).activeLoops.length,0);
});
test('pending decode never starts playback after mute',async()=>{
 let release;const promise=new Promise(r=>release=r);const f=fixture(()=>promise);f.audio.setEnabled(true);f.audio.update(frame);f.audio.setEnabled(false);
 release({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});await flush();f.audio.update(frame);assert.equal(f.sources.length,0);
});
test('hidden/menu pause stops sounds and crossing gate remains edge-triggered after resume',async()=>{
 const f=fixture();f.audio.setEnabled(true);await flush();f.audio.update({...frame,arrival:{phase:'complete'}});
 f.audio.update({...frame,arrival:{phase:'complete'},position:[-302.6,32.7,-151],time:2});await flush();assert.equal(f.sources.length,1);
 f.audio.pause(true);assert.equal(f.sources[0].stops,1);
 f.audio.update({...frame,position:[-302.6,32.7,-150],arrival:{phase:'complete'},paused:true,time:3});
 f.audio.update({...frame,position:[-302.6,32.7,-149],arrival:{phase:'complete'},paused:false,time:4});await flush();assert.equal(f.sources.length,1);
});
test('bad recording fails once without replacing it with synthesized audio',async()=>{
 let requests=0;const f=fixture(async()=>{requests++;return {ok:false,status:404};});f.audio.setEnabled(true);await flush();
 for(let i=0;i<10;i++)f.audio.update({...frame,time:i});await flush();assert.equal(requests,5);assert.equal(f.sources.length,0);assert.equal(f.stats.at(-1).failed.length,5);
});

test('door warning stops at handoff and crossing ambience survives railway phase changes',async()=>{
 const f=fixture();f.audio.setEnabled(true);await flush();
 f.audio.update({...frame,arrival:{phase:'closing'}});await flush();
 const door=f.sources[0];assert.equal(door.starts,1);
 f.audio.update({...frame,arrival:{phase:'complete'},time:2});assert.equal(door.stops,1);
 const rail={group:{userData:{crossingState:{phase:'clear'}}},spec:{crossing:frame.position}};
 f.audio.update({...frame,arrival:{phase:'complete'},rail,time:3});await flush();
 f.audio.update({...frame,arrival:{phase:'complete'},rail,time:3.1});
 const ambience=f.sources[1];assert.equal(ambience.loop,true);
 rail.group.userData.crossingState.phase='warning';
 f.audio.update({...frame,arrival:{phase:'complete'},rail,time:4});
 assert.equal(f.sources.length,2);assert.equal(ambience.stops,0);
});

test('arrival schedules Japanese fully before English and cancels both on skip',async()=>{
 const f=fixture();f.audio.setEnabled(true);await flush();
 f.audio.update({...frame,arrival:{phase:'moving',elapsed:0}});await flush();
 const voices=f.sources.filter(s=>!s.loop);assert.equal(voices.length,2);
 assert.equal(voices[1].when-voices[0].when,4.25);
 assert.deepEqual(f.stats.at(-1).voiceSchedule.map(s=>s.id),['announcementJa','announcementEn']);
 f.audio.update({...frame,arrival:{phase:'moving',elapsed:1}});await flush();assert.equal(f.sources.filter(s=>!s.loop).length,2);
 f.audio.update({...frame,arrival:{phase:'complete',elapsed:18}});assert.ok(f.sources.every(s=>s.stops===1));
});
test('arrival replay replaces a scheduled announcement and menu pause prevents the later language',async()=>{
 const f=fixture();f.audio.setEnabled(true);await flush();
 f.audio.update({...frame,arrival:{phase:'stopped',elapsed:2,reducedMotion:true}});await flush();
 f.audio.update({...frame,arrival:{phase:'stopped',elapsed:0,reducedMotion:true}});await flush();
 assert.equal(f.sources.length,4);assert.equal(f.sources[0].stops,1);assert.equal(f.sources[1].stops,1);
 f.audio.pause(true);assert.equal(f.sources[2].stops,1);assert.equal(f.sources[3].stops,1);
});

test('door hold remains active until the English source has ended',async()=>{
 const f=fixture();f.audio.setEnabled(true);await flush();
 f.audio.update({...frame,arrival:{phase:'moving',elapsed:0}});await flush();
 assert.equal(f.audio.announcementActive,true);
 const voices=f.sources.filter(s=>!s.loop);voices[0].onended();assert.equal(f.audio.announcementActive,true);
 voices[1].onended();assert.equal(f.audio.announcementActive,false);
});

test('enabling sound late before opening still plays the two announcements once',async()=>{
 const f=fixture();const late={...frame,arrival:{phase:'stopped',elapsed:8}};
 f.audio.update(late);f.audio.setEnabled(true);await flush();f.audio.update(late);await flush();
 assert.equal(f.audio.announcementActive,true);assert.equal(f.sources.length,2);
 f.audio.update(late);await flush();assert.equal(f.sources.length,2);
 f.audio.setEnabled(false);f.audio.setEnabled(true);f.audio.update(late);await flush();assert.equal(f.sources.length,4);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Vector3} from 'three';
import {createEncounterAudio} from './encounter-audio.mjs';
import {animateFace} from './person-presence.mjs';
import {createPersonInteraction} from './person-interaction.mjs';
import {createAkiConversation} from './zen-story-people.mjs';
import {FIELD_OBSERVATIONS} from './field-notes.mjs';
import {COUNTER_LINES} from './street-food-service.mjs';

const folder=new URL('../assets/audio/encounters/',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('catalog.json',folder)));
const captions=new Set(catalog.packs.flatMap(p=>p.lines.map(line=>line[0])));
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('all Japanese cues point to short local banks with matching hashes, unique captions and separated cuts',()=>{
 const names=[...Object.values(catalog.effects),...catalog.packs.map(p=>p.file)];
 assert.deepEqual(names.sort(),readdirSync(folder).filter(name=>name.endsWith('.mp3')).sort());
 assert.deepEqual(Object.keys(catalog.effects).sort(),['clap','ladle','paper','porcelain','seal','stone','suzu','suzu-small','unfold']);
 for(const file of names){
  const bytes=readFileSync(new URL(file,folder));
  assert.ok(bytes.length<180000,file);
  assert.ok(file.endsWith('-'+createHash('sha256').update(bytes).digest('hex').slice(0,10)+'.mp3'),file);
 }
 let total=0;
 for(const {lines,cast,file}of catalog.packs){
  assert.ok(cast);let cursor=0;
  for(const [en,ja,start,duration]of lines){
   assert.match(ja,/[ぁ-んァ-ヶ一-龯]/);assert.ok(en.trim().length>4);
   assert.ok(start>=cursor&&duration>400);
   cursor=start+duration+140;total++;
  }
  // 80 kbit/s constant bitrate, with a silence guard on each side.
  assert.ok(cursor<readFileSync(new URL(file,folder)).length/10,file);
 }
 assert.equal(captions.size,total);
});

test('greetings, night counters, individual flavors, field notes and all branches of Aki have voice lines',()=>{
 const seen=new Set();
 function check(text){
  const caption=text.replace(/^“|”$/g,'');
  assert.ok(captions.has(caption),caption);seen.add(caption);
 }
 const notes=FIELD_OBSERVATIONS.map(({share,reply})=>[share,reply]);
 for(const light of ['day','gold','night'])for(const site of ['station','view','return']){
  for(const passed of [false,true])for(const photo of [0,1,2]){
   const talk=createAkiConversation();
   talk.open('view',[],light);talk.respond(photo);talk.finish();
   for(let i=0;i<2;i++){
    const preview=talk.preview(site,light,passed);
    talk.open(site,site==='return'?notes:[],light,passed);
    assert.equal(preview,talk.intro);check(talk.intro);
    for(const [,reply]of talk.choices)check(reply);
    talk.respond(0);talk.finish();
   }
   const fresh=createAkiConversation();
   fresh.open(site,[],light);check(fresh.intro);
  }
 }
 for(const [intro,,reply] of Object.values(COUNTER_LINES)){check(intro);check(reply);}
 const zones=['default','hommachi-neighbor','reception','entrance','temizuya','romon','gehaiden','naihaiden',
  'west-food-street-arrival','west-food-street-1','west-food-street-2','west-food-street-3','east-food-street',
  'hommachi-north','hommachi-between','hommachi-middle','hommachi-south-rest','hommachi-south',
  'omotesando-west','omotesando-middle','omotesando-torii','urasando-street'];
 for(const zone of zones){
  for(const night of [false,true]){
   const person=createPersonInteraction({zone,visitedSteps:()=>true,now:()=>0});
   for(let turn=0;turn<4;turn++){
    for(let k=0;k<40;k++)person.advance(.05,false,night?'night':'day');
    check(person.data.directAction());
   }
  }
 }
 for(const kind of ['default','otani',...Object.keys(COUNTER_LINES)]){
  for(const light of ['day','night'])for(const flavor of ['matcha','tofu']){
   const person=createPersonInteraction({vendor:true,kind});
   person.advance(0,false,light);
   for(let i=0;i<3;i++)check(person.data.directAction({id:flavor}));
  }
 }
 const teaVisit={asked:true,replies:0,met:false};
 const neighbor=createPersonInteraction({zone:'hommachi-neighbor',teaVisit,now:()=>0});
 for(let t=0;t<5;t++){
  for(let i=0;i<40;i++)neighbor.advance(.05);
  check(neighbor.data.directAction());
 }
 check(createPersonInteraction({vendor:true,kind:'otani',teaVisit:{met:true}}).data.directAction());
 assert.ok(seen.size>=150);
});

function fixture({delayDecode=false}={}){
 const requests=[],sources=[],pending=[],levels=[];
 const ctx={currentTime:0,destination:{},createGain(){
  const gain={value:0,cancelScheduledValues(){},setTargetAtTime(value){this.value=value;}};levels.push(gain);
  return {gain,connect(){},disconnect(){}};
 },createBufferSource(){
  const s={connect(){},disconnect(){},start(...args){s.startArgs=args;},stop(when){s.stopped=when;}};
  sources.push(s);return s;
 },decodeAudioData(){
  const samples=new Float32Array(18*8000);
  for(let j=0;j<18;j++)samples.fill(.25,j*8000+400,j*8000+1600);
  const b={duration:18,sampleRate:8000,getChannelData:()=>samples};
  return delayDecode?new Promise(resolve=>pending.push(()=>resolve(b))):Promise.resolve(b);
 }};
 const f=createEncounterAudio(ctx,async url=>{
  requests.push(url);return {ok:true,json:async()=>catalog,arrayBuffer:async()=>new ArrayBuffer(1)};
 });
 return {f,ctx,requests,sources,pending,levels};
}

const first=catalog.packs[0].lines[0],second=catalog.packs[0].lines[1];
test('mute, voice checkbox and hidden tab are independent, old lines cannot restart or interrupt a newer one',async()=>{
 const {f,ctx,requests,sources,levels}=fixture();
 f.effect('bell');f.speak(first[0]);f.setEnabled(true);await flush();assert.equal(requests.length,0);
 f.setVoices(false);f.speak(first[0]);await f.prepare({openingLine:()=>first[0]});assert.equal(requests.length,0);
 f.effect('seal');await flush();assert.equal(sources.length,1);
 f.setVoices(true);
 await f.prepare({openingLine:()=>first[0]});
 const cancel=f.speak('“'+first[0]+'”');await flush();assert.equal(f.speaking,true);
 assert.deepEqual(sources[1].startArgs,[0,first[2]/1000,first[3]/1000]);
 ctx.currentTime+=.7;f.speak(second[0]);await flush();cancel();sources[1].onended();
 assert.equal(sources[1].stopped,.745);assert.equal(f.speaking,true);
 assert.equal(requests.length,3,'catalog, stamp, and one bank for both lines');
 f.setVolume(.23);assert.equal(levels[0].value,.23);f.setVolume(0);
 assert.equal(f.speaking,false);f.setVolume(.55);f.pause(true);f.effect('stone');await flush();
 assert.equal(requests.length,3);f.pause(false);assert.equal(f.speaking,false);
 f.dispose();f.speak(first[0]);assert.equal(f.speaking,false);
});

test('stale decodes after closing a dialog, hiding or disabling cannot start playback',async()=>{
 for(const reason of ['close','pause','disable','dispose','late']){
  const {f,pending,sources,ctx}=fixture({delayDecode:true});f.setEnabled(true);
  const cancel=f.speak(first[0]);await flush();assert.equal(pending.length,1);
  if(reason==='close')cancel();
  if(reason==='pause'){f.pause(true);f.pause(false);}
  if(reason==='disable'){f.setEnabled(false);f.setEnabled(true);}
  if(reason==='dispose')f.dispose();
  if(reason==='late')ctx.currentTime+=6;
  pending[0]();await flush();assert.equal(sources.length,0,reason);assert.equal(f.speaking,false);
 }
});

test('no overlapping decodes on repeat, least recently used banks evict and unavailable captions degrade silently',async()=>{
 const {f,requests,sources}=fixture();f.setEnabled(true);
 f.speak('The attendant smiles.');await flush();assert.equal(sources.length,0);
 f.effect('seal');f.effect('seal');await flush();assert.equal(sources.length,1);
 for(const key of ['paper','ladle','stone','porcelain','seal']){f.effect(key);await flush();}
 assert.equal(requests.filter(url=>url.includes('/seal-')).length,2);
 f.dispose();
});

test('jaw follows the speaking actor’s actual samples and returns to the silent pose on cancel',async()=>{
 const {f,ctx}=fixture();f.setEnabled(true);
 const face={eyes:{scale:{}},brows:{position:{},rotation:{}},mouth:{scale:{}},open:1,width:1,curve:1,browY:0,jaw:{position:new Vector3()}};
 const actor={getObjectByName:name=>name==='Speech'?face.jaw:null};
 const close=f.speak(first[0],actor);await flush();
 ctx.currentTime=.07;animateFace(face,1,1);assert.ok(face.jaw.position.y<-.017);
 ctx.currentTime=.68;animateFace(face,2,1);assert.ok(Math.abs(face.jaw.position.y)<.001);
 close();ctx.currentTime=1.07;animateFace(face,3,1);assert.equal(Math.abs(face.jaw.position.y),0);
 f.dispose();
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

import {followSpeech} from './person-presence.mjs';

// One AudioContext for the walk. Only an actual encounter requests audio.
// Small dialogue banks keep even the longest conversations out of startup.
const base='../assets/audio/encounters/';
const clean=line=>line.trim().replace(/^“|”$/g,'');
const gains={clap:.92,pour:.36,seal:.68,ladle:.64,stone:.84,paper:.46,unfold:.53,porcelain:.53,suzu:.86,'suzu-small':.78};

export function createEncounterAudio(ctx,fetcher=globalThis.fetch){
 const output=ctx.createGain(),cache=new Map(),sounds=new Map();
 output.connect(ctx.destination);
 let volume=.55,enabled=false,voices=true,hidden=false,disposed=false,catalog,voice,small=false;
 const audible=()=>enabled&&volume>0&&!hidden&&!disposed;
 async function get(file,signal){
  const response=await fetcher(base+file,{signal});
  if(!response.ok)throw Error('Encounter audio unavailable');
  return response;
 }
 function index(){
  return catalog??=get('catalog.json').then(r=>r.json()).then(({packs,effects})=>{
   const lines=new Map();
   for(const {file,lines:cuts}of packs)for(const [line,,at,duration]of cuts)
    lines.set(line,{file,start:at/1000,duration:duration/1000});
   return {lines,effects};
  }).catch(()=>{catalog=null;});
 }
 function load(file){
  let bank=cache.get(file);
  if(bank)cache.delete(file);
  else{
   const controller=new AbortController();
   const audio=get(file,controller.signal).then(r=>r.arrayBuffer()).then(bytes=>{
    if(!controller.signal.aborted)return ctx.decodeAudioData(bytes);
   }).catch(()=>{if(cache.get(file)===bank)cache.delete(file);});
   bank={audio,controller};
  }
  cache.set(file,bank);
  if(cache.size>4){
   const oldest=cache.keys().next().value;
   cache.get(oldest).controller.abort();cache.delete(oldest);
  }
  return bank.audio;
 }
 function stopSpeech(){voice?.cancel();}
 function stopAll(){
  stopSpeech();
  for(const sound of sounds.values())sound.cancel();
 }
 function clear(){
  stopAll();
  for(const bank of cache.values())bank.controller.abort();
  cache.clear();
 }
 function play({speech=false,key,actor,onStart}){
  if(!audible()||speech&&!voices||!key)return;
  if(speech)stopSpeech();
  else sounds.get(key)?.cancel();
  let source,level,release,cancelled=false;
  function finish(){
   if(speech&&voice===entry)voice=null;
   if(!speech&&sounds.get(key)===entry)sounds.delete(key);
   release?.();release=null;
  }
  function cancel(){
   if(cancelled)return;
   cancelled=true;finish();
   if(source){
    const now=ctx.currentTime;
    level.gain.cancelScheduledValues(now);
    level.gain.setTargetAtTime(0,now,.009);
    source.stop(now+.045);
   }
  }
  const entry={cancel,playing:false};
  if(speech)voice=entry;else sounds.set(key,entry);
  const requestTime=ctx.currentTime;
  async function start(){
   const list=await index();
   if(!list||cancelled)return finish();
   // A shorter pour uses the middle of the same close water recording.
   const cue=speech?list.lines.get(clean(key)):key==='pour'?
    {file:list.effects.ladle,start:.21,duration:1.23}:{file:list.effects[key]};
   if(!cue?.file)return finish();
   const buffer=await load(cue.file);
   if(!buffer||cancelled||!audible()||ctx.currentTime-requestTime>(speech?4:.85))return finish();
   const now=ctx.currentTime,at=cue.start??0,duration=Math.min(cue.duration??buffer.duration,buffer.duration-at);
   if(!(duration>.04))return finish();
   level=ctx.createGain();
   level.gain.value=speech?1:gains[key]??.65;
   if(key==='pour'){
    level.gain.setValueAtTime(0,now);
    level.gain.linearRampToValueAtTime(gains.pour,now+.24);
    level.gain.setTargetAtTime(.0001,now+.91,.057);
   }
   level.connect(output);
   source=ctx.createBufferSource();source.buffer=buffer;source.connect(level);
   source.onended=()=>{finish();source.disconnect();level.disconnect();};
   if(speech&&actor)release=followSpeech(actor,ctx,buffer,at,duration);
   source.start(now,at,duration);
   entry.playing=true;onStart?.(duration);
  }
  start().catch(cancel);
  return cancel;
 }
 function setVolume(value){
  volume=Math.min(1,Math.max(0,value));if(!volume)stopAll();
  output.gain.setTargetAtTime(volume,ctx.currentTime,.018);
 }
 setVolume(volume);
 return {
  get speaking(){return !!voice?.playing;},
  speak:(line,actor,onStart)=>play({speech:true,key:line,actor,onStart}),
  effect(key){
   if(key==='bell'){small=!small;key=small?'suzu':'suzu-small';}
   return play({key});
  },
  // Prime a cue only once the particular counter, bell or person is in reach.
  async prepare({cue,openingLine}){
   if(!audible()||!(cue||voices&&openingLine))return;
   const list=await index();
   if(!list||!audible())return;
   const file=cue?list.effects[cue==='bell'?(small?'suzu-small':'suzu'):cue]:
    voices&&list.lines.get(clean(openingLine()))?.file;
   if(file)load(file);
  },
  setVolume,
  setEnabled(value){enabled=!!value;if(!enabled)clear();},
  setVoices(value){voices=!!value;if(!voices)stopSpeech();},
  pause(value){if(!hidden&&value)stopAll();hidden=value;},
  dispose(){disposed=true;clear();output.disconnect();}
 };
}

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

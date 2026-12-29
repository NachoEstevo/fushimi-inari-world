// Fantozzi recordings, CC0; sliced by qubodup. See assets/audio/footsteps/CREDITS.md.
export const FOOTSTEP_GAIN=.06;
export function createFootstepAudio(ctx,{fetcher=fetch,onStats=()=>{}}={}){
 const buffers=new Map(),active=new Set(),gains=new Set();let loading=null,index=0,last=-Infinity,failed=0,volume=.55;
 const report=()=>onStats({loaded:buffers.size,failed,plays:index,active:active.size,volume,effectiveGain:FOOTSTEP_GAIN*volume,mode:'recorded stone / sand footsteps'});
 const load=()=>loading??=(async()=>{
  await Promise.all(['Stone','Sand'].flatMap(surface=>['L','R'].flatMap(side=>[1,2,3].map(async n=>{
   const id=`${surface}${side}${n}`;
   try{const response=await fetcher(`../assets/audio/footsteps/Fantozzi-${id}.ogg`);if(!response.ok)throw Error('Footstep HTTP '+response.status);buffers.set(id,await ctx.decodeAudioData(await response.arrayBuffer()));}catch{failed++;}
  }))));report();
 })();
 return {load,setVolume(value){volume=Math.max(0,Math.min(1,Number(value)||0));for(const gain of gains)gain.gain.value=FOOTSTEP_GAIN*volume;report();},stop(){for(const node of active){node.stop();node.disconnect();}active.clear();for(const gain of gains)gain.disconnect();gains.clear();report();},play(stone){
  const now=ctx.currentTime;if(ctx.state!=='running'||now-last<.37)return false;
  const id=`${stone?'Stone':'Sand'}${index%2?'R':'L'}${Math.floor(index/2)%3+1}`,buffer=buffers.get(id);if(!buffer){load();return false;}
  last=now;index++;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.value=FOOTSTEP_GAIN*volume;source.connect(gain);gain.connect(ctx.destination);active.add(source);gains.add(gain);
  source.onended=()=>{active.delete(source);gains.delete(gain);source.disconnect();gain.disconnect();};source.start(now);report();return true;
 }};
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

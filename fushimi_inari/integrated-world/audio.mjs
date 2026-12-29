import {createFootstepAudio} from './footstep-audio.mjs?v=complete-route-1';
import {createRecordedAudio} from './recorded-audio.mjs?v=audio-small-1';
import {createAmbience} from './ambient-audio.mjs';
import {createWalkingMusic} from './walking-music.mjs';
import {createPondSoundscape} from './pond-soundscape.mjs';
import {createCommerceSoundscape} from './commerce-soundscape.mjs';
import {createEncounterAudio} from './encounter-audio.mjs';

export function createAudio(){let audioCtx=null,audioEnabled=false,ambience=null,recorded=null,footsteps=null,music=null,pond=null,commerce=null,disposed=false;
    let musicControl=null,voiceControl=null,encounters=null;
    const voicePreference=()=>encounters?.setVoices(voiceControl?.checked!==false);
    const musicPreference=()=>music?.setMusicEnabled(musicControl?.checked!==false);
    const position=[0,0,0],recordedState={position},musicState={paused:false,voice:false},commerceState={paused:false,worldPaused:false};
    function visibility(){
      encounters?.pause(document.hidden);recorded?.pause(document.hidden);music?.pause(document.hidden);
      commerce?.pause(document.hidden||commerceState.worldPaused);
      if(document.hidden)footsteps?.stop();
      if(audioCtx&&audioEnabled){if(document.hidden)audioCtx.suspend()?.catch?.(()=>{});else audioCtx.resume()?.catch?.(()=>{});}
    }
    document.addEventListener('visibilitychange',visibility);
    function initAmbientAudio() {
      if (audioCtx) return;
      musicControl=document.getElementById('ambient-music');musicControl?.addEventListener('change',musicPreference);
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      footsteps=createFootstepAudio(audioCtx,{onStats:stats=>document.body.dataset.footstepAudio=JSON.stringify(stats)});
      footsteps.setVolume(Number(document.getElementById('ambient-volume')?.value??55)/100);
      footsteps.load();
      ambience=createAmbience(audioCtx);
      recorded=createRecordedAudio(audioCtx,{onStats:stats=>document.body.dataset.recordedAudio=JSON.stringify(stats)});
      recorded.setVolume(Number(document.getElementById('ambient-volume')?.value??55)/100);
      music=createWalkingMusic(audioCtx,{onStats:stats=>document.body.dataset.walkingMusic=JSON.stringify(stats)});
      pond=createPondSoundscape(audioCtx,{onStats:stats=>document.body.dataset.pondSoundscape=JSON.stringify(stats)});
      commerce=createCommerceSoundscape(audioCtx,{onStats:stats=>document.body.dataset.commerceAudio=JSON.stringify(stats)});
      encounters=createEncounterAudio(audioCtx);
      voiceControl=document.getElementById('ambient-voices');voiceControl?.addEventListener('change',voicePreference);
      musicPreference();voicePreference();
      const volume=Number(document.getElementById('ambient-volume')?.value??55)/100;encounters.setVolume(volume);music.setVolume(volume);pond.setVolume(volume);commerce.setVolume(volume);
    }

    const effect=key=>encounters?.effect(key);

    function playFootstepTick(isStone) {
      if (!audioEnabled || !audioCtx) return;
      footsteps?.play(isStone);
    }


return {arrivalSpeechActive:()=>recorded?.announcementActive??false,bell:()=>effect('bell'),water:()=>effect('ladle'),effect,
speak:(line,actor,onStart)=>encounters?.speak(line,actor,onStart),
prepareEncounter:data=>encounters?.prepare(data),
get speaking(){return !!encounters?.speaking;},
get voicesEnabled(){return audioEnabled&&voiceControl?.checked!==false;},
commerce:event=>commerce?.play(event)??false,
step:playFootstepTick,update:(camera,night,world)=>{
 if(disposed)return;ambience?.update(camera,night);
 if(world){
  position[0]=camera.position.x;position[1]=camera.position.y;position[2]=camera.position.z;
  recordedState.gate=world.gate;recordedState.gateState=world.gateState;recordedState.arrival=world.arrival;recordedState.rail=world.rail;recordedState.time=world.time;recordedState.paused=world.paused;
  recorded?.update(recordedState);
 }
 const phase=world?.arrival?.phase;musicState.paused=!!document.hidden||!!(world?.musicPaused??world?.paused)||!!phase&&phase!=='idle'&&phase!=='complete'&&phase!=='cancelled';
 encounters?.pause(musicState.paused);
 musicState.voice=!musicState.paused&&(!!recorded?.announcementActive||!!encounters?.speaking);
 music?.update(camera.position,musicState);pond?.update(camera.position,night,musicState);
 commerceState.worldPaused=!!(world?.commercePaused??world?.paused);commerceState.paused=!!document.hidden||commerceState.worldPaused;commerce?.update(camera.position,world?.commerce,commerceState);
},setRecordedVolume:value=>{encounters?.setVolume(value);recorded?.setVolume(value);footsteps?.setVolume(value);music?.setVolume(value);pond?.setVolume(value);commerce?.setVolume(value);},
get enabled(){return audioEnabled;},setEnabled(value){
 if(disposed)return false;audioEnabled=!!value;if(!audioEnabled&&!audioCtx)return false;initAmbientAudio();encounters.setEnabled(audioEnabled);encounters.pause(document.hidden);ambience.setEnabled(audioEnabled);recorded.setEnabled(audioEnabled);music.setEnabled(audioEnabled);music.pause(document.hidden);pond.setEnabled(audioEnabled);commerce.setEnabled(audioEnabled);commerce.pause(document.hidden||commerceState.worldPaused);
 if(audioEnabled&&!document.hidden)audioCtx.resume()?.catch?.(()=>{});else {footsteps?.stop();audioCtx.suspend()?.catch?.(()=>{});}return audioEnabled;
},toggle(){return this.setEnabled(!audioEnabled);},dispose(){
 if(disposed)return;disposed=true;audioEnabled=false;document.removeEventListener('visibilitychange',visibility);musicControl?.removeEventListener('change',musicPreference);
 voiceControl?.removeEventListener('change',voicePreference);encounters?.dispose();
 music?.dispose();pond?.dispose();commerce?.dispose();recorded?.dispose();ambience?.dispose();footsteps?.stop();audioCtx?.close?.()?.catch?.(()=>{});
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

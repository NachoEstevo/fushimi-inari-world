// Pure arrival timeline. World-space eye poses belong to the station layout.
export const TRAIN_ARRIVAL_PHASE_LABELS=Object.freeze({
  idle:'Ready to arrive',moving:'Arriving at Inari Station',decelerating:'Slowing down',
  stopped:'Train stopped',opening:'Doors opening',disembarking:'Stepping onto the platform',
  closing:'Doors closing',complete:'Welcome to Inari',cancelled:'Arrival cancelled'
});
export const TRAIN_ARRIVAL_DURATIONS=Object.freeze({
  moving:3,decelerating:4,stopped:1,opening:1.8,disembarking:3.4,closing:1.8
});
const clamp=value=>Math.max(0,Math.min(1,value));
const smooth=value=>value*value*(3-2*value);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const copyPose=pose=>({position:[...pose.position],target:[...pose.target]});
function vector(value,label){
  if(!Array.isArray(value)||value.length!==3||!value.every(Number.isFinite))
    throw new TypeError(`${label} must contain three finite world coordinates`);
  return [...value];
}
function readPose(value,label){
  const pose={position:vector(value?.position,`${label}.position`),target:vector(value?.target,`${label}.target`)};
  if(Math.hypot(...pose.position.map((v,i)=>v-pose.target[i]))<1e-6)
    throw new TypeError(`${label} must look toward a distinct target`);
  return pose;
}

/**
 * update accepts seconds, capped at 0.1 so a restored tab cannot jump forward.
 * Pause time is discarded, never queued. The adapter owns menu/photo/visibility
 * pause, applying the returned camera pose, and the final walking handoff.
 * cancel relinquishes the camera (pose=null) before a teleport. skip/reset
 * instead return the safe platform pose with closed doors, including from idle.
 */
export function createTrainArrivalSequence({interiorPose,platformPose,cabinPose,travelDirection,
  travelDistance=24,sway=0,reducedMotion=false,durations={}}={}){
  const interior=readPose(interiorPose,'interiorPose'),platform=readPose(platformPose,'platformPose');
  // Optional standing pose further inside the car: the visitor watches the
  // carriage while the train runs in, then walks to the door once it stops.
  const cabin=cabinPose?readPose(cabinPose,'cabinPose'):null;
  if(!Number.isFinite(sway)||sway<0)throw new TypeError('sway must be finite and nonnegative');
  const direction=vector(travelDirection,'travelDirection'),length=Math.hypot(...direction);
  if(length<1e-6)throw new TypeError('travelDirection must have a direction');
  if(!Number.isFinite(travelDistance)||travelDistance<0)throw new TypeError('travelDistance must be finite and nonnegative');
  const axis=direction.map(v=>v/length),timing={...TRAIN_ARRIVAL_DURATIONS};
  const across=[axis[2],0,-axis[0]];
  for(const phase of Object.keys(timing)){
    if(durations[phase]!==undefined){
      if(!Number.isFinite(durations[phase])||durations[phase]<=0)
        throw new TypeError(`durations.${phase} must be finite and positive`);
      timing[phase]=durations[phase];
    }
  }
  const phases=Object.keys(timing).filter(phase=>!reducedMotion||!['moving','decelerating'].includes(phase));
  const totalDuration=phases.reduce((total,phase)=>total+timing[phase],0);
  if(!Number.isFinite(totalDuration))throw new TypeError('total arrival duration must be finite');
  // Constant approach speed joins a quadratic brake with matching velocity.
  const brakingDistance=travelDistance*(timing.decelerating/2)/(timing.moving+timing.decelerating/2);
  let phase='idle',elapsed=0,paused=false,revision=0;
  const active=()=>phases.includes(phase);

  function snapshot(){
    let start=0;
    for(const item of phases){if(item===phase)break;start+=timing[item];}
    const fraction=active()?clamp((elapsed-start)/timing[phase]):phase==='complete'?1:0;
    let distance=0;
    if(phase==='moving')distance=travelDistance+(brakingDistance-travelDistance)*fraction;
    if(phase==='decelerating')distance=brakingDistance*(1-fraction)**2;
    const trainOffset=axis.map(v=>v&&distance?-v*distance:0);
    let pose=null;
    if(active()){
      if(phase==='closing'||phase==='disembarking'&&reducedMotion)pose=copyPose(platform);
      else if(phase==='disembarking'){
        const t=smooth(fraction);
        pose={position:mix(interior.position,platform.position,t),target:mix(interior.target,platform.target,t)};
      }else if(cabin&&!reducedMotion&&phase==='stopped'){
        // Walk from the aisle to the doorway: ease in and out, small step bob.
        const t=smooth(fraction),bob=Math.sin(fraction*Math.PI*6)*.012*Math.sin(fraction*Math.PI);
        pose={position:mix(cabin.position,interior.position,t),target:mix(cabin.target,interior.target,t)};
        pose.position[1]+=bob;
      }else{
        const moving=phase==='moving'||phase==='decelerating';
        pose=copyPose(cabin&&!reducedMotion&&moving?cabin:interior);
        pose.position=pose.position.map((v,i)=>v+trainOffset[i]);
        pose.target=pose.target.map((v,i)=>v+trainOffset[i]);
        if(moving&&sway&&!reducedMotion){
          // Speed-scaled body roll over the rail joints; zero at standstill.
          const speed=phase==='moving'?1:1-fraction,s=elapsed;
          const side=sway*speed*(Math.sin(s*2.1)*.7+Math.sin(s*5.3+1)*.3),lift=sway*.45*speed*Math.sin(s*7.7)**2;
          for(let i=0;i<3;i++){pose.position[i]+=across[i]*side;pose.target[i]+=across[i]*side*.4;}
          pose.position[1]+=lift;
        }
      }
    }else if(phase==='complete')pose=copyPose(platform);
    const doorProgress=phase==='opening'?smooth(fraction):phase==='disembarking'?1:phase==='closing'?1-smooth(fraction):0;
    return {phase,phaseLabel:TRAIN_ARRIVAL_PHASE_LABELS[phase],active:active(),paused,
      elapsed,time:elapsed,totalDuration,progress:clamp(elapsed/totalDuration),phaseProgress:fraction,
      revision,pose,trainOffset,doorProgress,controlsEnabled:!active(),reducedMotion:!!reducedMotion,
      prompt:active()?'Arrival in progress · Skip arrival to explore now':phase==='complete'?'WASD to explore · Drag to look · Esc for menu':''};
  }
  function replay(){phase=phases[0];elapsed=0;paused=false;revision++;return snapshot();}
  function skip(){
    if(phase!=='complete'||paused){phase='complete';elapsed=totalDuration;paused=false;revision++;}
    return snapshot();
  }
  return {
    getSnapshot:snapshot,
    start(){return active()?snapshot():replay();},
    replay,
    update(dt,{paused:externalPause=false}={}){
      if(!active()||paused||externalPause||!Number.isFinite(dt)||dt<=0)return snapshot();
      elapsed=Math.min(totalDuration,elapsed+Math.min(.1,dt));
      let boundary=0;
      phase='complete';
      for(const item of phases){boundary+=timing[item];if(elapsed<boundary-1e-9){phase=item;break;}}
      // Snap the terminal time for an exact and stable handoff.
      if(phase==='complete')elapsed=totalDuration;
      revision++;return snapshot();
    },
    pause(){if(active()&&!paused){paused=true;revision++;}return snapshot();},
    resume(){if(paused){paused=false;revision++;}return snapshot();},
    skip,
    reset:skip,
    cancel(){if(phase!=='cancelled'||paused){phase='cancelled';paused=false;revision++;}return snapshot();}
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

import {MathUtils,Quaternion,Vector3} from 'three';

const across=new Vector3(1,0,0),up=new Vector3(0,1,0),alongPath=new Vector3(0,0,1);
const {clamp,lerp,smoothstep}=MathUtils;

// Coordinates of the ankle control when the sole is planted. The mapped
// paving follows the path surface. walkHeight may include an offset
// above it for the player, so use the visible grade under the shoe.
function landing(out,foot,person,yaw,advance){
 const state=person.state;
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 const lateral=foot.x*(advance ? .8 : 1.045),along=foot.z+advance;
 out.x=state.x+cos*lateral+sin*along;
 out.z=state.z-sin*lateral+cos*along;
 out.yaw=yaw;out.floor=out.y=state.y;out.grade=out.pitch=0;out.roll=0;
 if(!person.paving)return;
 // The three rigs put the sole 5.5 cm behind and 15.5 cm ahead of
 // the ankle. Sample its longitudinal grade and cross slope on landing.
 const heel=person.paving(out.x-.055*sin,out.z-.055*cos);
 const toe=person.paving(out.x+.155*sin,out.z+.155*cos);
 if(!Number.isFinite(heel)||!Number.isFinite(toe)||Math.abs(heel-state.y)>.16||Math.abs(toe-heel)>.06)return;
 out.floor=out.y=lerp(heel,toe,.055/.21);
 out.grade=out.pitch=-Math.atan((toe-heel)/.21);
 const side=person.paving(out.x+.06*cos,out.z-.06*sin);
 if(Number.isFinite(side)&&Math.abs(side-out.y)<.015)out.roll=Math.atan((side-out.y)/.06);
}

function startSteps(person){
 const {state,bones}=person,scale=person.mixer.getRoot().scale.y;
 const feet=['L','R'].map(side=>{
  const joint=bones['Foot.'+side];
  const foot={joint,x:joint.position.x*scale,z:joint.position.z*scale,pose:{}};
  landing(foot.pose,foot,person,state.yaw,0);
  return foot;
 });
 return {feet,scale,x:state.x,z:state.z,yaw:state.yaw,side:person.index%2,active:false,
  rotation:new Quaternion(),from:{},to:{},balance:0,stride:0,trail:null,pelvis:.72,grade:0};
}

// A supporting ankle keeps its world position and heading. Release one
// foot at a time, including short steps to turn or settle after a greeting.
function chooseStep(steps,person,travel,turn,reach){
 const {feet}=steps,state=person.state,moving=travel>0;
 if(steps.active&&steps.moving===moving)return;
 let advance=0,yaw=state.yaw;
 if(moving){
  steps.turn=0;
  const heading=Math.atan2(state.x-steps.x,state.z-steps.z)-yaw;
  yaw+=Math.atan2(Math.sin(heading),Math.cos(heading));
  // Time a walking step by distance, so pausing at a corner or
  // slowing down for a robe does not change the supporting foot.
  const planted=feet[1-steps.side],pose=planted.pose;
  const lead=(pose.x-state.x)*Math.sin(yaw)+(pose.z-state.z)*Math.cos(yaw)-planted.z;
  steps.length=clamp(reach+lead+travel,reach*.55,reach*2);
  advance=reach+steps.length-travel;
  steps.height=.05*(person.elder ? .81 : 1)*Math.min(1,.38+.62*steps.length/(reach*2));
  steps.roll=(person.elder ? .62 : 1)*Math.min(1,steps.length/(reach*2));
 }else{
  yaw+=clamp(turn*.22,-.56,.56);
  const direction=Math.abs(turn)>.04?Math.sign(turn):0;
  if(direction&&!steps.active&&steps.turn!==direction)steps.side=direction>0?0:1;
  steps.turn=direction;
  if(!steps.active&&!direction){
   const sin=Math.sin(yaw),cos=Math.cos(yaw);
   let error=.021,step=-1;
   for(let i=0;i<2;i++){
    const foot=feet[i],pose=foot.pose;
    const dx=pose.x-state.x-cos*foot.x-sin*foot.z,dz=pose.z-state.z+sin*foot.x-cos*foot.z;
    const offset=Math.hypot(dx,dz)+.075*Math.abs(yaw-pose.yaw);
    if(offset>error){error=offset;step=i;}
   }
   if(step<0)return;
   steps.side=step;
  }
  // Open the turn with the outside edge of the shoe. A trailing foot
  // points near its supporting partner until the toes have room to turn.
  const planted=feet[1-steps.side].pose;
  yaw=steps.side===0?Math.max(yaw,planted.yaw-.13):Math.min(yaw,planted.yaw+.13);
  steps.length=direction ? .18 : .245;
  steps.height=.037;steps.roll=0;
 }
 const foot=feet[steps.side];
 Object.assign(steps.from,foot.pose);
 landing(steps.to,foot,person,yaw,advance);
 steps.active=true;steps.moving=moving;steps.progress=0;
}

// A walking shoe peels off from the heel, swings nearly level and reaches
// for the ground heel first. Positive angles point the toe down.
export const TOE=.155,HEEL=.055;
export function shoeRoll(t){
 const push=smoothstep(t,0,.19)*(1-smoothstep(t,.19,.58));
 const strike=smoothstep(t,.52,.84)*(1-smoothstep(t,.88,1));
 return .52*push-.27*strike;
}
// Height of the ankle that keeps whichever end is lower off the paving.
export const rollClearance=roll=>roll>0?TOE*Math.sin(roll):-HEEL*Math.sin(roll);

function moveShoe(pose,a,b,t,height,tilt,roll){
 const u=smoothstep(t,0,1),wave=Math.sin(t*Math.PI),lift=wave*wave;
 pose.x=lerp(a.x,b.x,u);pose.z=lerp(a.z,b.z,u);pose.y=lerp(a.y,b.y,u)+height*lift;
 pose.yaw=lerp(a.yaw,b.yaw,u);pose.roll=lerp(a.roll,b.roll,u);
 const turn=tilt*lift*Math.cos(t*Math.PI)+roll;
 pose.pitch=lerp(a.pitch,b.pitch,u)+turn;
 if(roll)pose.y+=rollClearance(roll);
 // A greeting can interrupt the swing. Interpolate the paving itself
 // even when the starting pose is above it.
 pose.floor=lerp(a.floor,b.floor,u);pose.grade=lerp(a.grade,b.grade,u);
 return wave;
}

export function plantVisitorSteps(person,dt,reach){
 const steps=person.steps??startSteps(person),state=person.state;
 const travel=Math.hypot(state.x-steps.x,state.z-steps.z),turn=dt>0?(state.yaw-steps.yaw)/dt:0;
 chooseStep(steps,person,travel,turn,reach);
 steps.x=state.x;steps.z=state.z;steps.yaw=state.yaw;
 let lateral=0;
 if(steps.active){
  const pose=steps.feet[steps.side].pose,a=steps.from,b=steps.to;
  const t=steps.progress=Math.min(1,steps.progress+(steps.moving?travel:dt)/steps.length);
  // An older walker keeps the foot flatter.
  const roll=steps.moving?shoeRoll(t)*steps.roll:0;
  const wave=moveShoe(pose,a,b,t,steps.height,steps.moving ? 0 : .08,roll);
  lateral=(steps.side===0?-1:1)*wave;
  if(t>=1){steps.active=false;steps.side=1-steps.side;}
 }
 const sin=Math.sin(state.yaw),cos=Math.cos(state.yaw);
 steps.pelvis=MathUtils.damp(steps.pelvis,steps.active||travel>0||Math.abs(turn)>.01?1:.72,13,dt);
 steps.grade=MathUtils.damp(steps.grade,steps.to.pitch??0,7,dt);
 steps.stride=0;
 for(let i=0;i<2;i++){
  const {joint,pose,z}=steps.feet[i],dx=pose.x-state.x,dz=pose.z-state.z;
  const forward=dx*sin+dz*cos;
  joint.bone.position.set((dx*cos-dz*sin)/steps.scale,joint.position.y+(pose.y-state.y)/steps.scale,forward/steps.scale);
  joint.bone.quaternion.premultiply(steps.rotation.setFromAxisAngle(alongPath,pose.roll));
  joint.bone.quaternion.premultiply(steps.rotation.setFromAxisAngle(across,pose.pitch));
  joint.bone.quaternion.premultiply(steps.rotation.setFromAxisAngle(up,pose.yaw-state.yaw));
  steps.stride+=(i===0?1:-1)*(forward-z)/(2*reach);
 }
 steps.stride=clamp(steps.stride,-1,1);
 steps.balance=MathUtils.damp(steps.balance,lateral,14,dt);
 // Forearms and hands are carried by the shoulder and arrive a little late.
 steps.trail=MathUtils.damp(steps.trail??steps.stride,steps.stride,7.5,dt);
 return steps;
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

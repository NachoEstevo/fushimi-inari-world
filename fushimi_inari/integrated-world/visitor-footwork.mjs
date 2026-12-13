import {MathUtils,Quaternion,Vector3} from 'three';

const across=new Vector3(1,0,0),up=new Vector3(0,1,0),alongPath=new Vector3(0,0,1);
const {clamp,lerp,smoothstep}=MathUtils;

// Coordinates of the ankle control when the sole is planted. The mapped
// paving follows the path surface. walkHeight may include an offset
// above it for the player, so use the visible grade under the shoe.
function landing(out,foot,person,yaw,advance,state=person.state){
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
  rotation:new Quaternion(),from:{},to:{},balance:0,stride:0,pelvis:.48,grade:0};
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
  steps.height=.068*(person.elder ? .81 : 1)*Math.min(1,.38+.62*steps.length/(reach*2));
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
  steps.height=.037;
 }
 const foot=feet[steps.side];
 Object.assign(steps.from,foot.pose);
 landing(steps.to,foot,person,yaw,advance);
 steps.active=true;steps.moving=moving;steps.progress=0;
}

function moveShoe(pose,a,b,t,height,tilt){
 const u=smoothstep(t,0,1),wave=Math.sin(t*Math.PI),lift=wave*wave;
 pose.x=lerp(a.x,b.x,u);pose.z=lerp(a.z,b.z,u);pose.y=lerp(a.y,b.y,u)+height*lift;
 pose.yaw=lerp(a.yaw,b.yaw,u);pose.roll=lerp(a.roll,b.roll,u);
 pose.pitch=lerp(a.pitch,b.pitch,u)+tilt*lift*Math.cos(t*Math.PI);
 // A greeting can interrupt the swing. Interpolate the paving itself
 // even when the starting pose is above it.
 pose.floor=lerp(a.floor,b.floor,u);pose.grade=lerp(a.grade,b.grade,u);
 return wave;
}

// Set the swinging foot down first. Lead with the outside shoe and bring
// the other beside it. Each transfer keeps one sole fixed even at 30 Hz.
function stepAside(steps,person,a){
 const {feet}=steps,yaw=person.state.yaw;
 if(steps.aside!==a){
  steps.aside=a;steps.active=false;steps.transfer=0;
  steps.recover=a.settle?feet[steps.side]:null;
  const x=(a.to.x-a.from.x)*Math.cos(yaw)-(a.to.z-a.from.z)*Math.sin(yaw);
  steps.side=x*feet[0].x>0?0:1;
  for(const foot of feet){
   foot.start=Object.assign(foot.start??{},foot.pose);
   foot.end??={};
   landing(foot.end,foot,person,yaw,0,a.to);
  }
  if(a.settle)landing(steps.to,steps.recover,person,yaw,0,a.from);
 }
 if(steps.recover){
  const foot=steps.recover;
  moveShoe(foot.pose,foot.start,steps.to,Math.min(1,a.time/a.settle),0,0);
  if(a.time>=a.settle){Object.assign(foot.start,steps.to);steps.recover=null;}
  return 0;
 }
 const side=(steps.side+steps.transfer)%2,foot=feet[side];
 const t=clamp(2*(a.time-a.settle)/(1-a.settle)-steps.transfer,0,1);
 const wave=moveShoe(foot.pose,foot.start,foot.end,t,.045,.041);
 if(t>=1)steps.transfer=1;
 return (side===0?-1:1)*wave;
}

export function plantVisitorSteps(person,dt,reach){
 const steps=person.steps??startSteps(person),state=person.state;
 const travel=Math.hypot(state.x-steps.x,state.z-steps.z),turn=dt>0?(state.yaw-steps.yaw)/dt:0;
 const aside=person.aside;
 const passing=aside&&(aside.time<1||steps.aside===aside&&steps.crossing);
 if(!passing)chooseStep(steps,person,travel,turn,reach);
 steps.crossing=aside?.time<1;
 steps.x=state.x;steps.z=state.z;steps.yaw=state.yaw;
 let lateral=passing?stepAside(steps,person,aside):0;
 if(steps.active){
  const pose=steps.feet[steps.side].pose,a=steps.from,b=steps.to;
  const t=steps.progress=Math.min(1,steps.progress+(steps.moving?travel:dt)/steps.length);
  const wave=moveShoe(pose,a,b,t,steps.height,steps.moving ? .235 : .08);
  lateral=(steps.side===0?-1:1)*wave;
  if(t>=1){steps.active=false;steps.side=1-steps.side;}
 }
 const sin=Math.sin(state.yaw),cos=Math.cos(state.yaw);
 steps.pelvis=MathUtils.damp(steps.pelvis,steps.active||travel>0||Math.abs(turn)>.01?1:.48,13,dt);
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
 return steps;
}

import {MathUtils,Vector3} from 'three';
import {directGlance,reducePersonMotion,smileAtVisitor} from './person-presence.mjs';
import {bindContactHand} from './visitor-arm-reach.mjs';

// One hand lifts the wrapper or wafer cup and the other steadies it on the way
// to the clear inner corner of the display case. Local +X is the seller's
// anatomical left. The food service owns the clock, final pose and pickup.
export function presentServing(person,order,model,stock){
 const {root,bones:rig}=person;
 if(reducePersonMotion()||!rig['Fist.L']||!rig['Fist.R']||!model.parent||!stock)return null;
 const end=root.worldToLocal(model.getWorldPosition(new Vector3()));
 const cold=person.state.kind==='soft-serve';
 const start=root.worldToLocal(new Vector3().fromArray(stock));
 const localToCase=model.parent.matrixWorld.clone().invert().multiply(root.matrixWorld);
 if(person.state.counterHeight||person.state.kind==='grill'||person.state.kind==='yatai'||person.state.kind==='ina'){
  return serveOverCounter(person,order,model,start,end,localToCase);
 }
 if(end.x<.53||end.x>.70||end.z<.39||end.z>.53)return null;
 // A round cup sits deeper in the palm than the paper band of a thin wafer.
 const deliver=cold
  ? bindContactHand(rig,'L',new Vector3(-.716,.659,-.232),new Vector3(-.15,.18,.972),1.69)
  : bindContactHand(rig,'L',new Vector3(-.816,.203,.541),new Vector3(.577,.333,.746),1.12);
 const wafer=new Vector3(),centre=new Vector3(.339,cold?1.177:1.154,.314);
 const support=bindContactHand(rig,'R',new Vector3(0,-1,0),new Vector3(.83,0,.56).normalize(),-.57);
 let release=0;
 return dt=>{
  if(!model.parent)return false;
  const preparing=order.phase==='preparing',t=preparing?order.progress:1;
  if(!preparing)release=Math.min(1,release+dt/.79);
  if(release===1)return false;
  const smooth=MathUtils.smoothstep,slide=smooth(t,.47,.96);
  const lift=Math.sin(Math.PI*slide),reachOut=smooth(t,0,.254)*(1-smooth(release,.4,1));
  const attention=smooth(t,0,.35)*(1-smooth(release,0,1));
  const guide=smooth(t,.14,cold?.46:.5)*(1-smooth(t,.56,.98));
  wafer.copy(start).lerp(centre,smooth(t,.39,.57));
  wafer.y=MathUtils.lerp(start.y,centre.y,smooth(t,.246,.51));
  wafer.lerp(end,slide);wafer.y+=lift*.118;
  if(preparing&&t>=.254){
   model.visible=true;
   model.position.copy(wafer).applyMatrix4(localToCase);
  }
  rig.Torso.bone.rotateZ(-.355*attention*slide);
  rig.Torso.bone.rotateX(.33*attention);
  // Bring the serving shoulder forward as the wrist clears the case.
  rig.Torso.bone.rotateY(-.185*attention*slide);
  rig.Head.bone.rotateY(attention*(.47+.415*slide-person.gaze));
  rig.Head.bone.rotateX(attention*(.19-person.pitch));
  rig.Head.bone.rotateZ(.214*attention*slide);
  smileAtVisitor(rig,.43*attention);
  directGlance(rig,.043*attention,.018*attention);
  // Pull the wrist back over the inner edge before letting it drop.
  const withdraw=smooth(release,0,.55),approach=1-smooth(t,.156,.254);
  const x=wafer.x-(cold?.032:.015),y=wafer.y+(cold?.032:.012),z=wafer.z-(cold?.109:.143);
  deliver(root,reachOut,MathUtils.lerp(x,.29,withdraw),y-.115*smooth(withdraw,.36,1)+.035*approach,MathUtils.lerp(z,.175,withdraw)-(cold?.06:.137)*approach);
  if(cold)support(root,guide,.19-.113*slide,1.154+.044*lift,.245+.056*slide);
  else support(root,guide,.24+.022*slide,1.134+.133*slide,.252+.04*slide);
  return true;
 };
}

// The griddles and tea kiosk have continuous worktops. Fold the elbow on the staff
// side, lift the paper holder, arc around the lip, and set it down.
function serveOverCounter(person,order,model,start,end,toOwner){
 const {root,bones:rig}=person;
 if(Math.abs(end.x)>.10||end.z<.42||end.z>.56)return null;
 const smooth=MathUtils.smoothstep;
 // Approach from the outer side of the sleeve. Keep the dango fingertips
 // farther forward to leave room for the low shoulder of the skewer.
 const snack=new Vector3(),tea=person.state.kind==='ina',grill=person.state.kind==='grill';
 const dish=model.userData?.grip;
 const grip=dish?.height??(grill?.073:tea?.09:.07),side=dish?.width??(grill?.075:tea?.097:.088);
 const deliver=grill
  ? bindContactHand(rig,'L',new Vector3(-.165,-.935,-.315),new Vector3(-.181,-.286,.941),5.29)
  : bindContactHand(rig,'L',new Vector3(-.246,-.87,-.428),new Vector3(-.508,-.26,.821),2.105);
 let release=0;
 return dt=>{
  if(!model.parent)return false;
  const preparing=order.phase==='preparing',t=preparing?order.progress:1;
  if(!preparing)release=Math.min(1,release+dt/.79);
  if(release===1)return false;
  const transfer=smooth(t,.42,.82),lower=smooth(t,.7,.97);
  const lift=smooth(t,.27,.52)-lower;
  snack.copy(start);
  snack.x=MathUtils.lerp(start.x,end.x,transfer);
  snack.z=MathUtils.lerp(start.z,end.z,smooth(t,.57,.92));
  snack.y+=.255*lift+(end.y-start.y)*lower;
  if(preparing&&t>=.27){
   model.visible=true;
   model.position.copy(snack).applyMatrix4(toOwner);
  }
  const attention=smooth(t,0,.33)*(1-smooth(release,0,.83));
  rig.Torso.bone.rotateX(.18*attention);
  rig.Head.bone.rotateY((.54-.50*transfer-person.gaze)*attention);
  rig.Head.bone.rotateX((.33-.10*lift-person.pitch)*attention);
  smileAtVisitor(rig,.35*attention);
  directGlance(rig,.035*attention*(1-transfer),.012*attention);
  const reach=smooth(t,0,.17)*(1-smooth(release,.52,1));
  const retract=1-smooth(t,.04,.27)+smooth(release,0,.54);
  const wristX=MathUtils.lerp(snack.x+side,.30,retract*retract);
  const wristY=MathUtils.lerp(snack.y+grip,1.135,smooth(retract,.07,.76));
  const wristZ=MathUtils.lerp(snack.z-.062,.145,retract);
  deliver(root,reach,wristX,wristY,wristZ);
  return true;
 };
}

// Rest the right hand on a real utensil while the free hand serves. Both
// follow the same rigid movement, so the handle stays under the palm.
export function bindYataiCook(person,tool){
 const {root,bones:rig}=person;
 if(!tool?.parent||!rig['Fist.R'])return null;
 const origin=tool.parent.worldToLocal(root.getWorldPosition(new Vector3()));
 const hand=bindContactHand(rig,'R',new Vector3(-.32,.91,.24),new Vector3(.46,-.05,.89),-1.6);
 let focus=0,phase=0;
 return {tool,pose(dt,d,greeting){
  tool.visible=d<26;
  if(!tool.visible)return;
  const working=!reducePersonMotion()&&!person.serving&&greeting===null&&
   (!person.attention||person.attention>3.4);
  focus+=((working?1:0)-focus)*(1-Math.exp(-7*dt));
  phase+=dt*focus;
  const sweep=phase*2.85+.49*Math.sin(phase*1.4);
  const lift=.5+.5*Math.cos(sweep);
  const x=-.307+.023*Math.sin(phase*1.31);
  const y=.067+.046*lift*lift+.008*(1-focus);
  const z=.565+.070*Math.sin(sweep);
  tool.position.set(origin.x-x,y,origin.z-z);
  hand(root,1,x-.05,y-origin.y+.158,z-.29);
  if(focus>.01){
   rig.Head.bone.rotateY((-.46-person.gaze)*focus);
   rig.Head.bone.rotateX((.37-person.pitch)*focus);
   directGlance(rig,-.017*focus,.014*focus);
  }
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

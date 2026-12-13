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
 if(person.state.kind==='grill'||person.state.kind==='yatai'||person.state.kind==='ina'){
  const deliver=bindContactHand(rig,'L',new Vector3(-.135,.453,.882),new Vector3(.893,-.33,.306),1.8);
  return serveOverCounter(person,order,model,start,end,localToCase,deliver);
 }
 const deliver=bindContactHand(rig,'L',new Vector3(-.36,0,.933).normalize(),new Vector3(.933,0,.36).normalize(),.36);
 if(end.x<.53||end.x>.70||end.z<.39||end.z>.53)return null;
 const wafer=new Vector3(),centre=new Vector3(.339,cold?1.177:1.154,.314);
 const support=bindContactHand(rig,'R',new Vector3(0,-1,0),new Vector3(.83,0,.56).normalize(),-.57);
 let release=0;
 return dt=>{
  if(!model.parent)return false;
  const preparing=order.phase==='preparing',t=preparing?order.progress:1;
  if(!preparing)release=Math.min(1,release+dt/.79);
  if(release===1)return false;
  const smooth=MathUtils.smoothstep,slide=smooth(t,.47,.96);
  const lift=Math.sin(Math.PI*slide),reachOut=smooth(t,0,.20)*(1-smooth(release,.4,1));
  const attention=smooth(t,0,.35)*(1-smooth(release,0,1));
  const guide=smooth(t,.14,cold?.43:.5)*(1-smooth(t,cold?.46:.56,.98));
  wafer.copy(start).lerp(centre,smooth(t,.39,.57));
  wafer.y=MathUtils.lerp(start.y,centre.y,smooth(t,.19,.5));
  wafer.lerp(end,slide);wafer.y+=lift*.118;
  if(preparing&&t>=.2){
   model.visible=true;
   model.position.copy(wafer).applyMatrix4(localToCase);
  }
  rig.Torso.bone.rotateZ(-.207*attention*slide);
  rig.Torso.bone.rotateX(.22*attention);
  rig.Head.bone.rotateY(attention*(.47+.23*slide-person.gaze));
  rig.Head.bone.rotateX(attention*(.28-person.pitch));
  rig.Head.bone.rotateZ(.108*attention*slide);
  smileAtVisitor(rig,.43*attention);
  directGlance(rig,.043*attention,.018*attention);
  // Pull the wrist back over the inner edge before letting it drop.
  const withdraw=smooth(release,0,.55),approach=1-smooth(t,.12,.20);
  deliver(root,reachOut,wafer.x-.10-(cold?.39:.33)*withdraw,wafer.y+.05-.118*smooth(withdraw,.36,1)+.035*approach,wafer.z-.085-(cold?.27:.21)*withdraw-(cold?.089:.189)*approach);
  if(cold)support(root,guide,.143-.113*slide,1.096+.043*slide,.227+.056*slide);
  else support(root,guide,.24+.022*slide,1.134+.133*slide,.252+.04*slide);
  return true;
 };
}

// The griddles and tea kiosk have continuous worktops. Fold the elbow on the staff
// side, lift the paper holder, arc around the lip, and set it down.
function serveOverCounter(person,order,model,start,end,toOwner,deliver){
 const {root,bones:rig}=person;
 if(Math.abs(end.x)>.10||end.z<.42||end.z>.56)return null;
 const smooth=MathUtils.smoothstep;
 // Lift the grip on the paper sleeve just enough to clear the cone stand.
 const snack=new Vector3(),grip=person.state.kind==='ina' ? .089 : .077;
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
  const retract=1-smooth(t,.14,.27)+smooth(release,0,.54);
  const wristX=MathUtils.lerp(snack.x-.097,.366,retract);
  const wristY=.09*Math.sin(Math.PI*retract)+MathUtils.lerp(snack.y+grip,1.135,retract);
  const wristZ=MathUtils.lerp(snack.z-.080,.008,retract);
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
 const hand=bindContactHand(rig,'R',new Vector3(-.667,.631,.396),new Vector3(-.745,-.565,-.354),-2.1);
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
  hand(root,1,x+.0514,y-origin.y+.1789,z-.1691);
  if(focus>.01){
   rig.Head.bone.rotateY((-.46-person.gaze)*focus);
   rig.Head.bone.rotateX((.37-person.pitch)*focus);
   directGlance(rig,-.017*focus,.014*focus);
  }
 }};
}

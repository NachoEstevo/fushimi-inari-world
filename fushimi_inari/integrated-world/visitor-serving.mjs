import {MathUtils,Vector3} from 'three';
import {directGlance,smileAtVisitor} from './person-presence.mjs';
import {bindContactHand} from './visitor-arm-reach.mjs';

// Hōgyokudō. One hand lifts the wrapper, the other steadies it on the way
// to the clear inner corner of the display case. Local +X is the seller's
// anatomical left. The food service owns the clock, final pose and pickup.
export function presentSenbei(person,order,model,stock){
 const {root,bones:rig}=person;
 if(!rig['Fist.L']||!rig['Fist.R']||!model.parent||!stock)return null;
 const end=root.worldToLocal(model.getWorldPosition(new Vector3()));
 if(end.x<.53||end.x>.70||end.z<.39||end.z>.53)return null;
 const start=root.worldToLocal(new Vector3().fromArray(stock));
 const centre=new Vector3(.339,1.154,.314);
 const localToCase=model.parent.matrixWorld.clone().invert().multiply(root.matrixWorld);
 const wafer=new Vector3();
 const deliver=bindContactHand(rig,'L',new Vector3(-.36,0,.933).normalize(),new Vector3(.933,0,.36).normalize(),.36);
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
  const guide=smooth(t,.14,.5)*(1-smooth(t,.56,.98));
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
  deliver(root,reachOut,wafer.x-.10-.33*withdraw,wafer.y+.05-.118*smooth(withdraw,.36,1)+.035*approach,wafer.z-.085-.21*withdraw-.089*approach);
  support(root,guide,.24+.022*slide,1.134+.133*slide,.252+.04*slide);
  return true;
 };
}

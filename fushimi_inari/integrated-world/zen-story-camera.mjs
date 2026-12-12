import {MathUtils,Vector3} from 'three';
import {bindContactHand} from './visitor-arm-reach.mjs';

// At the lookout Aki checks the controls, with the lens angled down.
// The right hand grips the case first. The left slides under it as it
// clears the jacket. On interruption the prop comes down before release.
export function bindAkiCamera(model,rig){
 const body=model.getObjectByName('Rangefinder');
 if(!body||!rig['Fist.R']||!rig['Fist.L'])return ()=>0;
 const rest=body.position.clone(),rotation=body.quaternion.clone();
 const grip=bindContactHand(rig,'R',new Vector3(-.95,.19,.24),new Vector3(.30,.67,.69),-.66);
 const support=bindContactHand(rig,'L',new Vector3(0,1,0),new Vector3(-1,0,.24),.39);
 const smooth=MathUtils.smoothstep;
 let progress=0;
 return (dt,holding,reduced)=>{
  if(!holding&&!progress)return 0;
  progress=reduced?0:MathUtils.clamp(progress+(holding?dt/.98:-dt/.78),0,1);
  const attention=smooth(progress,0,.63),lift=smooth(progress,.41,1);
  body.position.copy(rest);
  body.position.x-=.032*lift;body.position.y+=.469*lift;body.position.z+=.329*lift;
  body.quaternion.copy(rotation);body.rotateX(.56*lift);body.rotateY(.16*lift);
  rig.Torso.bone.rotateX(.063*attention);
  grip(body,smooth(progress,0,.41),-.241,-.096,-.043);
  support(body,smooth(progress,.18,.77),.182,-.128,-.009);
  return attention;
 };
}

import {Euler,MathUtils,Quaternion,Vector3} from 'three';
import {createPour} from './temizuya-pour.mjs';

const rim=new Vector3(0,.0525,-.12);

// Each row describes the centre of the rolled lip in pavilion metres,
// followed by yaw, handle elevation and roll. Mirror across the spine
// of the rack so either ladle can be used while the other is returning.
function path(position,yaw,side){
 const centre=rim.clone().applyAxisAngle(new Vector3(0,1,0),yaw).add(position);
 const x=side*centre.x,y=centre.y,z=centre.z,a=yaw*side;
 return [
  [0,   x,    y,    z,    a,    0,   0],
  [.17, x-.02,1.337,z-.002,a-.021,   .051,0],
  [.36, .451,1.353, .000,-.16, .49,0],
  [.54, .426,1.238, .091,-.105,.705,0],
  [.79, .405, .971, .126,-.067,.820,0],
  [.97, .399,1.026, .094, .201,.675,0],
  [1.17,.381,1.257, .097, .543,.442,0],
  [1.37,.355,1.318, .034, .559,.059,0],
  [1.50,.345,1.338, .056, .592,.040,.205],
  [1.71,.342,1.374, .067, .625,.035,.74],
  [2.08,.36, 1.388, .069, .636,.010,1.15],
  [2.22,.373,1.37,  .065, .615,.015,1.349],
  [2.46,.397,1.351, .038, .564,.054,.343],
  [2.69,.457,1.34, -.088, .01, .031,0],
  [2.95,x,   y+.024,z,    a,   .012,0],
  [3.06,x,   y,     z,    a,   0,   0]
 ];
}

// A monotone Hermite curve lets the grip travel through waypoints
// without stopping at each one or overshooting the bamboo rails.
function sampler(ladle){
 const side=Math.sign(ladle.position.x),keys=path(ladle.position,ladle.rotation.y,side);
 const slopes=keys.map((k,i)=>k.map((v,j)=>{
  const a=keys[i-1],b=keys[i+1];if(!a||!b)return 0;
  const before=(v-a[j])/(k[0]-a[0]),after=(b[j]-v)/(b[0]-k[0]);
  return before*after>0 ? 2*before*after/(before+after) : 0;
 }));
 const euler=new Euler(0,0,0,'YXZ'),values=new Float64Array(7);
 const centre=new Vector3(),rotation=new Quaternion(),up=new Vector3();
 const result={centre,rotation,up};
 return seconds=>{
  let i=0;
  while(i<keys.length-2&&keys[i+1][0]<seconds)i++;
  const a=keys[i],b=keys[i+1],d=b[0]-a[0],u=(seconds-a[0])/d;
  const blend=u*u*(3-2*u);
  for(let j=1;j<=6;j++)
   values[j]=a[j]+(b[j]-a[j])*blend+d*u*(1-u)*((1-u)*slopes[i][j]-u*slopes[i+1][j]);
  centre.set(side*values[1],values[2],values[3]);
  rotation.setFromEuler(euler.set(-values[5],side*values[4],side*values[6]));
  up.set(0,1,0).applyQuaternion(rotation);
  return result;
 };
}

// Pick the pour point once. If aiming at one cup puts the falling
// water on the edge of a narrow screen, keep the wrist nearer that
// side of the rack. Both limits stay clear of the supports.
function pourOffset(ladle,camera){
 if(!camera?.isPerspectiveCamera)return 0;
 const point=new Vector3(),side=Math.sign(ladle.position.x);
 const project=x=>ladle.parent.localToWorld(point.set(side*x,1.18,.108)).project(camera).x;
 const middle=project(.265);
 if(Math.abs(middle)<.56||point.z>1||point.z<0)return 0;
 const span=project(.46)-middle;
 return Math.abs(span)>.01 ? side*MathUtils.clamp(-.195*middle/span,-.056,.202) : 0;
}

function ladleMotion(ladle){
 const rest=ladle.position.clone(),rotation=ladle.quaternion.clone();
 const sample=sampler(ladle);
 let offset=0;
 function pose(t){
  const frame=sample(t);
  frame.centre.x+=offset*MathUtils.smoothstep(t,.27,1.27)*(1-MathUtils.smoothstep(t,2.26,2.81));
  return frame;
 }
 return {
  aim(camera){offset=pourOffset(ladle,camera);},pose,
  set(seconds){
   const p=pose(seconds);
   ladle.quaternion.copy(p.rotation);
   ladle.position.copy(rim).applyQuaternion(p.rotation).negate().add(p.centre);
  },
  reset(){
   ladle.position.copy(rest);ladle.quaternion.copy(rotation);
  }
 };
}

export function ladleInteraction(ladle,active,callbacks){
 const group=ladle.parent;
 const pool=group.children.find(o=>o.userData.temizuyaBasin);
 const dark=ladle.position.x<0;
 const motion=ladleMotion(ladle);
 // Aiming just above the basin collider lets the existing contact test
 // distinguish the two cups, even where the handle boxes overlap in view.
 const focus=group.localToWorld(new Vector3(ladle.position.x,1.526,.05));
 focus.halfWidth=.23;focus.halfHeight=.535;
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let start=-Infinity,water,still,aimed;
 function update(now,camera){
  const t=(now-start)/1000;
  if(t>=3.06){
   motion.reset();water.hide();active.delete(update);return;
  }
  if(!still&&(media?.matches||globalThis.document?.getElementById?.('arrival-reduced-menu')?.checked)){
   motion.reset();still=true;
  }
  if(!aimed&&!still){motion.aim(camera);aimed=true;}
  if(!still)motion.set(t);
  water.draw(t,still);
 }
 return {
  title:'Temizu · water ladle',cue:'ladle',focus,
  prompt:'Lift and pour water · '+(dark?'dark':'light')+' handle',
  description:'Lift the ladle, pour gently and return it to its rest. The basin is for purification, not drinking directly from the ladle.',
  actions:[{label:'Lift and pour water',run(){
   const now=performance.now();
   if(now-start<3060)return 'Returning the ladle to its rest…';
   start=now;still=aimed=false;
   water??=createPour(group,motion.pose,pool);
   active.add(update);
   callbacks.water?.();
   return 'Lifting the ladle and pouring water.';
  }}]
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

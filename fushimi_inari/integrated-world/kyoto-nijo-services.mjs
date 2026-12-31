import * as THREE from 'three';
import {carriage} from './kyoto-imakumano-train.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {frame} from './kyoto-kiyomizu-timber.mjs';

// Four coupled JR cars follow the surveyed inbound Sagano track. They
// share one instance buffer and the district's existing carriage sheet.
// A stopped train remains on the platform in reduced-motion mode.
export function sagano(group,source,material,ground){
 const rail=id=>source.rail.find(t=>t.id==='way/'+id).points;
 const line=rail(380253370).concat(rail(24471554).slice(1)).filter(([,,z])=>z> -5310&&z< -4210);
 const p=railParts(cityUV);carriage(p);
 const model=p.flush(new THREE.Group(),material,'Sagano carriage');
 const train=new THREE.InstancedMesh(model.geometry,material,4);
 train.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 train.name='Kyoto · Sagano local';train.frustumCulled=false;
 group.add(train);
 function at(z){
  let i=1;
  while(i<line.length-1&&line[i][2]<z)i++;
  const [a,,b]=line[i-1],[u,,v]=line[i];
  return a+(z-b)*(u-a)/(v-b);
 }
 const mat=new THREE.Matrix4(),angle=new THREE.Euler(0,0,0,'YXZ');
 let elapsed=0,last,prior;
 function place(head){
  if(prior===head)return;
  prior=head;
  for(let i=0;i<4;i++){
   const z=head-i*20.127,x=at(z),a=at(z-9.85),b=at(z+9.85);
   angle.y=-Math.atan2(19.7,b-a);
   angle.z=Math.atan2(ground(b,z+9.85)-ground(a,z-9.85),19.7);
   mat.makeRotationFromEuler(angle);
   mat.setPosition(x,ground(x,z)+6.129,z);train.setMatrixAt(i,mat);
  }
  train.instanceMatrix.needsUpdate=true;
 }
 place(-4846.341);
 return (camera,time,{reducedMotion,blocked}={})=>{
  if(blocked||!Number.isFinite(time)){last=undefined;return;}
  if(reducedMotion){place(-4846.341);elapsed=0;last=undefined;return;}
  if(last!==undefined)elapsed=(elapsed+Math.max(0,Math.min(.12,time-last)))%54;
  last=time;
  // Ramp to 15 m/s, coast off site, then approach from the north.
  const t=elapsed<30?Math.max(0,elapsed-6):elapsed-54;
  const speed=Math.min(Math.abs(t),12);
  const d=.625*speed*speed+15*Math.max(0,Math.abs(t)-12);
  place(-4846.341+Math.sign(t)*d);
 };
}

export function tramCar(p,full){
 const purple='#60356e',trim='#272a2c',silver='#bcb9b0',cream='#f5dfbc';
 p.box(0,1.994,0,2.356,2.692,14.056,purple);
 p.box(0,3.354,0,2.264,.236,13.756,silver);
 p.box(0,3.614,-1.793,1.341,.361,4.417,'#8b8e88');
 p.box(0,.45,0,1.827,.566,12.026,trim);
 for(const s of [-1,1]){
  p.box(0,.332,4.414*s,2.117,.578,2.116,trim);
  const q=frame(p,0,0,7.04*s,s===1?0:Math.PI);
  q.box(0,2.431,0,2.273,1.524,.077,trim);
  for(const k of [-1,0,1])q.panel(k*.711,2.203,.048,.674,1.036,'glass','#819997');
  q.panel(0,2.954,.059,1.288,.414,'line');
  q.box(0,.762,.026,2.334,.224,.154,silver);
  q.box(0,.561,.104,.54,.336,.229,trim);
  q.box(0,1.618,.072,2.194,.049,.072,cream);
  for(const u of [-.869,.869]){
   q.box(u,1.314,.057,.37,.364,.074,trim);
   q.panel(u,1.321,.108,.247,.199,'beacon','#fce9c4');
   if(full){
    q.box(u,1.084,.081,.279,.094,.067,'#af4429');
    q.beam([u,1.787,.082],[u-.267,2.41,.082],.021,trim);
   }
  }
  const side=frame(p,1.19*s,0,0,s*Math.PI/2);
  side.box(0,2.231,0,13.777,1.168,.096,trim);
  side.box(0,1.536,0,13.996,.063,.069,cream);
  for(let i=-5;i<=5;i++)side.panel(i*1.22,2.246,.054,1.107,1.046,'glass');
  for(const u of [-5.761,.297]){
   side.box(u,1.806,.078,1.223,2.179,.08,purple);
   for(const k of [-1,1])side.panel(u+k*.284,2.117,.133,.472,1.091,'glass');
   side.box(u,1.751,.134,.047,2.081,.052,trim);
  }
 }
 if(!full)return;
 for(const u of [-.393,.393]){
  p.beam([u,3.518,4.37],[u,4.116,2.913],.059,trim);
  p.beam([u,4.116,2.913],[u,4.792,4.17],.059,trim);
 }
 p.beam([-1.011,4.791,4.17],[1.011,4.791,4.17],.056,trim);
}

// The last 36 metres of the inbound track are straight. Keep the
// second car inside that surveyed tangent as it pulls up to the stop.
export function tramArrival(mesh,source,grade){
 const way=source.nijoStations.find(t=>t.id==='way/1281423669').points;
 const [x,,z]=way[1],[u,,v]=way[0],angle=Math.atan2(x-u,z-v);
 const dx=Math.sin(angle),dz=Math.cos(angle);
 mesh.rotation.y=angle;
 let phase=0,last,prior;
 function place(t){
  if(prior===t)return;
  prior=t;
  const distance=9.876+t*18.126;
  const a=x-dx*distance,b=z-dz*distance;
  mesh.position.set(a,grade(a,b)+.029,b);mesh.updateMatrix();
 }
 place(0);
 return (camera,time,{blocked,reducedMotion}={})=>{
  if(blocked||!Number.isFinite(time)){last=undefined;return;}
  if(reducedMotion){last=undefined;phase=0;place(0);return;}
  if(last!==undefined)phase=(phase+Math.max(0,Math.min(.12,time-last)))%48;
  last=time;
  const t=phase<=16?0:phase<23?(phase-16)/7:phase<41?1:(48-phase)/7;
  place(t*t*(3-2*t));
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

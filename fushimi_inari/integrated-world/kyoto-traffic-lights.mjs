import {Color} from 'three';

// Both carriageways at a junction share a 58 s clock. Clear the zebra
// crossings between movements and show amber before each change.
export const signalCycle=58;
export function lampState(t,primary=true){
 const phase=(t+(primary?0:signalCycle/2))%signalCycle;
 return phase<22?0:phase<25?1:2;
}

const lenses=['#4bfccb','#ffb340','#ff5132'].map(t=>new Color(t).multiplyScalar(2.25));
const dark=new Color('#263634');

// The lamps stay inside their existing street batches. Save just the
// coloured vertices and change them at phase boundaries, never per frame.
export function lens(p,primary,index,draw){
 const start=p.vertexCount;
 draw(lampState(0,primary)===index?lenses[index]:dark);
 (p.lenses??=[]).push({primary,index,start,end:p.vertexCount});
}

export function trafficLights(){
 const signals=new Map();
 let clock=0,main=0,side=2,last;
 function paint(color,ranges){
  color.clearUpdateRanges();
  for(const {primary,index,start,end} of ranges){
   const on=(primary?main:side)===index;
   const tint=on?lenses[index]:dark;
   for(let j=start;j<end;j++)color.setXYZ(j,tint.r,tint.g,tint.b);
   color.addUpdateRange(3*start,3*(end-start));
  }
  color.needsUpdate=true;
 }
 return {
  attach(mesh,p){
   if(!p.lenses?.length)return;
   const g=mesh.geometry;
   signals.set(g.attributes.color,p.lenses);
   g.addEventListener('dispose',()=>signals.delete(g.attributes.color));
   if(main!==0||side!==2)paint(g.attributes.color,p.lenses);
  },
  advance(dt,time){
   if(time!==undefined&&last===time)return;
   last=time;
   clock=(clock+dt)%signalCycle;
   const a=lampState(clock),b=lampState(clock,false);
   if(a===main&&b===side)return;
   main=a;side=b;
   for(const [color,ranges]of signals)paint(color,ranges);
  },
  get clock(){return clock;},
  get batches(){return signals.size;}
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

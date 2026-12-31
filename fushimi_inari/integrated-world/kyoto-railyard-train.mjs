// Original four-car electric units for the Kyōto and Nara lines. All
// surfaces are opaque. The upper glass picks up the shared city light cue.
const steel='#bcc5c4',rim='#e0e1d8',trim='#778483',rubber='#253237',shade='#13272f';
const pane='#365662',silver='#b1b6ae',soot='#394447';
const gauge=1.067,wireHeight=5.181;

function roof(p,x,pickup){
 p.box(x,3.69,0,19.16,.1,2.43,trim);
 for(const s of [-1,1]){
  const a=[x-9.55,3.58,s*1.405],b=[x+9.55,3.58,s*1.405];
  p.quad(a,b,[b[0],3.74,s*1.21],[a[0],3.74,s*1.21],steel);
  p.box(x,3.74,s*1.07,18.9,.058,.09,soot);
 }
 // Heat exchanger housings and two rows of flush fans, prominent from
 // the public passage above the line.
 for(const side of [-1,1]){
  const u=x+side*3.8;
  p.box(u,3.77,0,4.61,.13,2,soot);
  p.box(u,3.907,0,4.49,.26,1.91,silver);
  for(const s of [-1,1]){
   const c=u+s*1.09;
   p.quad([c-.86,4.046,.78],[c+.86,4.046,.78],[c+.86,4.046,-.78],[c-.86,4.046,-.78],'#cfcdc4','vent');
  }
  for(const dz of [-.956,.956])p.panel(u,3.914,dz,3.96,.18,'vent','#9e9d95');
 }
 if(!pickup)return;
 const a=x+7.71;
 for(const s of [-1,1]){
  p.box(a,3.828,s*.45,1.86,.22,.18,soot);
  p.beam([a-.8,3.94,s*.47],[a+.65,4.51,0],.078,rubber);
  p.beam([a+.65,4.51,0],[a-.48,5.08,s*.38],.057,trim);
  p.beam([a-.48,5.08,s*.38],[a-.48,5.12,s*.92],.048,soot);
 }
 p.box(a-.48,wireHeight-.04,0,.19,.08,1.86,rubber);
}

function front(p,x,d,ink,green){
 // Recessed cab glass, tilted gangway, wipers and marker lamps.
 const at=(y,z,inset=0)=>[x+d*(9.875-.21*(y-1.12)-inset),y,z];
 const band=(a,b,z,w,color,offset=0,uv='paper')=>p.quad(
  at(a,z+d*w/2,offset),at(a,z-d*w/2,offset),at(b,z-d*w/2,offset),at(b,z+d*w/2,offset),color,uv);
 band(.84,3.59,0,2.45,steel);
 band(1.12,1.74,0,2.42,ink,-.015);
 band(1.027,1.113,0,2.42,rim,-.019);
 band(1.74,3.5,0,2.42,rubber,-.015);
 band(1.01,3.48,0,.69,trim,-.032);
 band(1.08,3.41,0,.61,shade,-.05);
 band(1.89,3.07,0,.51,pane,-.065);
 band(2.81,3.07,0,.51,'#67858a',-.078);
 band(1.11,1.16,0,.61,rim,-.078);
 band(1.5,1.55,.19,.135,steel,-.082);
 for(const s of [-1,1]){
  const a=[x+d*9.3,.84,s*1.405],b=[a[0],3.59,a[2]];
  p.quad(a,at(.84,s*1.225),at(3.59,s*1.225),b,steel);
  band(1.88,3.09,s*.78,.73,pane,-.04);
  p.quad(at(2.59,s*.416,-.056),at(2.83,s*1.144,-.056),
   at(3.09,s*1.144,-.056),at(3.09,s*.416,-.056),'#7998a1','paper',.56,1);
  const print=s===d?(green?'naraLine':'kyotoLine'):(green?'nara':'osaka');
  band(3.17,3.306,s*.78,.78,'#fff',-.042,print);
  band(3.383,3.45,s*.91,.34,d<0?'#fee392':'#d8543c',-.063,'beacon');
  band(1.23,1.58,s*.852,.55,shade,-.03);
  band(1.31,1.5,s*.852,.41,d<0?'#fff7d5':'#da3923',-.041,d<0?'lamp':'beacon');
  band(1.632,1.701,s*.78,.73,green?'#a8bd66':'#cc9f51',-.044);
  p.beam(at(1.91,s*1.08,-.072),at(2.48,s*.53,-.072),.026,shade,3);
  p.panel(x+d*9.806,.582,s*.73,.71,.122,'vent',rubber,d*Math.PI/2);
 }
 p.box(x+d*9.56,.625,0,.48,.58,2.44,trim);
 p.box(x+d*9.73,.731,0,.58,.24,.53,rubber);
}

export function carriage(p,x,cab=0,green=false,pickup=false){
 const ink=green?'#2a6951':'#2f577f',stripe=green?'#a8bd66':'#cc9f51';
 const c=x-cab*.265,span=cab?19.13:19.66;
 // The bottom of each wheel is exactly at the rail head. Contact shade
 // lies above the sleepers but below the two steel rails.
 p.quad([x-9.7,-.046,1.41],[x+9.7,-.046,1.41],[x+9.7,-.046,-1.41],[x-9.7,-.046,-1.41],rubber);
 p.box(x,.743,0,18.63,.47,2.22,soot);
 p.box(c,2.219,0,span,2.742,2.808,steel);
 p.box(x,.955,0,19.58,.18,2.816,trim);
 for(const d of [-1,1]){
  p.box(x+d*6.91,.43,0,2.89,.5,1.91,rubber);
  for(const s of [-1,1])p.box(x+d*6.91,.377,s*gauge/2,2.7,.754,.198,soot);
  if(d!==cab)p.box(x+d*9.83,2.186,0,.335,2.62,1.62,rubber);
 }
 for(const side of [-1,1]){
  const panel=(u,v,w,h,tint,d=.009,key='paper')=>p.panel(x+u,v,side*(1.404+d),w,h,key,tint,side<0?Math.PI:0);
  panel(c-x,1.557,span,.362,ink);
  panel(c-x,1.817,span,.1,stripe);
  panel(c-x,3.362,span,.081,ink);
  panel(-7.83,3.18,1.08,.188,'#fff',.023,green?'nara':'osaka');
  for(const d of [-1,1]){
   const offset=d*3.48;
   panel(offset,2.505,5.17,1.053,shade);
   for(const s of [-1,1]){
    const k=offset+s*1.27;
    panel(k,2.508,2.425,.877,pane,.024);
    panel(k,2.73,2.425,.434,green?'#708985':'#748c91',.036,'beacon');
    panel(k,2.498,2.422,.048,trim,.044);
   }
   panel(d*8.13,2.537,1.24,1.026,rubber);
   panel(d*8.13,2.546,1.06,.883,pane,.024);
  }
  for(const u of [-6.77,0,6.77]){
   panel(u,2.101,1.45,2.164,trim,.014);
   for(const d of [-1,1]){
    panel(u+d*.334,2.101,.629,2.078,rim,.023);
    panel(u+d*.334,2.445,.47,1.106,shade,.032);
    panel(u+d*.334,2.519,.389,.882,pane,.04);
   }
   panel(u,1.057,1.4,.088,stripe,.042);
  }
 }
 roof(p,x,pickup);
 if(cab)front(p,x,cab,ink,green);
}

// Constant 0.8 m/s² acceleration to 16 m/s, with a 12 s station stop.
// Both ends of the loop are beyond the station's visible approach.
const halfTrip=30.25,stop=12;
export const cycle=2*halfTrip+stop;
export function trainCentre(time){
 const t=time%cycle;
 const delta=t<halfTrip?halfTrip-t:Math.min(0,halfTrip+stop-t);
 const duration=Math.abs(delta);
 const distance=duration<20?.4*duration*duration:160+16*(duration-20);
 return -1311+Math.sign(delta)*distance;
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

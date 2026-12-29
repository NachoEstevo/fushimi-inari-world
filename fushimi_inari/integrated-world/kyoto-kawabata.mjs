import {cityBus,taxi} from './kyoto-karasuma.mjs';

// The separated traffic directions and crossing lines at Kawabata leave
// gaps in the road polygons. Stitch the shared apron below their markings.
export function junctionPaving(paint){
 const rect=(x,z,u,v,y,tint)=>paint([[x,z],[u,z],[u,v],[x,v]],y,tint);
 rect(-456.49,-2475.17,-411.31,-2457.2,.023,0x767c7e);
 rect(-450,-2483.4,-416.17,-2450.67,.032,0x7e8387);
 for(const [x,z,u,v] of [[-454,-2457.9,-440.4,-2428.4],[-421.8,-2456.19,-411.6,-2427.1],
  [-454.6,-2506,-443.21,-2475],[-426.2,-2507,-416.2,-2482.9]]){
  rect(x,z,u,v,.036,0xc9beac);
  for(let a=x+.17;a<u;a+=1.86)rect(a,z,a+.02,v,.042,0x878078);
  for(let b=z+.27;b<v;b+=1.86)rect(x,b,u,b+.024,.042,0x89867b);
 }
 rect(-456.49,-2459.8,-450.35,-2457.28,.036,0xcec6b8);
 rect(-456.49,-2457.6,-449.9,-2440.85,.015,0xb6af99);
 // The two-way avenue bends almost 7° between the station exits.
 paint([[-443.78,-2508],[-427.46,-2509],[-417.79,-2420],[-441.36,-2419]],.046,0x747b7b);
 rect(-447.6,-2450.24,-446.32,-2446.1,.054,0xbbaf9c);
}

const bronze='#42483f',steel='#71746b',cream='#e4e1d4';
function signal(p,x,y,z,angle,green){
 const sin=Math.sin(angle),cos=Math.cos(angle);
 const pt=(u,h,v=0)=>[x+cos*u+sin*v,y+h,z+cos*v-sin*u];
 const box=(u,h,v,w,b,d,c)=>p.box(...pt(u,h,v),w,b,d,c,angle);
 p.beam(pt(0,-.19),pt(0,7.83),.111,bronze,7,true);
 p.beam(pt(0,0),pt(0,.49),.192,steel,8,true);
 p.beam(pt(0,5.71),pt(4.24,5.71),.086,bronze,6,true);
 p.beam(pt(0,6.59),pt(3.83,5.74),.037,steel);
 p.beam(pt(0,6.75),pt(-1.12,7.38),.069,bronze);
 box(-1.56,7.39,0,1.05,.158,.38,bronze);
 p.lens(...pt(-1.55,7.3),.18);
 box(3.32,5.11,0,1.57,.56,.22,'#3e4747');
 box(3.32,5.11,.12,1.48,.49,.064,'#aaa894');
 box(3.32,5.61,0,.075,.5,.08,bronze);
 for(let i=-1;i<=1;i++){
  const u=3.32+i*.47;
  p.beam(pt(u,5.11,.14),pt(u,5.11,.216),.212,bronze,10,true);
  p.beam(pt(u,5.11,.218),pt(u,5.11,.24),.161,i===(green?-1:1)?(green?'#29d8b1':'#ff6955'):'#263335',10,true);
  box(u,5.32,.312,.44,.046,.31,bronze);
 }
 box(.58,2.62,0,.47,.95,.32,bronze);
 box(.33,2.78,0,.68,.089,.12,bronze);
 for(const d of [-1,1]){
  box(.58,2.62+d*.21,.17,.39,.387,.042,'#202c30');
  if(d!==(green?-1:1))continue;
  const h=2.62+d*.21;
  box(.58,h+.112,.203,.06,.065,.03,green?'#52e3ba':'#ff7853');
  box(.58,h+.031,.203,.07,.115,.03,green?'#52e3ba':'#ff7853');
  for(const s of [-1,1])p.beam(pt(.58,h-.016,.2),pt(.58+s*.051,h-.124,.2),.018,green?'#52e3ba':'#ff7853');
 }
 box(.22,1.18,0,.187,.316,.198,'#daa641');
 box(.22,1.21,.11,.109,.116,.066,'#393333');
}

export function kawabata(p,ground,block){
 for(const [x,z,yaw,green]of [[-450.88,-2456.34,0,false],[-441.29,-2449.52,Math.PI/2,true],
  [-422.2,-2483.14,Math.PI,false],[-412.71,-2476.12,-Math.PI/2,true]]){
  signal(p,x,ground(x,z)+.078,z,yaw,green);block(x,z,.49,.51);
 }
 for(const [x,z,id,angle]of [[-455.36,-2456.23,'kamo',Math.PI/2],[-542.74,-2456.21,'river',-Math.PI/2]]){
  const y=ground(x,z);
  p.beam([x,y-.21,z],[x,y+4.16,z],.086,steel,7,true);
  const width=id==='kamo'?2.22:2.82;
  p.box(x,y+3.67,z,width+.06,.817,.102,bronze,angle);
  for(const yaw of [angle,-angle])p.panel(x+Math.sign(yaw)*.061,y+3.67,z,width,.755,id,'#fff',yaw);
  block(x,z,.27,.27);
 }
 // Handrails along the upper promenade turn at the footpath to the bank.
 for(const [x,z,u,v] of [[-456.2,-2457.3,-456.2,-2441.94],[-456.3,-2441.94,-452.68,-2441.94],
  [-456.4,-2475.75,-457.58,-2509.15],[-541.1,-2475.39,-537.82,-2504.28]]){
  const at=(t,h)=>[x+(u-x)*t,ground(x+(u-x)*t,z+(v-z)*t)+h,z+(v-z)*t];
  const n=Math.ceil(Math.hypot(u-x,v-z)/2.3);
  for(let i=0;i<=n;i++){
   const t=i/n;
   p.beam(at(t,-.09),at(t,1.14),.061,bronze,6);
   if(i===n)continue;
   for(const h of [.23,.79,1.12])p.beam(at(t,h),at(t+1/n,h),h===1.12?.055:.031,bronze,5);
   for(let j=1;j<8;j++)p.beam(at(t+j/(8*n),.23),at(t+j/(8*n),.8),.014,steel);
  }
 }
 for(const [x,z] of [[-443,-2445.21],[-418,-2448.61],[-447.1,-2483.63]]){
  const y=ground(x,z)+.127;
  for(let j=-3;j<=3;j++){
   const a=x+j*.327;
   p.quad([a,y,z],[a+.323,y,z],[a+.323,y,z+.327],[a,y,z+.327],cream,'tactile');
  }
 }
 // Vehicles occupy the outer lanes, clear of all four crossings.
 cityBus(p,-437.54,ground(-437.54,-2425)+.073,-2425,1.624);block(-437.54,-2425,2.52,10.43);
 taxi(p,-395,ground(-395,-2468.71)+.091,-2468.71,1);block(-395,-2468.71,4.57,1.7);
 taxi(p,-515,33.044,-2467.92,-1);block(-515,-2467.92,4.57,1.7);
}

// Shichijō-dōri, Kawaramachi and Shiokōji. Keep the queues back from
// the surveyed crossings and leave the longitudinal sidewalks unobstructed.
export function avenueTraffic(p,ground,block){
 const right=Math.PI/2;
 for(const [x,z,yaw] of [
  [-788.1,-2454.9,right],[-756.1,-2471.6,-right],[-760.5,-2428.4,Math.PI],
  [-760.9,-2250.1,Math.PI],[-785.1,-2229.2,right],[-757.6,-2243.5,-right],
  [-927.5,-2246.4,-right],[-900.6,-2231.4,right],[-920.8,-2253.2,0],
  [-1072.2,-2243.8,-right],[-1042.5,-2231.9,right],
  [-1190.5,-2243.4,-right],[-1164.3,-2226.4,right],[-1186.9,-2243.1,0],
  [-1197.8,-2238.6,Math.PI],[-1204.7,-2223.4,0]
 ]){
  signal(p,x,ground(x,z)+.071,z,yaw,Math.abs(yaw)===right);
  block(x,z,.45,.49);
 }
 for(const [x,z,yaw] of [[-718.4,-2459.87,Math.PI+.027],[-775.32,-2382.7,1.59],
   [-951.7,-2235.71,Math.PI],[-1134.5,-2230.45,Math.PI+.023]]){
  const vertical=Math.abs(Math.cos(yaw))<.5;
  cityBus(p,x,ground(x,z)+.079,z,yaw);
  block(x,z,vertical?2.69:10.52,vertical?10.52:2.69);
 }
 for(const [x,z,tone] of [[-655.6,-2468.4,1],[-838.6,-2241.4,-1],[-936.1,-2242.8,1],
  [-1010.5,-2243.1,-1],[-1102.3,-2238.65,1],[-1217.09,-2236.68,1]]){
  taxi(p,x,ground(x,z)+.071,z,tone);block(x,z,4.59,1.74);
 }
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

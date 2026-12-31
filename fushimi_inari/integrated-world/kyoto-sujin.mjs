// The festival ship at the corner of Takakura and Shiokōji. The west
// display window sits in the notch in the PLATEAU apartment footprint.
const ink='#2c2523',wood='#976342',red='#bd3321',gold='#edbc52',brass='#bb7627',rope='#ebd4ac';
const silver='#acaaa0',paper='#f3e8cd',wall='#77736b',navy='#292741',lemon='#ffe486';

function figurehead(p,at,shaft){
 // The curved neck follows the upturned stem. Two rows of tapered
 // pinions and a raised crest read in profile and through the end window.
 shaft([3.644,2.917,0],[3.795,3.411,0],.102,brass,8);
 const neck=[[3.758,3.247,.122],[3.792,3.529,.176],[3.963,3.772,.126],
  [3.997,4.026,.081],[4.095,4.148,.146],[4.222,4.138,.085],[4.437,4.039,.012]];
 const point=(i,t)=>{
  const [u,h,r]=neck[i],a=t*Math.PI/3;
  return at(u+Math.cos(a)*r*(i<4?1:.26),h+Math.cos(a)*r*(i<4?-.31:1),Math.sin(a)*r);
 };
 for(let j=0;j<6;j++)for(let i=0;i<neck.length-1;i++)
  p.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),i===5?brass:gold,'paper',.82,1.12);
 for(const d of [-1,1]){
  p.tri(at(4.058,4.165,d*.141),at(4.124,4.19,d*.141),at(4.113,4.137,d*.141),ink);
  for(let i=0;i<4;i++){
   const x=4.04+i*.042;
   p.tri(at(x,4.211,d*.066),at(x+.073,4.221,d*.046),at(x-.328,4.526-i*.054,d*.078),i%2?gold:lemon);
  }
  const shoulder=at(3.751,3.474,d*.126);
  for(let j=0;j<9;j++){
   const t=j/8,sweep=3.873-t*.819;
   const tip=at(sweep-.312,3.644+Math.sin(t*1.94)*.697,d*(1.268-.49*t));
   const elbow=at(sweep-.116,3.614+.324*t,d*(.618-.091*t));
   const hinge=at(sweep+.117,3.604+.33*t,d*(.562-.086*t));
   p.tri(shoulder,elbow,hinge,j%2?brass:gold);
   p.tri(hinge,elbow,tip,j%2?gold:lemon);
  }
  for(let i=0;i<3;i++){
   const v=d*(.13+i*.129);
   p.tri(at(3.817,3.663,v),at(3.37,3.53,v+.097*d),at(2.539,3.919-i*.205,v),gold);
  }
  shaft([2.16,2.614,d*1.13],[3.765,3.312,0],.032,rope);
 }
}

function hull(p,at,side){
 // Section coordinates let the embroidery follow the hull on each side.
 const section=(j,h,center=false)=>{
  const t=(j-10)/10,tip=t**4;
  return at(t*(3.122+h*1.101),1.117+h*1.19+tip*(t<0?.37:1.07),center?0:side*(.92+.44*h)*(1-tip));
 };
 for(let j=0;j<20;j++){
  let last=0;
  for(const [h,c]of [[.122,wood],[.159,brass],[.729,'#4a2419'],[.759,gold],[.924,red],[.952,gold],[1,ink]]){
   p.quad(section(j,last),section(j+1,last),section(j+1,h),section(j,h),c);
   last=h;
  }
  if(j===0)p.tri(section(0,1),section(1,1),section(1,1,true),ink);
  else if(j===19)p.tri(section(19,1),section(20,1),section(19,1,true),ink);
  else p.quad(section(j,1),section(j+1,1),section(j+1,1,true),section(j,1,true),ink);
 }
 for(let j=0;j<13;j++){
  const u=-2.403+j*.4,v=side*(1.32-.109*(u/2.41)**4);
  const point=(x,h,d=0)=>at(u+x,1.75+h,v+side*d);
  for(const d of [-1,1]){
   p.quad(point(.197*d,-.394),point(0,-.402,.059),point(0,.371,.044),point(.197*d,.363),
    d<0?'#b42219':'#dc3926','paper',.72,1.12);
   p.tri(point(0,.155,.076),point(.138*d,0,.076),point(0,-.155,.076),gold);
   p.tri(point(0,.093,.083),point(.084*d,0,.083),point(0,-.093,.083),j%2?paper:navy);
  }
  p.quad(point(-.194,-.343,.073),point(.194,-.343,.073),point(.194,-.312,.073),point(-.194,-.312,.073),brass);
 }
}

export function sujinFloat(p,ground){
 const x=-897.68,z=-2259.44,y=ground(x,z)+.096;
 const at=(u,h,v)=>[x-v,y+h,z+u];
 const box=(u,h,v,w,b,d,c)=>p.box(...at(u,h,v),d,b,w,c);
 const shaft=(a,b,r,tint,n=6,cap=false)=>p.beam(at(...a),at(...b),r,tint,n,cap);
 const panel=(u,h,v,w,b,key)=>p.panel(...at(u,h,v),w,b,key,'#fff',v<0?Math.PI/2:-Math.PI/2);

 // Fine dark steel seals, limestone piers and the white strip lights
 // over the full-height display. Keep the view of the lanterns open.
 box(0,.021,0,10.3,.29,5.78,wall);
 box(0,.173,0,9.92,.04,5.5,'#b3a890');
 box(0,3.16,-2.62,10,6,.15,'#725f50');
 box(-4.88,3,0,.12,6,5.11,'#534239');
 box(0,6.33,0,10.56,.86,6,'#9c9486');
 box(0,6.81,0,10.6,.13,6.12,'#92877a');
 box(0,5.849,0,10.25,.104,5.96,'#d2cbbd');
 for(const h of [.234,1.252,5.693]){
  box(0,h,2.645,9.357,.043,.046,ink);
  box(5.024,h,0,.051,.043,5.17,ink);
 }
 for(let j=0;j<5;j++){
  box((j-2)*1.845,5.763,1.987,1.661,.064,.136,silver);
  const u=(j-2)*1.845;
  p.quad(at(u-.789,5.718,2.039),at(u+.789,5.718,2.039),at(u+.789,5.718,1.935),at(u-.789,5.718,1.935),'#fff','lamp');
  panel(u,5.742,2.059,1.58,.037,'lamp');
 }
 for(const d of [-1,1]){
  box(4.88*d,3.11,2.46,.74,6.13,.95,'#bfb7a5');
  for(let i=0;i<6;i++)box(4.88*d,1.06*i+.74,2.94,.704,1.037,.027,'#e1d9c4');
  box(4.56*d,3.11,2.56,.153,5.7,.12,ink);
  box(0,5.72,2.533*d,9.44,.127,.197,'#46423a');
  for(const v of [.86,2.29])box(5.02,2.92,d*v,.064,5.49,.062,ink);
  for(const u of [1.51,3.23])box(u*d,2.92,2.64,.047,5.49,.059,'#363330');
  box(4.289*d,2.906,-2.525,.14,5.432,.114,'#433832');
 }
 box(0,6.281,3.014,3.578,.983,.12,'#31291f');
 panel(0,6.281,3.084,3.447,.934,'sujin');

 // Hardwood running gear. The spoke ends meet the rim and hub,
 // so only the axle cap needs end faces.
 for(const u of [-1.77,1.77]){
  shaft([u,.79,-1.201],[u,.79,1.201],.122,wood,8);
  for(const d of [-1,1]){
   const v=1.08*d;
   const point=(j,r,s=0)=>[u+r*Math.cos(j*Math.PI/8),.79+r*Math.sin(j*Math.PI/8),v+s*d];
   for(let j=0;j<16;j++){
    shaft(point(j,.535),point(j+1,.535),.069,wood,5);
    shaft(point(j,.136),point(j,.502),.034,'#cd954c',4);
    p.quad(at(...point(j,.591,.04)),at(...point(j+1,.591,.04)),at(...point(j+1,.612,.04)),at(...point(j,.612,.04)),ink);
   }
   shaft([u,.79,v],[u,.79,v+d*.178],.17,ink,10,true);
   shaft([u,.79,v+d*.177],[u,.79,v+d*.233],.096,gold,8,true);
  }
 }
 for(const d of [-1,1]){
  box(0,.98,d*.77,6.97,.173,.23,wood);
  box(0,1.14,d*.81,5.99,.17,.19,brass);
  hull(p,at,d);
  for(let j=0;j<11;j++)box(-2.312+j*.46,2.54,d*1.26,.071,.548,.069,brass);
  for(const h of [2.311,2.631,2.794])box(0,h,d*1.26,4.81,.067,.096,h===2.631?gold:red);
  for(const u of [-1.61,1.22]){
   box(u,3.32,d*.994,.12,2.26,.13,red);
   for(const h of [2.81,4.1])box(u,h,d*.994,.16,.11,.17,gold);
  }
  // Indigo valance, gilded fittings and ribbed paper lanterns.
  box(-.19,4.077,d*1.165,3.63,.373,.072,navy);
  box(-.19,4.255,d*1.197,3.677,.044,.087,gold);
  for(let j=0;j<5;j++){
   const u=j*.612-1.419;
   panel(u,4.053,d*1.213,.197,.197,'crest');
   shaft([u,3.629,d*1.231],[u,4.081,d*1.231],.015,brass,4);
   shaft([u,3.174,d*1.228],[u,3.718,d*1.228],.166,paper,8);
   for(const h of [3.191,3.688])shaft([u,h-.034,d*1.227],[u,h+.034,d*1.227],.103,ink,6);
   panel(u,3.441,d*1.386,.291,.475,'chochin');
   if(d<0)p.panel(...at(u,3.441,-1.069),.279,.456,'chochin','#eed4b2',-Math.PI/2);
  }
  // Swept eaves below the ridge. Keep tiles dark under the gold lip.
  const roof=(i,j,h=0)=>{
   const t=(i-8)/8,b=j/6;
   return at(-.21+t*(1.96+.36*b),5.231-1.19*b+.4*b*b+t**4*.234+h,b*d*1.61);
  };
  for(let i=0;i<16;i++){
   for(let j=0;j<6;j++)p.quad(roof(i,j),roof(i+1,j),roof(i+1,j+1),roof(i,j+1),i%2?'#39332e':'#584637');
   p.quad(roof(i,6),roof(i+1,6),roof(i+1,6,-.086),roof(i,6,-.086),ink);
   p.quad(roof(i,6,-.086),roof(i+1,6,-.086),roof(i+1,6,-.131),roof(i,6,-.131),gold);
  }
  for(const u of [-1.93,1.59]){
   shaft([u,4.336,d*1.5],[u,5.067,0],.059,red);
   shaft([u,4.41,d*1.5],[u,4.41,0],.057,gold);
   shaft([u,4.404,d*1.203],[u,3.411,d*1.203],.023,rope,5);
   shaft([u,3.587,d*1.203],[u,3.382,d*1.203],.061,brass,5);
  }
 }
 shaft([-2.309,5.315,0],[1.936,5.315,0],.083,brass,8,true);
 figurehead(p,at,shaft);
 for(let i=0;i<5;i++)shaft([-2.42,2.21,(i-2)*.29],[-3.32,3.16,(i-2)*.41],.059,paper,6,true);
 return {p:[[x-2.96,z-5.15],[x-2.96,z+5.15],[x+2.82,z+5.15],[x+2.82,z-5.15]]};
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

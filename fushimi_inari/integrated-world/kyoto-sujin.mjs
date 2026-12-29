// The festival ship at the corner of Takakura and Shiokōji. The west
// display window sits in the notch in the PLATEAU apartment footprint.
const ink='#2d2725',wood='#936043',red='#b72c21',gold='#e7b654',brass='#be8531',rope='#ebd4ac';
const silver='#adaea7',paper='#ecdfbf',wall='#6c6a66';

export function sujinFloat(p,ground){
 const x=-897.68,z=-2259.44,y=ground(x,z)+.096;
 const at=(u,h,v)=>[x-v,y+h,z+u];
 const box=(u,h,v,w,b,d,c)=>p.box(...at(u,h,v),d,b,w,c);
 const shaft=(a,b,r,tint,n=6)=>p.beam(at(...a),at(...b),r,tint,n,true);
 const panel=(u,h,v,w,b,key)=>p.panel(...at(u,h,v),w,b,key,'#fff',-Math.PI/2);

 // Pale stone pillars, a deep tiled entablature and steel window seals.
 box(0,.021,0,10.3,.29,5.78,wall);
 box(0,.173,0,9.92,.04,5.5,'#a5957b');
 box(0,3.16,-2.62,10,6,.15,'#645449');
 box(-4.88,3,0,.12,6,5.11,'#534239');
 box(0,6.33,0,10.56,.86,6,'#6d6e68');
 box(0,6.81,0,10.6,.13,6.12,'#92877a');
 for(const s of [-1,1]){
  box(4.88*s,3.11,2.46,.74,6.13,.95,'#beb9a9');
  for(let i=0;i<6;i++)box(4.88*s,1.06*i+.74,2.94,.61,.99,.027,'#d0c7b1');
  box(4.56*s,3.11,2.56,.19,5.7,.12,ink);
  box(0,5.73,2.46*s,9.44,.16,.32,'#46423a');
  for(const h of [.21,1.69,4.25,5.66]){
   box(0,h,2.64,9.46,.058,.084,silver);
   box(5.024,h,0,.086,.07,5.17,silver);
  }
  for(const v of [.86,2.29])box(5.02,2.92,s*v,.095,5.49,.062,ink);
  for(const u of [1.51,3.23])box(u*s,2.92,2.64,.062,5.49,.083,'#54514a');
  box(s*2,5.92,0,3.71,.11,4.6,'#bda684');
  p.lens(...at(s*2,5.84,1.84),.21);
 }
 box(0,6.28,3.014,3.47,.99,.12,'#31291f');
 panel(0,6.28,3.084,3.38,.944,'sujin');

 // Wooden running gear with spoked wheels, copper rims and hub pins.
 for(const u of [-1.77,1.77]){
  shaft([u,.79,-1.36],[u,.79,1.36],.122,wood,8);
  for(const side of [-1,1]){
   const v=1.08*side;
   const point=(j,r)=>[u+r*Math.cos(j*Math.PI/8),.79+r*Math.sin(j*Math.PI/8),v];
   for(let j=0;j<16;j++){
    shaft(point(j,.535),point(j+1,.535),.069,wood,5);
    shaft(point(j,.136),point(j,.502),.034,brass,4);
   }
   shaft([u,.79,v],[u,.79,v+side*.178],.17,ink,10);
   shaft([u,.79,v+side*.177],[u,.79,v+side*.264],.105,gold,8);
  }
 }
 for(const s of [-1,1]){
  box(0,.98,s*.77,6.97,.173,.23,wood);
  box(0,1.14,s*.81,5.99,.17,.19,brass);
 }
 // Curved lacquer hull and flared, gilded stem. The bow faces south.
 for(const side of [-1,1]){
  const section=(j,h)=>{
   const t=(j-10)/10,tip=t**4;
   return at(t*(3.12+h*1.14),1.12+h*1.19+tip*(t<0?.37:1.07),side*(.94+.53*h)*(1-tip*.94));
  };
  for(let j=0;j<20;j++){
   let start=0;
   for(const [h,c]of [[.13,wood],[.17,brass],[.77,'#4a2419'],[.82,gold],[.93,red],[1,gold]]){
    p.quad(section(j,start),section(j+1,start),section(j+1,h),section(j,h),c);
    start=h;
   }
   p.quad(section(j,.994),section(j+1,.994),at((j-9)*.426,2.29,0),at((j-10)*.426,2.29,0),ink);
  }
  for(let j=0;j<11;j++){
   const u=-2.32+j*.46,v=side*1.26;
   box(u,1.69,v,.33,.61,.055,red);
   box(u,1.73,v+side*.035,.19,.21,.034,gold);
   box(u,2.54,v,.083,.52,.089,brass);
  }
  for(const h of [2.28,2.63,2.79])box(0,h,side*1.26,4.81,.062,.094,h===2.63?gold:red);
  for(const u of [-1.61,1.22]){
   box(u,3.32,side*.994,.12,2.26,.13,red);
   for(const h of [2.81,4.1])box(u,h,side*.994,.16,.11,.17,gold);
  }
  box(-.19,4.01,side*1.04,3.38,.29,.072,'#303255');
  for(let j=0;j<5;j++){
   const u=j*.61-1.41;
   panel(u,3.956,side*1.11,.19,.19,'crest');
   box(u,3.481,side*1.18,.032,.814,.036,brass);
   panel(u,3.44,side*1.231,.36,.561,'chochin');
  }
  // Curved eaves below the ridge. Each leaf and gold lip is a ruled strip.
  const roof=(i,j,h=0)=>{
   const t=(i-8)/8,d=j/7;
   return at(-.21+t*(1.96+.36*d),5.23-1.19*d+.4*d*d+t**4*.234+h,d*side*1.61);
  };
  for(let i=0;i<16;i++)for(let j=0;j<7;j++){
   p.quad(roof(i,j),roof(i+1,j),roof(i+1,j+1),roof(i,j+1),i%2?'#4c4843':'#61574b');
   if(j===6)p.quad(roof(i,7),roof(i+1,7),roof(i+1,7,-.13),roof(i,7,-.13),gold);
  }
  for(const u of [-1.93,1.59]){
   shaft([u,4.43,side*1.5],[u,5.27,0],.059,red);
   shaft([u,4.41,side*1.5],[u,4.41,0],.057,gold);
  }
  shaft([2.15,2.53,side*1.13],[3.77,3.31,0],.049,rope);
  p.tri(at(3.56,3.57,0),at(4.18,3.51,side*.08),at(3.17,4.12,side*1.11),gold);
  p.tri(at(3.56,3.57,0),at(3.23,4.11,side),at(3.55,3.32,side*.99),brass);
 }
 shaft([-2.31,5.31,0],[1.93,5.31,0],.082,brass,8);
 shaft([3.89,3.18,0],[4.14,3.89,0],.12,gold,8);
 p.tri(at(4.06,3.98,0),at(4.58,3.84,0),at(4.08,3.75,0),gold);
 for(let i=0;i<5;i++)shaft([-2.42,2.21,(i-2)*.29],[-3.32,3.16,(i-2)*.41],.059,paper);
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

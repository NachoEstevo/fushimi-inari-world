const dark='#21343d',trim='#777e7d',stone='#ada797',pale='#d4d5c9',earth='#877560';
const panes=['#507384','#4b6b77','#496475','#4e7084','#4d6d78'];

// North-plaza glass shelters over the two public stairs to the underground
// shopping concourse. Only their exterior and the lit landings are modelled.
function pavilion(p,block,x,z,w,d,h){
 const floor=30.13,half=w*.5,front=z+d*.5;
 block(x,z,w,d);
 const box=(u,y,v,b,a,c,color)=>p.box(x+u,y+floor,z+v,b,a,c,color);
 const roof=(i,v,lift=0)=>{
  const t=(i-10)/10;
  return [x+(half+.37)*t,floor+lift+h-1.39*t*t,z+v];
 };
 const length=d*.5;
 for(let i=0;i<20;i++){
  for(let j=0;j<5;j++){
   const a=d*(j/5-.5),b=a+d/5;
   p.quad(roof(i,a),roof(i+1,a),roof(i+1,b),roof(i,b),panes[(j*3+i)%5]);
   p.beam(roof(i,a,.019),roof(i+1,a,.019),.051,trim);
  }
  p.beam(roof(i,-length,.021),roof(i,length,.021),.048,trim);
  for(const s of [-1,1]){
   const at=(j,y)=>[x+(half+.37)*(j-10)/10,y+floor,z+s*length];
   p.quad(at(i,3.58),at(i+1,3.58),roof(i+1,length*s),roof(i,length*s),i%2?'#3c5662':'#344e5b');
   p.beam(at(i,3.62),roof(i,length*s),.032,trim);
   p.beam(roof(i,length*s),roof(i+1,length*s),.19,'#5c6264',6);
  }
 }
 for(const s of [-1,1]){
  const v=s*length,angle=s===1?0:Math.PI;
  box(0,3.63,v,w+.32,.46,.41,dark);
  box(0,3.88,v,w+.5,.096,.48,trim);
  box(0,2.98,v,w-.56,.14,.33,pale);
  box(0,2.86,v,w-.56,.061,.61,dark);
  const n=Math.max(6,Math.round(w/1.76));
  for(let i=0;i<n;i++){
   const u=w*((i+.5)/n-.5);
   box(u,1.43,v,w/n-.036,2.84,.12,i%2?'#283c42':'#31464d');
   box(u,1.69,v+s*.094,w/n-.108,2.21,.08,panes[(i+2)%5]);
   box(u,1.07,v+s*.164,w/n-.106,.052,.025,'#bbbdab');
   box(u-w/n*.5,1.68,v,.098,3.42,.31,trim);
   p.panel(x+u,floor+2.74,z+v+s*.113,w/n-.16,.073,'lamp','#fff',angle);
  }
  for(const u of [-half+.44,half-.44]){
   box(u,1.86,v,.91,3.94,.78,stone);
   box(u,2.9,v,.96,.093,.82,pale);
   box(u,.26,v,.99,.66,.83,earth);
  }
  const sign=Math.min(6.26,w*.48);
  box(0,4.11,v+s*.26,sign+.17,sign/3.5+.14,.32,dark);
  p.panel(x,floor+4.11,z+v+s*.428,sign,sign/3.5,'porta','#fff',angle);
  const side=half*s;
  for(let j=0;j<8;j++){
   const offset=d*((j+.5)/8-.5),top=h-1.42;
   box(side,top/2,offset,.15,top,d/8+.01,dark);
   p.panel(x+side+s*.09,floor+top*.57,z+offset,d/8-.08,top*.67,'window','#d7e4d9',s*Math.PI/2);
   box(side,top/2,offset-d/16,.27,top,.095,trim);
   box(side,.38,offset,.41,.83,d/8,stone);
   box(side,top-.08,offset,.37,.2,d/8,trim);
  }
 }
 box(0,.042,0,w+.36,.144,d+.43,earth);
 p.panel(x+half-1.67,floor+1.68,front+.196,1.34,1.96,'directory');
}

// Cantilevered sunshade follows the L-shaped PLATEAU canopy at the east
// edge of the bus islands. The turn is swept with the same cross-section.
function busArcade(p,block,cover){
 const stations=[];
 for(let i=0;i<8;i++)stations.push([-1232.61,-2207+i*7.1,1,0]);
 for(let i=0;i<=9;i++){
  const a=i*Math.PI/18;
  stations.push([-1242.05+9.44*Math.cos(a),-2156.83+9.44*Math.sin(a),Math.cos(a),Math.sin(a)]);
 }
 for(let i=1;i<=8;i++)stations.push([-1242.05-7.22*i,-2147.39,0,1]);
 const at=(i,d,h)=>{
  const [x,z,dx,dz]=stations[i];
  return [x+dx*d,30.09+h,z+dz*d];
 };
 for(const [a,b] of [[0,8],[8,11],[11,14],[14,17],[17,25]]){
  const points=[at(a,-2.39,4.09),at(a,2.39,4.09),at(b,2.39,4.09),at(b,-2.39,4.09)];
  cover.push({id:'karasuma-arcade-'+a,points,floor:30,roofY:points[0][1]});
 }
 for(let j=0;j<stations.length;j++){
  if(j<9||j>16||j===13){
   const [x,,z]=at(j,0,0);
   block(x,z,.22,.22);
   p.beam(at(j,0,-.12),at(j,0,4.52),.144,trim,8,true);
   p.beam(at(j,0,-.14),at(j,0,.62),.192,dark,8,true);
   p.beam(at(j,-2.16,4.24),at(j,2.16,4.24),.088,pale);
   for(const s of [-1,1])p.beam(at(j,0,3.26),at(j,s*1.61,4.24),.069,trim,5);
  }
  if(j===0)continue;
  for(const s of [-1,1]){
   const quad=(a,h,b,k,t,key)=>p.quad(at(j-1,s*a,h),at(j,s*a,h),at(j,s*b,k),at(j-1,s*b,k),t,key);
   quad(0,4.61,2.39,4.34,pale);
   quad(2.39,4.34,2.39,4.09,'#466460');
   quad(.19,4.12,1.9,4.12,'#aeb1aa');
   if(j%2===1)quad(1.72,4.101,1.81,4.101,pale,'lamp');
  }
 }
 for(const [x,z,angle]of [[-1232.62,-2158,Math.PI/2],[-1249,-2147.39,0],[-1273,-2147.39,0]]){
  p.box(x,33.41,z,3.47,.91,.23,dark,angle);
  for(const a of [angle,angle+Math.PI])p.panel(x+.122*Math.sin(a),33.41,z+.122*Math.cos(a),2.68,.86,'bus','#fff',a);
 }
}

export function porta(p,block,cover){
 pavilion(p,block,-1267.28,-2134.32,20.98,16.28,7.94);
 pavilion(p,block,-1204.21,-2137.41,15.11,14.51,5.93);
 pavilion(p,block,-1204.7,-2176.95,10.46,30.79,5.38);
 busArcade(p,block,cover);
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

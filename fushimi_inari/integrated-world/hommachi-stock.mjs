import {pottedPlant} from './mountain-stall-fittings.mjs';

// A curling model outside the tea shop, set on the gold display cone.
export function matchaModel(d,x,y,z){
 const point=(i,k)=>{
  const t=i/32,a=t*Math.PI*6.46+.74,b=k*Math.PI/3;
  const tip=Math.max(0,(t-.819)/.181);
  const radius=(.162-.125*t)*(1-tip)+Math.cos(b)*(.089-.033*t)*(1-tip*.954);
  const height=t*.34+t*t*.063+tip*tip*.046+Math.sin(b)*(.089-.03*t)*(1-tip*.93);
  return [x+Math.cos(a)*radius-.059*tip*tip,y+height,z+Math.sin(a)*radius];
 };
 for(let j=0;j<6;j++)for(let i=0;i<32;i++){
  d.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),j<3?'#a7c952':'#85a53e','paper',.91,1.09);
 }
}

export function gardenPot(d,x,y,z,s,clay){
 pottedPlant(d,x,y,z,s,clay);
 for(let i=0;i<7;i++){
  const a=i*2.41+x*2.546,h=1.64+.568*Math.sin(9.5*x+i*1.746);
  const leaf=(r,t,j)=>[x+s*(Math.cos(a)*r-Math.sin(a)*t),y+s*j,z+s*(Math.sin(a)*r+Math.cos(a)*t)];
  const color=i%3?'#779240':'#354e2e';
  d.quad(leaf(.21,0,1.37),leaf(.921,-.305,h+.697),leaf(1.413,.107,h+.219),leaf(.979,.281,h+.624),color,'linen',.42,.988);
 }
}

// Turned vessels, hand scales and merchandise in metres. Keep hollow
// openings dark and omit the unseen underside of each item on the counter.
export function turnedDish(d,x,y,z,profile,tint,n=8,id='paper'){
 const p=(i,[r,h])=>[x+Math.sin(2*i*Math.PI/n)*r,y+h,z+Math.cos(2*i*Math.PI/n)*r];
 for(let j=1;j<profile.length;j++){
  const a=profile[j-1],b=profile[j];
  for(let i=0;i<n;i++)d.quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),tint,id,j===1?.63:.86,1);
 }
 const rim=profile.at(-1);
 for(let i=1;i<n-1;i++)d.triangle(p(0,rim),p(i,rim),p(i+1,rim),rim[0]>.084?'#392821':tint);
}

// A low bevel catches daylight behind the brass rails of the two cases.
// Trays of three vary slightly in diameter, slope and glaze.
function sweets(d,x,y,z,r,tint,yam){
 const p=(i,size,h)=>{
  const a=i*Math.PI/3+x*8,k=size*(yam?1+.086*Math.sin(a*2):1);
  const u=Math.sin(a)*k,v=Math.cos(a)*k;
  return [x+u*r+(yam?v*.048:0),y+h*r,z+v*r*(yam?1.59:1)];
 };
 const finish=yam?'soyGlaze':'flour',size=yam?.55:.704,rise=yam?.73:.91;
 for(let i=0;i<6;i++)d.quad(p(i,1,0),p(i+1,1,0),p(i+1,size,rise),p(i,size,rise),tint,finish,.45,1.11);
 for(const i of [0,3])d.quad(p(i,size,rise),p(i+1,size,rise),p(i+2,size,rise),p(i+3,size,rise),tint,finish);
}

// Centre one label below the glass shoulder. Align the lacquered cap
// on the same perimeter, including the top of the lid.
function jar(d,x,y,z,h,tint,tea){
 const angle=i=>(i-.5)*Math.PI/3+.071*Math.cos(x*15);
 const p=(i,r,v)=>[x+r*Math.sin(angle(i)),y+v,z+r*Math.cos(angle(i))];
 const lid=tea?'#e2b451':'#39251e',top=i=>p(i,.044,h+.037);
 for(let i=-1;i<5;i++){
  const a=p(i,.055,h),b=p(i+1,.055,h),u=p(i,.044,h+.013),v=p(i+1,.044,h+.013);
  if(i===0){
   const left=p(i,.054,h*.23),right=p(i+1,.054,h*.23);
   d.quad(p(i,.054,0),p(i+1,.054,0),right,left,tint,'riceGrain',.48,1.16);
   d.quad(left,right,b,a,'#fff',tea?'teaLabel':'spiceLabel',.81,1.2);
  }else d.quad(p(i,.054,0),p(i+1,.054,0),b,a,tint,'riceGrain',.61,1.16);
  d.quad(a,b,v,u,tint,'paper',1.26,.88);
  d.quad(u,v,top(i+1),top(i),lid,'porcelain',.43,1);
 }
 for(let i=1;i<5;i++)d.triangle(top(0),top(i),top(i+1),lid);
}

const rice=['#ffeccc','#dfada6','#d6dca4','#dea965','#b78052','#502a25'];
const spices=['#c6431e','#e4943b','#a73b1b','#d89122','#d8ad56'];
export function hommachiStock(d,x,y,z,w,kind,n,tier){
 const step=w/n;
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)*.5)*step;
  if(kind==='spice'||kind==='tea'){
   const tea=kind==='tea',tint=tea?'#849152':spices[j%spices.length];
   const h=tea?.177:.108+.013*(j%2);
   jar(d,u,y,z,h,tint,tea);
   continue;
  }
  const yam=kind==='yam',m=yam?4:Math.min(4,Math.floor(step/.138));
  d.block(u,y+.013,z,step-.036,.026,.316,yam?'#b68951':'#502421','board');
  for(let k=0;k<m;k++){
   const r=(yam?.064:.058)+.005*Math.sin(u*54+k);
   const a=u+(.82*step/m)*(k-(m-1)*.5);
   const color=yam?(k%2?'#6e3020':'#92452b'):rice[(j+3*tier)%rice.length];
   sweets(d,a,y+.026,z+.012*Math.cos(4*k+x),r,color,yam);
   if(yam&&k===2)d.panel(a+.013,y+.044,z+.071,.057,.031,'paper','#f1bc58');
  }
  d.panel(u,y+.05,z+.166,.124,.081,'paper','#f4e3c8',.012);
  d.panel(u,y+.057,z+.178,.087,.011,'paper','#855242');
  d.panel(u,y+.041,z+.181,.061,.007,'paper','#785043');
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

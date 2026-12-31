import {footway} from './kyoto-shijo-street-plan.mjs';
import {westCurbs} from './kyoto-kawaramachi-plan.mjs';
import {shijoEastStops,shijoWestStops} from './kyoto-district-traffic.mjs';

// The two sides of the avenue have different profiles. West of Kawaramachi,
// extend the pedestrian space across the former outer lanes (Kyoto City,
// Shijo sidewalk widening project). East of the Kamo keep all four lanes.
const bends=[-539,-525,-506.9,-365,-352,-343,-335,-331,-317,-315,-304,-297,-295,-279,-273,
 -218,-209,-204,-197,-190,-183,-156,-140.3,-73.3,-62,-52,-41,-35,0,26,44,49,155,
 157.5,205,211,229.58,234.15,254,303.5,316,324,339.25,365,381,389.3,400,411.5];
const blocks=[[-539,-509],[-505,-345],[-269,-204],[-181,-140.3],
 [-31,22],[52,201],[238,377]];
const paintWhite=0xeee9d6;
const width=x=>2.69*Math.min(1,(x+539)/11,(-343-x)/15);

function west(x,s){
 const side=s>0?1:0;
 const run=westCurbs[side+(x< -305?0:x< -193?2:4)].points;
 if(x> -317&&x< -296)return s<0?-4113:-4045;
 for(let j=1;j<run.length;j++){
  const [a,b]=run[j-1],[u,v]=run[j];
  if(x>=a&&x<=u)return b+(v-b)*(x-a)/(u-a);
 }
 const [,z]=x<run[0][0]?run[0]:run.at(-1);
 return z;
}

export function shijoCurb(x,s){
 if(x< -100)return west(x,s)-s*Math.max(0,width(x));
 if(x< -41)return -4083.94-(x+41)*.009+s*7.86;
 if(x>389.3)return footway(389.3,s)-s*2.14+(x-389.3)*.109;
 return footway(x,s)-s*2.14;
}

export function widerSidewalk(x,z,ground){
 if(x<=-539||x>=-343||z< -4088||z> -4057)return;
 const sign=z< -4070.6-(x+539)*.037?-1:1;
 const t=(z-shijoCurb(x,sign))*sign;
 if(t>0&&t<width(x)+.29)return ground(x,z)+.09+.058*Math.min(t/.32,1);
}

// The junction at Kawaramachi has long diagonal corners. Align lane
// markings with the OSM carriageway through it, independently of the kerb.
function axis(x){
 if(x< -100)return x< -341?-4077.1-(x+341)*.032:-4078.7-(x+305.6)*.027;
 if(x<156)return -4084.91-(x-156)*.0048;
 if(x<234)return -4085;
 return x<304?-4085+(x-234)*.0157:-4083.9+(x-304)*.076;
}

function markings(paint,x,sign){
 const z=axis(x);
 const width=x< -345?4.01:x< -100?6.33:6.82;
 const end=z+sign*width,start=z+sign*.15;
 paint([[x-.21,start],[x-.21,end],[x+.21,end],[x+.21,start]],.104,paintWhite);
 const n=x> -100?2:1;
 for(let j=0;j<n;j++){
  const a=x+7*sign,v=axis(a)+sign*(n===1?2.02:1.8+j*3.14);
  const p=(u,w)=>[a+sign*u,v+w];
  paint([p(-1.7,-.11),p(1,-.11),p(1,.11),p(-1.7,.11)],.103,paintWhite);
  paint([p(-1.81,0),p(-.33,-.43),p(-.33,.43)],.106,paintWhite);
 }
}

function junction(paint){
 // Turning guides leave the four pedestrian crossings unobstructed.
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=-306.28+sx*4.31,z=-4078.35+sz*2.34;
  const pt=(t,r)=>[x+sx*(r*(1-Math.cos(t))),z+sz*(r*(1-Math.sin(t)))];
  const n=12;
  for(let i=0;i<n;i++){
   const a=i/n*1.571,b=(i+.52)/n*1.571;
   paint([pt(a,19.64),pt(a,19.81),pt(b,19.81),pt(b,19.64)],.102,paintWhite);
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const z=-4078.76+s*(12.92+i*2.18),x=-306.56+(z+4078.76)*.024;
   paint([[x-.09,z-.57],[x+.09,z-.57],[x+.09,z+.57],[x-.09,z+.57]],.102,paintWhite);
  }
  const x=-306.56+s*8.56,z=-4078.76-s*.23;
  paint([[x,z],[x+s*2.7,z-1.06],[x+s*2.7,z+1.06]],.1,paintWhite);
  paint([[x+s*.53,z],[x+s*2.49,z-.82],[x+s*2.49,z+.82]],.108,0x666d70);
 }
}

export function shijoPaving(paint,{left,right,top,bottom}){
 if(top> -4080||bottom<=-4080||right< -539||left>=411.5)return;
 const owns=x=>left<=x&&x<right;
 if(owns(-306.56))junction(paint);
 // The deck has its own camber, trim and painted centreline.
 for(let i=1;i<bends.length;i++){
  const a=bends[i-1],b=bends[i];
  if(a===-140.3||b<left||a>=right)continue;
  const l=Math.max(left,a),r=Math.min(right,b);
  if(r-l<.001)continue;
  const edge=(x,s)=>[x,shijoCurb(x,s)+s*.116];
  paint([edge(l,-1),edge(l,1),edge(r,1),edge(r,-1)],.087,0x666d70);
  if(a>=-343)continue;
  for(const s of [-1,1]){
   const pt=(x,t)=>[x,shijoCurb(x,s)+s*t];
   paint([pt(l,0),pt(l,width(l)+.04),pt(r,width(r)+.04),pt(r,0)],.142,0xb2ac9f);
   paint([pt(l,0),pt(l,.19),pt(r,.19),pt(r,0)],.147,0xdcd4c6);
   for(let x=Math.ceil(l/1.8)*1.8;x+.025<r;x+=1.8){
    paint([pt(x,.12),pt(x,width(x)),pt(x+.021,width(x)),pt(x+.021,.12)],.149,0x8c897e);
   }
  }
 }
 for(const [a,b]of blocks){
  if(b<=left||a>=right)continue;
  for(let u=a;u<b;u+=6){
   const x=Math.max(u,left),v=Math.min(u+6,b,right);
   if(x>=v)continue;
   function stroke(line,dy,w,end=v,tint=paintWhite){
    if(end<=x)return;
    const at=(k,t)=>[k,line(k)+dy+t];
    paint([at(x,0),at(x,w),at(end,w),at(end,0)],.101,tint);
   }
   const solid=u<a+21||u>b-26;
   stroke(axis,-.084,.168,solid?v:Math.min(u+3.1,v),solid?0xe49b47:paintWhite);
   for(const s of [-1,1]){
    if(u> -100)stroke(axis,3.55*s-.069,.138,Math.min(u+2.65,v));
    if(u< -350||u> -37)stroke(k=>shijoCurb(k,s),-.54*s-.07,.14);
   }
  }
 }
 for(const [x]of shijoEastStops)if(x>=-539&&x!==-84&&owns(x))markings(paint,x,-1);
 for(const [x]of shijoWestStops)if(x>=-539&&x<411&&owns(x))markings(paint,x,1);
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

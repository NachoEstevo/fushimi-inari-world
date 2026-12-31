import {axisAt,branchZ,portals} from './kyoto-passage.mjs';
import {westLanding,concourseY as y} from './kyoto-station-stairs.mjs';
import {portal,sheltered,lightBox,guideTiles,turningTile} from './kyoto-deck-stairs.mjs';
import {passageFronts} from './kyoto-passage-fronts.mjs';

const steel='#596269',iron='#29333c',alloy='#b5b9b6',light='#fff5da';
const pi=Math.PI;
const at=(d,h,z)=>[axisAt(z)+d,y+h,z];
const windowStart=-2059,windowEnd=-1967,elbow=-2078,end=-1908.18;
function horizontal(p,l,r,a,b,h,tint,id){
 p.quad(at(l,h,b),at(r,h,b),at(r,h,a),at(l,h,a),tint,id,1);
}

function deck(p,a,b,w,outside){
 const tint=a< -1967?'#989a9d':'#d6d5cb';
 horizontal(p,-w,w,a,b,-.45,steel);
 horizontal(p,-3.22,3.22,a,b,0,tint,'granite');
 for(const s of [-1,1]){
  horizontal(p,s*3.22,s*w,a,b,0,outside?'#b8b8af':'#a8a9a8','granite');
  horizontal(p,s*3.22,s*3.36,a,b,.003,'#696e72');
  horizontal(p,s*(w-.09),s*(w-.59),a,b,.004,'#707377','granite');
  const u=w*s;
  p.quad(at(u,-.45,a),at(u,-.45,b),at(u,.035,b),at(u,.035,a),iron);
 }
 guideTiles(p,axisAt(a)+2.725,a,axisAt(b)+2.725,b,.37);
 if(outside)return;
 horizontal(p,-w,w,a,b,4.06,'#8a9292','soffit');
 for(const s of [-1,1]){
  horizontal(p,s*2.51,s*3.17,a+.23,b-.23,4.02,'#313d41');
  for(let j=0;j<2;j++){
   const m=a+(j+.5)*(b-a)/2;
   horizontal(p,s*2.57,s*3.11,m-1.11,m+1.11,3.996,light,'lamp');
  }
 }
 p.box(axisAt(a),y+3.98,a,2*w,.166,.35,steel);
}

// Shallow segmented barrel roof. The two outer glass strips stay open
// in the renderer. Sills and mullions frame the rail view without blending.
function arcade(p,a,b,w){
 const x=axisAt(a),rise=d=>3.92+1.78*(1-d*d/(w*w));
 const pt=(d,z)=>at(d,rise(d),z);
 for(let j=0;j<6;j++){
  const l=w*(j/3-1),r=w*((j+1)/3-1);
  p.quad(pt(l,a),pt(r,a),pt(r,b),pt(l,b),'#d4d4ca','soffit',1);
  const h=rise(l);
  p.quad(pt(l,a),at(l,h-.19,a),at(r,rise(r)-.19,a),pt(r,a),iron);
  p.quad(at(l,h-.19,a-.1),at(r,rise(r)-.19,a-.1),at(r,rise(r)-.19,a+.1),at(l,h-.19,a+.1),steel);
 }
 for(const side of [-1,1]){
  const d=side*(w-.16);
  p.quad(at(d,0,a),at(d,0,b),at(d,.46,b),at(d,.46,a),steel);
  for(const [h,r,c]of [[.48,.058,alloy],[.96,.036,iron],[1.04,.034,alloy],[3.12,.064,steel],[3.84,.125,iron]]){
   p.beam(at(d,h,a),at(d,h,b),r,c,4);
  }
  for(let j=0;j<3;j++){
   const v=a+(b-a)*j/3,m=j?.073:.209;
   p.box(...at(d,1.99,v),m,4,m,j?alloy:iron);
  }
  p.box(x+d,2.03+y,a,.31,4,.32,steel);
  p.beam(at(d,3.07,a),at(d*.63,4.84,a),.115,steel);
  const u=side*2.46;
  p.beam(at(u,5.13,a),at(u,5.13,b),.126,alloy);
  horizontal(p,u-.077,u+.077,a+.36,b-.36,5.026,light,'lamp');
 }
}

function face(p,side,a,b,w){
 const d=side*(w-.07),l=b-a,n=Math.ceil(l/4.32);
 if(l<=0)return;
 for(let j=0;j<n;j++){
  const u=a+l*j/n,v=a+l*(j+1)/n,m=(u+v)*.5;
  p.quad(at(d,0,u),at(d,0,v),at(d,4.11,v),at(d,4.11,u),'#afb2ad','granite',.64,1);
  p.quad(at(d-side*.02,0,u),at(d-side*.02,0,v),at(d-side*.02,.34,v),at(d-side*.02,.34,u),iron);
  p.box(...at(d-side*.063,2.02,u),.115,4.06,.155,steel);
  const backed=side>0?m> -2112&&m< -2091:m> -1920&&m< -1912||m> -2104&&m< -2090;
  if(j%2&&!backed){
   const yaw=-side*pi/2;
   p.box(...at(d-side*.065,1.78,m),.108,2.05,1.42,iron);
   p.panel(...at(d-side*.126,1.78,m),1.24,1.92,(j+side)%4?'spring':'inari','#fff',yaw);
  }
 }
}

// The clear spans here line up with the gate banks and recessed shops.
function edges(p){
 const openings=[
  [-1,-2119.93,-2111.87],[-1,branchZ-4.55,branchZ+3.51],[1,branchZ-2.92,elbow],
  [-1,-2071.86,-2065.54],[1,-2074.12,-2062.68],
  [1,-1957.46,-1951.14],[-1,-1956.02,-1944.58],
  [1,-1948.02,-1936.58],[-1,-1935.43,-1927.37],[1,-1925.93,-1917.87]
 ];
 for(const [a,b,w] of [[portals[0].z,elbow,5.44],[elbow,windowStart,6.54],[windowEnd,end,6.54]]){
  for(const s of [-1,1]){
   let z=a;
   for(const [side,u,v]of openings){
    if(s!==side||u<a||u>b)continue;
    face(p,s,z,u,w);z=v;
   }
   face(p,s,z,b,w);
  }
 }
 for(const z of [windowStart,windowEnd]){
  p.box(axisAt(z),41.52,z,13.31,.48,.49,iron);
  for(let j=0;j<8;j++){
   const a=6.63*(j/4-1),b=a+1.658;
   const top=u=>at(u,4.12+1.62*(1-u*u/44),z);
   p.quad(at(a,4,z),at(b,4,z),top(b),top(a),'#99acae','glass');
  }
 }
 for(const s of [-1,1])p.box(portals[0].x+4.38*s,y+1.99,portals[0].z,2.26,4.09,.16,steel);
 // Short reveals where the aisle widens toward the first gate.
 p.box(axisAt(elbow)-5.97,y+2,elbow,1.12,4.14,.21,alloy);
}

function link(p,cover){
 const x=westLanding,l=x-2.66,r=x+2.66;
 const z=branchZ,a=z-2.92,b=z+2.92;
 const edge=v=>axisAt(v)+5.44;
 function flat(x0,x1,v,w){
  p.box((x0+x1)*.5,y-.23,(v+w)*.5,x1-x0,.44,w-v,steel);
  p.quad([x0,y,w],[x1,y,w],[x1,y,v],[x0,y,v],'#9ea1a2','granite',1);
  p.box((x0+x1)*.5,41.51,(v+w)*.5,x1-x0,.33,w-v,steel);
 }
 flat(l,r,-2090.1,a);flat(l,r,a,b);
 const n=2;
 for(let j=0;j<n;j++)flat(edge(a)+(l-edge(a))*j/n,edge(a)+(l-edge(a))*(j+1)/n,a,b);
 for(const [u,v,w,d]of [[r,(-2090.1+b)/2,.14,b+2090.1],[l,(-2090.1+a)/2,.14,a+2090.1],
  [(edge(a)+l)/2,a,l-edge(a),.14],[(edge(b)+r)/2,b,r-edge(b),.14]]){
  p.box(u,y+1.94,v,w,3.9,d,'#696e70');
  p.box(u,y+.15,v,w+.1,.3,d+.1,iron);
  p.box(u,y+3.47,v,w+.13,.16,d+.13,alloy);
 }
 for(const u of [x,x-5.5,x-10.9])p.box(u,41.26,z,3.68,.105,.6,'#fff3d5');
 // Signs for passengers coming from the atrium flank the junction
 // instead of masking Kyō Navi, directly opposite the landing.
 for(const s of [-1,1]){
  const depth=s>0?a:b;
  for(let j=0;j<2;j++){
   const u=x-4.33-1.89*j;
   p.box(u,y+1.657,depth+.091*s,1.312,1.997,.053,iron);
   p.panel(u,y+1.657,depth+.12*s,1.229,1.914,j===0?'inari':'spring','#fff',s>0?0:pi);
  }
 }
 p.box(r-.08,y+1.633,-2086.723,.073,1.443,2.099,iron);
 p.panel(r-.121,y+1.633,-2086.723,2.028,1.369,'railMap','#fff',-pi/2);
 const spine=axisAt(z)+2.725;
 guideTiles(p,x,-2092.2,x,z);
 guideTiles(p,x,z,spine,z);
 turningTile(p,x,z);turningTile(p,spine,z);
 lightBox(p,x-2.41,40.92,-2095.14,4.48,'left',pi*.5,null,2.36);
 lightBox(p,x,40.39,-2088.48,3.94,'right',pi,'central',.93);
 lightBox(p,x-7.16,40.36,z,3.82,'left',pi*.5,'central',.84);
 lightBox(p,x,39.12,b-.23,3.84,'right',pi);
 sheltered(cover,'kyoto-landing',axisAt(z),r,a,b,y,41.5);
}

export function stationPassage(p,ground,cover){
 const start=portals[0].z;
 for(const [a,b,w]of [[start,elbow,5.44],[elbow,windowStart,6.54],[windowStart,windowEnd,6.54],[windowEnd,end,6.54]]){
  const n=Math.round((b-a)/6.41),outside=a===windowStart;
  for(let j=0;j<n;j++){
   const l=a+(b-a)*j/n,r=a+(b-a)*(j+1)/n;
   deck(p,l,r,w,outside);
   if(outside)arcade(p,l,r,w);
  }
  cover.push({id:'passage-'+a,floor:y,roofY:y+(outside?5.7:4.04),
   points:[at(-w,0,a),at(w,0,a),at(w,0,b),at(-w,0,b)]});
 }
 edges(p);link(p,cover);
 portal(p,portals[0],ground,cover,'karasuma-steps');
 passageFronts(p);
 for(const z of [-2121,-2089,-2061,-2029,-1990,-1964,-1927,-1910]){
  const roof=z>windowStart&&z<windowEnd?42.73:41.55;
  const h=z>windowStart&&z<windowEnd?40.83:40.49;
  lightBox(p,axisAt(z),h,z,4.55,'south',pi,'north',roof-h-.5);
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

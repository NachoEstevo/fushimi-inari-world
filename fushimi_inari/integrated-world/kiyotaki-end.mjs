import {kiyotakiNameboard} from './kiyotaki-gates.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';
import {pathFrame} from './path-frame.mjs';
import {turnedBands} from './peak-worship.mjs';

const stone=0x8d8777,moss=0x696d42,earth=0x594d41,iron=0x604432;

// The public way ends in front of the watch station. Keep the corrugated
// screen and model only the rooflines visible above it. No opening into
// the practice area or invented crossing to the separate track behind.
// https://jinjafan.jp/2601658/spots/403/
// https://livingkyo.com/en/6041/
export function kiyotakiScreen({face},path,floor,colliders){
 for(let i=73;i<78;i++){
  const s=path[i],dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2];
  const {startNormal:p,endNormal:q}=pathFrame(path,i);
  const pt=(t,h,d=0)=>[s.a[0]+t*dx+(1.157+d)*(p[0]+t*(q[0]-p[0])),s.ya+(s.yb-s.ya)*t+h,
   s.a[2]+t*dz+(1.157+d)*(p[1]+t*(q[1]-p[1]))];
  const foot=t=>{const [x,y,z]=pt(t,0);return floor(x,z)-y-.138;};
  const a=foot(0),b=foot(1);
  face([pt(0,a),pt(1,b),pt(1,2.25),pt(0,2.25)],0x939584);
  for(let j=0;j<15;j++){
   const t=j/15,h=a+(b-a)*t;
   face([pt(t,h),pt(t+.018,h,-.024),pt(t+.018,2.25,-.024),pt(t,2.25)],0x69695b);
   face([pt(t+.018,h,-.024),pt(t+.036,h),pt(t+.036,2.25),pt(t+.018,2.25)],0xb3af98);
  }
  face([pt(.06,a,-.03),pt(.11,a,-.03),pt(.11,2.27,-.03),pt(.06,2.27,-.03)],iron);
  face([pt(.13,a,-.048),pt(.19,a,-.048),pt(.99,1.46,-.05),pt(.92,1.46,-.05)],0x754332);
  const [x,,z]=pt(.5,0),first=pt(0,0),last=pt(1,0);
  colliders.push({type:'box',args:[x,z,Math.hypot(last[0]-first[0],last[2]-first[2])/2,.047,Math.atan2(-dz,dx),s.yb+Math.min(a,b),s.ya+2.27,'kiyotaki_screen']});
 }
}

// Stone monuments cluster on the high side. Their exact number, names
// and dimensions aren't mapped. Keep the tablets unlettered.
export function kiyotakiStones({face},path,floor,colliders){
 for(let i=0;i<15;i++){
  const back=i%2,s=path[73+Math.floor(i*.56)],t=(i*.56)%1;
  const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz);
  const cs=-dz/len,sn=dx/len,r=back?1.793:1.229;
  const x=s.a[0]+t*dx-r*cs,z=s.a[2]+t*dz-r*sn;
  const y=s.ya+(s.yb-s.ya)*t,h=.564+.926*Math.sin(i*4.21)**2;
  const half=back?.431:.337;
  const point=(u,y,v)=>[x+cs*u-sn*v,y,z+sn*u+cs*v];
  const ring=(y,w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>point(a,y,b));
  const heights=ring(0,half,half).map(([x,,z])=>floor(x,z));
  const low=Math.min(...heights)-.144,head=Math.max(y+.184+back*.643,Math.max(...heights)+.082);
  function block(a,b,tint){
   for(let j=0;j<4;j++){
    const k=(j+1)%4;
    face([a[j],a[k],b[k],b[j]],tint,.83+.137*Math.cos(i+j));
   }
  }
  // Batter the stone plinths into the slope. A rear row breaks up the
  // skyline above the small votive gates along the public face.
  const a=ring(low,half,half),b=ring(head-.133,half-.017,half-.031);
  block(a,b,0x605e50);
  const c=ring(head-.143,half+.027,half+.04),d=ring(head,half+.017,half+.022);
  block(c,d,i%3?stone:moss);face(d,stone);face(c,earth);
  const w=.156+.037*Math.sin(i*4.21),top=head+h;
  const foot=ring(head-.047,w,w*1.21),mid=ring(head+h*.64,w*.83,w*1.12);
  const cap=ring(top-.107,w*.493,w*.59);
  block(foot,mid,i%4?0x747064:0x868071);
  block(mid,cap,i%3?0x76754d:0x827f65);
  for(let j=0;j<4;j++)face([cap[j],cap[(j+1)%4],point(-.035,top,.037)],moss);
  face([point(w+.007,head+h*.088,-w*.84),point(w+.007,head+h*.088,w*.84),
   point(w*.845,head+h*.651,w*.682),point(w*.845,head+h*.651,-w*.682)],0x615f54);
  for(let j=0;j<4;j++){
   const u=w*(.22*j-.52),v=w*(.88+.22*Math.cos(j*4+i));
   face([point(u,head+.003,v),point(u+.091,head+.005,v+.034),point(u+.042,head+.042,v+.117)],0x637042);
  }
  colliders.push({type:'cylinder',args:[x,z,half+.041,low,top,'kiyotaki_otsuka']});
  if(i%3!==2)continue;
  const pale=i===5||i===8,scale=pale?1.51:1;
  const post=pale?stone:0xe35021;
  for(const k of [-1,1]){
   const [u,,v]=point(.26,head,k*.113*scale);
   turnedBands(face,u,v,[[head-.014,.023*scale,pale?moss:0x2d2a28],[head+.072*scale,.021*scale,post],[head+.322*scale,.018*scale]],6);
  }
  for(const [base,width,thick,tint]of [[.242,.187,.031,post],[.311,.191,.036,post],[.341,.213,.021,pale?moss:0x3c2923]]){
   const row=h=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>point(.26+u*.027*scale,head+h*scale,v*width*scale));
   const top=row(base+thick);
   block(row(base),top,tint);face(top,tint);
  }
 }
}

function watchStation(face,point,width,sill){
 const panel=(l,r,y,h,d,tint,gain=1)=>face([point(-d,l,sill+y),point(-d,r,sill+y),point(-d,r,sill+h),point(-d,l,sill+h)],tint,gain);
 panel(0,4.671,.13,2.855,.012,0xd7d0bb);
 for(const u of [.015,1.124,3.71,4.664,5.934])panel(u,u+.084,.108,2.843,.054,iron);
 panel(.174,1.102,.218,2.383,.087,0xf0e7ce);
 panel(.343,.937,2.459,2.561,.041,0x655242);
 for(let i=0;i<4;i++)panel(.36,.926,2.479+.019*i,2.487+.019*i,.05,0xae9569);
 for(const y of [.286,1.388,2.21])panel(.217,.272,y,y+.106,.112,0x766751);
 panel(.925,1.003,.97,1.067,.101,0x695844);
 face([point(-.121,.964,sill+.952),point(-.114,1.026,sill+1.001),point(-.116,.966,sill+1.07),point(-.134,.91,sill+1.017)],0x968779);
 panel(1.24,3.664,.192,2.462,.055,0x45382d);
 panel(1.30,3.60,.251,1.23,.067,0x66696a);
 panel(1.30,3.60,1.29,2.38,.067,0xbab198);
 for(const v of [1.461,1.94,2.765,3.239])panel(v,v+.087,1.29,2.38,.082,0x75637b);
 const crest=(a,r)=>point(-.099,2.451+Math.cos(a)*r,sill+1.887+Math.sin(a)*r);
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8;
  face([crest(a,.043),crest(a-.161,.157),crest(a,.206),crest(a+.161,.157)],0x3a3645);
 }
 for(const a of [1.272,2.422,3.582]){
  panel(a,a+.048,.216,2.438,.12,0x91755a);
  panel(a+.048,a+.069,.216,2.438,.108,0x4f3f32);
 }
 for(const y of [.22,1.229,2.387])panel(1.267,3.658,y,y+.047,.126,0x80654e);
 for(let j=0;j<31;j++){
  const v=j*.139+.044;
  const high=.061+.197*Math.sin(2.68*j)**2;
  panel(v,v+.117,.019,high,.132,0x7e755b,.706+.186*Math.sin(j*5.71));
 }
 panel(4.142,4.358,1.491,2.782,.061,0x5c432e);
 panel(4.15,4.348,1.505,2.769,.078,0xa68255);
 kiyotakiNameboard(face,point,sill);
 panel(4.782,5.933,.219,2.5,.059,iron);
 panel(4.914,5.81,1.117,2.379,.071,0x868783);
 const corner=(u,v,h)=>point(u,v,sill+h+.041*u);
 for(const h of [2.894,2.998]){
  face([corner(-.28,-.25,h),corner(width+.22,-.25,h),corner(width+.22,6.441,h),corner(-.28,6.441,h)],h>2.9?0x74704f:earth);
 }
 for(const v of [-.25,6.441])face([corner(-.28,v,2.894),corner(width+.22,v,2.894),corner(width+.22,v,2.998),corner(-.28,v,2.998)],stone);
 for(const u of [-.28,width+.22])face([corner(u,-.25,2.894),corner(u,6.441,2.894),corner(u,6.441,2.998),corner(u,-.25,2.998)],stone);
}

// Weathered vertical planks and horizontal bracing behind the metal
// screen. Only a narrow strip of the two roofed elevations is visible.
function upperWall(face,point,width,l,r,top){
 const lower=top-3.41;
 const side=(v,y,d)=>point(-d,v,y);
 const panel=(a,b,y,h,d,tint,gain=1)=>face([side(a,y,d),side(b,y,d),side(b,h,d),side(a,h,d)],tint,gain);
 panel(l,r,lower-1.35,lower+.118,.021,0x676458);
 for(let j=0;j<16;j++){
  const a=l+(r-l)*j/16,b=a+(r-l)/16;
  panel(a+.012,b-.01,lower,top-.135,.062,0x8c5540,.762+.137*Math.sin(j*2.3));
 }
 for(const y of [lower-1.004,lower,top-.272]){
  panel(l-.074,r+.074,y-.141,y,.106,iron);
  face([side(l-.074,y,.104),side(r+.074,y,.104),side(r+.074,y,0),side(l-.074,y,0)],0xae8871);
 }
 for(let j=0;j<=4;j++){
  const v=l+(r-l)*j/4;
  panel(v-.081,v+.081,lower-1.01,top-.121,.128,0x57382b);
  for(const k of [-1,1]){
   const u=v+.081*k;
   face([side(u,lower-1.02,.012),side(u,top-.124,.012),side(u,top-.124,.128),side(u,lower-1.02,.128)],iron);
  }
 }
 // Behind the screen the wall is interrupted by three small roof beams.
 for(let j=1;j<=3;j++){
  const v=l+(r-l)*j/4;
  panel(v-.182,v+.182,top-.454,top-.286,.16,0x8a6548);
 }
 const rear=(u,h,d)=>point(u,r+d,h);
 for(let j=0;j<13;j++){
  const a=width*j/13,b=width*(j+1)/13;
  face([rear(a+.009,lower,.012),rear(b-.01,lower,.012),rear(b-.01,top-.106,.012),rear(a+.009,top-.106,.012)],0x855443,.789+.094*Math.cos(3.2*j));
 }
 for(const y of [lower,top-.38])face([rear(0,y,.062),rear(width,y,.062),rear(width,y+.211,.062),rear(0,y+.211,.062)],iron);
}

// The PLATEAU roof outline and OSM way agree within 0.57 m. A single
// LoD1 extrusion (usage 461, 14.5 m) conflicts with the small northern
// facade in the April 2024 approach. Use the footprint, not that height.
export function kiyotakiExterior({face},buildings,floor){
 const feature=buildings?.find(b=>b.id==='way/626313698');
 if(feature?.tags.building!=='yes'||feature.points.length!==5)return null;
 const outline=[[1080.642,-441.593],[1086.124,-442.373],[1088.441,-425.92],[1082.959,-425.14]];
 for(const [i,[x,,z]]of feature.points.entries()){
  const [u,v]=outline[i%4];if(Math.hypot(x-u,z-v)>.02)return null;
 }
 const [[x,z],[x1,z1],,[x3,z3]]=outline;
 const width=Math.hypot(x1-x,z1-z),length=Math.hypot(x3-x,z3-z);
 const point=(u,v,y)=>[x+(x1-x)*u/width+(x3-x)*v/length,y,z+(z1-z)*u/width+(z3-z)*v/length];
 const heights=outline.map(p=>floor(...p));
 if(!heights.every(Number.isFinite)||Math.max(...heights)>120.58)return null;
 const sill=heights[0]+.179;
 const frames=[[0,6.112,sill+2.954,0xb5afa0],[6.112,11.83,117.941,0x765141],[11.83,length,120.596,0x614333]];
 for(const [l,r,top,color]of frames){
  const ring=[[0,l],[width,l],[width,r],[0,r]];
  for(let j=0;j<4;j++){
   const [a,b]=ring[j],[c,d]=ring[(j+1)%4];
   const p=point(a,b,0),q=point(c,d,0);
   const low=Math.min(floor(p[0],p[2]),floor(q[0],q[2]))-.496;
   face([point(a,b,low),point(c,d,low),point(c,d,top),point(a,b,top)],color);
  }
  if(!l)continue;
  upperWall(face,point,width,l,r,top);
  const [u,,v]=point(width*.5,(l+r)*.5,0);
  ochayaRoof(face,top,[u,v,width+.45,r-l+.752,Math.atan2(z1-z,x1-x),0,1.381,'gable']);
 }
 watchStation(face,point,width,sill);
 return {id:feature.id,source:'bldg_beaee40b-a964-405d-938b-642a380ede43',sill};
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

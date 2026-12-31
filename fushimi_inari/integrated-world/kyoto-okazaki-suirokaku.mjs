import {footway,stoneSteps} from './kyoto-okazaki-stone.mjs';
import {axis,aqueduct,channelRim,pierAxis,pitch,shaft} from './kyoto-okazaki-profile.mjs';
import {frame} from './kyoto-okazaki-timber.mjs';
import {canopy,planted} from './kyoto-okazaki-gardens.mjs';

const depth=2.03,through=.998,span=(pitch-shaft)/2;
const cap='#bbb09d',dark='#5b4439',band='#847463';
const brick=['#ac664c','#9c5844','#90533e','#aa6147','#874936'];
const sides=[-1,1];

// The arcade has two sets of openings at right angles. A smaller vault
// pierces each support along the flow of the canal. Both are hollow and
// have a separate soffit, spandrels and a ring of radial voussoirs.
function arch(q,at,base,r,d,top,full){
 const large=r>2,n=large?(full?24:12):(full?18:10);
 const width=large?.389:.254;
 function point(i,v,extra=0){
  const angle=Math.PI*i/n;
  return at((r+extra)*Math.cos(angle),base+(r+extra)*Math.sin(angle),v);
 }
 const v1=large?'brick16x2':'aged8x2',bricks=large?'brick2x16':'brick1x8';
 for(let i=0;i<n;i++){
  const a=i,b=i+1;
  q.quad(point(a,-d),point(a,d),point(b,d),point(b,-d),'#ad907c',v1,.557,.694);
  for(const sign of sides){
   const h=sign*d,j=sign*(d+.061);
   const high=k=>at(r*Math.cos(Math.PI*k/n),top,h);
   q.quad(point(a,h),point(b,h),high(b),high(a),'#f1dbc2',bricks,.759,.986);
   q.quad(point(a,h),point(b,h),point(b,j),point(a,j),dark);
   q.quad(point(a,j),point(b,j),point(b,j,width),point(a,j,width),brick[i%5],'paper',.71,1);
   if(!full)continue;
   const oak=sign*(d+.071);
   q.quad(point(a,oak,width-.033),point(b,oak,width-.033),point(b,oak,width+.037),point(a,oak,width+.037),band);
   const l=i+.059;
   q.quad(point(a,oak),point(l,oak),point(l,oak,width),point(a,oak,width),cap);
  }
 }
}

function legs(q,s,base,top,full){
 const a=shaft/2;
 // The middle piers stand in the slope, so the lower courses become
 // progressively embedded. None of the openings uses an opaque back.
 const n=Math.ceil((top-base)/1.434);
 for(const j of sides){
  const t=j*depth,v=j*through;
  for(let i=0;i<n;i++){
   const b=base+(top-base)*i/n,c=base+(top-base)*(i+1)/n;
   const wet=i<=1?'aged':'brick',shade=i<=1?'#dacdb6':'#f3dec4';
   q.quad([s-a,b,t],[s+a,b,t],[s+a,c,t],[s-a,c,t],shade,wet+'8x16',.817,1);
   q.quad([s-a,b,v],[s+a,b,v],[s+a,c,v],[s-a,c,v],'#cfa993',wet+'8x16',.67,.846);
   for(const side of sides){
    const x=s+side*a;
    q.quad([x,b,t],[x,b,v],[x,c,v],[x,c,t],shade,wet+'4x16',.81,.983);
   }
  }
  const mid=(v+t)/2;
  for(const h of [base+1.378,top-.038])q.box(s,h,mid,shaft+.16,.191,depth-through+.13,band);
  if(full){
   q.box(s,base+1.518,mid,shaft+.107,.093,depth-through+.091,cap);
   q.box(s,top-.167,mid,shaft+.081,.074,depth-through+.066,cap);
   for(const side of sides){
    const x=s+side*(a+.012);
    q.beam([x,base+1.622,t],[x,top-.211,t],.031,'#d2a582');
    q.beam([x,base+.396,v],[x,top-.197,v],.033,'#8b654d');
   }
  }
 }
}

function pier(q,i,o,full){
 const s=pierAxis(i),a=shaft/2,y=channelRim(s),h=y-6.479,top=y-4.714;
 const floor=o.ground(...aqueduct.at(s));
 // Keep a band of darker brick below the stones at the base.
 const base=Math.min(h-2.134,floor-.983);
 legs(q,s,base,h,full);
 arch(q,(t,b,u)=>[s+u,b,t],h,through,a,top,full);
 for(const j of sides){
  const t=depth*j,v=through*j,x=s+a*j;
  q.quad([s-a,h,t],[s+a,h,t],[s+a,top,t],[s-a,top,t],'#f4dcc7','brick8x16');
  for(const k of sides){
   const u=s+a*k;
   q.quad([u,h,v],[u,h,t],[u,top,t],[u,top,v],'#eed9c1','brick4x16');
  }
  q.quad([x,h,t],[x,h,v],[x,h+.017,v],[x,h+.017,t],band);
  for(let b=top;b<y-1.551;b+=1.592){
   const c=Math.min(y-1.541,b+1.592);
   q.quad([s-a,b,t],[s+a,b,t],[s+a,c,t],[s-a,c,t],'#f6e0cd','brick8x16');
  }
  if(full){
   const u=j*(depth+.017),m=h+.266;
   q.quad([s-.571,m,u],[s+.571,m,u],[s+.571,m+1.109,u],[s-.571,m+1.109,u],'#d9b7a4','brick4x8');
   q.box(s,h+.231,u,1.216,.104,.112,cap);
  }
 }
 for(const j of sides){
  q.box(s,h-.072,j*(depth+through)*.5,shaft+.138,.173,depth-through+.217,band);
  q.box(s,h-.238,j*(depth+through)*.5,shaft+.047,.082,depth-through+.149,cap);
 }
}

function channel(q,s,n,full){
 const r=channelRim(s),h=r-1.579;
 q.box(s,h+.173,0,n+.018,.331,4.107,band);
 q.box(s,h+.366,0,n+.031,.104,4.401,cap);
 for(const j of sides){
  const t=depth*j;
  q.box(s,h+.926,t*.836,n+.019,1.048,.618,dark);
  q.quad([s-n/2,h+.397,t],[s+n/2,h+.397,t],[s+n/2,r,t],[s-n/2,r,t],'#fcf2da','brick16x16');
  q.box(s,r-.096,t*.824,n+.029,.215,.957,cap);
  q.box(s,h+.493,t,n+.023,.108,.199,'#ae9986');
  if(!full)continue;
  q.box(s,h+.726,t,n+.015,.256,.116,'#a3705d');
  for(let k=0;k<7;k++){
   const x=s+((k+.5)/7-.5)*n;
   q.box(x,h+.714,t,.259,.208,.253,k%2?dark:band);
   const y=h+.306-.121*Math.sin(k+71*s);
   q.tri([x-.117,h+.414,t*1.049],[x+.103,h+.404,t*1.049],[x,y,t*1.046],'#565634');
  }
 }
 q.box(s,r-.58,0,n+.013,.071,2.916,'#385d54');
}

function structure(p,o,full){
 const q=frame(p,aqueduct.x,0,aqueduct.z,aqueduct.yaw);
 for(let i=0;i<13;i++){
  const s=pierAxis(i);
  pier(q,i,o,full);
  if(i===12)break;
  const c=s+pitch/2,h=channelRim(c);
  arch(q,(u,b,t)=>[c+u,b,t],h-4.728,span,depth,h-1.568,full);
 }
 const count=Math.ceil(aqueduct.d/3.751),length=aqueduct.d/count;
 for(let i=0;i<count;i++)channel(q,(i+.5)*length,length,full);
 for(const [s,l]of [[0,pierAxis(0)-shaft/2],[pierAxis(12)+shaft/2,aqueduct.d-pierAxis(12)-shaft/2]]){
  const h=channelRim(s)-1.475;
  q.box(s+l/2,h-6.564,0,l,13.143,depth*2,band);
  for(const sign of sides){
   const t=sign*(depth+.015);
   for(let j=0;j<8;j++){
    const y=h-j*1.547;
    q.quad([s,y-1.547,t],[s+l,y-1.547,t],[s+l,y,t],[s,y,t],'#dfd0be','aged');
   }
  }
 }
}

function templeStones(p,{source,ground}){
 const level=(x,z)=>ground(x,z)+.093;
 const axisOf=(a,b)=>axis(a[0],a[2],b[0],b[2]);
 for(const id of [316390219,316390207,190873475,190873476,837513947]){
  const {points}=source[id===837513947?'water':'paths'].find(w=>w.id==='way/'+id);
  for(let i=1;i<points.length;i++){
   const line=axisOf(points[i-1],points[i]);
   if(id===190873475||id===190873476){
    const n=id===190873475?26:i===1?9:7;
    stoneSteps(p,line,level,.75*2,n,true);
   }else if(id===837513947){
    const wet=(x,z)=>ground(x,z)+.031;
    footway(p,line,wet,.281,'paper','#40534c',1.593);
   }else footway(p,line,level,.945,'gravel','#d7c7ae',1.391);
  }
 }
 const q=frame(p,1912.607,ground(1912.607,-4843.738),-4843.738,Math.PI*.58);
 q.box(0,.821,0,.123,.674,1.648,dark);
 q.panel(.069,.821,0,1.54,.621,'arches','#ffffff',Math.PI/2);
 for(const s of sides)q.box(0,.182,s*.555,.091,.773,.137,dark);
}

export function suirokakuSite(o){
 const {source,ground,block}=o;
 const trees=planted(ground,[[1870,-4856,1906,-4835,4.538,6.293],
  [1921,-4876,1948,-4843,4.314,5.226],[1963,-4877,2017,-4843,5.961,6.691],
  [1916,-4829,2001,-4814,4.93,5.211],[2012,-4841,2034,-4804,4.67,6.448]],
  source.paths,(x,z,r)=>Math.abs(aqueduct.t(x,z))<r+1.955);
 for(const [x,z,r]of [[1907.623,-4841.45,4.289],[1917.333,-4844.634,3.9],[1919.06,-4831.24,2.619],
  [1928.731,-4842.083,4.73],[1957.058,-4842.212,3.523],[1926.555,-4862.135,4.89]]){
  const y=ground(x,z);trees.push([x,z,r,y,y+r*1.578,Math.round(x*361),true]);
  block(x,z,.354,.354);
 }
 return [
  ['Suirokaku arcades',1953,-4837,51,4,159,(p,full)=>structure(p,o,full),58],
  ['Nanzen-in steps',1931,-4840,26,37,74,p=>templeStones(p,o)],
  ['Nanzen-in maples',1952,-4842,78,34,111,p=>canopy(p,o,trees,true,'Nanzen-in maples')]
 ];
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

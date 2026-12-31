import {frame} from './kyoto-kiyomizu-timber.mjs';
import {roof,cedar,ash,plaster,charcoal} from './kyoto-kenninji-timber.mjs';
import {karahafu,partition} from './kyoto-nijo-gates.mjs';

const axis=-.047,smoke='#544035',shutter='#aa8b63',snow='#f3ebd5';
function stone(p,w,d,h){
 p.box(0,h*.5-.397,0,w-.037,h+.714,d-.041,'#6a685d');
 for(const s of [-1,1]){
  const n=Math.ceil(w/7.218),m=Math.ceil(d/7.326);
  for(let i=0;i<n;i++)p.panel(w*((i+.5)/n-.5),h*.5-.378,d*.5*s,w/n,h+.746,'ashlar','#d6d3c4');
  for(let i=0;i<m;i++)p.panel(w*.5*s,h*.5-.378,d*((i+.5)/m-.5),d/m,h+.746,'ashlar','#d6d3c4',Math.PI/2*s);
 }
}
function mansion(p,w,d,h,full,kind){
 const pale=kind==='white',tea=kind==='tea',fort=kind==='tower';
 const base=tea?.42:fort?.394:1.029,span=w*.827,run=d*.788;
 stone(p,w*.898,d*.859,base-.091);
 p.box(0,base-.079,0,w*.937,.246,d*.896,fort?snow:charcoal);
 p.box(0,h*.454+base*.577,0,span-.165,h-base-.041,run-.163,pale?snow:shutter);
 for(let side=0;side<4;side++){
  const q=frame(p,0,0,0,side*Math.PI/2),z=(side%2?span:run)*.5,wide=side%2?run:span;
  const n=Math.max(2,Math.round(wide/(full?3.17:4.69))),bay=wide/n;
  const H=h-base-.593;
  for(let i=0;i<n;i++){
   const x=bay*(i+.5)-wide*.5;
   if(fort){
    q.panel(x,base+H*.541,z,bay,H*1.224,'paper',snow);
    if(i%2===0||n<4)q.panel(x,base+H*.501,z+.033,1.064,1.143,'grille');
   }else{
    const window=tea?i%2?'lattice':'shoji':pale&&i%3===0?'lattice':i%4===3?'door':'shoji';
    q.quad([x-bay/2,base,z],[x+bay/2,base,z],[x+bay/2,base+H,z],[x-bay/2,base+H,z],
     window==='door'?'#c49153':pale?'#eee5cc':'#e3c499',window,.898,.617);
    if(full){
     q.box(x-bay*.5,base+H*.49,z+.051,.156,H+.083,.187,cedar);
     q.panel(x,h-.608,z+.104,bay,.682,'bracket','#8b7254');
    }
   }
  }
  q.box(0,h-.244,z,wide+.16,.421,.368,smoke);
  if(full&&!fort){
   q.box(0,h-.941,z+.09,wide+.049,.172,.176,charcoal);
   q.box(0,base+.316,z+.162,wide,.094,.102,cedar);
  }
 }
 roof(p,w,d,h+.169,d*(fort?.38:tea?.368:.31),full,tea?'shingle':'tile');
}
function room(parts,plan,grade,id,full,h,kind,angle=axis){
 const {x,z,w,d}=plan.plots.get(id);
 const p=frame(parts,x,grade(x,z),z,angle);
 mansion(p,w*.978,d*.972,h,full,kind);
}

// The six connected Ninomaru halls step back diagonally. Keep the
// ceremonial porch and the broad mirrored gables legible across the court.
export function ninomaru(parts,plan,grade,full){
 room(parts,plan,grade,370314436,full,6.316,'timber');
 room(parts,plan,grade,368703891,false,5.713,'timber');
 room(parts,plan,grade,370314430,full,6.116,'timber');
 const {x,z}=plan.plots.get(370314433),p=frame(parts,x,grade(x,z),z,axis);
 stone(p,12.154,10.84,.36);
 for(let j=0;j<3;j++)p.box(0,.046+j*.121,5.982-.27*j,7.014,.124,.281,ash);
 p.box(0,2.968,-3.692,11.76,5.411,3.626,charcoal);
 for(let j=-2;j<=2;j++)p.panel(j*2.25,2.613,-1.864,2.212,4.314,'door','#b68f66');
 p.panel(0,4.227,-1.81,2.719,1.049,'hall');
 for(const s of [-1,1]){
  for(const v of [-3.691,0,4.131]){
   p.beam([s*4.661,.29,v],[s*4.661,6.423,v],.392,'#372821',full?8:5);
   p.box(s*4.661,.421,v,.88,.637,.852,ash);
   p.box(s*4.661,5.117,v,1.06,.311,1.186,smoke);
   p.box(s*4.661,5.661,v,1.429,.326,1.451,cedar);
   if(full)p.beam([s*4.661,1.453,v],[s*4.661,1.571,v],.414,'#e2b254',8);
  }
  p.box(4.661*s,5.466,.319,.377,.462,10.882,smoke);
 }
 p.box(0,5.753,4.281,11.439,.912,.551,smoke);
 p.panel(0,5.747,4.586,7.893,.957,'cranes');
 roof(frame(p,0,0,-1.63,Math.PI*.5),15.972,14.316,6.418,5.72,full,'gable');
 karahafu(frame(p,0,0,6.272,0),10.98,5.116,6.568,2.327,full);
}
export function shoin(parts,plan,grade,full){
 room(parts,plan,grade,370314425,false,4.117,'timber');
 room(parts,plan,grade,370314437,full,5.757,'timber');
 room(parts,plan,grade,368703894,full,5.296,'timber');
 const link=frame(parts,-2120.66,grade(-2120.66,-5219.19),-5219.19,axis);
 link.box(0,1.889,0,5.19,3.917,13.706,plaster);
 roof(frame(link,0,0,0,Math.PI/2),14.284,7.188,3.921,2.758,false,'gable');
}
export function honmaru(parts,plan,grade,full){
 for(const [id,h]of [[370314432,5.12],[99019176,6.217],[370314428,4.527],[373569636,4.603]])room(parts,plan,grade,id,false,h,'white');
 const {x,z}=plan.plots.get(368703912),p=frame(parts,x,grade(x,z),z,axis);
 mansion(p,32.112,21.321,5.428,full,'white');
 mansion(frame(p,1.971,5.269,-1.463,0),24.696,14.376,3.899,full,'white');
 const q=frame(parts,-2301.834,grade(-2301.834,-5248.815),-5248.815,-Math.PI/2+axis);
 q.box(0,.327,0,8.087,.934,6.129,ash);
 for(const s of [-1,1]){
  q.box(3.151*s,2.758,2.014,.318,4.337,.341,charcoal);
  q.box(3.151*s,3.984,.223,.403,.286,6.958,cedar);
 }
 q.box(0,4.139,2.111,7.703,.499,.316,smoke);
 q.panel(0,3.814,2.314,2.714,.982,'amida');
 roof(q,9.637,8.288,4.622,3.524,full);
}
export function teahouses(parts,plan,grade,full){
 room(parts,plan,grade,99404069,full,3.447,'tea');
 room(parts,plan,grade,99404072,full,3.314,'tea');
 const t=frame(parts,-2224.816,grade(-2224.816,-5328.569),-5328.569,axis);
 for(const u of [-1.124,1.124])t.box(u,1.101,0,.22,2.564,.179,charcoal);
 t.panel(0,1.581,.144,2.582,.813,'frieze');
 partition(parts,plan,grade,99404109,axis,full);
}
export function turret(parts,plan,grade,west,full){
 const a=plan.plots.get(west?99019157:99404104),p=frame(parts,a.x,grade(a.x,a.z),a.z,axis);
 const w=west?10.671:14.437,d=west?12.091:12.694;
 stone(frame(p,0,-.593,0,0),w,d,2.926);
 mansion(frame(p,0,2.016,0,0),w+1.791,d+1.582,4.219,full,'tower');
 mansion(frame(p,0,6.414,0,0),w*.712+1.52,d*.691+1.526,3.755,full,'tower');
 for(const yaw of [0,west?-Math.PI/2:Math.PI/2]){
  const q=frame(p,0,0,0,yaw);
  if(west)karahafu(frame(q,0,0,6.999,0),5.846,3.317,6.183,1.718,full,false);
  else{
   const a=yaw?7.974:7.001;
   q.tri([-2.96,6.297,a],[2.96,6.297,a],[0,8.244,a],snow);
   for(const s of [-1,1])q.beam([s*3.216,6.116,a],[0,8.274,a],.171,'#424642',5);
  }
 }
}

export function serviceHalls(parts,plan,grade,ids){
 for(const id of ids){
  const {x,z,w,d}=plan.plots.get(id),side=w<d;
  const p=frame(parts,x,grade(x,z),z,axis+(side?-Math.PI/2:0));
  const half=Math.min(w,d)*.425,span=Math.max(w,d)*.937;
  const h=Math.min(5.128,2.533+span*.067);
  p.box(0,h*.436,0,span*.926,h*1.179,half*1.881,snow);
  p.box(0,.072,0,span*.94,.747,half*1.929,'#716960');
  for(let i=0,n=Math.round(span/4.012);i<n;i++){
   const u=span*.906*((i+.5)/n-.5);
   p.panel(u,h*.512,half*.949,span*.819/n,h*.823,id===99019133?'shoji':i%4?'lattice':'door','#c7b8a2');
   p.box(u-span*.438/n,h*.482,half*.962,.142,h,.136,cedar);
  }
  roof(p,span+1.128,half*2.49,h,half*.84,false,'gable');
 }
}
export function courtWalls(parts,plan,grade){
 for(const id of [817810853,817810855]){
  const line=plan.plots.get(id).outline;
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z),n=Math.ceil(l/5.153);
   const at=(k,h,w)=>{
    const a=x+k*(u-x)/n+w*(v-z)/l,b=z+k*(v-z)/n-w*(u-x)/l;
    return [a,grade(a,b)+h,b];
   };
   for(let j=0;j<n;j++){
    const a=(h,w=0)=>at(j,h,w),b=(h,w=0)=>at(j+1,h,w);
    parts.quad(a(-.119),b(-.119),b(.614),a(.614),'#bebbac','ashlar');
    parts.quad(a(.591),b(.591),b(2.113),a(2.113),plaster,'paper',.919,.706);
    for(const s of [-1,1]){
     parts.quad(a(2.107,s*.497),b(2.107,s*.497),b(2.379),a(2.379),'#d4d3cb','kawara');
     parts.quad(a(1.931,s*.497),b(1.931,s*.497),b(2.107,s*.497),a(2.107,s*.497),'#d4d3cb','endTiles');
    }
   }
  }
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

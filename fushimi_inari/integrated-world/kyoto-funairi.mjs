import * as THREE from 'three';
import {takasePlan} from './kyoto-takase-access.mjs';
import {canalY} from './kyoto-takase-channel.mjs';

// Ichi-no-Funairi, the surviving turning basin west of Kiyamachi.
// https://www2.city.kyoto.lg.jp/somu/rekishi/fm/nenpyou/htmlsheet/toshi22.html
// https://www.kyoto-kawaramachi.or.jp/history/ichinofunairi/
export function landingPaving(source){
 const {west,inlet,stop,tunnel}=takasePlan(source);
 // Cut the recess only once in the west block. Tessellating these
 // triangles on the GSI grid keeps the long bank flush with the shops.
 const outline=[[west(-4995),-4995],...inlet,[west(stop),stop],[-329,stop],[-329,-4995]];
 const ring=outline.map(([x,z])=>new THREE.Vector2(x,z));
 const faces=THREE.ShapeUtils.triangulateShape(ring,[]).map(ids=>ids.map(i=>outline[i]));
 const fill=(paint,z,v)=>paint([[-233,z],[-175,z],[-175,v],[-233,v]],-.027,0xb7b2a3);
 return (paint,{left,right,top,bottom})=>{
  if(left> -225||right<=-225)return;
  if(top<=stop&&bottom>stop){
   for(const triangle of faces)paint(triangle,-.029,0xb7b2a3);
   fill(paint,stop-26,stop);
  }
  if(top<=tunnel[0]&&bottom>tunnel[0])fill(paint,...tunnel);
 };
}

const dark='#4a3024',pine='#bd844c',hull='#87502a',fibre='#d8b57c',iron='#363a35';

function cargo(p,x,y,z){
 const r=.326;
 p.beam([x,y,z],[x,y+.729,z],r,'#c9a060',12,true);
 for(const a of [.084,.219,.556,.686]){
  p.beam([x,y+a,z],[x,y+a+.024,z],r+.014,dark,12);
 }
 for(const s of [-1,1]){
  const end=i=>[x+s*.155,y+.745,z+i*.284];
  p.beam(end(1),end(-1),.023,fibre,4);
  for(const k of [-1,1])p.beam([x+s*.155,y+.019,z+k*.288],end(k),.021,fibre,4);
 }
 p.box(x+.318,y+.397,z,.024,.276,.203,'#fff7da');
 for(let i=0;i<3;i++)p.box(x+.335,y+.391+(i-1)*.058,z,.013,.034,.099-i*.013,iron);
}

// Flat-bottom cargo boat at the canal edge. Build it into the dock
// batch, including the moorings, cargo bands, barge poles and rudder.
function takasebune(p,plan,ground){
 const centre=-5026.88,x=plan.axis(centre)+.135,y=canalY(plan,centre,ground);
 const station=[[-6.33,.402,1.04],[-5.091,.921,.59],[-3.73,1.044,.44],[-1.67,1.145,.38],
  [2.737,1.132,.38],[4.711,.946,.528],[5.711,.762,.782]];
 function pt(i,s,h=0){
  const [z,r,b]=station[i];
  return [x+s*r,y+b+h,z+centre];
 }
 for(let j=1;j<station.length;j++){
  const a=j-1;
  p.quad(pt(j,-.93,-.217),pt(j,.93,-.217),pt(a,.93,-.217),pt(a,-.93,-.217),pine,'grit');
  for(const s of [1,-1]){
   p.quad(pt(a,s*.8,-1.12),pt(j,s*.8,-1.12),pt(j,s),pt(a,s),hull,'grit',.28,1);
   for(const k of [0,-.128,-.267]){
    const side=i=>pt(i,s*(1+k*.062),k);
    p.beam(side(a),side(j),k?.014:.052,k?dark:fibre,5);
   }
  }
  if(j===station.length-1)continue;
  p.beam(pt(j,-.986,.021),pt(j,.986,.021),.061,pine,4);
  for(const s of [-1,1])p.beam(pt(j,.784*s,-.219),pt(j,.97*s),.044,dark,4);
 }
 for(const i of [0,station.length-1]){
  p.quad(pt(i,-1),pt(i,1),pt(i,.78,-1.15),pt(i,-.78,-1.15),pine);
  p.beam(pt(i,-1,.061),pt(i,1,.061),.081,dark,4,true);
  const a=pt(i,.75,.063),z=a[2]+(i?1:-1)*.823,u=plan.east(z)+.098,h=ground(u,z);
  const knot=[u,h+.219,z],c=[(u+a[0])*.5,(knot[1]+a[1])*.5-.11,(z+a[2])*.5];
  p.beam(a,c,.017,fibre,5);p.beam(c,knot,.017,fibre,5);p.beam([u,h,z],[u,h+.29,z],.078,iron,6,true);
 }
 for(const s of [-1,1])for(let j=0;j<4;j++)cargo(p,x+s*.409,y+.177,centre-1.16+.793*j);
 for(let k=0;k<6;k++){
  const d=x-.461+.17*k;
  p.beam([d,y+.34,centre+2.184],[d,y+.72,centre+5.08],.084,k%2?pine:fibre,6,true);
 }
 p.beam([x-.83,y+.68,centre+4.413],[x-.462,y+1.037,centre-4.723],.049,pine,7,true);
 p.beam([x+.878,y+.39,centre+2.57],[x+.67,y+1.918,centre+3.821],.054,dark,5,true);
 p.box(x+.281,y+1.645,centre+3.734,.051,1.369,.632,'#5d3f29',.174);
 p.panel(x+.318,y+1.637,centre+3.73,.598,1.312,'marker','#fff4c2',1.744);
}

function harbor(p,plan,ground){
 const {inlet}=plan;
 for(let i=1;i<inlet.length;i++){
  const [x,z]=inlet[i-1],[u,v]=inlet[i],d=Math.hypot(x-u,z-v);
  const dx=(u-x)/d,dz=(v-z)/d;
  const at=(s,h)=>[x+s*dx,ground(x+s*dx,z+s*dz)+h,z+s*dz];
  const n=Math.ceil(d/2.611);
  for(let j=0;j<n;j++){
   const a=j*d/n,b=(j+1)*d/n;
   p.quad(at(a,-1.981),at(b,-1.981),at(b,.006),at(a,.006),'#b1aa91','masonry',.34,.88);
   p.beam(at(a,.046),at(b,.046),.119,'#9d9684',4,true);
   if(d>5)p.beam(at(a,.02),at(a,.814),.045,iron,5);
  }
  if(d>5)for(const h of [.38,.8])p.beam(at(0,h),at(d,h),.042,iron,4);
 }
 for(let j=0;j<9;j++){
  const x=-218.014-j*4.235,z=-5021.04,y=ground(x,z);
  p.box(x,y-.057,z,4.215,.257,1.32,'#725038');
  for(let k=0;k<3;k++){
   const u=x+(k-1)*1.405;
   p.beam([u,y-1.248,z-.471],[u,y+.723,z-.471],.059,dark,5);
   p.panel(u,y+1.613,z+.641,1.396,2.522,'sash','#d3c4a3',Math.PI);
  }
  for(const h of [.315,.693])p.box(x,y+h,z-.51,4.18,.066,.057,pine);
  p.box(x,y+2.847,z,4.234,.212,2.216,'#4f4b48');
 }
}

export function drawLanding(p,plan,ground){
 harbor(p,plan,ground);
 takasebune(p,plan,ground);
 const x=-201.619,z=-5022.396,y=ground(x,z);
 p.box(x,y+.21,z,.569,.431,.757,'#7b796c');
 p.box(x,y+1.24,z,.379,1.959,.44,'#8a8580');
 p.panel(x+.194,y+1.328,z,.399,1.66,'marker','#e2dfcf',Math.PI/2);
 for(const [a,b]of [[-202.19,-5033.01],[-201.87,-5035.51]]){
  const h=ground(a,b);
  p.box(a,h+1.29,b,.099,.847,1.321,dark);
  p.panel(a+.055,h+1.294,b,1.242,.775,'guide','#fcf0da',Math.PI/2);
  for(const s of [-1,1])p.box(a,h+.442,b+s*.48,.082,1.042,.082,dark);
 }
 for(const z of [plan.stop,...plan.tunnel]){
  const x=plan.axis(z),h=ground(x,z);
  p.box(x,h-.67,z,5.2,1.041,.315,'#1e221e');
  p.box(x,h-.12,z,5.55,.333,.43,'#99998b');
  p.box(x,h+.052,z,5.63,.138,.49,'#b6b2a5');
  for(const s of [-2.22,0,2.22])p.box(x+s,h+.509,z,.128,.853,.107,iron);
  for(const k of [.31,.59,.91])p.box(x,h+k,z,4.613,.069,.064,iron);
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

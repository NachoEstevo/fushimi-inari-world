// Local u runs along the frontage. Positive v points out to the pavement.
// Keep woodwork open at the wall and turn fixture faces toward the player.
export function shopFrame(p,{x,z,a},y){
 const sin=Math.sin(a),cos=Math.cos(a);
 const pt=(u,h,v)=>[x+cos*u+sin*v,y+h,z+cos*v-sin*u];
 const box=(u,h,v,b,l,d,c)=>p.box(...pt(u,h,v),b,l,d,c,a);
 const panel=(u,h,v,b,l,key,tint='#fff')=>p.panel(...pt(u,h,v),b,l,key,tint,a);
 const shaft=(a,b,r,c,n=5)=>p.beam(pt(...a),pt(...b),r,c,n);
 const face=(u,h,v,w,t,c,key='paper',lo=.81,hi=1)=>{
  const l=u-w/2,r=u+w/2,b=h-t/2,f=h+t/2;
  p.quad(pt(l,b,v),pt(r,b,v),pt(r,f,v),pt(l,f,v),c,key,lo,hi);
 };
 const shelf=(u,h,v,w,d,c,key='room',near=1,far=.58)=>{
  const l=u-w/2,r=u+w/2,b=v+d/2,f=v-d/2;
  p.quad(pt(l,h,b),pt(r,h,b),pt(r,h,f),pt(l,h,f),c,key,near,far);
 };
 const jamb=(u,h,v,t,d,c,key='room')=>{
  const b=h-t/2,f=h+t/2;
  p.quad(pt(u,b,v+d/2),pt(u,b,v-d/2),pt(u,f,v-d/2),pt(u,f,v+d/2),c,key,.67,1);
 };
 return {p,pt,box,panel,face,shaft,shelf,jamb};
}

// A short lathed profile for ceramics, tins, paper lanterns and trays.
// Open bases sit on existing shelves. Per-facet shading suggests lacquer.
export function vessel({p,pt},x,y,z,rings,cap,n=8){
 const points=[],feet=[];
 // A small ambient contact under objects resting on trays and shelves.
 const foot=rings[0][0]===0?rings[0][1]:0;
 for(let j=0;j<n;j++){
  const t=(j+.5)*2*Math.PI/n,dx=Math.sin(t),dz=Math.cos(t);
  points.push(rings.map(([h,r])=>pt(x+r*dx,y+h,z+r*dz)));
  if(foot)feet.push(pt(x+dx*foot*1.36,y+.002,z+dz*foot*1.15));
 }
 for(let j=1;j<feet.length-1;j++)p.tri(feet[0],feet[j],feet[j+1],'#493021');
 const last=rings.at(-1),r=last[1],center=pt(x,y+last[0],z);
 for(let j=0;j<n;j++){
  const a=points[j],b=points[(j+1)%n],shine=j===0||j===n-2;
  for(let i=1;i<rings.length;i++)p.quad(a[i-1],b[i-1],b[i],a[i],rings[i][2],rings[i][3]??'room',shine?.9:.68,shine?1.12:.98);
  if(cap==='broth')p.tri(center,a.at(-1),b.at(-1),'#fff','broth',{x:center[0]-r,z:center[2]-r,size:2*r});
  else if(cap)p.tri(center,a.at(-1),b.at(-1),cap,'room');
 }
}

export function lantern(frame,u,h,v,red=true,sides=8){
 const paper=red?'#d7472a':'#ffda8b',iron='#30231b';
 const edge=[[-.3,.091],[-.259,.091,iron]],cap=[[.25,.091,paper,'lamp'],[.28,.091,iron]];
 if(sides===6)vessel(frame,u,h,v,[...edge,[-.153,.17,paper,'lamp'],[.128,.17,paper,'lamp'],...cap],iron,sides);
 else vessel(frame,u,h,v,[...edge,[-.218,.142,paper,'lamp'],
  [-.147,.169,paper,'lamp'],[.136,.169,paper,'lamp'],[.217,.142,paper,'lamp'],
  ...cap],iron,sides);
 frame.panel(u,h,v+.162,red?.193:.132,red?.193:.252,red?'round':'leaf');
}

export function teaSet(frame,u,h,v){
 const clay='#53372b',ivory='#ebe5c9';
 vessel(frame,u,h,v,[[0,.059],[.058,.098,clay],[.118,.084,clay],[.125,.058,'#d1a565'],
  [.137,.062,clay],[.15,.025,clay],[.167,.017,'#8b5c33']],clay,10);
 frame.shaft([u+.061,h+.077,v],[u+.168,h+.147,v],.025,clay,7);
 frame.shaft([u-.078,h+.067,v],[u-.192,h+.089,v+.086],.019,clay,7);
 for(const d of [-1,1]){
  vessel(frame,u+d*.236,h,v+.046,[[0,.03],[.028,.05,ivory],[.076,.056,ivory],
   [.079,.049,'#b59365'],[.067,.047,ivory]],d>0?'#99ad46':'#b27125');
 }
}

export function noodleBowl(frame,u,h,v){
 const ceramic='#faf0d9';
 vessel(frame,u,h,v,[[0,.061],[.025,.067,ceramic],[.082,.12,ceramic],
  [.119,.142,'#aa311e'],[.132,.143,ceramic],[.132,.135,'#d5933b'],[.118,.132,ceramic]],'broth',12);
 // The yolk and scallions should still be visible over the bowl's rim
 // when looking straight ahead from the stall's standing height.
 vessel(frame,u-.071,h+.108,v+.023,[[-.008,.022],[.034,.037,ceramic],[.036,.022,ceramic],[.039,.02,'#fd9419']],'#ffad29',8);
 for(let i=0;i<9;i++){
  const x=u+.028+Math.sin(i*2.3)*.028,z=v+Math.cos(i*3.5)*.027;
  frame.shaft([x,h+.119,z],[x+.019*Math.sin(i),h+.144+(i%3)*.011,z+.014],.007,i%2?'#83b934':'#538331',3);
 }
 for(const d of [-1,1])frame.shaft([u+.139,h+.009,v-.116+d*.013],[u+.165,h+.009,v+.127+d*.01],.0055,'#d59f55',4);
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

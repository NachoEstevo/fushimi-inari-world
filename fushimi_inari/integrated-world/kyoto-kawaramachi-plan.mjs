// West to east along OSM footways 465066447 / 465069406, then
// 465066445 / 162038411 and the four short returns at Kiyamachi.
// The diagonal corners are receded for the broad Kawaramachi crossing.
const lines=[
 [-1,[[-539.151,-4080.089],[-528.991,-4080.46],[-507.298,-4081.05],[-499.753,-4081.306],
  [-443.468,-4083.366],[-417.825,-4084.312],[-351.368,-4086.75],[-341.343,-4087.195],
  [-335.577,-4087.462],[-319.367,-4103.849],[-319.276,-4109.381],[-319.237,-4113.82]]],
 [1,[[-539.151,-4061.214],[-536.316,-4061.291],[-528.498,-4061.503],[-524.11,-4061.937],
  [-506.55,-4061.959],[-340.804,-4068.059],[-334.775,-4068.282],[-330.779,-4064.386],
  [-317.415,-4051.328],[-317.424,-4049.035],[-317.448,-4044.53]]],
 [-1,[[-294.592,-4113.82],[-294.463,-4109.37],[-294.399,-4108.023],[-294.216,-4103.86],
  [-279.666,-4088.42],[-273.025,-4088.62],[-208.995,-4089.989],[-205.683,-4090.056],
  [-202.025,-4090.101],[-200.547,-4090.112],[-199.106,-4090.446],[-197.774,-4091.091],[-196.606,-4091.993]]],
 [1,[[-293.559,-4044.53],[-293.605,-4049.024],[-293.569,-4052.898],[-278.243,-4068.905],
  [-271.985,-4069.106],[-208.94,-4071.154],[-205.2,-4071.277],[-202.089,-4071.332],
  [-199.863,-4071.355],[-197.938,-4070.865],[-196.606,-4069.495]]],
 [-1,[[-189.847,-4092.049],[-188.223,-4092.06],[-187.064,-4091.392],[-183.342,-4091.392],
  [-153.8,-4091.693]]],
 [1,[[-190.075,-4069.495],[-188.341,-4070.865],[-185.933,-4071.967],[-183.333,-4072.134],
  [-155.3,-4072.608]]]
];

// Miter each curb corner once. The road, the bus stops, rain cover,
// architecture and walk surface all reference these same edges.
export const curbWidth=2.32;
export const westCurbs=lines.map(([side,line])=>{
 const segments=line.slice(1).map(([u,v],i)=>{
  const [x,z]=line[i],length=Math.hypot(u-x,v-z);
  return {x,z,u,v,length,dx:(u-x)/length,dz:(v-z)/length};
 });
 const normals=line.map((_,i)=>{
  const a=segments[i-1]??segments[0],b=segments[i]??segments.at(-1);
  const k=side/(1+a.dx*b.dx+a.dz*b.dz);
  return [k*(a.dz+b.dz),-k*(a.dx+b.dx)];
 });
 const edge=offset=>line.map(([x,z],i)=>[x+normals[i][0]*offset,z+normals[i][1]*offset]);
 const points=edge(curbWidth);
 return {side,line,segments,edge,points};
});

const pavement=westCurbs.flatMap(({segments,side})=>segments.map(q=>({...q,side,
 l:Math.min(q.x,q.u)-3,r:Math.max(q.x,q.u)+3,b:Math.min(q.z,q.v)-3,t:Math.max(q.z,q.v)+3})));

export function kawaramachiLevel(x,z,ground){
 if(x< -542||x> -151||z< -4117||z> -4041)return;
 for(const q of pavement){
  if(x<q.l||x>q.r||z<q.b||z>q.t)continue;
  const u=x-q.x,v=z-q.z,t=q.dx*u+q.dz*v;
  if(t<-.03||t>q.length+.03)continue;
  const d=q.side*(u*q.dz-v*q.dx);
  if(d>curbWidth-.015||d< -2.19)continue;
  return ground(x,z)+.09+.061*Math.min(1,(curbWidth-d)/.29);
 }
}


// OSM 205749054 and the Kanja-den approach use their own open gates.
// The station canopy in PLATEAU (-449.5) spans the former bus stop lane,
// now part of the sidewalk. Its supports and roof are drawn separately.
export function replacesKawaramachi(x,z){
 return x===-449.5&&z===-4079.49||x===-482.95&&z===-4056.29||
  x===-514.34&&z===-4055.92||x===-506.74&&z===-4055.81;
}

export function walkZ(x,s){
 const {line}=westCurbs[(s>0?1:0)+(x> -190?4:x> -306?2:0)];
 for(let i=1;i<line.length;i++){
  const [a,z]=line[i-1],[b,v]=line[i];
  if(b>=x&&x>=a)return z+(v-z)*(x-a)/(b-a);
 }
}

// Keep the stepped LOD2 roof above the 9.59 m podium. Match the
// front edge of the retail facade and the public diagonal crossing.
// The sides of the building and vertices in the rear retain their
// original footprint. The hand-built corners have independent setbacks.
export function fitKawaramachi(row){
 const {x,z,p,r}=row;
 if(x< -547||x> -151||z< -4129||z> -4014)return row;
 if(x===-263.03&&z===-4037.8){
  const scale=(u,v)=>Math.max(0,Math.min(1,(-248-u)/21,(-4025-v)/24));
  const move=(u,v)=>{const k=scale(u,v);return [u+k,v+k*.97];};
  return {...row,p:p.map(([u,v])=>move(u,v)),r:r?.map((a,i)=>i%3===1?a:
   i%3===0?move(a,r[i+2])[0]:move(r[i-2],a)[1])};
 }
 // The survey closes off the side entry to the east ticket gate.
 // Move only the near edge of Koto Cross inside the sidewalk.
 if(x===-277.08&&z===-4102.68){
  const inset=u=>u+Math.max(0,(-286-u)*.194);
  return {...row,p:p.map(([u,v])=>[inset(u),v]),r:r?.map((a,i)=>i%3===0?inset(a):a)};
 }
 if(x> -351&&x< -264||x> -212&&x< -187)return row;
 const s=z< -4075?-1:1;
 const dist=(u,v)=>{const path=walkZ(u,s);return path===undefined?Infinity:s*(v-path);};
 let nearest=Infinity;
 for(const [u,v]of p)nearest=Math.min(nearest,dist(u,v));
 if(!(nearest>=.69&&nearest<2.46))return row;
 const fit=(u,v)=>v+s*(2.46-nearest)*Math.max(0,1-(dist(u,v)-nearest)/4.731);
 const q={...row,p:p.map(([u,v])=>[u,fit(u,v)])};
 if(r)q.r=r.map((n,i)=>i%3===2?fit(r[i-2],n):n);
 return q;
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

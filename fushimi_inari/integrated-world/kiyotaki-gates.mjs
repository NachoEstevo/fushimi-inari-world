import {turnedBands} from './peak-worship.mjs';

// Brush strokes on front faces only. The downhill view reads right to
// left. There is no evidence for individual back-of-post dedications.
const offer=[[1,1.1,3.6,1.1,6.3,1.1,9,1.1],[1.4,2.65,4,2.65,6.41,2.65,8.65,2.65],[.2,4.2,2.5,4.2,5,4.2,7.5,4.2,9.8,4.2],[5,0,4.5,2.7,3,5,.2,6.5],
 [6,3.3,7.5,5,9.82,6.32],[3.07,6.15,7.08,6.15],[2.11,7.97,5,7.97,8,7.97],[5,4.89,5,10]];
const dedicate=[[2.96,.14,.71,2.66,2.12,3.84],[4,1.8,.64,5.34,4.18,4.8],[3.64,3.98,4.46,5.87],
 [2.64,5.19,2.64,9.94],[1.26,6.2,.3,9.11],[3.58,6.29,4.42,8.45],
 [5.13,9.92,5.13,2.53,9.54,2.53,9.54,9.5,8.04,9.58],[7.31,.14,7.31,3.5,6.95,5.47,5.34,7.22],[7.15,4.8,9.04,7.02]];
const markerText=[
 [[.5,.3,2.6,1.66],[.12,3.57,1.93,4.69],[.43,9.42,2.53,6.61],[3.64,1.1,9.7,1.1],[4,2.58,9.43,2.58],
  [3.38,4.04,10,4.04],[6.65,0,6.65,4.04],[4.42,9.97,4.42,5.25,9,5.25,9,9.79,7.81,9.79],[4.4,6.7,9,6.7],[4.4,8.12,9,8.12]],
 [[.49,8,.49,1.11,3.9,1.11,3.9,7.71],[.49,4.2,3.9,4.2],[.49,7.05,3.9,7.05],
  [4,9.8,5.41,7.46,5.51,.56,9.42,.56,9.42,9.57,7.87,9.57],[5.36,3.3,9.32,3.3],[5.36,6.06,9.32,6.06]],
 [[.28,3.6,2.9,2.09,5.02,.26,7.19,2.18,9.78,3.39],[2.49,3.53,7.54,3.53],[5.01,2.27,5.01,5.36],
  [.56,5.4,9.49,5.4],[2.4,9.89,2.4,6.86,7.64,6.86,7.64,9.86],[2.4,9.42,7.64,9.42]],
 [[.51,5.16,2.52,3.28,3.67,3.34,6.24,5.59,9.66,7.31]],[[.61,4.87,9.54,4.87]],
 [[.39,1.54,9.67,1.54],[5.35,1.5,5.35,9.16,3.73,9.35]]
];
function brush(face,glyph,at,weight,color){
 for(const line of glyph)for(let i=2;i<line.length;i+=2){
  const a=line[i-2],b=line[i-1],c=line[i],d=line[i+1];
  const k=weight/Math.hypot(c-a,d-b),u=(d-b)*k,v=(a-c)*k;
  face([at(a-u,b-v),at(a+u,b+v),at(c+u,d+v),at(c-u,d-v)],color);
 }
}

export function seimeishaStone({face},features,floor,colliders){
 const marker=features.pois?.find(p=>p.id==='node/11795419438');
 if(marker?.tags?.name!=='清明舎へ一丁'||marker.tags.material!=='stone')return null;
 const [x,,z]=marker.point;
 if(Math.hypot(x-1050.848,z+322.559)>.014)return null;
 const cs=Math.cos(2.23),sn=Math.sin(2.23);
 const at=(u,y,v)=>[x+u*cs-v*sn,y,z+u*sn+v*cs];
 const section=(y,r)=>[[-r,-r],[-r,r],[r,r],[r,-r]].map(([u,v])=>at(u,y,v));
 const heights=section(0,.126).map(([a,,b])=>floor(a,b));
 if(!heights.every(Number.isFinite))return null;
 const y=Math.max(...heights),bottom=Math.min(...heights)-.082;
 const rings=[[bottom,.126],[y+1.03,.117],[y+1.046,.12],[y+1.121,.119],[y+1.157,0]];
 for(let j=1;j<rings.length;j++){
  const a=section(...rings[j-1]),b=section(...rings[j]);
  for(let i=0;i<4;i++){
   const t=(i+1)%4;
   const corners=[a[i],a[t],b[t]];
   if(rings[j][1])corners.push(b[i]);
   face(corners,[0xb1ab8b,0x74663b,0x9d987c,0xb7af91][j-1],i%2?1:.86);
  }
 }
 const ink=(h,a)=>at((a-5)*.016,h,.127-.0075*(h-y));
 for(const [j,glyph]of markerText.entries())brush(face,glyph,(a,b)=>ink(y+.967-j*.154-b*.0137,a),.307,0x653f30);
 brush(face,[[9,5,1,5,2.34,1.2],[1,5,2.34,8.8]],(a,b)=>ink(y+1.068-b*.006,a),.43,0x83511f);
 colliders.push({type:'cylinder',args:[x,z,.163,bottom,y+1.157,'kiyotaki_stone']});
 return {id:marker.id,text:marker.tags.name,bottom};
}

// Called at a station along the mapped footpath. The red gates follow
// the bend in the north branch. The ritual entrance uses the same gate
// profile in stone, with a framed tablet and irregular moss instead.
export function kiyotakiGate({face},s,t,floor,colliders,index){
 const stone=index===-1,first=index===0;
 const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz),cs=-dz/len,sn=dx/len;
 const x=s.a[0]+t*dx,z=s.a[2]+t*dz,y=s.ya+t*(s.yb-s.ya);
 const at=(u,h,v)=>[x+u*cs-v*sn,y+h,z+u*sn+v*cs];
 const radius=stone?.136:first?.134:.114,half=first?1.199:stone?1.088:1.037;
 const h=stone?2.68:first?3.08:2.942+.04*Math.sin(index*1.8);
 const color=stone?0x8d8a71:[0xeb612c,0xde5128,0xe46736,0xc44823,0xe75c2d,0xe06c34,0xcf4a22][index];
 const roof=stone?0x7b8060:0x272728,lintel=h-.668,feet=[];
 for(const sign of [-1,1]){
  const u=sign*half;
  const [a,,b]=at(u,0,0),r=radius*1.534;
  const heights=Array.from({length:12},(_,i)=>floor(a+r*Math.sin(i*Math.PI/6),b+r*Math.cos(i*Math.PI/6)));
  const bottom=Math.min(...heights)-.112,head=Math.max(y+.058,Math.max(...heights)+.036);
  const bands=[[bottom,r,0x817d6c],[head-.046,r,0xa49f8b],[head,r*.907,0x8e8d78],[head,radius*1.18,stone?color:0x2b2729]];
  if(!stone)bands.push([head+.41,radius*1.14,0x393536],[head+.438,radius*1.18,0x1f1e22],[head+.459,radius*1.18,color]);
  bands.push([head+(stone?.015:.46),radius,color],[y+h-.151,radius*.926,roof],[y+h-.142,radius*1.12,roof],[y+h-.084,radius*1.12]);
  turnedBands(face,a,b,bands,12);
  colliders.push({type:'cylinder',args:[a,b,r,bottom,y+h,'kiyotaki_torii']});
  feet.push([a,b,bottom,r]);
  if(!stone){
   const glyph=sign===1?offer:dedicate;
   brush(face,glyph,(a,b)=>{
    const angle=(a-5)*.142;
    return at(u+radius*.964*Math.sin(angle),lintel+.166-b*.0152,radius*.965*Math.cos(angle));
   },.535,0x261d19);
  }
 }
 const beam=(l,r,y0,y1,depth,height,tint,ends=3,z0=0)=>{
  const side=(u,v)=>[at(u,v,z0-depth),at(u,v,z0+depth),at(u,v+height,z0+depth),at(u,v+height,z0-depth)];
  const a=side(l,y0),b=side(r,y1);
  for(let k=0;k<4;k++){
   const j=(k+1)%4;
   face([a[k],b[k],b[j],a[j]],tint,k===0?.52:1);
  }
  if(ends&1)face(a,tint,.82);
  if(ends&2)face(b,tint,.82);
 };
 beam(-half*1.48,half*1.48,lintel,lintel,.067,.184,color);
 beam(-.091,.091,lintel+.18,lintel+.18,.058,.357,color);
 const length=half*1.816,curve=u=>h-.183+.132*(u/length)**4;
 for(let j=0;j<8;j++){
  const a=length*(j-4)/4,b=length*(j-3)/4,mask=j===0?1:j===7?2:0;
  beam(a,b,curve(a),curve(b),.124,.128,color,mask);
  beam(a,b,curve(a)+.128,curve(b)+.128,.161,.091,roof,mask);
  beam(a,b,curve(a)+.219,curve(b)+.219,.174,.019,stone?0x737e41:0x696d61,mask);
 }
 if(stone){
  beam(-.178,.178,lintel+.168,lintel+.168,.028,.61,0x554c38,3,.187);
  beam(-.134,.134,lintel+.207,lintel+.207,.012,.517,0x77634b,3,.223);
  for(const sign of [-1,1])for(let k=0;k<5;k++){
   const u=sign*(.568+.021*k);
   const low=curve(u)-.197-.144*Math.sin(3.92*k);
   beam(u,u+.016,low,low,.014,curve(u)+.238-low,0x585d36,3,.186);
  }
 }else for(const sign of [-1,1]){
  for(const v of [-1,1]){
   const end=sign*(half+.209*v);
   beam(end-.075,end+.075,lintel+.186,lintel+.186,.052,.052,0xb74723);
  }
 }
 return {x,z,feet,stone,headroom:lintel};
}

// The watch station's vertical board in the April 2024 walk reads
// 伏見稲荷大社清瀧勤番所. Keep it in the same batch as the siding.
export function kiyotakiNameboard(face,point,sill){
 const characters=[
  [[3.8,0,2.3,2.93,.21,5.1],[2.4,2.7,2.4,10],[3.33,3.83,9.88,3.83],[6.46,.2,6.26,4.29,5.54,7.6,3.42,9.67],[6.44,4.34,7.74,7.44,9.78,9.52],[7.63,.75,9.03,2.17]],
  [[2,6.7,2,.51,7.98,.51,7.98,6.6],[2,2.46,7.98,2.46],[2,4.43,7.98,4.43],[2,6.38,7.98,6.38],[4.16,6.39,3.47,8.28,.58,9.64],[6.14,6.42,6.14,9.29,9.31,9.29,9.7,7.79]],
  [[.36,1.12,3.84,.45],[.24,3.41,3.95,3.41],[2.42,.95,2.42,9.99],[2.31,3.6,.22,7.32],[2.4,4.41,3.94,6.3],[4.38,1.12,9.62,.34],
   [4.4,1.96,5.22,3.21],[6.43,1.7,7.05,3.18],[9.54,1.53,8.38,3.64],[4.49,4.36,4.49,9.84],[6.26,9.88,6.26,4.17,9.36,4.17,9.36,9.79],[6.26,6.72,9.33,6.72],[6.26,9.24,9.33,9.24]],
  [[.16,1.51,9.81,1.51],[3.16,.12,3.16,2.62],[6.91,.12,6.91,2.62],[3.11,2.86,.18,6.48],[2.1,4.38,2.1,9.88],[3.84,3.68,9.91,3.68],
   [8.7,3.81,8.7,9.55,7.22,9.55],[4.01,8.32,4.01,5.32,6.79,5.32,6.79,7.93,4.01,7.93]],
  [[.26,3.52,9.73,3.52],[5.13,.12,4.96,3.67,3.89,6.91,.29,9.73],[5.37,3.73,6.81,6.89,9.69,9.72]],
  [[.53,.21,2.2,1.47],[.32,2.63,3.64,2.63,1.99,5.17,.11,6.75],[2.17,5.05,2.17,9.92],[2.25,5.03,4.04,6.86],[7.05,.21,7.05,9.27],[4.52,3.9,9.18,3.9],[4.07,9.27,9.82,9.27]],
  markerText[0],
  [...markerText[0].slice(0,3),[2.98,1.22,6.26,1.22],[4.67,0,4.67,1.23],[3.58,1.36,3.97,3.22],[5.6,1.36,5.28,3.21],[2.78,3.28,6.44,3.28],
   [3.44,9.77,3.44,4.47,5.97,4.47,5.97,9.67,5.13,9.67],[3.54,6.03,5.86,6.03],[3.64,7.66,5.93,7.66],[7,.16,7,2.82,9.46,2.82,9.46,4.04,7.2,4.04,7.2,9.36,9.82,9.36,9.82,8.55],[7.06,1.42,9.82,1.42],[7.16,5.28,9.28,5.28],[7.16,6.71,9.28,6.71],[7.16,8.02,9.28,8.02]],
  [[.21,1.21,5.72,1.21],[1.67,.03,1.67,2.29,4.24,2.29,4.24,.1],[.82,3.36,5.06,3.36,5.06,4.81,.82,4.81,.82,3.36],[3,2.21,3,8.81],[.69,6.07,5.27,6.07],[.91,7.42,4.91,7.42],[.17,9.28,5.18,8.44],[5.84,3.16,9.56,3.16,9.31,9.54,8.02,9.54],[7.41,.11,7.11,6.29,6.24,8.36,4.96,9.93]],
  [[1.21,1.11,8.83,.28],[2.11,1.7,3.14,2.96],[7.93,1.47,6.98,2.97],[.19,3.27,9.67,3.27],[5.03,.93,5.03,5.73],[4.21,3.51,.17,6.02],[5.78,3.51,9.84,5.97],
   [2.13,9.93,2.13,6.17,7.91,6.17,7.91,9.94],[5.04,6.36,5.04,9.26],[2.13,7.73,7.81,7.73],[2.13,9.45,7.81,9.45]],
  [[.22,1.06,4.8,1.06],[.31,9.43,1.06,7.33,1.06,2.81,4.18,2.81,4.18,6,1.08,6],[9.21,.36,5.94,1.45,5.94,6.1,5.16,8.22,4.14,9.56],[5.97,4.19,9.91,4.19],[8.16,4.36,8.16,9.96]]
 ];
 for(const [i,glyph]of characters.entries()){
  const at=(a,b)=>point(-.082,4.248+(a-5)*.0123,sill+2.729-i*.108-b*.00953);
  brush(face,glyph,at,.326,0x302925);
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

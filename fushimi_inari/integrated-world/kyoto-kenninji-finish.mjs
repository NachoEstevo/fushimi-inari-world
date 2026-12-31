import * as THREE from 'three';
import {templeUV,templePrints} from './kyoto-honganji-prints.mjs';
import {templeMaterial} from './kyoto-honganji-light.mjs';

const cell=(x,w,y=296,h=163)=>[(x+2)/512,1-(y+h-2)/512,(x+w-2)/512,1-(y+2)/512];
const masonry=templeUV.stone.map((v,j)=>v+(j<2?.003:-.003));
export const zenUV={...templeUV,stone:masonry,rock:templeUV.stone,bark:templeUV.seal,barkRim:templeUV.seal,
 shoji:cell(260,105),drape:cell(367,88,296,86),stele:cell(457,50),
 gate:cell(2,149,296,73),weathered:cell(152,102,296,73),moss:cell(367,88,384,75)};
const wood='#563b2c',ink='#282825',ivory='#fff2d9',gold='#ecc982';
export function zenPrints(){
 const map=templePrints();
 if(!map)return;
 map.name='Kyoto · Kennin-ji, cypress and screens';
 const c=map.image.getContext('2d');
 const fill=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
 const disc=(x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=k;c.fill();};
 function text(t,x,y,h,w,k){
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+h+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.fillStyle=k;c.fillText(t,x,y,w);
 }
 function inset(key,base,paint){
  const [a,b,d,f]=zenUV[key],w=(d-a)*512,h=(f-b)*512;
  c.save();c.translate(a*512,(1-f)*512);fill(-2,-2,w+4,h+4,base);
  c.beginPath();c.rect(0,0,w,h);c.clip();paint(w,h);c.restore();
 }
 // The 512² sheet also holds two small organic surfaces, kept clear
 // of the illustrated panels even with mip filtering.
 let seed=1769;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [key,base] of [['weathered','#c9c9c4'],['moss','#a6b47d']]){
  inset(key,base,(w,h)=>{
   const leaf=key==='moss',coarse=leaf?'#48581e36':'#322f3031',bright=leaf?'#e4da6956':'#f9efdc57';
   for(let i=0;i<250;i++)disc(w*rand(),h*rand(),1+rand()*5.03,i%3?coarse:bright);
   for(let i=0;i<4988;i++){
    const x=w*rand(),y=h*rand();
    fill(x,y,.45+rand()*1.917,.33+rand()*1.16,i%2?bright:coarse);
   }
   if(!leaf)for(let i=0;i<9;i++){
    const x=w*rand(),y=h*rand();
    c.beginPath();c.moveTo(x,y);c.lineTo(x+3.87,y-3.34);
    c.lineTo(x+9.15,y-4.13);c.lineTo(x+16.33,y-8.48);c.lineWidth=.69;c.strokeStyle='#36363285';c.stroke();
   }
  });
 }
 inset('shoji',ivory,(w,h)=>{
  for(let i=0;i<9;i++)fill(i*w/8-.8,0,1.6,h,'#ab8c61');
  for(let i=0;i<14;i++)fill(0,i*h/13-1,w,2,'#b19470');
  for(const x of [0,.5,1])fill(w*x-2,0,4,h,wood);
  fill(0,h*.819,w,h*.182,'#78533c');fill(0,h*.819,w,4,wood);
 });
 inset('drape','#f9f4dd',(w,h)=>{
  for(let i=0;i<11;i++)fill(i*w/11,0,4,h,i%2?'#ad886320':'#fff8e64b');
  for(const y of [8,h-8])fill(0,y,w,1.7,'#715948');
  const r=w*.338,x=w*.5,y=h*.499;
  disc(x,y,r,ink);disc(x,y,r*.88,ivory);
  for(let i=0;i<7;i++){
   const a=i/7*2*Math.PI;
   disc(x+r*.571*Math.cos(a),y+r*.571*Math.sin(a),r*.223,ink);
  }
  disc(x,y,.299*r,ink);
 });
 inset('stele','#bbb4a0',(w,h)=>{
  for(let j=0;j<339;j++)fill(((j*137)%211)*w/211,((j*229)%317)*h/317,1,1,j%3?'#ffffff42':'#352b2d40');
  Array.from('大本山建仁寺').forEach((t,i)=>text(t,w/2,12+i*(h-17)/6.04,20,w-7,ink));
 });
 for(const [key,jp,en] of [['gate','望 闕 楼'],['hall','拈 華 堂'],['amida','建 仁 寺'],['frieze','方 丈 庭 園'],['lantern','拝観受付','Reception']]){
  inset(key,en?ivory:ink,(w,h)=>{
   if(!en){
    fill(1,1,w-2,h-2,gold);fill(3,3,w-6,h-6,ink);
    text(jp,w/2,h*.53,h*.68,w-16,gold);
   }else{
    text(jp,w/2,h*.35,18,w-11,wood);text(en,w/2,h*.76,10,w-14,ink);
   }
  });
 }
 for(const key of ['square','seal']){
  const planks=key==='square';
  inset(key,planks?'#38281f':'#392e20',(w,h)=>{
   const n=planks?6:15;
   for(let j=0;j<n;j++){
    const y=j*h/n;
    const palette=planks?['#866750','#876046','#896751','#8c6a50']:['#775e48','#84674b','#65513c','#705644'];
    fill(0,y,w,h/n-.94,palette[j%4]);fill(0,y,w,1.128,'#e2b88256');
    for(let i=0;i<26;i++){
     const k=i*7+j*135;
     fill(w*(.5+.5*Math.sin(k)),y+1+(h/n-3)*(.5+.5*Math.cos(k*3.67)),12+19*Math.sin(i),.678,i%4?'#4732224d':'#f6d79580');
    }
   }
  });
 }
 return map;
}

// Use one projection for all corners of a cut face. Folding each
// corner separately can collapse the texture to a line on long facets.
// The stone and moss samples stay within their atlas cells in all cases.
export function projectNatural(geo){
 const {position:p,uv}=geo.attributes,indices=geo.index.array,stone=templeUV.stone;
 const moss=zenUV.moss;
 for(let k=0;k<indices.length;){
  const i=indices[k],n=indices[k+3]===i?4:3;
  k+=n===4?6:3;
  const a=uv.getX(i),b=uv.getY(i);
  const rock=b>.912&&Math.abs(a-stone[0])<.0001;
  if(!rock&&(a<moss[0]-.001||a>moss[2]+.001||b<moss[1]-.001||b>moss[3]+.001))continue;
  const [x,y,r,t]=rock?zenUV.weathered:moss;
  const dx=p.getX(i+1)-p.getX(i),dy=p.getY(i+1)-p.getY(i),dz=p.getZ(i+1)-p.getZ(i);
  const ux=p.getX(i+2)-p.getX(i),uy=p.getY(i+2)-p.getY(i),uz=p.getZ(i+2)-p.getZ(i);
  const nx=Math.abs(dy*uz-dz*uy),ny=Math.abs(dz*ux-dx*uz),nz=Math.abs(dx*uy-dy*ux);
  const side=nx>nz&&nx>ny,top=ny>=nx&&ny>=nz;
  let l=Infinity,z=Infinity,h=-Infinity,d=-Infinity;
  for(let j=i;j<i+n;j++){
   const u=side?p.getZ(j):p.getX(j),v=top?p.getZ(j):p.getY(j);
   l=Math.min(l,u);h=Math.max(h,u);z=Math.min(z,v);d=Math.max(d,v);
  }
  const scale=.966/Math.max(h-l,d-z,rock?1.343:1.562);
  const s=.5*(1-(h-l)*scale),q=.5*(1-(d-z)*scale);
  for(let j=i;j<i+n;j++){
   const u=side?p.getZ(j):p.getX(j),v=top?p.getZ(j):p.getY(j);
   uv.setXY(j,x+(r-x)*(s+(u-l)*scale),y+(t-y)*(q+(v-z)*scale));
  }
 }
}

export const zenFinish=()=>templeMaterial(zenPrints);
export function lightZen(geometry,grade){
 const {position,uv,color,normal}=geometry.attributes,coeff=new Uint16Array(position.count*2);
 const wave=x=>Math.abs(x-Math.round(x))*2,[u0,v0,u1,v1]=templeUV.grain;
 for(let j=0;j<position.count;j++){
  const x=position.getX(j),z=position.getZ(j),h=position.getY(j)-grade(x,z);
  const y=normal.getY(j),a=uv.getX(j),b=uv.getY(j);
  const roof=a<.51&&b>.754||a>.509&&b>.49&&b<.677;
  const moss=a>.711&&a<.889&&b<.247&&b>.096;
  const paper=!moss&&a>.504&&a<.889&&b<.422&&b>.100;
  const stone=templeUV.stone;
  const rock=b>.912&&(Math.abs(a-stone[0])<.0001||Math.abs(a-stone[2])<.0001);
  const sign=a<.497&&b<.428&&b>.272||a<.508&&b<.114||a>.504&&b<.098;
  const wood=a>.993&&b<.013&&color.getX(j)>color.getZ(j)*2.263;
  if(wood){
   const across=Math.abs(y)>.58||h>3.82;
   const u=across?wave((x+z)/7):wave(h/5.26),v=across?wave(h/1.47):wave((x-z)/1.937);
   uv.setXY(j,u0+(u1-u0)*u,v0+(v1-v0)*v);
  }
  const occlusion=Math.min(1,.44+Math.max(0,h)*1.178)*(y<-.26?.61:1);
  const warm=paper?1.324:sign?1.129:roof?.094:rock?.326:moss?.284:.555*Math.max(.32,1-h*.066);
  const bounce=roof?.25:sign?1.144:paper?.436:wood?.739:moss?.388:Math.abs(y)>.44?.385:.579;
  coeff[j*2]=32767*bounce*occlusion;coeff[j*2+1]=32767*warm*occlusion;
  color.setXYZ(j,color.getX(j)*occlusion,color.getY(j)*occlusion,color.getZ(j)*occlusion);
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(coeff,2,true));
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

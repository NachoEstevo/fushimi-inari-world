import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {cityUV} from './kyoto-central-prints.mjs';

const sx=768,sy=512;
const cells={
 gate:[0,0,384,66],school:[384,0,198,66],library:[582,0,186,66],
 sash:[0,66,148,182],high:[148,66,148,182],cafe:[296,66,210,182],door:[506,66,134,182],
 masonry:[640,66,128,106],grit:[640,172,128,76],
 lawn:[0,406,235,106],garden:[235,406,283,106],marker:[518,406,62,106],
 guide:[580,406,166,104]
};
export const takaseUV={paper:[.985,.016,.985,.016],lamp:[.986,.148,.986,.148]};
const names=new Map([
 [198690106,'真橋'],[198690104,'十軒町橋'],[198690105,'紙屋橋'],[879654092,'備前島橋'],
 [879654085,'正面橋'],[198690101,'蛸薬師橋'],[198690098,'南車屋橋'],[198690103,'車屋橋'],
 [198690093,'山崎橋'],[198690097,'材木橋'],[370673863,'南大黒橋'],[198690102,'大黒橋']
]);
const upstream=new Map([
 [198690090,'三条小橋'],[37902559,'高瀬川'],[37902555,'姉小路通'],[37902557,'高瀬川'],
 [1272025719,'押小路通'],['freight','高瀬舟'],['landing','一之船入'],['canal','木屋町通']
]);
for(const labels of [names,upstream]){
 for(const [i,id]of Array.from(labels.keys()).entries())cells[id]=[i%4*192,249+Math.floor(i/4)*52,192,52];
}
for(const [id,[x,y,w,h]]of Object.entries(cells)){
 takaseUV[id]=[(x+2)/sx,1-(y+h-2)/sy,(x+w-2)/sx,1-(y+2)/sy];
}

function sheet(paint,upper){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=sx;canvas.height=sy;
 const c=canvas.getContext('2d');if(!c)return;
 let state=22298;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
 const grain=(w,h,k)=>{for(let j=0;j<k;j++)rect(rand()*w,rand()*h,.4+rand()*3,.4+rand()*1.7,j%2?'#2a221833':'#ffeac84a');};
 function text(s,x,y,size,w,ink){
  c.font='600 '+size+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(s,x,y,w);
 }
 function tile(key,fill,fn){
  const [x,y,w,h]=cells[key];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,fill);fn(w,h);c.restore();
 }
 const bronze='#343026',gold='#eec784',ivory='#fff1ce';
 rect(0,0,sx,sy,'white');
 const src=paint.material.map?.image;
 if(src)for(const key of ['masonry','grit']){
  const [x,y,u,v]=cityUV[key];
  c.drawImage(src,x*2048,(1-v)*1024,(u-x)*2048,(v-y)*1024,...cells[key]);
 }
 for(const [key,s]of (upper?upstream:names))tile(key,'#444138',(w,h)=>{
  grain(w,h,260);
  c.strokeStyle='#b19c75';c.lineWidth=1.4;c.strokeRect(4,4,w-8,h-8);
  text(s.split('').join(' '),w*.5,h*.5,32,w-16,ivory);
 });
 tile('gate',bronze,(w,h)=>{
  text('THE GATE HOTEL',w/2,22,31,w-18,gold);text('K Y O T O   T A K A S E G A W A',w/2,49,16,w-9,ivory);
 });
 for(const [key,s]of [['school','立誠小学校'],['library','立誠図書館']])tile(key,bronze,(w,h)=>{
  grain(w,h,720);text(s,w/2,h/2,31,w-16,ivory);
 });
 tile('garden','#514b3d',(w,h)=>{
  text('立 誠 ひ ろ ば',w/2,33,33,w-23,ivory);
  rect(24,57,w-48,1,gold);text('RISSEI HIROBA',w/2,79,24,w-18,gold);
 });
 tile('marker','#8a8580',(w,h)=>{
  grain(w,h,220);
  for(const [i,j] of Array.from(upper?'史蹟高瀬川一之船入':'日本映画発祥の地').entries())text(j,31,12+i*11,11,14,'#342e27');
 });
 tile('guide','#ebe1c3',(w,h)=>{
  rect(0,0,w,28,bronze);text(upper?'高瀬川と高瀬舟':'高瀬川の沿革',w*.5,14,18,w-13,gold);
  for(let j=0;j<7;j++)rect(12,39+j*7,81-rand()*18,2,'#635640');
  rect(103,36,53,58,'#96aa9c');
  for(let j=0;j<5;j++)rect(103,39+j*11,53,2,ivory);
  rect(121,36,9,58,'#448393');
 });
 tile('lawn','#a8b684',(w,h)=>{
  for(let j=0;j<h;j+=13)rect(0,j,w,6,'#846f4216');
  grain(w,h,6700);
 });
 for(const id of ['high','sash','door','cafe'])tile(id,'#2f302b',(w,h)=>{
  const old=id==='sash',shop=id==='cafe',door=id==='door';
  const r=old?3:2;
  for(let j=0;j<r;j++){
   const x=8+j*(w-16)/r,a=(w-16)/r-4;
   const grad=c.createLinearGradient(0,12,0,h-8);
   grad.addColorStop(0,shop?'#69513c':door?'#5e6663':'#8b9da3');
   grad.addColorStop(.72,shop?'#e0a95e':'#3c4a4a');
   grad.addColorStop(1,shop?'#8d573a':'#252e2c');
   rect(x,9,a,h-17,grad);
   rect(x,10,2,h-20,'#dccbaa88');
   if(!shop&&!door){
    for(const d of [0,1]){
     const f=j%2?9:6;
     rect(x+d*(a-f),11,f,h-22,'#beac8b90');
     rect(x+d*(a-f)+2,14,2,h-28,'#eadfc671');
    }
   }
   if(shop){
    rect(x,118,a,9,'#482f20');rect(x,126,a,46,'#534030');
    for(let i=0;i<4;i++){
     const u=x+7+i*18;
     rect(u,107-7*(i%2),13,11+7*(i%2),i%2?'#e9c798':'#a15834');
     rect(u+2,106-7*(i%2),10,3,ivory);
    }
    rect(x+a*.5,8,1,44,bronze);rect(x+a*.5-13,48,26,11,'#f6bd59');rect(x+a*.5-9,59,18,5,ivory);
   }
  }
  for(const y of (old?[47,102,149]:door?[43]:[40,146]))rect(6,y,w-12,5,bronze);
  if(door)for(const x of [w*.5-11,w*.5+7])rect(x,67,3,44,gold);
  grain(w,h,780);
 });
 const map=new THREE.CanvasTexture(canvas);
 map.name='Takase · bronze markers and school windows';
 map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
 return map;
}
export const takaseFinish=(paint,upper=false)=>templeMaterial(()=>sheet(paint,upper));

export function facadeLight(g){
 const {position,uv}=g.attributes,weights=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const x=uv.getX(i)*sx,y=(1-uv.getY(i))*sy;
  const window=y>=66&&y<249&&x<640;
  const lamp=x>746&&y>406&&y<472;
  const floor=Math.floor(position.getY(i)*.041);
  const wash=lamp?1.73:window?x>295?.949:.321+.143*floor:y<66?.79:y>=249&&y<406?.461:.052;
  weights[2*i]=window?21223:12882;weights[2*i+1]=Math.round(wash*32767);
 }
 g.setAttribute('honganjiLight',new THREE.BufferAttribute(weights,2,true));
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

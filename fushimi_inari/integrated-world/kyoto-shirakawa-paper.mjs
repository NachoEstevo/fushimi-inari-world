import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {cityUV} from './kyoto-central-prints.mjs';

const W=768,H=512;
const tiles={
 paving:[0,0,384,216],masonry:[384,0,208,132],grit:[592,0,176,132],
 wood:[384,132,192,84],tile:[576,132,192,84],
 fence:[0,216,384,142],slat:[384,216,158,142],reed:[542,216,121,142],
 plaque:[663,216,52,142],shimenawa:[715,216,53,142],
 shrine:[0,358,78,154],tatsumi:[78,358,48,154],verse:[126,358,162,154],
 yamato:[288,358,126,50],shin:[288,408,126,50],monzen:[288,458,126,50],
 yusai:[414,358,126,50],border:[414,408,126,50],shrineGate:[414,458,126,50],
 lamp:[540,358,90,144],lantern:[630,358,90,144]
};
export const shoreUV={paper:[.971,.05,.971,.05],glow:[.971,.252,.971,.252]};
for(const [key,[x,y,w,h]] of Object.entries(tiles)){
 shoreUV[key]=[(x+2)/W,1-(y+h-2)/H,(x+w-2)/W,1-(y+2)/H];
}
function print(paint){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');if(!c)return;
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
 let state=41732;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 function grain(w,h,n){
  for(let i=0;i<n;i++)rect(rand()*w,rand()*h,rand()*2+.4,rand()+.74,i%3?'#3022162e':'#ffefd850');
 }
 function tile(name,color,fn){
  const [x,y,w,h]=tiles[name];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,color);fn(w,h);c.restore();
 }
 function txt(text,x,y,w,k,tint){
  c.font='600 '+k+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=tint;c.fillText(text,x,y,w);
 }
 function vert(text,x,y,w,h,ink){
  const step=h/text.length;
  for(const [i,t] of Array.from(text).entries())txt(t,x,y+step*(i+.5),w,Math.min(w,step*.932),ink);
 }
 const sumi='#332822',bone='#f5e8cc',gold='#dbb971';
 rect(0,0,W,H,'white');
 const src=paint.material.map?.image;
 if(src)for(const key of ['masonry','grit']){
  const [x,y,u,v]=cityUV[key];
  c.drawImage(src,x*2048,(1-v)*1024,(u-x)*2048,(v-y)*1024,...tiles[key]);
 }
 // Small staggered granite pavers with a bright worn corner and fine joints.
 tile('paving','#6b6862',(w,h)=>{
  const a=(w-4)/5,b=(h-4)/5;
  for(let i=0;i<5;i++)for(let j=-1;j<5;j++){
   const x=2+a*(j+.5*(i%2)),y=2+b*i,k=rand();
   const r=171+Math.round(43*k);
   rect(x+.58,y+.52,a-1.31,b-1.37,'rgb('+r+','+(r-3)+','+(r-11)+')');
   rect(x+.58,y+.53,a-1.82,1.31,'#fff4db93');rect(x+.6,y,.94,b-.84,'#68615492');
   for(let t=0;t<7;t++)rect(x+rand()*(a-7),y+rand()*(b-4),4+rand()*3,1.89,'#79757230');
  }
  grain(w,h,8700);
 });
 tile('wood','#d1b692',(w,h)=>{
  for(let i=0;i<360;i++)rect(rand()*w,rand()*h,7+rand()*59,.19+rand()*.85,i%3?'#4c342933':'#ffedd955');
  for(let i=0;i<4;i++)rect(0,i*h/4,w,1.21,'#725342');
 });
 tile('tile','#767774',(w,h)=>{
  for(let j=0;j<12;j++){
   const x=j*w/12;
   rect(x,0,5,h,'#464848');rect(x+5,0,3,h,'#95968e');rect(x+9,0,2,h,'#c3bbb0');
  }
  grain(w,h,1354);
 });
 tile('slat','#39261e',(w,h)=>{
  for(let i=0;i<21;i++){
   rect(i*7.5,0,4,h,'#a4714b');rect(i*7.5,0,1,h,'#c69773');
  }
  for(let j=1;j<4;j++)rect(0,j*h*.24,w,3.88,'#694630');
  grain(w,h,1074);
 });
 tile('reed','#d2bc8b',(w,h)=>{
  for(let j=1;j<h;j+=3)rect(0,j,w,1,'#76584788');
  for(let i=0;i<w;i+=19)rect(i,0,1.43,h,'#634531');
 });
 // The public tamagaki are vermilion, with dark vertical brushwork.
 // Reserve the names of patrons. Reproduce the shrine and district titles.
 tile('fence','#511c13',(w,h)=>{
  const names=['奉納','祇園','辰巳','祇園','奉納','白川','祇園','奉納','辰巳','奉納','元吉','白川'];
  for(let j=0;j<12;j++){
   const x=3+j*(w-6)/12;
   rect(x,0,29,h,'#da4325');rect(x,0,2,h,'#fcad76');
   vert(names[j],x+15,36,22,59,sumi);
  }
  for(const q of [4,h-13])rect(0,q,w,8,'#b42c14');
 });
 tile('shrine','#772a1c',(w,h)=>vert('辰巳大明神',w*.5,10,49,h-20,'#fff4d1'));
 tile('tatsumi','#cabbae',(w,h)=>{grain(w,h,580);vert('巽橋',w*.5,20,35,h-51,sumi);});
 tile('plaque','#40332a',(w,h)=>vert('辰巳大明神',w*.5,4,41,h-8,gold));
 tile('verse','#74716a',(w,h)=>{
  grain(w,h,4392);vert('かにかくに',w*.59,17,32,h-39,'#2a2722');vert('吉井勇歌碑',w*.308,36,19,h-52,sumi);
 });
 tile('shimenawa','#d0ac6d',(w,h)=>{
  for(let i=-3;i<23;i++)for(let j=1;j<w;j++)rect(j,i*7+j*.24,1.2,1.92,'#7f5b39');
 });
 const engravings={yamato:'大和橋',shin:'新　橋',monzen:'新門前橋',yusai:'有済橋',border:'白　川',shrineGate:'辰巳大明神'};
 for(const [k,label] of Object.entries(engravings))tile(k,'#393630',(w,h)=>{
  c.strokeStyle=gold;c.lineWidth=1.65;c.strokeRect(4,4,w-8,h-8);txt(label,w*.5,h*.5,w-19,27,bone);
 });
 for(const name of ['lamp','lantern'])tile(name,name==='lamp'?'#f6e6c7':'#f5bd78',(w,h)=>{
  for(let j=0;j<h;j+=5)rect(0,j,w,1,'#76532f58');
  if(name==='lantern')vert('祇園',w*.5,21,42,h-42,'#982f18');
  else vert('奉燈',w*.5,21,43,h-42,sumi);
 });
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.name='Shirakawa · carved granite and tamagaki';
 return map;
}
// Gojo and Higashiyama may both be resident at the x=324 district
// seam. Share one print sheet until the last bank is released.
const active=new WeakMap();
export function streamFinish(paint){
 let shared=active.get(paint);
 if(!shared){
  shared={users:0,...templeMaterial(()=>print(paint))};
  active.set(paint,shared);
 }
 shared.users++;
 return {material:shared.material,setLight:shared.setLight,dispose(){
  if(--shared.users===0){shared.dispose();active.delete(paint);}
 }};
}
export function shine(geometry){
 const {position,uv}=geometry.attributes;
 const buffer=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const x=uv.getX(i)*W,y=(1-uv.getY(i))*H;
  const lit=y>=358&&(x>540&&x<720||x>=720&&y<435);
  const script=y>358&&x<540||y>216&&x>663;
  buffer[i*2]=script?19258:12987;
  buffer[i*2+1]=lit?48765:script?11561:3156;
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(buffer,2,true));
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

import * as THREE from 'three';
import {chioninPrints,chioninUV} from './kyoto-chionin-paper.mjs';

// One local sheet for four precincts. Reuse the Edo timber and stone at
// original resolution and reserve a separate area for glazed ceramic,
// long brick courses, bronze, painted lattices and hand-set names.
const tiles={
 teal:[514,2,260,126],fringe:[514,130,260,35],rafter:[514,167,260,74],
 kiku:[776,2,108,108],lantern:[886,2,135,108],
 latticeRed:[776,112,121,129],shutter:[899,112,122,129],
 heian:[514,244,89,262],oten:[606,244,92,262],nanzen:[701,244,93,262],
 great:[797,244,224,81],keage:[797,328,224,85],arches:[797,416,224,90],
 brick:[2,514,396,198],aged:[2,714,396,198],granite:[2,914,396,106],
 sash:[402,514,204,193],railBed:[402,710,204,202],dam:[402,914,204,106],
 copper:[608,514,150,193],cast:[760,514,261,193],
 museum:[608,710,413,90],modern:[608,802,413,90],library:[608,894,202,126],park:[812,894,209,126]
};
export const okazakiUV={};
for(const [k,[a,b,c,d]]of Object.entries(chioninUV))okazakiUV[k]=[a*.5,b*.5+.5,c*.5,d*.5+.5];
for(const [k,[x,y,w,h]]of Object.entries(tiles)){
 okazakiUV[k]=[(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024];
}
// Short reveals, arch barrels and deep stone courses each use a
// proportionate subset. The mortar joints keep the same world size.
for(const key of ['aged','brick','granite']){
 const [a,b,c,d]=okazakiUV[key];
 for(const i of [1,2,4,8,16])for(const j of [1,2,4,8,16]){
  okazakiUV[key+i+'x'+j]=[a,b,a+(c-a)*i/16,b+(d-b)*j/16];
 }
}
export function prints(){
 const old=chioninPrints();
 if(!old)return;
 const canvas=globalThis.document.createElement('canvas');
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');
 c.drawImage(old.image,0,0);old.dispose();
 let seed=423951;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 function disk(x,y,r,t){
  c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 const gold='#e8bd6c',dark='#28281f',lime='#f4ecdc';
 function lettering(title,x,y,sz,w,t,font='serif'){
  c.font='bold '+sz+'px "Hiragino Mincho ProN","Noto Serif CJK JP",'+font;
  c.fillStyle=t;c.textAlign='center';c.textBaseline='middle';c.fillText(title,x,y,w);
 }
 function area(key,tone,paint){
  const [x,y,w,h]=tiles[key];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();rect(0,0,w,h,tone);paint(w,h);c.restore();
 }
 function grit(w,h,n){
  for(let j=0;j<n;j++)rect(w*rng(),h*rng(),.72+rng(),.48+rng(),j%2?'#35190832':'#ffebc43b');
 }
 area('teal','#0f5146',(w,h)=>{
  for(let j=0;j<7;j++)for(let i=0;i<16;i++){
   const x=i*w/16,y=j*h/7;
   rect(x,y,w/16,h/7-1.4,['#3a8c76','#347e6c','#478c79','#427e6c'][rng()*4|0]);
   rect(x,y,w/16,.93,'#9bceac');
   rect(x+.24,y,6.9,h/7,'#1e584e');rect(x+1.6,y,3.32,h/7,'#79aa87');
   rect(x+1.74,y,1.18,h/7,'#acceb3');
  }
 });
 area('fringe','#17473e',(w,h)=>{
  for(let i=0;i<16;i++){
   const x=(i+.5)*w/16;
   disk(x,10.7,7.441,'#b5984d');disk(x,10.7,5.473,'#365747');disk(x,10.7,2.36,gold);
  }
  rect(0,21.54,w,4.2,'#81a484');rect(0,27,w,3.74,'#d8b26c');
 });
 area('rafter','#ad3e27',(w,h)=>{
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
   const x=i*w/10+(j%2)*5,y=j*h/3;
   rect(x,y,15,18,'#6f2a1e');rect(x+1,y+1,13,13,'#e1dfc7');
   rect(x+3,y+1,9,10,'#fbf7ec');rect(x+1,y+15,13,3,'#822a16');
  }
 });
 area('kiku',dark,(w,h)=>{
  for(let i=0;i<16;i++){
   c.save();c.translate(w/2,h/2);c.rotate(i*Math.PI/8);c.scale(.791,2.481);
   disk(0,-9.68,9.04,gold);disk(0,-9.72,6.31,'#aa7128');disk(0,-8.93,5.04,gold);
   c.restore();
  }
  disk(w/2,h/2,12,gold);disk(w/2,h/2,8.27,'#aa772d');
 });
 area('lantern','#472f20',(w,h)=>{
  for(let j=0;j<7;j++)for(let i=0;i<8;i++){
   const x=w*(i+.5)/8,y=h*(j+.5)/7;
   disk(x,y,6.97,'#ffe6ad');disk(x,y,1.864,'#452419');
  }
 });
 area('latticeRed','#382319',(w,h)=>{
  for(let i=0;i<=w;i+=10){rect(i,0,4,h,'#932818');rect(i,0,1.71,h,'#dd5c34');}
  for(let j=0;j<=h;j+=22)rect(0,j,w,4,'#b83920');
 });
 area('shutter','#174837',(w,h)=>{
  for(let i=0;i<13;i++){rect(0,i*h/13,w,6.72,'#477b5d');rect(0,i*h/13,w,1.718,'#8f9e72');}
  for(const x of [0,w*.49,w-6])rect(x,0,6,h,'#204e41');
 });
 for(const [key,chars]of [['heian','平安神宮'],['oten','應天門'],['nanzen','南禪寺']]){
  area(key,'#302d23',(w,h)=>{
   for(const [i,t]of [[3,gold],[6,dark],[9,'#b67e39'],[11,key==='nanzen'?'#262021':'#184338']])rect(i,i,w-2*i,h-2*i,t);
   for(let i=0;i<chars.length;i++)lettering(chars[i],w*.5,17+(h-34)*(i+.5)/chars.length,55,w-26,'#ffdb88');
   for(const x of [9,w-9])for(const y of [9,h-9])disk(x,y,2.5,'#fdebba');
  });
 }
 area('great','#792316',(w,h)=>{
  rect(2,2,w-4,h-4,gold);rect(5,5,w-10,h-10,'#193f33');
  lettering('殿 極 大',w*.5,h*.49,49,w-32,'#ffdc86');
 });
 for(const key of ['brick','aged'])area(key,'#756555',(w,h)=>{
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
   const x=(i+j%2*.5)*w/16,y=j*h/16;
   const r=(key==='brick'?158:118)+Math.floor(rng()*53);
   const sat=key==='brick'?.483:.602;
   rect(x+.68,y+.61,w/16-1.485,h/16-1.42,'rgb('+r+','+Math.floor(r*sat)+','+Math.floor(r*(sat-.092))+')');
   rect(x+.531,y+.43,w/16-1.042,.961,'#f4d4a985');rect(x+.7,y+.7,1.172,h/16-1.3,'#461e1744');
  }
  for(let j=0;j<146;j++)rect(w*rng(),h*rng(),2+rng()*9,6+rng()*35,'#22191112');
  grit(w,h,7184);
 });
 area('granite','#827562',(w,h)=>{
  for(let j=0;j<3;j++)for(let i=-1;i<6;i++){
   const x=w*(i+.5*(j%2))/6,y=j*h/3;
   rect(x+.821,y+.71,w/6-1.641,h/3-1.489,rng()>.58?'#bcaf98':'#c9bda9');
   rect(x+.762,y+.804,w/6-1.612,1.092,'#e3dac6');
  }
  grit(w,h,5324);
 });
 area('railBed','#625749',(w,h)=>{
  for(let j=0;j<1621;j++){
   const x=rng()*w,y=rng()*h,r=1.151+rng()*3.594;
   disk(x,y,r,'#423930');disk(x-.68,y-.79,r*.862,['#867d67','#74634d','#9a8f7c','#aca28f'][j%4]);
  }
  grit(w,h,2703);
 });
 area('sash','#223638',(w,h)=>{
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const x=w*i/5,y=h*j/4;
   rect(x+1.7,y+1.7,w/5-3.16,h/4-3.61,j<2?'#45616a':'#32464b');
   rect(x+1.8,y+1.5,w/5-3.62,1.86,'#87a4aa');
  }
 });
 area('copper','#345f59',(w,h)=>{
  for(let i=0;i<w;i+=w/6){rect(i,0,3,h,'#4d8b7d');rect(i+3,0,2,h,'#1b423e');}
  for(let i=0;i<h;i+=h/5)rect(0,i,w,1.72,'#315047');
  grit(w,h,2972);
 });
 area('cast','#1a3935',(w,h)=>{
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const x=w*(i+.5)/8,y=h*(j+.5)/6;
   disk(x,y,14.64,'#387769');disk(x,y,11.99,'#193631');disk(x,y,3.1,gold);
  }
 });
 for(const [key,title,english]of [
  ['museum','京都市京セラ美術館','KYOTO CITY KYOCERA MUSEUM OF ART'],
  ['modern','京都国立近代美術館','THE NATIONAL MUSEUM OF MODERN ART, KYOTO'],
  ['library','京都府立図書館','KYOTO PREFECTURAL LIBRARY'],
  ['keage','蹴上インクライン','KEAGE INCLINE'],['arches','水路閣','SUIROKAKU AQUEDUCT'],
  ['park','岡崎公園','OKAZAKI PARK'],['dam','琵琶湖疏水','LAKE BIWA CANAL']
 ]){
  area(key,'#2b3432',(w,h)=>{
   rect(3,3,w-6,h-6,'#ae8b58');rect(5,5,w-10,h-10,'#272c26');
   lettering(title,w/2,h*.369,h*.399,w-27,lime);
   lettering(english,w/2,h*.739,h*.162,w-23,gold,'sans-serif');
  });
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Okazaki · glaze, canal brick and timber';
 map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;return map;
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

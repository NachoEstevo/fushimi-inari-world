import * as THREE from 'three';

// One canvas for the entire parking row. Inset UVs keep the lamp and number
// plate borders out of neighbouring tiles under trilinear filtering.
const W=768,H=464;
const tiles={
 paint:[640,0,128,201],hood:[640,201,128,129],bumper:[640,330,128,134],
 alloy:[0,0,172,172],compact:[172,0,172,172],glass:[344,0,176,132],chrome:[344,132,176,40],
 blank:[520,130,64,42],tire:[584,130,56,42],round:[520,0,120,130],
 plate:[0,172,176,92],small:[176,172,176,92],handle:[352,218,108,46],marker:[460,218,112,46],inspection:[572,218,68,46],
 head:[0,264,204,90],projector:[204,264,216,90],tail:[420,264,220,90],
 perforated:[0,354,152,110],mesh:[152,354,248,110],bars:[400,354,240,110]
};
for(let i=0;i<10;i++)tiles[i]=[352+i*28,172,28,46];
export const carUV=Object.fromEntries(Object.entries(tiles).map(([name,[x,y,w,h]])=>
 [name,[(x+3)/W,1-(y+h-3)/H,(w-6)/W,(h-6)/H]]));
export const carAtlasBytes=Math.ceil(W*H*4*4/3);

function rect(c,color,x,y,w,h,r=0){
 c.fillStyle=color;
 if(!r)return c.fillRect(x,y,w,h);
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function polygon(c,color,...points){
 c.fillStyle=color;c.beginPath();
 for(const [x,y]of points)c.lineTo(x,y);
 c.closePath();c.fill();
}
function dot(c,color,x,y,r){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function ramp(c,y,h,...colors){
 const shade=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((col,i)=>shade.addColorStop(i/(colors.length-1),col));
 return shade;
}
function metal(c,y,h){
 return ramp(c,y,h,'#6d7781','#f9ffff','#cddbe1','#596170','#323844','#c8ccce','#eef1ec');
}

function wheel(c,small){
 c.translate(86,86);dot(c,'#111317',0,0,86);
 for(let i=0;i<80;i++){
  c.rotate(Math.PI/40);rect(c,i%5?'#282a2b':'#303334',-1,-83,2,i%5?5:11);
 }
 for(const [r,col]of [[76,'#34383a'],[74,'#202124'],[72,'#111319'],[68,'#373639'],[67,'#17191b'],
  [63,metal(c,-63,126)],[59,'#40454b'],[54,'#1d2022'],[44,'#595c5c'],[39,'#45464a']])dot(c,col,0,0,r);
 if(small){
  dot(c,'#17191d',0,0,57);dot(c,metal(c,-43,86),0,0,46);dot(c,'#747981',0,0,42);
  dot(c,ramp(c,-40,80,'#dfebf2','#fff','#d4d4ce','#afb2b5'),0,0,40);
  for(let i=0;i<8;i++){c.rotate(Math.PI/4);rect(c,'#d7d9db',-4,-63,8,10,3);}
  dot(c,'#c3cad3',0,0,14);dot(c,'#393b40',0,0,11);dot(c,metal(c,-10,20),0,0,8);return;
 }
 rect(c,'#797871',-40,-15,15,30,6);
 const n=5;
 for(let i=0;i<n;i++){
  c.rotate(2*Math.PI/n);
  polygon(c,'#292d35',[-6,-14],[-18,-56],[16,-56],[7,-14]);
  for(const s of [-1,1]){
   polygon(c,'#858a8f',[s*7,-12],[s*18,-57],[s*4,-59],[0,-17]);
   polygon(c,'#d3dad9',[s*8,-12],[s*17,-58],[s*9,-59],[0,-17]);
   polygon(c,'#fff',[s*8,-12],[s*17,-58],[s*14,-58]);
  }
  dot(c,'#323436',0,-16,4);dot(c,'#b9c1ca',0,-16,2);
 }
 dot(c,'#303239',0,0,12);dot(c,metal(c,-10,20),0,0,10);dot(c,'#adb3bb',0,0,6);
}

// Original fictional numbers. A single strip of digit tiles can be combined
// on each car without creating per-vehicle textures or materials.
function plate(c,key,w,h){
 const ink='#11342c';
 c.textAlign='center';c.textBaseline='middle';
 if(key.length===1){
  rect(c,'#fafaf6',0,0,w,h);
  c.fillStyle=ink;c.font='bold 42px Helvetica, sans-serif';c.fillText(key,w/2,h*.56,w-8);
  return;
 }
 rect(c,'#2c3135',0,0,w,h);rect(c,metal(c,0,h),3,3,w-6,h-6,8);
 rect(c,'#fafaf6',7,7,w-14,h-14,6);
 for(const x of [28,w-28]){
  dot(c,'#949b99',x,19,4);dot(c,'#555f60',x,20,2);rect(c,'#fefefe',x-2,17,4,1);
 }
 c.fillStyle=ink;c.font='bold 22px sans-serif';
 c.fillText(key==='small'?'京都 580':'京都 300',w/2,24,93);
 c.fillText(key==='small'?'そ':'つ',23,59,21);
 rect(c,ink,91,55,13,4,1);
}

function lens(c,x,y,r){
 c.save();c.translate(x,y);c.scale(.801,1);c.translate(-x,-y);
 dot(c,'#10151f',x,y,r+3);dot(c,metal(c,y-r,r*2),x,y,r);
 dot(c,'#eafafd',x,y,r*.82);dot(c,'#2a3542',x,y,r*.7);
 const g=c.createRadialGradient(x,y-r*.29,1,x,y,r*.65);
 g.addColorStop(0,'#f7feff');g.addColorStop(.3,'#adc6d9');g.addColorStop(.65,'#425169');g.addColorStop(1,'#151920');
 dot(c,g,x,y,r*.64);dot(c,'#deffff',x-r*.28,y-r*.3,r*.1);c.restore();
}
function lamp(c,key,w,h){
 const red=key==='tail'||key==='marker';
 rect(c,red?'#3e0c1a':'#24282e',0,0,w,h);
 rect(c,red?ramp(c,0,h,'#3a0713','#d12332','#710818','#480711'):metal(c,0,h),6,6,w-12,h-12,8);
 if(red){
  for(let i=14;i<w-9;i+=6)rect(c,'#ff847b4d',i,11,2,h-22);
  rect(c,'#fc4e42',11,h*.26,w-21,h*.12,5);rect(c,'#ffc4a1',16,h*.27,w-29,2);
  if(key==='tail'){
   rect(c,metal(c,39,17),16,41,88,17,4);
   for(let i=110;i<w-14;i+=9)rect(c,'#fd7e69',i,43,3,12,2);
   rect(c,'#d4131a',12,64,w-21,9,5);
  }
  return;
 }
 rect(c,'#1a202a',10,11,w-20,h*.63,10);
 if(key==='round')lens(c,54,62,41);
 else if(key==='head'){
  lens(c,63,41,26);
  polygon(c,'#e6f8fe',[18,62],[114,51],[w-12,21],[w-15,32],[115,63],[20,67]);
 }else for(const x of [42,99,154])lens(c,x,40,21);
 rect(c,'#f6ffff',14,h-22,w-28,6,3);
 for(let i=w-35;i<w-12;i+=6)rect(c,'#ffa233',i,18,4,15,3);
}

function rolledPaint(c,key,w,h){
 if(key==='hood'){
  const gleam=c.createLinearGradient(0,0,w,0);
  for(const [t,col]of [[0,'#ccd4db'],[.065,'#eef1f4'],[.14,'#fff'],[.16,'#e4e7ea'],[.23,'#eceff2'],
   [.49,'#f4f7ff'],[.77,'#eceff2'],[.84,'#e4e7ea'],[.86,'#fff'],[.935,'#eef1f4'],[1,'#ccd4db']])gleam.addColorStop(t,col);
  rect(c,gleam,0,0,w,h);rect(c,ramp(c,0,h,'#39384036','#decdb500','#fff1'),0,0,w,h);
  return;
 }
 const sky=c.createLinearGradient(0,0,0,h);
 const stops=key==='paint'?
  [[0,'#f3f6f8'],[.051,'#fff'],[.076,'#c4d0dc'],[.11,'#d7dfea'],[.19,'#e7f0f7'],[.31,'#f7fcff'],
   [.424,'#fdfaf7'],[.476,'#e0d7ce'],[.519,'#d0c6c0'],[.716,'#d0c9c1'],[.799,'#eeeef0'],[.832,'#fff'],[.86,'#afb1ba'],[1,'#aeaeaf']]:
  [[0,'#c5cfda'],[.08,'#fff'],[.153,'#dbe2e7'],[.375,'#fff'],[.58,'#eceae4'],[.632,'#cfccc9'],[.648,'#abb3c2'],[.677,'#fff'],[.803,'#ece9e5'],[.915,'#c3c2c4'],[1,'#6d7581']];
 for(const [t,col]of stops)sky.addColorStop(t,col);
 rect(c,sky,0,0,w,h);
 if(key==='paint'){
  polygon(c,'#4481ae12',[0,12],[37,21],[68,17],[102,24],[w,21],[w,67],[86,67],[0,78]);
  polygon(c,'#34475811',[0,52],[15,55],[18,69],[37,70],[38,65],[92,66],[95,50],[123,50],[w,39],[w,78],[0,86]);
 }
}

function finishes(c,key,w,h){
 if(key==='glass'){
  rect(c,ramp(c,0,h,'#202734','#364555','#668498','#3e515e','#18232d','#101926'),0,0,w,h);
  polygon(c,'#d9f3ff13',[96,0],[134,0],[62,h],[24,h]);
  polygon(c,'#e2f3ff0b',[141,0],[146,0],[74,h],[69,h]);
 }else if(key==='chrome')rect(c,metal(c,0,h),0,0,w,h);
 else if(key==='tire'){
  rect(c,'#1d2024',0,0,w,h);
  for(let i=8;i<h;i+=8)rect(c,'#0b0d10',0,i,w,2);
  for(let i=1;i<w;i+=11)polygon(c,'#15171a',[i,0],[i+3,0],[i+10,15],[i+3,42],[i,42],[i+7,15]);
 }else if(key==='handle'){
  rect(c,'#414449',0,0,w,h);
  rect(c,metal(c,4,h-8),4,4,w-8,h-8,6);rect(c,'#232629',w-29,7,2,h-14);
  rect(c,'#383b40',w-21,18,10,7,2);
 }else if(key==='inspection'){
  rect(c,'#d8eff9',0,0,w,h);rect(c,'#799dc8',4,4,w-8,h-8);
  c.fillStyle='#fff';c.font='bold 30px sans-serif';c.fillText('9',26,34);
 }else if(key==='perforated'){
  rect(c,ramp(c,0,h,'#f4f9ff','#b6bfc9','#9ca39f'),0,0,w,h);
  for(let y=10;y<h-7;y+=9)for(let x=8;x<w;x+=8)dot(c,'#171c23',x,y,2.65);
 }else if(key==='mesh'||key==='bars'){
  rect(c,'#14191f',0,0,w,h);
  for(let y=12;y<h;y+=12)rect(c,'#333a42',0,y,w,2);
  for(let x=13;x<w;x+=19)rect(c,'#090b0f',x,0,4,h);
  if(key==='bars')for(let y=5;y<h;y+=21)rect(c,metal(c,y,12),0,y,w,12);
 }else rect(c,'#fff',0,0,w,h);
}

export function carAtlas(){
 if(!globalThis.document?.createElement)return null;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');if(!c)return null;
 for(const [key,[x,y,w,h]] of Object.entries(tiles)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  if(key==='paint'||key==='hood'||key==='bumper')rolledPaint(c,key,w,h);
  else if(key==='alloy'||key==='compact')wheel(c,key==='compact');
  else if(key==='plate'||key==='small'||key.length===1)plate(c,key,w,h);
  else if(['head','tail','marker','round','projector'].includes(key))lamp(c,key,w,h);
  else finishes(c,key,w,h);
  c.restore();
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 map.name='JR Inari · glass, alloy wheels, lamps and Kyoto plates';
 return map;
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

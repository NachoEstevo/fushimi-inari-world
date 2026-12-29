import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';

// Original plates. The colours and the relationship between the high LED,
// route strip and yellow pocket edge follow the refurbished 205-1000.
// https://style.design-the-sight.com/?p=1998
const width=1024,height=640;
const tiles={
 lower:[0,0,320,140],leaf:[320,0,220,140],glass:[540,0,160,140],seat:[700,0,140,140],priority:[840,0,184,140],
 high:[0,140,320,56],local:[320,140,216,56],nara:[536,140,176,56],fleet:[712,140,112,56],jr:[824,140,104,56],paper:[928,140,96,56],
 header:[0,196,480,85],floor:[480,196,320,85],vents:[800,196,224,85],
 warning:[0,281,224,60],steel:[224,281,126,60],roof:[350,281,98,60],blue:[448,281,184,60],rush:[632,281,188,60],
 car1:[820,281,51,60],car2:[871,281,51,60],car3:[922,281,51,60],car4:[973,281,51,60],
 route:[0,341,656,132],inari:[656,341,184,132],uji:[840,341,184,132],
 fan:[0,473,166,167],intake:[166,473,82,167],momo:[248,473,152,167],deer:[400,473,168,167],truck:[568,473,216,167],
 glove:[784,473,64,64],grip:[784,537,64,103],prioritySign:[848,473,176,94],pillar:[848,567,82,73],rim:[930,567,50,73],brake:[980,567,44,73]
};
export const stoppedUV=Object.fromEntries(Object.entries(tiles).map(([key,[x,y,w,h]])=>
 [key,[(x+2)/width,1-(y+h-2)/height,(x+w-2)/width,1-(y+2)/height]]));

function rect(c,color,x,y,w,h,r=0){
 c.fillStyle=color;
 if(!r)c.fillRect(x,y,w,h);
 else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
}
function fade(c,w,h,...ink){
 const g=c.createLinearGradient(0,0,w,h);
 ink.forEach((k,i)=>g.addColorStop(i/(ink.length-1),k));
 return g;
}
function text(c,t,x,y,size,color='#faf6e6',max=990){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
 c.font='bold '+size+'px "Hiragino Sans", "Yu Gothic", sans-serif';c.fillText(t,x,y,max);
}
function line(c,color,weight,...points){
 c.strokeStyle=color;c.lineWidth=weight;c.beginPath();
 for(const [x,y] of points)c.lineTo(x,y);
 c.stroke();
}

function livery(c,key,w,h){
 if(key==='pillar'){
  rect(c,fade(c,w,0,'#898580','#afafa9','#c6c3bb','#b2b2ad','#8a8a86'),0,0,w,h);
  rect(c,fade(c,0,h,'#655f5a91','#ebece42e','#f1e6dc36','#2527265c'),0,0,w,h);
  return;
 }
 if(key==='glass'){
  rect(c,fade(c,0,h,'#1f4555','#58899c','#90afbb','#618993','#304b50'),0,0,w,h);
  for(const x of [38,66,118])line(c,'#def6ff66',x===38?13:4,[x,0],[x-31,h]);
  return;
 }
 if(key==='blue'){rect(c,fade(c,0,h,'#60c9eb','#26acdc','#1591c2'),0,0,w,h);return;}
 if(key==='leaf'){
  rect(c,fade(c,w,0,'#8b8783','#c3c1be','#a9aaa9','#c7c5c1','#a9aaa8'),0,0,w,h);
  rect(c,fade(c,0,h,'#27292b41','#2a292921','#fffcef30','#191e1f28','#26231e5f'),0,0,w,h);
  for(const y of [h-15,h-8])rect(c,'#323533a8',0,y,w,2);
 }else{
  rect(c,fade(c,0,h,'#8b8582','#bcb9b4','#b2b2b0','#d3d0cb','#b7b8b7','#969390'),0,0,w,h);
 }
 for(let y=0;y<h;y+=2)rect(c,y%6?'#353b410b':'#fffce614',0,y,w,1);
 if(key==='steel'||key==='leaf')return;
 const y=key==='high'?17:32,b=key==='high'?17:42;
 rect(c,'#1b242b',0,y-2,w,b+4);rect(c,'#e8ede4',0,y+b+2,w,1);
 rect(c,fade(c,0,b+y,'#8ae2fc','#31b7e8','#1598c9'),0,y,w,b);
 for(const j of key==='high'?[7,42]:[13,84,101,117,131]){
  rect(c,'#4a4a4a88',0,j,w,3);rect(c,'#e4e1da',0,j,w,1);
 }
}
function figure(c,x,y,size,color){
 rect(c,color,x-size*.19,y,size*.38,size*.38,8);
 rect(c,color,x-size*.32,y+.43*size,size*.64,size*.83,4);
 for(const s of [-1,1])rect(c,color,x+size*s*.16-size*.11,y+size,size*.22,size*.75);
}
function cloth(c,key,w,h){
 const a=key==='priority';
 const colors=a?['#192520','#283832','#40524a','#192722']:['#353755','#424a78','#565e8c','#373c62'];
 rect(c,fade(c,0,h,...colors),0,0,w,h);
 if(a)for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  figure(c,10+31*i+8*(j%2),10+43*j,13,['#ddb74a','#d1514b','#7ab086','#78a6d2'][(i+j)%4]);
 }
 for(let i=1;i<w;i+=3)rect(c,'#e6dfdf0a',i,0,1,h);
 for(let i=1;i<h;i+=3)rect(c,'#1816240d',0,i,w,1);
}
function destination(c,key,w,h){
 if(key==='jr'||key==='fleet'){
  rect(c,'#151f23',0,0,w,h);if(key==='jr')c.transform(1,0,-.12,1,4,0);
  if(key==='jr')text(c,'JR',w/2,h/2+2,46);
  else{text(c,'NE406',w/2,12,13,'#d4e4d7');text(c,'1002',w/2,36,33);}
  return;
 }
 rect(c,'#12181b',0,0,w,h);
 if(key==='header'){
  rect(c,'#e9e8e4',0,0,w,h);rect(c,'#181d22',23,5,w-46,h-10,29);
  text(c,'普通',80,44,25,'#a3d775');text(c,'奈良ゆき',196,44,34,'#ffab48');
  text(c,'for Nara',361,45,25,'#ffb455');
 }else if(key==='local'){
  text(c,'普通',36,30,22,'#d1eca7');text(c,'奈 良',116,30,28,'#ffad46');text(c,'NARA',182,30,15,'#ffd58b');
 }else text(c,'奈  良',w/2,h/2+3,39,'#ffad47');
 if(key==='header'){
  c.beginPath();c.roundRect(23,5,w-46,h-10,29);c.clip();
 }
 for(let i=5;i<w;i+=4)rect(c,'#05060b32',i,0,1,h);
 for(let i=5;i<h;i+=4)rect(c,'#05060b31',0,i,w,1);
}

// Schematic of the local service. Every intermediate stop has a mark,
// with larger labels for interchanges and the points of interest.
function route(c,w,h){
 rect(c,'#f4f2e8',0,0,w,h);rect(c,'#ad7d2d',9,7,35,32,3);text(c,'D',27,24,24);
 text(c,'奈良線  Nara Line',147,25,20,'#223432');
 text(c,'宇治・奈良方面    for Uji & Nara',482,24,19,'#223432');
 const stops=[[0,'京都','Kyoto'],[2,'稲荷','Inari'],[5,'六地蔵','Rokujizo'],[8,'宇治','Uji'],[10,'新田','Shinden'],[14,'山城多賀','Yamashiro-Taga'],[18,'木津','Kizu'],[20,'奈良','Nara']];
 rect(c,'#ac7b33',28,57,595,9);
 for(let i=0;i<21;i++){
  const x=29+i*29.8;
  rect(c,'#684c23',x-5,56,11,11,8);rect(c,'#fffefa',x-3,58,7,7,4);
 }
 for(const [i,jp,en]of stops){
  const x=29+i*29.8,color=i===2?'#af3a21':'#243136';
  rect(c,color,x-10,51,21,21,12);rect(c,'#faf2d5',x-6,55,13,13,9);
  text(c,jp,x,87,17,color);text(c,en,x,111,13,color);
 }
}
function notice(c,key,w,h){
 rect(c,'#f5f1df',0,0,w,h);
 if(key==='prioritySign'){
  rect(c,'#13764f',4,4,w-8,h-8,7);text(c,'優先座席',w/2,24,21);
  for(let i=0;i<4;i++)figure(c,31+i*37,42,20,'#fbf8ec');
 }else if(key==='glove'){
  for(let i=0;i<4;i++)rect(c,'#173d46',16+i*7,18-7*Math.sin(i),5,25,4);
  rect(c,'#173d46',16,28,26,22,7);line(c,'#173d46',6,[40,39],[49,26]);
  c.strokeStyle='#d64330';c.lineWidth=5;c.beginPath();c.arc(32,32,26,0,Math.PI*2);c.stroke();
  line(c,'#d64330',5,[14,13],[50,50]);
 }else if(key==='grip'){
  rect(c,'#494b4d',0,0,w,h);rect(c,'#d7d4ca',5,4,w-10,h-8,22);
  rect(c,fade(c,w,0,'#aea699','#292c2b','#5b574c'),13,9,w-26,h-18,18);
 }else if(key==='warning'||key==='rush'){
  const tone=key==='warning'?'#c13425':'#225786';
  rect(c,tone,4,4,w-8,h-8,4);if(key==='warning'){
   text(c,'ドアにご注意',w/2,22,21);text(c,'Watch the doors',w/2,45,14);
  }else{
   text(c,'かけこみ乗車は危険',w/2,22,18);text(c,'Do not rush',w/2,45,14);
  }
 }else{
  rect(c,'#263a43',0,0,w,h);text(c,key.slice(-1),w/2,h/2+1,38);
 }
}

function poster(c,key,w,h){
 const [jp,roman,color]={
  inari:['稲荷','I N A R I','#263d4a'],deer:['奈良','N A R A','#773b2a'],
  uji:['宇治','U J I','#275246'],momo:['桃山','M O M O Y A M A','#5d4251']
 }[key];
 const plum=key==='momo',green=key==='uji',sky=key==='inari'?'#8cc1c4':green?'#8fbdab':plum?'#e2b4b4':'#e6b487';
 rect(c,fade(c,0,h,sky,'#fff2d2','#e1ba7c'),0,0,w,h);
 rect(c,'#fff7de',w*.45,12,42,42,30);
 for(let i=0;i<6;i++){
  const tone=green?'#7b9963':plum?'#bd7c89':key==='inari'?'#678e7d':'#ae7043';
  rect(c,tone,-72+67*i,h*.51-15*Math.cos(i*5),125,100,61);
 }
 if(key==='inari'){
  for(const x of [28,146])rect(c,'#a32818',x,38,12,95);
  rect(c,'#d3441c',11,36,162,8);line(c,'#332e28',6,[4,28],[44,34],[142,34],[180,28]);rect(c,'#cb3d1a',15,56,154,7);
  rect(c,'#4a3b28',84,43,16,22);
  for(let i=0;i<8;i++)rect(c,'#d6bc96',73-i*4,72+i*5,36+i*8,3);
 }else if(green){
  rect(c,'#4c8585',0,76,w,46);
  for(let i=0;i<14;i++)rect(c,'#a5c4ad',i*39%w,76+i*19%28,18,2);
  rect(c,'#67452d',0,66,w,7);rect(c,'#944936',0,55,w,4);
  for(let i=0;i<7;i++)rect(c,'#714531',11+i*30,51,4,41);
 }else if(plum){
  line(c,color,7,[9,142],[23,68],[78,17]);line(c,color,4,[21,77],[70,63],[129,23]);
  for(const [x,y]of [[28,51],[65,22],[80,55],[115,32],[51,64],[112,77]]){
   for(let i=0;i<5;i++)rect(c,'#ffeadd',x+11*Math.sin(1.26*i),y+11*Math.cos(1.26*i),13,13,8);
   rect(c,'#d07943',x+2,y+2,9,9,5);
  }
 }else{
  rect(c,'#643821',94,92,34,65,17);
  rect(c,'#643821',89,74,42,41,23);
  for(const d of [-1,1]){
   const x=110+14*d;line(c,'#643821',5,[x,83],[x+12*d,59],[x+9*d,40]);
   line(c,'#643821',4,[x+12*d,57],[x+25*d,44]);line(c,'#643821',8,[x,88],[x+24*d,77]);
   rect(c,'#ecd6ad',x-3,87,5,5,4);
  }
 }
 rect(c,color,0,h-27,w,27);
 text(c,jp+'    '+roman,w/2,h-12,15,'#fff6e6',w-13);
}
function fittings(c,key,w,h){
 if(key==='roof'){
  rect(c,fade(c,w,0,'#c5c3bf','#d8d8d4','#c1beba'),0,0,w,h);
  for(let x=9;x<w;x+=14){
   rect(c,'#545854',x,0,2,h);rect(c,'#e4e6de',x+2,0,2,h);
  }
  return;
 }
 if(key==='fan'||key==='intake'){
  const fan=key==='fan';
  rect(c,'#b1b0ac',0,0,w,h);
  if(fan){c.beginPath();c.arc(w/2,h/2,77,0,Math.PI*2);c.clip();}
  rect(c,'#28292a',0,0,w,h);
  for(let i=6;i<w;i+=9)rect(c,'#acaeac',i,0,fan?1:2,h);
  for(let j=4;j<h;j+=fan?12:19)rect(c,'#989a96',0,j,w,fan?1:3);
  if(fan)rect(c,'#a5a5a0',80,0,5,h);
  return;
 }
 if(key==='floor'){
  rect(c,fade(c,w,0,'#48413a','#7d766f','#aaa39a','#bbb6ac','#aaa39a','#7d766f','#48413a'),0,0,w,h);
  for(let i=0;i<1646;i++)rect(c,i%2?'#39332f32':'#fffddd27',(i*1999)%w,(i*i*3+i*91)%h,1,1);
  return;
 }
 if(key==='rim'){
  rect(c,fade(c,0,h,'#a66018','#f4a723','#ffcf71','#ffb42c','#9e591d'),0,0,w,h);return;
 }
 if(key==='brake'){
  rect(c,'#ff2b1f',0,0,w,h);return;
 }
 rect(c,'#2d3438',0,0,w,h);
 for(let x=4;x<w;x+=9)rect(c,'#959794',x,0,4,h);
 for(let y=6;y<h;y+=25)rect(c,'#666966',0,y,w,3);
 if(key==='truck'){
  rect(c,'#1b2223',0,0,w,h);rect(c,'#393838',4,14,w-8,106,12);
  for(const x of [31,w-31]){
   for(let y=22;y<90;y+=10)rect(c,'#706e65',x-14,y,28,5);
   for(let r=25;r>3;r-=6)rect(c,r%4===1?'#302c28':'#817c74',x-r,111-r,r*2,r*2,r);
  }
 }
}

export function stoppedAtlas(){
 if(!globalThis.document?.createElement)return null;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');if(!c)return null;
 paintTiles(c);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 map.name='Inari · Nara line local, pressed steel, seating and signs';
 return sharpPrint(map,paintTiles);
}

function paintTiles(c){
 for(const [key,[x,y,w,h]]of Object.entries(tiles)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  if(key==='paper')rect(c,'#fff',0,0,w,h);
  else if(key==='route')route(c,w,h);
  else if(['lower','leaf','glass','high','steel','blue','pillar'].includes(key))livery(c,key,w,h);
  else if(['seat','priority'].includes(key))cloth(c,key,w,h);
  else if(['local','nara','fleet','jr','header'].includes(key))destination(c,key,w,h);
  else if(['inari','uji','deer','momo'].includes(key))poster(c,key,w,h);
  else if(['floor','vents','fan','intake','roof','truck','rim','brake'].includes(key))fittings(c,key,w,h);
  else notice(c,key,w,h);
  c.restore();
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

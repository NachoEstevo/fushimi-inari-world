import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';
import {curledFox,drawStationFascia} from './keihan-station-art.mjs';

// One small sheet for both porches, signs, sleepers and the crossing deck.
// Bounds use canvas pixels. Keep the white swatch clear for far mip levels.
const tiles={
 paper:[948,469,32,32],lamp:[887,462,39,36],pavers:[883,375,78,78],fox:[965,375,58,58],fascia:[0,0,684,108],direction:[0,112,480,74],
 platform:[0,190,480,62],tickets:[484,112,200,58],damper:[484,174,200,78],
 warning:[688,0,106,124],intercom:[688,128,106,124],locker:[798,0,226,252],
 gravel:[0,256,256,256],floor:[260,256,256,256],cedar:[520,256,256,256],plate:[780,256,244,112],
 screen:[780,372,100,140]
};
export const railUV=Object.fromEntries(Object.entries(tiles).map(([key,[x,y,w,h]])=>
 [key,[(x+2)/1024,1-(y+h-2)/512,(x+w-2)/1024,1-(y+2)/512]]));

function signs(c,tile,rect,type){
 drawStationFascia(c,684,108,'#5c6e7e');
 tile('direction','#1d3341');
 rect(4,62,472,7,'#4ca783');rect(11,8,46,47,'#ffffff');
 type('1',34,34,42,43,'#1e4f50');
 c.scale(1.2,1);
 type('三条・出町柳方面',220,21,30,310);
 type('for Sanjo & Demachiyanagi',220,47,19,310);
 tile('platform','#f9f1df');
 // The main platform plates are about 5:1, versus 8:1 in the sheet.
 rect(4,48,472,10,'#338567');c.scale(1.6,1);rect(7,8,49,34,'#314646');
 type('KH34',31.5,26,15,43);type('伏見稲荷',113,24,25,102,'#273039');
 type('Fushimi-inari',230,25,18,118,'#223537');
 tile('tickets','#2a6552');type('きっぷうりば',100,20,26,174);type('Tickets',100,43,15,180);
 tile('damper','#313e4a');
 for(let y=4;y<76;y+=7){rect(3,y,194,4,'#77868c');rect(3,y,194,1,'#a0a4a4');}
 for(const [k,txt]of [['warning',["Don't stop",'踏切内','停車禁止','정차금지']],['intercom',['非常','ボタン','Emergency']]]){
  tile(k,'#3c3020');rect(4,4,98,116,k==='warning'?'#fbd03e':'#ebeee8');
  txt.forEach((v,i)=>type(v,53,slot(i,txt.length),i?24:26,85,k==='warning'?'#26202a':'#ac2815'));
 }
 function slot(i,n){return (i+.5)*108/n+8;}
 tile('locker','#40465a');
 curledFox(c,24,13,1.16,1);curledFox(c,197,121,1.13,-1);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const x=i*74+3,y=j*82+3;
  c.strokeStyle='#171e2d';c.lineWidth=3;c.strokeRect(x,y,74,82);
  rect(x+2,y+2,70,1,'#888997');rect(x+59,y+14,10,47,'#222a30');
  rect(x+60,y+17,8,9,'#c3bb87');rect(x+60,y+35,8,5,'#a0b2be');
  rect(x+62,y+46,4,7,'#d95131');
 }
 tile('screen','#18323c');
 rect(9,10,82,20,'#f5eee0');type('乗車券',50,20,14,74,'#1b5146');
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)rect(9+28*k,35+j*18,26,15,j===0?'#e9b563':'#afd1c8');
 rect(9,110,82,19,'#329474');type('ENGLISH',50,120,9,74);
}

function railMap(){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return null;
 paintCrossing(c);
 const map=new THREE.CanvasTexture(canvas);
 map.name='Keihan south crossing · signs and materials';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return sharpPrint(map,paintCrossing);
}

function paintCrossing(c){
 const k=(c.canvas?.width||1024)/1024;
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 const type=(text,x,y,size,width,ink='#fffdf1')=>{
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+size+'px sans-serif';c.fillText(text,x,y,width);
 };
 function tile(name,base){
  const [x,y,w,h]=tiles[name];c.setTransform(k,0,0,k,x*k,y*k);rect(0,0,w,h,base);
 }
 rect(0,0,1024,512,'white');
 signs(c,tile,rect,type);
 let seed=513;
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
 tile('gravel','#595353');
 const shades=['#857b70','#74716f','#a39b92','#928879','#c2b8af','#5b5651','#685f5a'];
 for(let j=0;j<2700;j++){
  const x=random()*256,y=random()*256,w=2+random()*9,h=1+random()*6;
  c.fillStyle=shades[j%7];
  c.beginPath();c.moveTo(x-w*.4,y);c.lineTo(x+random()*w*.5,y-h*.46);
  c.lineTo(x+w*.58,y);c.lineTo(x+.16*w,y+h*.54);c.fill();
 }
 tile('cedar','#a97b57');
 for(let i=0;i<16;i++){
  const x=i*16;
  rect(x,0,16,256,['#a9764d','#af8156','#b08d6d','#b48a61','#986940'][i%5]);
  rect(x,0,1.4,256,'#604330');rect(x+2,0,.8,256,'#ce9c70');
 }
 for(let i=0;i<1250;i++)rect(random()*256,random()*196,.4+random()*.6,6+random()*54,i%2?'#7043284d':'#f1bd9436');
 tile('floor','#bbbfc0');
 for(let i=0;i<6;i++){
  const x=256*i/6;
  rect(x,0,1.5,256,'#575866');rect(x+2,0,.9,256,'#dadad7');
  for(let j=0;j<16;j++)rect(x+5,16*j+6,33,2.5,'#8a8e8b');
 }
 const x=184;rect(x,0,37,256,'#dfad3d');
 for(let i=0;i<4;i++){rect(x+2+i*9,0,5.5,256,'#b98732');rect(x+3+i*9,0,3.7,256,'#f1c654');}
 tile('plate','#e1dfd8');
 for(let i=0;i<6;i++){
  rect(i*42,0,1.2,112,'#999995');
  for(let p=0;p<30;p++)rect(i*42+random()*32,random()*108,3+random()*5,.9,'#aea89f88');
 }
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
  rect(i*42+5,10+j*90,3,3,'#858580');rect(i*42+6,12+j*90,2,2,'#ffffff');
 }
 tile('pavers','#aea9a2');
 for(let j=0;j<6;j++)for(let i=-1;i<3;i++){
  const x=i*26+(j%2)*13,a=Math.max(0,x),b=Math.min(78,x+25);
  if(b<=a)continue;
  rect(a,j*13,b-a,12,'hsl(36,9%,'+(75+random()*8)+'%)');
  rect(a,j*13,b-a,1,'#e3dfdc');
 }
 tile('fox','#616570');curledFox(c,9,6,.377,1);
 tile('lamp','#ffedce');
}

export function railMaterial(){
 const m=new THREE.MeshStandardMaterial({map:railMap(),vertexColors:true,roughness:.8,metalness:.05,side:THREE.DoubleSide});
 m.name='Keihan · crossing, portal and approach';
 if(m.map){
  // Isolate the backlit signs, ticket screens and recessed soffit lenses.
  // A quarter-resolution mask leaves the rails and wall panelling dark.
  const c=document.createElement('canvas');c.width=256;c.height=128;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#000';ctx.fillRect(0,0,256,128);
  for(const key of ['fascia','direction','tickets','platform','screen','lamp']){
   const [x,y,w,h]=tiles[key];
   ctx.globalAlpha=key==='lamp'?1:key==='screen'?.65:.33;
   ctx.drawImage(m.map.image,x,y,w,h,x/4,y/4,w/4,h/4);
  }
  m.emissiveMap=new THREE.CanvasTexture(c);m.emissiveMap.colorSpace=THREE.SRGBColorSpace;
  m.emissiveMap.name='Keihan · masked station lights';
 }
 m.emissive.set('#ffebcb');m.emissiveIntensity=m.emissiveMap?.24:0;
 return m;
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

import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';

// One small generated sheet per station. Only the four top panels and
// the destination blinds change between the two sites. Reserve gutters
// around letterforms to avoid bleed into adjacent metal and glass.
const cells={
 station:[0,0,352,88],sub:[352,0,160,88],side:[0,88,334,72],annex:[334,88,178,72],
 line:[0,160,222,66],way:[222,160,194,66],taxi:[416,160,96,66],
 tiles:[0,226,132,126],glass:[132,226,126,126],machine:[258,226,66,126],map:[324,226,188,126],
 cement:[0,352,132,128],shop:[132,352,126,128],vendor:[258,352,90,147],
 beacon:[348,352,96,64],clock:[444,352,68,68],bus:[348,420,164,60]
};
export const stopUV={paper:[.992,.014,.992,.014]};
for(const [key,[x,y,w,h]]of Object.entries(cells))stopUV[key]=[(x+4)/512,1-(y+h-4)/512,(x+w-4)/512,1-(y+4)/512];

function prints(omiya){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');
 if(!c)return;
 const white='#fff9e8',ink='#223643',blue='#155887',red='#77132a',lilac='#743790';
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
 const text=(t,x,y,h,k,w)=>{
  c.font='bold '+h+'px "Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.fillText(t,x,y,w);
 };
 const disc=(x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=k;c.fill();};
 function cell(id,bg,draw){
  const [x,y,w,h]=cells[id];
  c.save();c.translate(x,y);rect(0,0,w,h,bg);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore();
 }
 let seed=94272;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 rect(0,0,512,512,'white');
 cell('station',omiya?'#29272c':white,(w,h)=>{
  const fg=omiya?white:ink;
  rect(0,h-12,w,12,omiya?lilac:blue);
  if(omiya){
   rect(6,7,80,62,lilac);text('嵐 電',46,29,25,white,69);text('RANDEN',46,55,17,white,70);
  }else text('JR',53,41,51,blue,72);
  text(omiya?'四条大宮駅':'二 条 駅',215,30,42,fg,238);
  text(omiya?'Shijo-Omiya Station':'NIJO  STATION',215,62,19,fg,222);
 });
 cell('sub',omiya?lilac:'#23694e',(w,h)=>{
  text(omiya?'嵐 山':'みどりの券売機',w/2,31,omiya?36:25,white,w-16);
  text(omiya?'Arashiyama':'JR Tickets',w/2,62,21,white,w-17);
 });
 cell('side',omiya?red:'#163744',(w,h)=>{
  rect(0,h-9,w,9,omiya?'#d4ad70':'#a9c9ca');
  text(omiya?'阪急 大宮駅':'VIERRA  二条',w/2,27,39,white,w-42);
  text(omiya?'Hankyu   Omiya Station':'NIJO  STATION  SHOPS',w/2,54,16,white,w-43);
 });
 cell('annex',omiya?'#2d4d64':'#295255',(w,h)=>{
  text(omiya?'交 番':'BiVi',w/2,26,36,white,w-28);
  text(omiya?'KOBAN':'二   条',w/2,54,17,white,w-20);
 });
 cell('line',omiya?'#182a32':white,(w,h)=>{
  text(omiya?'A13   嵐 山':'二   条',w/2,23,29,omiya?'#ffd276':ink,w-18);
  text(omiya?'ARASHIYAMA':'Nijō   ·   JR-E04',w/2,48,18,omiya?'#ffe394':blue,w-20);
 });
 cell('way',ink,(w,h)=>{
  rect(4,4,35,58,'#f3cd55');text('↑',21,33,28,ink,28);
  text(omiya?'きっぷ':'改札口',116,24,26,white,w-52);
  text(omiya?'Tickets':'Ticket Gate',116,49,16,white,w-56);
 });
 cell('taxi',white,(w,h)=>text('TAXI',w/2,h/2,31,'#335247',w-16));
 cell('tiles','#b9b8ad',(w,h)=>{
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   const x=i*w/6,y=j*h/6;
   rect(x,y,w/6-.77,h/6-.87,['#eae7dd','#e5e2d7','#d8d4ca','#e0dfd9'][Math.floor(rand()*4)]);
   rect(x,y,w/6-.76,.82,'#fffdf3');
  }
  for(let i=0;i<1234;i++)rect(w*rand(),h*rand(),1.48,.63,i%2?'#33332325':'#ffffff39');
 });
 cell('glass','#152733',(w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3f637c');g.addColorStop(.53,'#87a6b7');
  g.addColorStop(.548,'#536572');g.addColorStop(1,'#253a40');rect(2,1,w-5,h-4,g);
  for(let i=0;i<17;i++){
   const a=i*8,b=41+rand()*32;
   rect(a,b,8,85,'#1a2b3242');
   for(let j=0;j<7;j++)rect(a+1.72,b+4+j*7,4,3.43,'#ecf8ff2b');
  }
  for(const x of [3,w*.5,w-5]){rect(x,0,3,h,'#2f424c');rect(x+2,1,1,h,'#acbbc6');}
  rect(2,15,w-4,3,'#dee4d990');rect(2,h-7,w-4,4,'#424b53');
 });
 cell('cement','#dedcd5',(w,h)=>{
  for(let j=0;j<4;j++){
   rect(w*j/4,0,.99,h,'#82796868');
   for(let k=0;k<3;k++)disc(5+w*j/4,6+k*h/3,1.07,'#6e716455');
  }
  for(let i=0;i<1380;i++)rect(w*rand(),h*rand(),rand()*3,rand()*1.1,i%2?'#46383129':'#fffcfa77');
 });
 const palette=['#fdedcf','#cd4c32','#f6b448','#dae0a4','#6ea88b','#aac4d4'];
 for(const key of ['shop','vendor'])cell(key,key==='shop'?'#323331':'#e0dfd0',(w,h)=>{
  const n=key==='shop'?5:3;
  rect(5,6,w-10,10,white);rect(5,18,w-10,n*19,'#494439');
  for(let k=0;k<n;k++){
   const y=18+19*k;
   rect(6,y+15,w-12,3,'#b1a587');
   for(let x=8;x<w-11;x+=8){
    const a=y+rand()*6;
    rect(x,a,6,15+y-a,palette[Math.floor(rand()*palette.length)]);rect(x,a+5,6,2.7,white);
   }
  }
  if(key==='vendor'){
   rect(49,79,31,16,'#3c5360');rect(55,82,13,4,'#76b989');rect(11,112,w-22,18,'#322e27');
  }else for(let x=0;x<=w;x+=w/3)rect(x-2,0,4,h,'#747c7a');
 });
 cell('machine','#e0e2d8',(w,h)=>{
  rect(4,4,w-8,18,blue);text('きっぷ',w/2,14,12,white,w-16);
  rect(7,33,52,36,'#30404c');rect(11,37,44,27,'#95c4cd');
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)rect(13+10*i,41+7*j,8,4.6,j%2?white:'#eead57');
  rect(8,78,49,7,'#364442');rect(38,72,17,3,'#88b878');
  rect(9,94,25,8,'#1d3543');rect(36,92,21,3,'#e19e3d');
 });
 cell('map',white,(w,h)=>{
  rect(0,0,w,19,ink);text(omiya?'嵐電  Randen':'路線図  Route map',w/2,11,12,white,w-11);
  for(let i=0;i<5;i++){
   const y=32+i*17,col=[blue,lilac,red,'#49845d','#d66b26'][i];
   rect(14,y,w-28,3,col);rect(31+i*18,28,3,y-26,col);
   for(let x=14;x<w-11;x+=23){disc(x,y+1,3.43,ink);disc(x,y+1,2.43,white);rect(x-4,y-7,9,2,ink);}
  }
 });
 cell('beacon','#fffefa',()=>{});
 cell('clock',ink,(w,h)=>{
  disc(34,34,29,white);
  for(let i=0;i<12;i++)disc(34+25*Math.sin(i*Math.PI/6),34+25*Math.cos(i*Math.PI/6),1.93,ink);
  rect(32,13,4,23,ink);rect(33,32,18,4,ink);
 });
 cell('bus','#346355',(w,h)=>{
  text(omiya?'四条大宮':'二条駅前',w/2,21,22,white,w-18);
  text('Kyoto City Bus',w/2,43,15,white,w-22);
 });
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 map.name=omiya?'Kyoto · Shijō-Ōmiya signs':'Kyoto · Nijō signs';return map;
}
export const stationFinish=omiya=>templeMaterial(()=>prints(omiya));

export function stationLight(geometry,ground){
 const {position,normal,uv,color}=geometry.attributes,coeff=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),h=position.getY(i)-ground(x,z);
  const u=uv.getX(i),v=uv.getY(i),ny=normal.getY(i);
  const sign=v>.56||u>.67&&v>.062&&v<.312||u>.498&&u<.672&&v>.024;
  const window=u>.256&&u<.499&&v>.068&&v<.55;
  const hall=x< -2808&&x> -2839&&Math.abs(z+4885.74)<5.041&&h<4.8;
  const occlusion=sign?1:Math.min(1,.586+Math.max(0,h)*.44)*(hall?.801:1)*(ny<-.34?.734:1);
  const bounce=sign?1.135:ny>.47?.393:window?.824:.617;
  const glow=sign?1.472:window?.919:hall?.691:Math.max(.115,.493-h*.029);
  coeff[2*i]=Math.round(32767*bounce*occlusion);coeff[2*i+1]=Math.round(32767*glow*occlusion);
  if(occlusion<1)color.setXYZ(i,color.getX(i)*occlusion,color.getY(i)*occlusion,color.getZ(i)*occlusion);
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

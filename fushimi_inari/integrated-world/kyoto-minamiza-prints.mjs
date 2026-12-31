import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';

// Original playbills, seasonal motifs and the tall wooden maneki. Use
// traditional subjects instead of announcing a performance or a cast.
const names=['吉例顔見世','京の舞','顔見世興行','義経千本桜','連獅子','京鹿子娘道成寺','菅原伝授手習鑑','白浪五人男',
 '春の踊り','京の四季','都の春','秋の舞','東西合同','歌舞伎','南座','花の都','五條橋','寿式三番叟','鏡獅子','春興鏡獅子',
 '紅葉狩','弁天娘女男白浪','京舞','花見踊'];
const tiles={
 lamp:[768,0,148,232],sign:[916,0,108,320],window:[768,320,256,188],
 door:[0,576,192,244],ticket:[192,576,216,244],curtain:[408,576,328,182],
 rafter:[408,758,328,62],soffit:[736,576,288,154],edge:[736,730,288,52],
 roof:[0,820,496,204],name:[496,836,528,111],panel:[496,947,528,77],
 paper:[926,511,96,60],mason:[768,511,152,60],wood:[768,232,148,88],gold:[736,782,288,38]
};
names.forEach((_,i)=>tiles['board'+i]=[(i%12)*64,Math.floor(i/12)*288,64,288]);
export const theatreUV={};
for(const [id,[x,y,w,h]]of Object.entries(tiles)){
 const a=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
 theatreUV[id]=a;
 if(id==='roof')for(const n of [2,4,6]){
  const [u,v,s,t]=a;
  for(let j=0;j<n;j++)theatreUV['roof'+n+j]=[u,v+(t-v)*j/n,s,v+(t-v)*(j+1)/n];
 }
}
function sheet(){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');
 if(!c)return;
 const ink='#231b18',gold='#d0a35f',pearl='#ffe9ba',crimson='#ad2923';
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 function cut(key,bg,fn){
  const [x,y,w,h]=tiles[key];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,bg);fn?.(w,h);c.restore();
 }
 function type(txt,x,y,h,w,color,stroke=0){
  c.font='900 '+h+'px "Hiragino Mincho ProN","YuMincho",serif';
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.strokeText(txt,x,y,w);}
  c.fillText(txt,x,y,w);
 }
 function disc(x,y,r,t){
  c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
 }
 function flower(x,y,r,t,inside){
  for(let i=0;i<5;i++)disc(x+r*Math.sin(1.2566*i),y-r*Math.cos(1.2566*i),r*.7,t);
  disc(x,y,r*.33,inside);
 }
 cut('paper','#fff');
 cut('gold','#fce7a1',(w,h)=>{
  for(let x=0;x<w;x+=33)flower(x+12,18,8,'#a17147','#fff');
 });
 cut('wood','#916147',(w,h)=>{for(let j=0;j<h;j+=4)rect(0,j,w,1,'#725441');});
 cut('mason','#d0c0aa',(w,h)=>{
  for(let i=0;i<3;i++)rect(0,20*i,w,1,'#877967');
  for(let i=0;i<4;i++)rect(38*i+12,0,1,h,'#ad9a84');
 });
 cut('roof','#6f797a',(w,h)=>{
  for(let x=0;x<w;x+=14){
   rect(x,0,3,h,'#2f393d');rect(x+3,0,5,h,'#87948f');rect(x+4,0,2,h,'#bbbfac');
  }
  for(let y=0;y<h;y+=18)rect(0,y,w,2,'#293c4150');
 });
 for(const key of ['soffit','rafter','edge'])cut(key,'#776549',(w,h)=>{
  for(let i=0;i<w;i+=20){
   rect(i+3,-2,12,h+4,'#ffe8c7');rect(i+15,0,2,h,'#a78861');
   if(key==='edge')disc(i+8,h/2,5,'#775138');
  }
  rect(0,0,w,8,'#b89464');
 });
 for(const id of ['window','door','ticket'])cut(id,'#513429',(w,h)=>{
  for(let i=0;i<4;i++){
   const x=i*w/4;
   rect(x+3,6,w/4-6,h-12,id==='window'?'#544c47':'#ab7d58');
   rect(x+6,8,w/4-12,h*.67,id==='window'?'#4f5755':'#785746');
   for(let j=0;j<3;j++)rect(x+7,j*h*.216+9,w/4-14,h*.204,j?'#b79572':'#c4a172');
   rect(x+w/8,6,2,h*.68,'#58372d');rect(x+2,h*.22,2,h*.53,gold);
   if(id==='door')rect(x+w/4-10,h*.46,4,31,'#ffe4ad');
  }
  if(id==='ticket'){rect(0,118,w,126,'#714533');rect(0,0,w,49,ink);type('切 符 売 場',w/2,27,31,w-27,pearl);}
 });
 cut('lamp','#efa69a',(w,h)=>{
  rect(0,0,w,h,'#da3325');
  for(let y=0;y<h;y+=5)rect(0,y,w,1,'#620b15');
  for(let i=0;i<2;i++){
   type('南座'[i],74,66+99*i,92,w-19,'#ffe9be',13);
   type('南座'[i],74,66+99*i,92,w-19,ink,6);
  }
 });
 cut('sign','#762724',(w,h)=>{
  rect(6,6,w-12,h-12,gold);rect(9,9,w-18,h-18,ink);
  flower(54,44,11,gold,crimson);type('南',54,124,89,80,pearl,2);type('座',54,225,89,80,pearl,2);
 });
 cut('curtain','#442033',(w,h)=>{
  for(let x=0;x<w;x+=82){flower(x+41,80,16,pearl,crimson);rect(x,44,4,h-44,ink);}
  rect(0,h-11,w,4,gold);
 });
 names.forEach((name,i)=>cut('board'+i,i%2?'#dfba85':'#efd299',(w,h)=>{
  for(let x=2;x<w;x+=5)rect(x,3,1,h,'#a97a3b45');
  rect(3,0,3,h,'#987549');rect(58,0,3,h,'#f6dead');flower(32,19,8,i%3?'#714665':crimson,pearl);
  const step=232/name.length;
  [...name].forEach((ch,j)=>type(ch,32,38+(j+.5)*step,Math.min(62,step+1),49,ink,2.66));
  rect(46,264,11,12,crimson);
 }));
 cut('name',ink,(w,h)=>{
  type('京 都',81,48,39,112,'#dbaa72');type('南  座',266,50,79,187,pearl,1.7);
  type('MINAMIZA',438,51,25,138,pearl);rect(15,h-10,w-30,3,gold);
 });
 // Folded silk fans with painted blossoms and concentric waves.
 cut('panel','#efdbb5',(w,h)=>{
  for(let i=0;i<6;i++){
   const x=i*88;
   rect(x+3,4,82,h-9,i%2?'#3a5265':'#ad4030');
   for(let j=-5;j<=5;j++){
    c.save();c.translate(x+44,h-11);c.rotate(j*.13);
    rect(-3,-48,6,28,j%2?'#f9e096':'#ebbe70');rect(0,-31,1,29,'#70412a');c.restore();
   }
   flower(x+43,28,6,i%3?crimson:'#684c79',pearl);
   for(let k=0;k<4;k++)flower(x+11+22*k,h-9,5,'#f4ccd2',gold);
  }
 });
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.name='Minamiza · maneki and lacquer';
 return map;
}
export const theatreFinish=()=>templeMaterial(sheet);

export function lightTheatre(geometry){
 const {position,normal,uv}=geometry.attributes;
 const attr=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const h=position.getY(i),z=position.getZ(i),x=position.getX(i);
  const v=uv.getY(i),u=uv.getX(i);
  const lit=(v>.438&&u<.75)||(v>.776&&u>.75)||v<.184&&u>.48;
  const entrance=v>.199&&v<.438&&u<.4;
  const face=normal.getZ(i)>.5;
  const halo=Math.max(0,1-Math.abs(h-17.1)/4,1-Math.abs(h-23.5)/4);
  const front=z> -2.2&&Math.abs(x)<10.95;
  const wash=front?(lit?.94:entrance?.57:(face?.174:.063)+halo*(.27+.14*Math.cos(x*2.47))):.096;
  attr[i*2]=front?(face?17900:7300):6200;
  attr[i*2+1]=Math.floor(wash*65535);
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(attr,2,true));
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

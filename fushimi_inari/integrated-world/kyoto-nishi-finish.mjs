import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {templeUV,templePrints} from './kyoto-honganji-prints.mjs';
import {terrace} from './kyoto-nishi-access.mjs';

// Carved lacquer doors, clerestory windows and a site map replace the
// Higashi-specific parts of the sheet. Common timber keeps its old UVs.
const inkCell=(x,y,w,h)=>[(x+1)/512,1-(y+h-1)/512,(x+w-1)/512,1-(y+1)/512];
export const nishiUV={...templeUV,
 window:inkCell(264,170,128,84),ginkgo:inkCell(402,170,106,84),
 square:inkCell(2,375,119,73),guide:inkCell(130,375,124,73),
 bracket:inkCell(264,104,136,62),bus:inkCell(410,104,98,62)
};
const black='#251f1b',ink='#392e28',milk='#f6ecd9',gold='#e3b858',gilt='#ffdc84';
function prints(){
 const map=templePrints();
 if(!map)return;
 map.name='Kyoto · Nishi Hongwanji joinery, lacquer and signs';
 const c=map.image.getContext('2d');
 function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h);}
 function disc(x,y,r,t){c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();}
 function text(str,x,y,h,max,t){
  c.font='bold '+h+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=t;c.fillText(str,x,y,max);
 }
 function area(id,bg,draw){
  const [u,v,s,t]=nishiUV[id],x=u*512-1,y=(1-t)*512-1,w=(s-u)*512+2,h=(t-v)*512+2;
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,bg);draw(w,h);c.restore();
 }
 for(const id of ['seal','square','bracket']){
  const [u,v,s,t]=templeUV[id];rect(512*u-1,511-512*t,512*(s-u)+2,512*(t-v)+2,ink);
 }
 function flower(x,y,r,base){
  for(let j=0;j<12;j++){
   const a=Math.PI*j/6;
   disc(x+r*.68*Math.cos(a),y+r*.68*Math.sin(a),r*.296,base);
   disc(x+r*.68*Math.cos(a),y+r*.68*Math.sin(a),r*.146,gilt);
  }
  disc(x,y,r*.46,'#8b4e24');disc(x,y,r*.328,gold);disc(x,y,r*.188,base);
 }
 area('door',black,(w,h)=>{
  // Higurashi-no-mon. Paired black doors with repeated gilt fittings
  // and a stylised flowering scroll under a carved polychrome lintel.
  for(const [r,t] of [[4,gilt],[6,'#8f6528'],[8,black]])rect(r,r,w-2*r,h-2*r,t);
  rect(8,13,w-16,43,'#343b3b');
  for(let j=0;j<23;j++){
   const x=12+4.43*j,y=36+8*Math.cos(j*.84);
   disc(x,y,4.93,j%3?'#4d8d6b':'#397475');disc(x,y-2,1.45,gold);
  }
  for(const x of [24,63,99])flower(x,33,13,'#c54d32');
  for(const u of [11,w-11])for(let j=0;j<15;j++)disc(u,9.36*j+12,1.4,gold);
  for(const i of [0,1]){
   const x=18+i*45;
   rect(x,62,43,79,'#5a3d28');rect(x+2,65,39,74,'#231f1b');
   for(const h of [68,102,136]){
    rect(x,h-1,28,3,'#bd8634');disc(x+26,h,3.48,gilt);
   }
   flower(x+22,86,9.3,'#a36927');flower(x+22,119,7.6,'#a36927');
   disc(61+(i?9:-9),104,6,gold);disc(61+(i?9:-9),104,3.42,black);
  }
  for(const x of [7,117])for(const y of [8,150])flower(x,y,7,'#b4752a');
 });
 area('bracket',ink,(w,h)=>{
  for(let i=0;i<7;i++){
   const x=(i+.5)*w/7;
   rect(x-7,1,14,h,'#875f43');rect(x-3,10,6,40,'#bc9062');
   rect(x-5,15,10,11,'#44382e');rect(x-4,14,8,7,gold);
   rect(x-9,34,18,7,'#533528');rect(x-8,34,16,2,'#d0a678');
   disc(x,48,3.7,'#875331');disc(x,47,1.9,gilt);
  }
  rect(0,1,w,4,'#b3875c');rect(0,h-6,w,4,'#b98057');
 });
 area('window','#e5dbc1',(w,h)=>{
  for(let j=0;j<11;j++)rect(j*w/11,0,2.24,h,'#594333');
  for(let j=0;j<=5;j++)rect(0,1+j*(h-5)/5,w,2.82,'#594333');
  for(let j=0;j<=3;j++)rect(j*(w-6)/3,0,6,h,'#775646');
 });
 area('gate',black,(w,h)=>{
  rect(4,4,w-8,h-8,gold);rect(7,7,w-14,h-14,ink);
  text('西 本 願 寺',w/2,26,31,w-32,gilt);text('NISHI HONGWANJI',w/2,53,15,w-29,milk);
 });
 area('square',ink,(w,h)=>{
  text('唐 門',w/2,21,28,w-21,milk);text('KARAMON GATE',w/2,52,18,w-20,gilt);
 });
 area('guide',ink,(w,h)=>{
  rect(0,34,w,2,gold);
  text('御影堂   ↑',w/2,12,19,w-10,milk);
  text('Goeidō',w/2,27,11,w-11,gilt);
  text('阿弥陀堂  →',w/2,48,17,w-10,milk);
  text('Amidadō',w/2,64,11,w-11,gilt);
 });
 area('bus',milk,(w,h)=>{
  rect(0,0,w,19,'#346252');text('BUS',w/2,11,14,w-8,milk);
  text('西本願寺前',w/2,34,17,w-5,ink);
  text('Nishi Hongwanji',w/2,51,10,w-5,ink);
 });
 area('ginkgo','#3b432f',(w,h)=>{
  c.beginPath();c.arc(w/2,39,31,3.835,5.61);
  c.lineTo(w/2+1,35);c.lineTo(w/2-1,35);c.closePath();c.fillStyle=gilt;c.fill();
  for(let j=-5;j<=5;j++){
   c.beginPath();c.moveTo(w/2,33);c.lineTo(w/2+j*3.43,13+j*j*.217);
   c.lineWidth=.81;c.strokeStyle='#b28232';c.stroke();
  }
  rect(w/2-1.5,32,3,7,gilt);
  text('大 銀 杏',w/2,52,19,w-12,milk);
  text('GINKGO',w/2,72,12,w-14,gilt);
 });
 area('lantern','#f9e5b4',(w,h)=>{
  for(let j=0;j<12;j++)rect(j*w/12,0,1,h,'#c1915f');
  for(let i=0;i<=4;i++)rect(0,i*(h-3)/4,w,2,'#ba875a');
 });
 area('plan','#e8dabb',(w,h)=>{
  rect(0,0,w,27,ink);text('西本願寺     Nishi Hongwanji',w/2,15,16,w-12,milk);
  rect(11,32,w-22,h-42,'#bfbc95');
  rect(12,129,w-24,7,'#49787a');
  for(const x of [81,174])rect(x-4,69,8,77,'#fff1ce');
  rect(76,88,105,5,'#fff1ce');rect(92,52,73,13,'#674730');
  for(const [x,y,d,b] of [[31,39,83,42],[139,39,67,42],[65,116,32,9],[161,116,26,9],[111,103,33,24]]){
   rect(x,y,d,b,'#583e2f');rect(x+3,y+3,d-6,b-6,'#906348');
  }
  for(const [str,x] of [['御影堂',73],['阿弥陀堂',173]])text(str,x,59,13,55,milk);
  for(const x of [95,189])disc(x,94,9,'#d59f3f');
  disc(81,101,5.5,milk);disc(81,101,4,'#bd3427');
  text('HORIKAWA',w/2,149,10,89,ink);
 });
 return map;
}

export const nishiFinish=()=>templeMaterial(prints);

export function nishiLight(geo){
 const {position:p,color,uv,normal}=geo.attributes,light=new Uint16Array(2*p.count);
 const [a,b,c,d]=nishiUV.grain,cycle=t=>Math.abs(t-Math.round(t))*2;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=p.getY(i)-terrace;
  const u=uv.getX(i),v=uv.getY(i),ny=normal.getY(i),face=normal.getX(i);
  const roof=u<.498&&v>.76,lettering=u<.499&&v<.43;
  const lamp=u>.783&&u<.993&&v<.094,window=u>.513&&v>.49&&v<.68;
  const deep=x< -1889&&z< -2667&&z> -2812&&h<9.2;
  const eave=(h>5.15&&h<10.8&&ny<.34&&!roof)||ny<-.67;
  const gate=x> -1832.7&&x< -1818&&(Math.abs(z+2711.8)<8||Math.abs(z+2770.4)<6);
  const foot=.59+.41*Math.min(1,Math.max(0,h+.08)*1.37);
  const shade=foot*(deep?.79:1)*(eave?.72:1)*(gate&&h<4.72?.89:1);
  if(shade<1)color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*(shade+.039));
  if(u>.993&&v<.013&&color.getX(i)>color.getZ(i)*2.73&&color.getY(i)<color.getX(i)*.66){
   const hz=Math.abs(ny)>.57||eave;
   uv.setXY(i,a+(c-a)*cycle(hz?(x+z)/6:h/7.5),b+(d-b)*cycle(hz?h/1.5:(x-z)/1.2));
  }
  const indirect=.749+.163*face+.043*ny;
  const glow=gate?1.35:deep?.83:z> -2600?.78:.61;
  const pool=.84+.159*Math.cos((z+2701)*1.54);
  light[2*i]=32767*(roof?.31:lettering?1.15:lamp?1.44:indirect);
  light[2*i+1]=32767*(roof?.147:lettering?1.08:lamp?1.94:window?.91:
   pool*glow*Math.max(.21,1-h*.046));
 }
 geo.setAttribute('honganjiLight',new THREE.BufferAttribute(light,2,true));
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

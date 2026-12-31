import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {templeUV,templePrints} from './kyoto-honganji-prints.mjs';

const [u,v,s,t]=templeUV.plan;
export const imakumanoUV={...templeUV,plaque:[u,v,u+73/512,t],bird:[u+84/512,v,s,t]};

function prints(){
 const map=templePrints();
 if(!map)return;
 map.name='Kyoto · Imakumano Shrine and pilgrimage grove';
 const c=map.image.getContext('2d');
 const gold='#e5be71',dark='#282b2d',milk='#f4ead3';
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
 function text(str,x,y,h,w,ink){
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+h+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.fillText(str,x,y,w);
 }
 function zone(key,bg,draw){
  const [u,v,s,t]=imakumanoUV[key],x=512*u-1,y=512*(1-t)-1,w=512*(s-u)+2,h=512*(t-v)+2;
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,bg);draw(w,h);c.restore();
 }
 zone('plan',dark,()=>{});
 zone('plaque',dark,(w,h)=>{
  rect(3,3,w-6,h-6,gold);rect(5,5,w-10,h-10,dark);
  for(const [i,s] of Array.from('新熊野神社').entries())text(s,w*.5,27+i*27,27,w-15,gold);
 });
 // Draw a three-legged crow with the wing feathers in profile. It also
 // marks the small plaques along the path through the rear grove.
 zone('bird',milk,(w,h)=>{
  function disc(x,y,r,ink){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();}
  disc(w/2,h/2,75,'#8e3927');disc(w/2,h/2,69,milk);
  disc(73,84,23,dark);disc(101,58,15,dark);disc(105,54,2.6,milk);
  c.strokeStyle=dark;c.lineCap='round';
  function line(x,y,u,v,r){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=r;c.stroke();
  }
  line(93,63,81,79,21);line(108,57,128,63,7);
  for(let j=0;j<6;j++)line(68+j*2,77,28+j*9,42-j*3,8);
  for(let j=0;j<4;j++)line(68,87,32+j*5,97+j*5,7);
  for(let j=0;j<3;j++){
   const x=65+j*20;line(69+j*9,91,x,118,5.2);line(x-3,118,x+8,118,5.1);
  }
 });
 for(const [id,ja,en] of [['gate','新 熊 野 神 社','IMAKUMANO SHRINE'],['square','社 務 所','SHRINE OFFICE'],
  ['hall','京の熊野古道','KUMANO PATH'],['amida','大 樟','CAMPHOR TREE']]){
  zone(id,id==='gate'?'#492b21':'#382f26',(w,h)=>{
   text(ja,w/2,h*.34,Math.round(h*.423),w-14,milk);
   text(en,w/2,h*.763,Math.round(h*.264),w-12,gold);
  });
 }
 zone('seal','#fff8eb',(w,h)=>{
  for(let i=0;i<10;i++)rect(i*w/10,0,w/20,h,'#332430');
 });
 zone('lantern','#fbe6bc',(w,h)=>{
  for(let i=0;i<8;i++)rect(0,i*h/8,w,.87,'#cfb790');
 });
 zone('bracket','#8a7763',(w,h)=>{
  let seed=1971;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<138;i++){
   const x=rand()*w,y=rand()*h;
   c.strokeStyle=['#48382b90','#c5aa8b88','#5b584288','#463727b1'][i%4];c.lineWidth=.36+rand()*2.76;
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-3,y+8,x+4,y+12,x-1,y+21);c.stroke();
  }
 });
 return map;
}
export const shrineFinish=()=>templeMaterial(prints);

export function shrineLight(geometry,ground){
 const {position,normal,uv,color}=geometry.attributes;
 const weights=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),h=position.getY(i)-ground(x,z);
  const a=uv.getX(i),b=uv.getY(i),side=Math.abs(normal.getY(i))<.6;
  const glow=a>.78&&a<.999&&b>.01&&b<.092&&a<.993;
  const plaque=b<.427&&a<.99;
  const roof=a<.499&&b>.76,under=normal.getY(i)<-.55;
  const hall=x>84&&x<98&&z< -1932.23;
  const recess=hall&&z> -1941&&h>2.35?.72:1;
  const k=(.48+.52*Math.min(1,Math.max(0,h*1.86)))*(under?.71:1)*recess;
  color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k);
  weights[i*2]=32767*(glow?1.52:plaque?1.19:roof?.39:side?.88:.69);
  const night=hall?.94:x>110?.71:.44;
  weights[i*2+1]=32767*(glow?1.98:plaque?1.14:roof?.12:night*Math.max(.22,1-.068*h));
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(weights,2,true));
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

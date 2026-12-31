import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {templeUV,templePrints} from './kyoto-honganji-prints.mjs';

export const prints={...templeUV,bark:templeUV.seal,barkRim:templeUV.square,altar:templeUV.door,planks:templeUV.plan};
function paint(){
 const map=templePrints();
 if(!map)return;
 map.name='Kyoto · Otowa cypress, timber and shrine signs';
 const ctx=map.image.getContext('2d');
 const rect=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h);};
 const circle=(x,y,r,k)=>{ctx.fillStyle=k;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();};
 let seed=1391;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function area(key,base,fill){
  const [a,b,c,d]=prints[key],w=Math.round((c-a)*512)+2,h=Math.round((d-b)*512)+2;
  ctx.save();ctx.translate(a*512-1,(1-d)*512-1);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  rect(0,0,w,h,base);fill(w,h);ctx.restore();
 }
 function label(str,x,y,size,width,k){
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=k;
  ctx.font='bold '+size+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  ctx.fillText(str,x,y,width);
 }
 const dark='#24201e',gilt='#eac179',amber='#ac5b23';
 area('planks','#f0d7b6',(w,h)=>{
  for(let i=0;i<5;i++){
   const y=i*h/5;
   rect(0,y,w,h/5,['#f0e5d9','#f7e8d6','#fff2e5'][i%3]);
   for(let j=0;j<95;j++)rect(rand()*w-57,y+rand()*h/5,17+rand()*114,rand()+.17,j%2?'#78543531':'#fffee03d');
   rect(0,y,w,2,'#72533e');rect(0,y+2.1,w,1,'#fff9df');
   const x=18+206*rand();rect(x,y,1.32,h/5,'#9b7b5a');
   for(const dx of [-7,7])circle(x+dx,y+h/10,1.29,'#654835');
  }
 });
 for(const key of ['bark','barkRim'])area(key,'#655648',(w,h)=>{
  const trim=key==='barkRim';
  for(let j=0;j<15;j++){
   const y=h*j/15;
   rect(0,y,w,h/15,['#624e42','#755d49','#685241','#675046'][j%4]);
   rect(0,y,w,1,trim?'#9f7d5d':'#4c423a');
   for(let i=0;i<34;i++)rect(rand()*w-15,y+rand()*(h/15),9+rand()*27,.84,i%2?'#301e0f56':'#ffdfb431');
  }
  if(trim)rect(0,0,w,6.5,'#352821');
 });
 area('altar',dark,(w,h)=>{
  for(const a of [0,1]){
   const x=6+a*91;
   rect(x,11,21,h,'#624023');rect(x+5,19,8,h,gilt);
   for(let j=0;j<19;j++)circle(x+10,17+6.4*j,3.64,j%4?amber:gilt);
  }
  for(let j=0;j<9;j++){
   const x=29+j*8.52;
   rect(x,0,1,37+rand()*20,amber);
   circle(x,33+Math.sin(j*1.21)*6,2.94,gilt);
  }
  for(let j=0;j<5;j++)rect(17+j*5,139-j*5,w-34-j*10,3,j%2?amber:gilt);
  for(const a of [42,82]){
   rect(a-1,69,2,51,gilt);rect(a-7,97,14,3,amber);circle(a,66,4.71,'#ffe7a4');
  }
 });
 area('lantern','#fff6b6',(w,h)=>{
  for(let x=0;x<w;x+=5.18)rect(x,0,1,h,'#bf783d');
  rect(0,2,w,3,amber);rect(0,h-5,w,3,amber);
 });
 for(const [key,title,caption] of [['gate','清 水 寺',''],['hall','本 堂 →','MAIN HALL'],['amida','音羽の瀧','OTOWA FALLS'],['frieze','奥 の 院','OKU-NO-IN']]){
  area(key,dark,(w,h)=>{
   rect(2,2,w-4,h-4,gilt);rect(4,4,w-8,h-8,'#31281f');
   label(title,w/2,h*(caption?.398:.54),caption?.45*h:.74*h,w-23,gilt);
   if(caption)label(caption,w/2,h*.76,.21*h,w-17,'#fff6db');
  });
 }
 return map;
}

export const kiyomizuFinish=()=>templeMaterial(paint);
export function lighting(geometry,ground){
 const {position,normal,color,uv}=geometry.attributes,weights=new Uint16Array(position.count*2);
 const wave=a=>2*Math.abs(a-Math.round(a)),[u0,v0,u1,v1]=prints.grain;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i),nx=normal.getX(i),ny=normal.getY(i);
  const u=uv.getX(i),v=uv.getY(i);
  const h=y-ground(x,z);
  const deck=z< -3057&&z> -3101&&x>1100&&x<1149;
  const post=deck&&y<112.86,under=ny<-.55||post&&y>111.27;
  const plain=u>.993&&v<.013,tile=u<.501&&v>.76,letter=v<.428&&u<.501;
  const altar=u>.259&&u<.509&&v>.441&&v<.756,lit=u>.78&&v<.09&&u<.993;
  const wood=plain&&color.getX(i)>color.getZ(i)*2.68;
  if(wood){
   const horizontal=ny>.55||deck&&y>117.77;
   uv.setXY(i,u0+(u1-u0)*wave(horizontal?(x+z)/11.1:y/9.3),v0+(v1-v0)*wave(horizontal?y/2.14:(x-z)/2.21));
  }
  let shade=1;
  if(deck&&Math.abs(y-113.22)<.052&&ny>.87){
   const dx=x-1128.9725,dz=z+3059.154,a=dx*.98613-.16595*dz,b=dx*.16595+.98613*dz;
   const along=Math.abs(a-3.97*Math.round((a-1.985)/3.97)-1.985);
   const behind=Math.min(Math.abs(b+6.12),Math.abs(b+12.04));
   const shadow=Math.max(0,1-(behind*behind+along*along)*.54);
   shade=(1-.59*shadow*shadow)*(.53+.47*Math.min(1,Math.max(0,(b+12)/8)));
  }
  const occlusion=shade*(.5+.5*Math.max(0,Math.min(1,h/1.32)))*(under?.636:post?.79:1);
  if(occlusion<1)color.setXYZ(i,color.getX(i)*occlusion,color.getY(i)*occlusion,color.getZ(i)*(occlusion+.046));
  const bounce=.763+.137*nx+.078*ny;
  const flood=Math.min(1.4,Math.max(.13,1.1-.037*h));
  weights[2*i]=(letter?1.28:altar?1.2:tile?.27:post?.67:bounce)*32767;
  weights[2*i+1]=(lit?1.94:altar?1.71:letter?1.24:tile?.18:flood*(wood?1.16:.613))*32767;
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

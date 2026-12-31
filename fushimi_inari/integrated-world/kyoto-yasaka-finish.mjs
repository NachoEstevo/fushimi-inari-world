import * as THREE from 'three';
import {templeUV,templePrints} from './kyoto-honganji-prints.mjs';
import {templeMaterial} from './kyoto-honganji-light.mjs';

const ink='#29231e',gold='#fac667',red='#b42d1b',paper='#ffedcc';
export const yasakaUV={...templeUV,bark:templeUV.seal,barkRim:templeUV.square};
const names=['八坂神社','八坂神社','奉納','八坂','東山','三つ巴','祇園祭','京料理','京舞','花見小路','茶屋','八坂神社'];
// Twelve variants, each subdivided into three arc panels. Preserve
// the relative widths of the strokes over the curved paper surface.
function lanternCell(i){
 return [260+41*(i%6),296+82*Math.floor(i/6)];
}
for(let i=0;i<names.length;i++){
 const [x,y]=lanternCell(i);
 const bounds=(a,b)=>[(x+a)/512,1-(y+80)/512,(x+b)/512,1-(y+2)/512];
 yasakaUV['chochin'+i]=bounds(2,39);
 for(let j=0;j<3;j++)yasakaUV['chochin'+i+'-'+j]=bounds(2+j*37/3,2+(j+1)*37/3);
}
function sheet(){
 const map=templePrints();
 if(!map)return;
 map.name='Kyoto · Gion eaves, crest and chōchin';
 const c=map.image.getContext('2d');
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
 const disc=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();};
 function text(s,x,y,w,size,color){
  c.textBaseline='middle';c.textAlign='center';
  c.font='bold '+size+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.fillStyle=color;c.fillText(s,x,y,w);
 }
 function cell(key,k,draw){
  const [a,b,d,f]=templeUV[key],w=2+512*(d-a),h=2+512*(f-b);
  c.save();c.translate(a*512-1,(1-f)*512-1);
  rect(-1,-1,w+2,h+2,k);c.beginPath();c.rect(0,0,w,h);c.clip();
  draw(w,h);c.restore();
 }
 function crest(x,y,r,k,base){
  disc(x,y,r,k);disc(x,y,.87*r,base);
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3;
   disc(x+.48*r*Math.cos(a),y+.48*r*Math.sin(a),.369*r,k);
   disc(x+.58*r*Math.cos(a+.44),y+.58*r*Math.sin(a+.44),.217*r,base);
  }
  disc(x,y,r*.143,k);
 }
 for(const [key,name,sub] of [['gate','八 坂 神 社',''],['hall','本殿・舞殿','Main court'],['amida','美 御 前 社','Utsukushi'],['frieze','お 守 り','Amulets']]){
  cell(key,ink,(w,h)=>{
   rect(2,2,w-4,h-4,gold);rect(4,4,w-8,h-8,ink);
   text(name,w/2,h*(sub?.41:.53),w-21,h*(sub?.38:.69),gold);
   if(sub)text(sub,w/2,h*.748,w-19,h*.222,paper);
  });
 }
 for(const key of ['seal','square']){
  cell(key,'#584538',(w,h)=>{
   for(let i=0;i<19;i++){
    const y=i*h/19;
    rect(0,y,w,h/19,['#624939','#574239','#624838','#664c3b'][i%4]);
    rect(0,y,w,.718,'#3c332b');
    for(let j=0;j<17;j++)rect(j*15+i%3,y+2*Math.cos(i*j),8+14*Math.sin(j),.71,'#a9895752');
   }
  });
 }
 cell('lantern',paper,(w,h)=>{
  for(let i=1;i<14;i++)rect(i*w/14,0,1,h,'#d6ab76');
  crest(w/2,h/2,14,red,paper);
 });
 cell('door','#42251a',(w,h)=>{
  rect(4,4,w-8,h-8,'#a64522');rect(9,9,w-18,h-18,paper);
  for(let i=0;i<9;i++)rect(9+i*(w-18)/9,9,2.2,h-18,'#887355');
  for(let j=0;j<6;j++)rect(9,9+j*(h-18)/6,w-18,2.3,'#887355');
  for(const x of [5,w/2,w-6])rect(x-3,0,6,h,'#673622');
 });
 cell('bracket',ink,(w,h)=>{
  for(let i=0;i<7;i++){
   const x=(i+.5)*w/7;
   for(let j=0;j<4;j++){
    const y=50-12*j,r=6+j*3.43;
    rect(x-r,y,r*2,7,'#c2401e');rect(x-r,y+1,r*2,1.92,'#ff8343');
    rect(x-5,y-5,10,13,'#a0351d');rect(x-4,y-4,8,9,paper);
   }
  }
  rect(0,4,w,5,red);rect(0,h-8,w,5,red);
 });
 cell('stone','#554f47',(w,h)=>{
  for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
   const x=(i+.5*(j%2))*w/4,y=j*h/4;
   rect(x+.61,y+.6,w/4-1.08,h/4-1.15,['#a69a84','#949387','#8b877c','#918976','#848278'][(i+8*j+5)%5]);
   rect(x+1.236,y+.97,w/4-2.063,1.032,'#c4b9a6');
   for(let k=0;k<8;k++)rect(x+2+k*3.11,y+2+4.21*Math.abs(Math.sin(k+i)),2.13,.828,'#47432d63');
  }
 });
 rect(258,294,250,169,ink);
 for(let i=0;i<names.length;i++){
  const [x,y]=lanternCell(i),name=names[i];
  if(i===1){
   // Vertical incised lettering on the two granite stelae.
   rect(x,y,41,82,'#ccc4b0');
   for(let j=0;j<4;j++)text(name[j],x+20.5,y+13+j*18,28,18,'#372d24');
   continue;
  }
  const base=i===11?'#f3a164':paper;
  rect(x,y,41,82,ink);rect(x+1,y+6,39,70,base);
  for(let j=0;j<20;j++)rect(x+1,y+7+3.48*j,39,.84,'#be845978');
  for(let j=0;j<9;j++)for(const sign of [-1,1]){
   rect(x+20+sign*(19-j),y+6,1.2,70,'rgba(98,52,27,'+(.024+.031*(9-j))+')');
  }
  rect(x+4,y+4,33,3,'#161612');rect(x+4,y+74,33,4,'#161612');
  if(i===5||i===11){
   crest(x+20.5,y+40,16,i===5?red:ink,base);
  }else{
   const h=Math.min(23,55/name.length);
   for(let j=0;j<name.length;j++)text(name[j],x+20.5,y+41+(j-(name.length-1)/2)*h,26,h*.986,i===2?red:ink);
  }
 }
 return map;
}
export const yasakaFinish=()=>templeMaterial(sheet);
export function lightYasaka(geo,grade){
 const {normal,position,uv,color}=geo.attributes,weight=new Uint16Array(position.count*2);
 const wave=a=>2*Math.abs(a-Math.round(a)),[a,b,c,d]=templeUV.grain;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),h=position.getY(i)-grade(x,z);
  const nx=normal.getX(i),ny=normal.getY(i),u=uv.getX(i),v=uv.getY(i);
  const carved=u>.586&&u<.666&&v>.265&&v<.423;
  const paper=!carved&&u>.504&&u<.993&&v>.099&&v<.422;
  const glow=paper||u>.777&&u<.993&&v<.095;
  const roof=u<.502&&v>.755||u>.501&&v>.501&&v<.669;
  const wood=u>.993&&v<.013&&color.getX(i)>color.getZ(i)*2.4;
  const plaque=u<.51&&v>.274&&v<.425;
  const lattice=u>.251&&u<.501&&v>.441&&v<.756;
  const underEave=x>523&&x<551&&z< -4050&&z> -4064||x<449&&z< -4057&&z> -4089;
  const shade=(ny<-.57?.631:1)*(.43+.57*Math.min(1,Math.max(0,h+.09)*1.34))*
   (underEave&&h>2.961&&h<6.25?.826:1);
  if(!glow&&shade<1)color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*(shade+.037));
  if(wood){
   const horizontal=Math.abs(ny)>.617||h>3.466;
   uv.setXY(i,a+(c-a)*wave(horizontal?(x-z)/9:h/7.471),b+(d-b)*wave(horizontal?h/1.87:(x+z)/1.87));
  }
  const court=x>523&&x<547&&z< -4025&&z> -4044;
  const fill=.798-.157*nx+.077*ny;
  weight[2*i]=(glow?1.21:roof?.43:plaque?1.236:fill)*32767;
  weight[2*i+1]=(glow?1.966:roof?.196:lattice?1.391:plaque?1.13:
   Math.max(.06,1-.051*h)*(court?1.179:wood?.924:.674))*32767;
 }
 geo.setAttribute('honganjiLight',new THREE.BufferAttribute(weight,2,true));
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

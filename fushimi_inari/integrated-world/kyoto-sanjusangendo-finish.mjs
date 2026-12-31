import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {templeUV} from './kyoto-honganji-prints.mjs';
import {terrace,hall} from './kyoto-sanjusangendo-access.mjs';

// Use the same tile, joinery and daylight shader as Higashi Hongan-ji.
// Its atlas belongs to the current material, so replace just the lettering
// before upload. No second canvas, image downloads or extra sign material.
export function sanjusangendoFinish(){
 const finish=templeMaterial(),map=finish.material.map;
 if(!map)return finish;
 map.name='Kyoto · Rengeō-in timber, tiles and wayfinding';
 const c=map.image.getContext('2d'),n=map.image.width;
 const gold='#f4d68a',ivory='#fbf5ea',dark='#322a24';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 function label(text,x,y,size,width,color=ivory){
  c.font='bold '+size+'px "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y,width);
 }
 function area(key,color,draw){
  const [u,v,s,t]=templeUV[key],x=u*n-1,y=(1-t)*n-1,w=(s-u)*n+2,h=(t-v)*n+2;
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,color);draw(w,h);c.restore();
 }
 // Fine growth lines, knots and worn edges break up the broad lintels.
 let state=1600;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 area('grain','#eee9df',(w,h)=>{
  for(let j=0;j<6;j++){
   const y=h*j/6;
   rect(0,y,w,h/6,j%2?'#eee9df':'#f8f2e7');
   rect(0,y,w,.84,'#ac9787');rect(0,y+1,w,.8,'#fff9ef');
   for(let k=0;k<22;k++){
    const x=rand()*w*.9,z=y+2+rand()*13,l=15+rand()*113;
    c.strokeStyle=k%4?'#77553a39':'#fffef5bb';c.lineWidth=.32+rand()*.65;
    c.beginPath();c.moveTo(x,z);c.bezierCurveTo(x+l*.32,z-2,x+l*.63,z+1.4,x+l,z);c.stroke();
   }
  }
 });
 // Fill the outer texels of the tiled swatch, including the mip gutter.
 // The long silhouette crosses dozens of repetitions on the valley side.
 rect(0,0,258,2,'#80868a');rect(0,120,258,4,'#71777d');
 rect(0,0,2,122,'#878b90');rect(254,0,4,122,'#72787e');
 area('endTiles','#343a3b',(w,h)=>{
  for(let j=0;j<14;j++){
   const x=(j+.5)*w/14;
   const rim=(r,ink)=>{c.beginPath();c.ellipse(x,h/2,r*.68,r,0,0,Math.PI*2);c.fillStyle=ink;c.fill();};
   rim(13.2,'#8e9394');rim(11.3,'#565d60');rim(7.6,'#777d80');rim(4.3,'#4f5657');
  }
 });
 area('seal',dark,(w,h)=>{
  rect(4,4,w-8,h-8,'#ac8354');rect(7,7,w-14,h-14,'#252526');
  label('三十三間堂',w/2,h*.54,41,w-26,gold);
 });
 for(const [id,ja,en] of [['gate','蓮華王院  三十三間堂','SANJŪSANGEN-DŌ'],['square','拝 観 受 付','RECEPTION']]){
  area(id,id==='gate'?'#493024':'#303f38',(w,h)=>{
   label(ja,w/2,h*.33,28,w-20);label(en,w/2,h*.75,17,w-18,gold);
  });
 }
 for(const [id,ja,en] of [['hall','庭 園','GARDEN'],['amida','出 口','EXIT']]){
  area(id,dark,(w,h)=>{label(ja,w/2,h*.34,19,w-15);label(en,w/2,h*.78,12,w-14,gold);});
 }
 // A simple visitor diagram with north up, the two arms of the covered
 // approach, the east garden and the long oxblood outline of the hall.
 area('plan','#ebdfc4',(w,h)=>{
  rect(0,0,w,28,dark);label('境内案内図    Visitor map',w/2,15,16,w-16);
  rect(12,36,w-24,h-47,'#b2bf8e');rect(20,43,w-40,20,'#735646');
  rect(35,68,97,80,'#625044');rect(125,96,18,23,'#625044');
  rect(157,102,42,30,'#60918f');rect(213,67,10,80,'#ab4b2c');
  label('本 堂',84,106,21,77);label('庭 園',180,86,15,51,dark);
  rect(47,36,6,22,gold);rect(48,52,104,6,gold);rect(146,53,6,47,gold);
 });
 return finish;
}

const clamp=t=>Math.min(1,Math.max(0,t));

// Re-map only the neutral stock used by solid beams. Follow the long
// axis of each timber instead of stretching an entire texture over a post.
function timberFaces(geometry){
 const {position:p,uv,color}=geometry.attributes,indices=geometry.index.array;
 const [u,v,s,t]=templeUV.grain;
 const d2=(i,j)=>(p.getX(i)-p.getX(j))**2+(p.getY(i)-p.getY(j))**2+(p.getZ(i)-p.getZ(j))**2;
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i];
  if(indices[i+3]!==a||indices[i+4]!==indices[i+2])continue;
  i+=3;
  if(uv.getY(a)>.014||color.getX(a)<color.getY(a)*1.28)continue;
  const w=d2(a,a+1),h=d2(a,a+3),vertical=h>w;
  if(Math.max(w,h)>100)continue;
  const origin=v+(a%19)/19*.32*(t-v),height=(t-v)*(.17+.49*clamp(Math.sqrt(Math.min(w,h))));
  uv.setXY(a,u,origin);uv.setXY(a+2,s,origin+height);
  uv.setXY(a+1,vertical?u:s,vertical?origin+height:origin);
  uv.setXY(a+3,vertical?s:u,vertical?origin:origin+height);
 }
}

// The gate and long veranda receive warm uplight after dusk. The porch
// rhythm is baked once per vertex, including the shadow below the eaves.
export function shadeSanjusangendo(geometry,ground,main){
 timberFaces(geometry);
 const {position:p,normal,uv,color}=geometry.attributes;
 const weights=new Uint16Array(p.count*2);
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i),x=p.getX(i),z=p.getZ(i);
  const tile=u<templeUV.kawara[2]+.001&&v>templeUV.kawara[1]-.001;
  const board=(v<templeUV.gate[3]+.001&&v>.018)||(
   u>=templeUV.seal[0]-.001&&u<templeUV.seal[2]+.001&&v>templeUV.seal[1]-.001&&v<templeUV.seal[3]+.001);
  const h=p.getY(i)-terrace,side=Math.abs(normal.getY(i))<.6;
  const long=x> -99&&x< -64&&Math.abs(z-hall.z)<62;
  const pool=long?.66+.36*Math.cos((z-hall.z)*Math.PI/3.43):.85;
  if(!tile&&!board){
   let k=.91;
   if(main){
    const a=x-hall.x+.0219*(z-hall.z),b=Math.abs(z-hall.z-.0219*(x-hall.x));
    const porch=a>0&&b<14.98,edge=porch?17.49:12.4;
    const recess=clamp((edge-Math.abs(a))*(porch?.15:.37))*clamp((62.15-b)*.54);
    const rise=clamp(h/(porch?5.4:6.7));
    const shade=side?.19+.39*rise:.34*rise;
    k=(.98-recess*shade)*(.48+.52*clamp(h*1.15));
    if(h<1.15&&a>16.85)k=side?.68:.89;
   }else{
    const base=z< -2384.11||z> -2218?ground(x,z):terrace;
    const level=p.getY(i)-base;
    k=(.55+.45*clamp(level*.87))*(side?.91-.19*clamp((level-1.1)/2.65):.86);
   }
   color.setXYZ(i,color.getX(i)*k,color.getY(i)*k*1.027,color.getZ(i)*k*1.092);
  }
  weights[i*2]=32767*(tile?.35:board?1.24:side?1.24:.74);
  weights[i*2+1]=32767*(tile?.17:board?1.35:pool*(side?1.56:.86)*Math.min(1,Math.max(.26,1-h*.057)));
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

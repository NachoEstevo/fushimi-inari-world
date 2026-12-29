import * as THREE from 'three';
import {printBounds,printSize} from './keihan-merchant-print.mjs';
import {signKeys} from './keihan-sign-layout.mjs';

// Derive the lettering from the same ink as the day map. Black gaps between
// stamps keep illumination off the unprinted joinery when the mip level drops.
const width=printSize[0]/2,stamps=printSize[1]/2,height=stamps+96;
const ink=[
 ['#f6ce96','lantern chouchin'],
 ['#d49d63','ramen noodles sushi drug daruma sake takeout amazake ice cold'],
 ['#a97548','chaya okaki coffee chopsticks tea fabric gifts teaSide teahouse meal souvenir'],
 ['#cab290','pharmacy daily doraimon postOffice clinic tickets kirin cosmo seven sevenStripe cerema apis shrineBlade nakano kyotoBank nakanoAwning'],
 ['#b48756','olive picoMint taiyaki hto miso yayoi kamiya salmon gou kanoko mako terrace'],
 ['#c59561','sweets daifuku takoyaki steak gyoza yuba nigiri beef owl maru yomeiri inariBar inaSoft'],
 ['#9e703f','yatsuhashi oicy yuko picoBar ippachi strawberry'],
 ['#b08b5d','kitchen shelf bottles groceries cabinet pastry deli'],
 ['#956639','screen'],
 ['#ffedc3','opal'],
 ['#c8975c','futaba imoya shichimi ricePot imoyaki'],
 ['#ad9b7d','ohtani kyotoTea sugita cooperative shinkin']
].map(([tint,ids])=>[tint,ids.split(' ').flatMap(signKeys)]);
export const panes=['glass','window','blinds'];
export const shopPrints=[...panes,...ink.flatMap(([,ids])=>ids)];
export function windowBox(i){
 const x=i*96;
 return [(x+3)/width,3/height,(x+93)/width,83/height];
}
export function letteringBox(id){
 const [u,v,s,t]=printBounds(id);
 return [u,1-(1-v)*stamps/height,s,1-(1-t)*stamps/height];
}

function gradient(c,stops,horizontal=false){
 const g=c.createLinearGradient(0,0,horizontal?96:0,horizontal?0:86);
 for(const [t,color]of stops)g.addColorStop(t,color);
 c.fillStyle=g;c.fillRect(0,0,96,86);
}

// Eight backlit rooms. Folds, a partially lowered blind, the silhouettes
// behind the curtain and the cool ceiling fitting stay in the window plane.
function room(c,i){
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const cool=i===1||i===6,dim=i===2||i===6,blind=i===3||i===6;
 const hues=cool?['#334345','#b1c3be','#70868a','#323439']:
  i===7?['#603223','#cd6b35','#893f1c','#431f12']:
  ['#774321','#fabe72','#ce8b47','#411e11'];
 gradient(c,[[0,hues[0]],[.18,hues[1]],[.63,hues[2]],[1,hues[3]]]);
 const x=[28,46,80,28,20,68,63,52][i];
 const glow=c.createRadialGradient(x,23,0,x,23,52);
 glow.addColorStop(0,cool?'#ffffecaa':'#ffe2aab7');glow.addColorStop(1,'#facc7800');
 rect(0,0,96,86,glow);
 if(cool){
  rect(x-22,14,44,4,'#3f434566');rect(x-21,15,42,3,'#fcffffde');
 }else if(i===0||i===5){
  rect(x,0,1,23,'#4122128d');
  c.fillStyle='#773416ac';c.beginPath();c.ellipse(x+.5,24,13,7,0,Math.PI,2*Math.PI);c.fill();
  rect(x-11,24,23,2,'#fffddda0');
 }
 for(let j=0;j<7;j++){
  const y=55+Math.sin(i+j*321)*10;
  rect(14*j,y,14,86-y,'#21170e66');
  if(j%3===i%3)rect(14*j+1,y-13,10,13,'#1b100d55');
 }
 if(i===4||i===5){
  for(let j=0;j<9;j++){
   c.fillStyle='#34221169';c.beginPath();
   c.ellipse(i===4?64+Math.sin(j)*9:22+Math.sin(j)*7,55-j*2.8,4,10,j*.76,0,Math.PI*2);
   c.fill();
  }
 }
 if(blind){
  rect(0,0,96,58,'#2c251d66');
  for(let y=2;y<58;y+=5)rect(0,y,96,2,'#110b0856');
  rect(66,1,1,71,'#130e1057');rect(65,71,3,4,'#130e1057');
 }else{
  const pitch=i===4?7:10;
  for(let j=0;j<96;j+=pitch){
   if((i===1||i===4||i===5)&&j>20&&j<76)continue;
   rect(j,0,4,86,'#29120921');rect(j+4,0,2,86,'#fff9d516');
  }
 }
 gradient(c,[[0,'#120b08f2'],[.12,'#120b0829'],[.42,'#120b0800'],[.78,'#120b0811'],[1,'#120b08de']],true);
 if(dim)rect(0,0,96,86,'#16131468');
 if(i===3||i===4){
  rect(47,0,2,86,'#241912b6');rect(0,69,96,2,'#180a08a6');
 }
}

export function eveningShopPrint(source){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');
 if(!c)return null;
 c.fillStyle='black';c.fillRect(0,0,width,height);
 for(const [color,ids]of ink)for(const id of ids){
  const [u,v,s,t]=printBounds(id),x=u*width,y=(1-t)*stamps,w=(s-u)*width,h=(t-v)*stamps;
  c.save();c.translate(x,y);
  c.drawImage(source.image,2*x,2*y,2*w,2*h,0,0,w,h);
  c.globalCompositeOperation='multiply';
  c.fillStyle=color;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='source-over';
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#190e0b73');g.addColorStop(.33,'#20120400');g.addColorStop(1,'#190e0b60');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.restore();
 }
 for(let i=0;i<8;i++){
  c.save();c.translate(i*96,height-86);c.beginPath();c.rect(1,1,94,84);c.clip();
  room(c,i);c.restore();
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Inari · shutters and lamplit interiors';map.channel=1;
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=2;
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

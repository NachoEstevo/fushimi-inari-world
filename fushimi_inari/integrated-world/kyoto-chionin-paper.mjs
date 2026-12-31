import * as THREE from 'three';
import {templeUV,templePrints} from './kyoto-honganji-prints.mjs';

// Reuse the tile, coffer, lattice and door artwork. Repaint just the
// local inscriptions, banners and paving in the remaining 512 px sheet.
const tiles={
 cloth:[2,375,252,73],gate:[2,296,252,73],seal:[264,170,244,84],
 gravel:[260,296,116,113],paver:[376,296,132,113],
 bell:[260,409,87,51],stamp:[347,409,77,51],upper:[424,409,84,51],
 lamp:[401,466,107,40]
};
export const chioninUV={...templeUV};
for(const [id,[x,y,w,h]] of Object.entries(tiles)){
 chioninUV[id]=[(x+1)/512,1-(y+h-1)/512,(x+w-1)/512,1-(y+1)/512];
}
export function chioninPrints(){
 const sheet=templePrints();
 if(!sheet)return;
 const c=sheet.image.getContext('2d');
 const rect=(x,y,w,h,tint)=>{c.fillStyle=tint;c.fillRect(x,y,w,h);};
 const disc=(x,y,r,tint)=>{c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const text=(t,x,y,h,w,tint)=>{
  c.font='bold '+h+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.fillStyle=tint;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w);
 };
 const area=(key,color,draw)=>{
  const [x,y,w,h]=tiles[key];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,color);draw(w,h);c.restore();
 };
 const gold='#f3cd82',ink='#241f19',cream='#fff8ee';
 let s=14946;
 const random=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
 const specks=(n,w,h)=>{
  for(let i=0;i<n;i++)rect(random()*w,random()*h,.63+random(),.72+random(),i%2?'#70614338':'#fff8e26b');
 };
 area('seal','#684528',(w,h)=>{
  rect(3,3,w-6,h-6,gold);rect(7,7,w-14,h-14,'#33291e');
  rect(10,10,w-20,h-20,'#b1945c');rect(12,12,w-24,h-24,'#172424');
  text('山 頂 華',w/2,h/2,49,w-32,gold);
  for(const x of [7,w-7])for(const y of [7,h-7])disc(x,y,3.6,cream);
 });
 area('gate','#3a332c',(w,h)=>{
  rect(2,2,w-4,h-4,'#b2945b');rect(4,4,w-8,h-8,'#373024');
  text('浄土宗総本山 知恩院',w/2,24,29,w-27,cream);
  text('C H I O N - I N',w/2,53,17,w-35,gold);
 });
 area('cloth','#5d3879',(w,h)=>{
  for(let i=0;i<w;i++)rect(i,0,1,h,'rgba(19,11,35,'+(.23+.192*Math.cos(i*.413))+')');
  for(const x of [42,126,210]){
   disc(x,h/2,22,cream);disc(x,h/2,19,'#462860');
   for(let i=0;i<3;i++){
    c.save();c.translate(x,h/2);c.rotate(i*Math.PI*2/3);
    disc(-3.91,-10.47,5.22,cream);disc(3.91,-10.47,5.22,cream);
    c.fillStyle=cream;c.beginPath();c.moveTo(-7.4,-6.92);c.lineTo(0,-1);c.lineTo(7.4,-6.92);c.fill();
    rect(-.68,-14,1.36,11,'#684366');c.restore();
   }
  }
  for(let i=0;i<w;i+=21)rect(i,0,1.28,h,'#271638a0');
 });
 area('gravel','#d1cbbc',(w,h)=>{
  specks(8724,w,h);
  for(let i=0;i<210;i++)disc(random()*w,random()*h,random()*1.51,i%3?'#c5bcad':'#9d958545');
 });
 area('paver','#756e62',(w,h)=>{
  for(let i=0;i<3;i++)for(let j=-1;j<3;j++){
   const x=(j+(i%2)*.5)*w/3,y=i*h/3;
   rect(x+.7,y+.63,w/3-1.26,h/3-1.21,['#d1cbbb','#e6e1d8','#cdc8bb','#e7dfcc'][(i+j+1)&3]);
   rect(x+.7,y+.8,w/3-1.49,.83,'#fff9ee');rect(x+.761,y+1.58,.82,h/3-2.8,'#b6aca0');
  }
  specks(6265,w,h);
 });
 for(const [id,title,sub] of [['bell','大鐘楼','DAISHŌRŌ'],['stamp','御朱印','GOSHUIN'],['upper','智慧乃道','CHIE NO MICHI']]){
  area(id,ink,(w,h)=>{text(title,w/2,16,21,w-11,cream);text(sub,w/2,37,10,w-9,gold);});
 }
 area('lamp','#f5dcac',(w,h)=>{
  for(let i=0;i<h;i+=4)rect(0,i,w,.84,'#83552466');
  text('知 恩 院',w/2,h/2,22,w-21,ink);
 });
 sheet.name='Chion-in · kawara, silk and granite';
 return sheet;
}

export function templeLight(geometry){
 const {position,normal,uv,color}=geometry.attributes;
 const grain=chioninUV.grain,cycle=t=>2*Math.abs(t-Math.round(t));
 const values=new Uint16Array(2*position.count);
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i)*512,v=(1-uv.getY(i))*512;
  // The solid-colour sample at (509.44, 506.37) abuts the lantern.
  // Keep it outside the warm mask or every stone block glows at night.
  const lamp=u>=401&&u<=508&&v>=465&&v<=506;
  const flat=u>509&&v>506;
  const wood=flat&&color.getX(i)>color.getZ(i)*2.436&&color.getY(i)<color.getX(i)*.636;
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  if(wood){
   const vertical=Math.abs(normal.getY(i))<.47;
   const a=vertical?cycle(y/8.673):cycle((x+z)/5.791);
   const b=vertical?cycle((x-z)/2.211):cycle(y/1.362);
   uv.setXY(i,grain[0]+(grain[2]-grain[0])*a,grain[1]+(grain[3]-grain[1])*b);
  }
  const silk=u<=254&&v>=375&&v<=448;
  const script=u>=264&&v>=170&&v<=255||u<=254&&v>294&&!silk||u>=260&&v>=409&&v<=460;
  const facing=.83+.21*Math.abs(normal.getX(i))-.15*normal.getY(i);
  values[i*2]=(script?.558:silk?.489:.267*facing)*65535;
  const beam=1-.49*Math.abs(Math.sin(.461*x-.22*z));
  const field=wood?.183:flat?.105:.092;
  values[i*2+1]=(lamp?.899:script?.344:silk?.19:field*facing*beam)*65535;
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(values,2,true));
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

import {templeMaterial} from './kyoto-honganji-light.mjs';
import {zenPrints,zenUV} from './kyoto-kenninji-finish.mjs';

const ink='#271d18',gold='#f8ca75',ivory='#f4e7cc';
function prints(){
 const map=zenPrints();
 if(!map)return;
 map.name='Kyoto · Kōdai-ji lacquer and kiri';
 const c=map.image.getContext('2d');
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 function label(text,x,y,w,h,color){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+h+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.fillText(text,x,y,w);
 }
 function cell(key,paint){
  const [x,y,r,t]=zenUV[key],w=(r-x)*512,h=(t-y)*512;
  c.save();c.translate(x*512,(1-t)*512);rect(-2,-2,w+4,h+4,ink);
  c.beginPath();c.rect(0,0,w,h);c.clip();paint(w,h);c.restore();
 }
 for(const [key,text] of [['gate','高台寺'],['hall','開 山 堂'],['amida','霊　屋'],['frieze','湖 月 茶 屋']]){
  cell(key,(w,h)=>{
   rect(1,1,w-2,h-2,gold);rect(3,3,w-6,h-6,ink);
   label(text,w*.5,h*.512,w-17,h*.616,gold);
  });
 }
 cell('stele',(w,h)=>{
  rect(0,0,w,h,'#c8bca9');
  Array.from('鷲峰山高台寺').forEach((letter,i)=>label(letter,w/2,(i+.69)*h/6.42,w-11,h/6.63,ink));
 });
 cell('lantern',(w,h)=>{
  rect(0,0,w,h,ivory);
  label('拝観入口',w/2,h*.34,w-13,h*.51,ink);label('Entrance',w/2,h*.773,w-13,h*.305,ink);
 });
 cell('drape',(w,h)=>{
  // The gold-on-lacquer paulownia motif belongs on the Otama-ya
  // shutters, distinct from the district's red shrine ornamentation.
  rect(0,0,w,h,'#312221');
  function oval(x,y,w,h,t){
   c.beginPath();c.ellipse(x,y,w,h,t,0,2*Math.PI);c.fillStyle=gold;c.fill();
  }
  for(const j of [-1,0,1]){
   const x=w/2+j*w*.244,h0=j?16:7;
   rect(x-1.3,h0,2.6,46-h0,gold);
   for(let i=0;i<(j?2:3);i++)for(const side of [-1,1])oval(x+side*4,h0+7+i*9,2.25,3.94,-side*.59);
   oval(x,h0,2.21,4.34,0);
  }
  for(const i of [-1,0,1]){
   const x=w/2+i*w*.269,y=h*(i?.724:.661);
   oval(x,y,i?14:10,i?9:15,.514*i);
   for(const side of [-1,1])oval(x+side*7,y+5,6.191,7.78,-.619*side);
  }
 });
 return map;
}
export const kodaijiFinish=()=>templeMaterial(prints);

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

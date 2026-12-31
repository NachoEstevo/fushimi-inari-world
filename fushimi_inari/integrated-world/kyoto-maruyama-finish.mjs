import * as THREE from 'three';
import {templePrints,templeUV} from './kyoto-honganji-prints.mjs';
import {templeMaterial} from './kyoto-honganji-light.mjs';

export const parkUV={...templeUV,rock:templeUV.stone,deck:templeUV.square,brick:templeUV.bracket,window:templeUV.door,clock:templeUV.seal};
const boards=[['shidare','祇園しだれ桜','Gion weeping cherry'],
 ['hyotan','ひょうたん池','Hyōtan-ike'],['falls','滝・流れ','Waterfall and stream']];
for(let j=0;j<boards.length;j++)parkUV[boards[j][0]]=[263/512,1-(346+54*j)/512,504/512,1-(298+54*j)/512];
function prints(){
 const map=templePrints();
 if(!map)return;
 map.name='Kyoto · Maruyama granite, storefronts and garden signs';
 const c=map.image.getContext('2d');
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
 function line(s,x,y,size,w,tint){
  c.fillStyle=tint;c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+size+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.fillText(s,x,y,w);
 }
 function cell(key,tint,draw){
  const [a,b,u,v]=parkUV[key],w=(u-a)*512+1,h=(v-b)*512+1;
  c.save();c.translate(a*512-.5,(1-v)*512-.5);rect(-1,-1,w+2,h+2,tint);
  c.beginPath();c.rect(0,0,w,h);c.clip();
  draw(w,h);c.restore();
 }
 const ivory='#ffefc7',brown='#482822',gold='#dcbb7b',slate='#352f2a';
 let seed=415;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 cell('stone','#dddaca',(w,h)=>{
  for(let i=0;i<930;i++)rect(w*rnd(),h*rnd(),.7+1.8*rnd(),.4+1.1*rnd(),rnd()>.49?'#79675038':'#fffdfa84');
  for(let i=0;i<6;i++)rect(31*rnd(),h*rnd(),24+77*rnd(),.44,'#81685141');
 });
 cell('deck','#ebe7da',(w,h)=>{
  for(let i=0;i<1364;i++)rect(w*rnd(),h*rnd(),2.12,1.311,rnd()>.54?'#76694f29':'#fffdfa63');
  for(let i=0;i<4;i++){
   rect(w*i/4,0,2.31,h,'#685f4f');rect(w*i/4+3.44,0,1.3,h,'#d2bfa2');
  }
  rect(0,0,w,2.42,'#9b8a73');
 });
 cell('brick','#b39465',(w,h)=>{
  for(let j=0;j<13;j++)for(let i=-1;i<18;i++){
   const x=(i+.5*(j%2))*w/18,y=j*h/13;
   rect(x,y,w/18-.68,h/13-.42,['#dfbe81','#d4b575','#e3c88f','#d1ae70'][Math.floor(rnd()*4)]);
  }
 });
 cell('window',brown,(w,h)=>{
  rect(5,3,w-10,h-5,'#c4986b');rect(9,9,w-18,h-14,'#4d5a5b');
  c.fillStyle='#e8cf98';c.beginPath();c.moveTo(10,10);c.lineTo(38,10);c.lineTo(17,117);
  c.lineTo(25,151);c.lineTo(10,151);c.fill();
  c.beginPath();c.moveTo(w-10,10);c.lineTo(w-38,10);c.lineTo(w-17,117);c.lineTo(w-25,151);c.lineTo(w-10,151);c.fill();
  for(const x of [w/3,w/2,2*w/3])rect(x-1.8,4,3.6,h-8,brown);
  for(const y of [19,46,109])rect(3,y,w-6,4,brown);
  rect(3,h-7,w-6,6,'#ebd8bb');
 });
 cell('clock','#35382d',(w,h)=>{
  rect(3,3,w-6,h-6,gold);rect(6,6,w-12,h-12,ivory);
  line('円 山 公 園',w/2,30,39,w-27,slate);line('MARUYAMA PARK',w/2,64,18,w-36,brown);
 });
 cell('gate','#414832',(w,h)=>{
  rect(2,2,w-4,h-4,gold);rect(5,5,w-10,h-10,'#3a4332');
  line('名勝  円山公園',w/2,25,30,w-20,ivory);line('Maruyama Park',w/2,53,18,w-23,ivory);
 });
 cell('lantern',ivory,(w,h)=>{
  for(let j=0;j<7;j++)rect(0,j*h/7,w,1.12,'#d39733');
  line('花 見',w/2,h*.54,28,w-19,brown);
 });
 cell('frieze','#523d2f',(w,h)=>line('長 樂 館',w/2,h*.51,27,w-19,gold));
 cell('hall','#ba3b27',(w,h)=>line('茶 店',w/2,h*.52,24,w-19,ivory));
 cell('amida','#604539',(w,h)=>line('祇 園 祭',w/2,h*.52,24,w-19,ivory));
 for(const [id,title,sub] of boards)cell(id,'#5d4432',(w,h)=>{
  rect(2,2,w-4,h-4,ivory);line(title,w/2,h*.344,20,w-16,brown);line(sub,w/2,h*.751,14,w-17,brown);
 });
 return map;
}
export const parkMaterial=()=>templeMaterial(prints);

export function parkLight(geo,grade){
 const {normal,position,uv,color}=geo.attributes;
 const weight=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),y=position.getY(i);
  const u=uv.getX(i),v=uv.getY(i),ny=normal.getY(i),dy=y-grade(x,z);
  const window=u>.26&&u<.51&&v>.44&&v<.76;
  const glow=u>.778&&u<.994&&v<.098,high=u>.994&&v<.016;
  const sign=u>.505&&u<.991&&v>.108&&v<.421||u<.5&&v>.274&&v<.426;
  const pale=high&&color.getX(i)>.76&&color.getZ(i)>.46;
  const light=.641+.17*ny+.013*Math.sin(x*3.72+z*1.57);
  const stone=u>.778&&u<.995&&v>.912;
  const shadow=stone?.95:(ny<-.53?.617:1)*(dy<0?.748:Math.min(1,.57+dy*.571));
  if(shadow<1&&!glow&&!pale)color.setXYZ(i,color.getX(i)*shadow,color.getY(i)*shadow,color.getZ(i)*(shadow+.029));
  weight[2*i]=32767*(glow||window||sign?1.143:light);
  weight[2*i+1]=32767*(glow?1.907:window?.957:sign?.796:pale?.211:dy<0?.154:.261);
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

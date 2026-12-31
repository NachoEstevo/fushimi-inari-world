import * as THREE from 'three';
import {streetUV} from './kyoto-avenue-prints.mjs';
import {templeMaterial} from './kyoto-honganji-light.mjs';

// Street signs and paving inspired by the Kyoto City streetscape guide
// and the 2021 stone paving survey. No shop names or logos are traced.
// https://www.city.kyoto.lg.jp/tokei/cmsfiles/contents/0000056/56450/guidelinekoukoku.pdf
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000250/250608/pontocyo2021.pdf
const sx=768,sy=512;
const cells={
 paving:[0,0,384,164],roof:[384,0,200,100],beam:[384,100,200,64],blind:[584,0,184,164],
 lattice:[0,164,112,176],window:[112,164,112,176],wood:[224,164,112,122],menu:[336,164,124,176],
 teaMenu:[460,164,124,176],red:[584,164,92,176],white:[676,164,92,176]
};
const signs=['先斗町','京料理','蕎麦','焼鳥','豆腐','おばんざい','鮨','天ぷら','割烹','酒処'];
for(const i of signs.keys())cells['sign'+i]=[i*50,340,50,172];
for(let i=0;i<4;i++)cells['noren'+i]=[500+i%2*134,340+Math.floor(i/2)*86,134,86];
export const alleyUV={paper:[.36,.392,.36,.392]};
for(const [key,[x,y,w,h]]of Object.entries(cells)){
 alleyUV[key]=[(x+2)/sx,1-(y+h-2)/sy,(x+w-2)/sx,1-(y+2)/sy];
}
// Divide each lantern face across a curved half cylinder.
for(const key of ['red','white']){
 const [a,b,c,d]=alleyUV[key];
 for(let i=0;i<4;i++){
  const u=[0,0,.5,.97][i],v=[.03,.5,1,1][i];
  alleyUV[key+i]=[a+(c-a)*u,b,a+(c-a)*v,d];
 }
}

function sheet(shops){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=sx;canvas.height=sy;
 const c=canvas.getContext('2d');
 if(!c)return;
 let state=4711;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 function rect(x,y,w,h,ink){c.fillStyle=ink;c.fillRect(x,y,w,h);}
 function tile(key,ink,draw){
  const [x,y,w,h]=cells[key];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,ink);draw(w,h);c.restore();
 }
 function type(s,x,y,h,ink){
  c.font='bold '+h+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(s,x,y,h*1.05);
 }
 function grain(w,h,n,m=2){
  for(let i=0;i<n;i++)rect(rand()*w,rand()*h,.55+rand()*m,rand()*1.6,i%3?'#33251d22':'#fff9dc3c');
 }
 const ivory='#f8e9c9',black='#302522',red='#ad3727';
 rect(0,0,sx,sy,'white');
 // Reuse the actual menu and shoji artwork already baked in the
 // neighborhood. Keep its aspect ratio on each physical menu panel.
 const source=shops.material.map?.image;
 if(source)for(const key of ['lattice','window','wood','menu','teaMenu']){
  const [x,y,u,v]=streetUV[key];
  c.drawImage(source,x*1024,(1-v)*1024,(u-x)*1024,(v-y)*1024,...cells[key]);
 }
 tile('paving','#585554',(w,h)=>{
  for(let j=0;j<5;j++)for(let i=-1;i<=5;i++){
   const x=i*w/5+(j%2?w/10:0),y=j*h/5;
   rect(x+.9,y+.92,w/5-1.62,h/5-1.69,['#c0b7a7','#aca89f','#c2b7ac','#ada89e','#b9b19e'][Math.floor(rand()*5)]);
   rect(x+2,y+1,w/5-3,1.14,'#e7e0d0');rect(x+1,y+h/5-2.3,w/5-2,.99,'#7f7970');
  }
  grain(w,h,5700,3.5);
 });
 tile('beam','#7b553d',(w,h)=>{
  for(let i=0;i<335;i++)rect(rand()*w,rand()*h,rand()*96,.81,i%3?'#21160f24':'#ffe1a02e');
  rect(0,h-6,w,6,'#332317');
 });
 tile('roof','#666769',(w,h)=>{
  for(let i=0;i<h;i+=20)rect(0,i,w,2,'#303133');
  for(let j=3;j<w;j+=13){
   rect(j-2,0,5,h,'#36383c');rect(j,0,3,h,'#969896');
   for(let i=0;i<h;i+=20)rect(j-1,i,5,1.6,'#393936');
  }
 });
 tile('blind','#b58e5a',(w,h)=>{
  for(let i=0;i<h;i+=4){
   rect(0,i,w,1.53,'#5f3e28');rect(0,i+1,w,.77,'#efd79f');
  }
  for(let j=7;j<w;j+=42)rect(j,0,1.6,h,'#382a1c');
  grain(w,h,1200,14);
 });
 for(const [i,title]of signs.entries())tile('sign'+i,i%3?ivory:black,(w,h)=>{
  const ink=i%3?black:ivory;
  grain(w,h,232);
  c.strokeStyle=ink;c.lineWidth=1.32;c.strokeRect(4,4,w-8,h-8);
  const n=Math.min(34,135/title.length);
  for(let j=0;j<title.length;j++)type(title[j],w/2,77+(j+.5-title.length/2)*n,n-.6,ink);
  rect(18,147,15,15,red);type('京',25,155,12,ivory);
 });
 // A simple plover above two ripples. No imported brand artwork.
 function bird(x,y,r,ink){
  c.save();c.translate(x,y);c.scale(r,r);
  c.strokeStyle=ink;c.lineWidth=.064;
  c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.stroke();
  c.beginPath();c.moveTo(.8,-.22);c.lineTo(.46,-.32);c.lineTo(.33,-.51);
  c.bezierCurveTo(.16,-.53,.08,-.29,.01,-.21);
  c.quadraticCurveTo(-.35,-.53,-.75,-.44);
  c.lineTo(-.46,-.19);c.lineTo(-.72,-.07);c.lineTo(-.27,.03);
  c.quadraticCurveTo(.14,.49,.5,-.11);c.closePath();c.fillStyle=ink;c.fill();
  for(const y of [.38,.53]){
   c.beginPath();c.moveTo(-.53,y);c.bezierCurveTo(-.21,y+.19,.24,y-.19,.53,y);c.stroke();
  }
  c.restore();
 }
 for(let j=0;j<4;j++)tile('noren'+j,['#303953','#80332d','#ddc8a5','#385042'][j],(w,h)=>{
  const ink=j===2?'#493428':ivory;
  bird(w*.5,h*.5,23,ink);
  grain(w,h,970,1);
  rect(0,h-9,w,1.5,ink);
  for(const k of [w/3,2*w/3])rect(k,8,2.5,h,'#201c19');
 });
 for(const key of ['white','red'])tile(key,key==='white'?ivory:'#d94927',(w,h)=>{
  const ink=key==='white'?red:ivory;
  bird(w/2,65,31,ink);
  for(let j=0;j<3;j++)type('先斗町'[j],w/2,106+18*j,16,black);
  for(let y=0;y<h;y+=5)rect(0,y,w,.87,'#4b301e77');
  for(const y of [5,h-15])rect(0,y,w,9,black);
 });
 const map=new THREE.CanvasTexture(canvas);
 map.name='Ponto-chō · lanterns and stone';map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
 return map;
}
export const alleyFinish=shops=>templeMaterial(()=>sheet(shops));

export function lightAlley(g){
 const {position,uv,normal}=g.attributes,weights=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i)*sx,v=sy*(1-uv.getY(i));
  const lamp=v>164&&v<340&&u>=584,paving=u<384&&v<164;
  const glow=paving?.16+.085*Math.cos(position.getZ(i)*1.47):lamp?1.74:
   v>340?(u>500?.27:.87):v>164&&u<224?.82:v>164&&u>=336?.68:.094;
  weights[i*2]=normal.getY(i)<-.26?26738:19175;
  weights[i*2+1]=Math.round(32767*glow);
 }
 g.setAttribute('honganjiLight',new THREE.BufferAttribute(weights,2,true));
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

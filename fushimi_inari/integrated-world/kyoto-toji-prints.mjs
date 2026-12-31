import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';

// The top half is a continuous ceramic roof and the underside of the
// eave. The curved strips use successive rows, not a full image per fold.
const cells={
 roof:[0,0,512,256],soffit:[512,0,512,192],edge:[512,192,512,64],
 door:[0,256,192,224],lattice:[192,256,192,224],bay:[384,256,192,224],
 post:[576,256,56,224],wood:[632,256,392,56],trim:[632,312,392,88],balcony:[632,400,392,80],
 stone:[0,480,384,112],wall:[384,480,384,112],plaster:[768,480,128,112],paper:[896,480,128,112],
 tickets:[0,592,408,128],direction:[408,592,408,128],admission:[816,592,208,128],
 kondo:[0,720,96,224],kodo:[96,720,96,224],jikido:[192,720,96,224],toji:[288,720,96,224],
 pagoda:[384,720,96,224],keigamon:[480,720,96,224],lantern:[576,720,96,160],gate:[672,720,352,160],
 bench:[576,880,448,64],arrow:[0,944,512,80],fence:[512,944,512,80]
};
export const pagodaUV={};
for(const [id,[x,y,w,h]]of Object.entries(cells)){
 const rect=[(x+3)/1024,1-(y+h-3)/1024,(x+w-3)/1024,1-(y+3)/1024];
 pagodaUV[id]=rect;
 if(id==='roof')for(const n of [2,4,6]){
  const [u,v,s,t]=rect;
  for(let j=0;j<n;j++)pagodaUV['roof'+n+j]=[u,v+(t-v)*j/n,s,v+(t-v)*(j+1)/n];
 }
}
function prints(){
 const sheet=globalThis.document?.createElement?.('canvas');
 if(!sheet?.getContext)return;
 sheet.width=sheet.height=1024;
 const c=sheet.getContext('2d');
 if(!c)return;
 let seed=72874;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
 function area(id,bg,draw){
  const [x,y,w,h]=cells[id];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();rect(0,0,w,h,bg);
  draw?.(w,h);c.restore();
 }
 function disk(x,y,r,ink){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();}
 function label(str,x,y,size,color,serif=true){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
  c.font='bold '+size+'px '+(serif?'"Hiragino Mincho ProN",serif':'"Hiragino Sans",sans-serif');
  c.fillText(str,x,y);
 }
 function grain(w,h,n=400){
  for(let i=0;i<n;i++)rect(noise()*w,noise()*h,noise()*w*.4,1,noise()<.55?'#37201522':'#ffdebb25');
 }
 area('paper','#fff');
 area('roof','#a7a9b0',(w,h)=>{
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const x=i*32,y=j*16,b=145+Math.floor(noise()*52);
   rect(x,y,32,16,'rgb('+b+','+(b+6)+','+(b+11)+')');
   rect(x,y+13,32,2,'#272e3a8a');rect(x,y+15,32,1,'#fff9');
   rect(x,y,7,15,'#333a46ad');rect(x+1,y,3,14,'#f4f2d2');rect(x+5,y,7,16,'#30323b6a');
   rect(x+2,y,12,1,'#18263899');rect(x+17,y+1,9,12,'#fff1');
  }
  grain(w,h,800);
 });
 area('soffit','#39271f',(w,h)=>{
  for(let i=0;i<w;i+=32){
   rect(i+2,0,18,h,'#916847');rect(i+4,0,11,h,'#715040');
   rect(i+13,0,6,h,'#533825');rect(i+2,0,1,h,'#c29b75');
  }
  rect(0,38,w,19,'#2e211b');rect(0,42,w,11,'#8f6242');
 });
 area('edge','#3c3230',(w,h)=>{
  rect(0,0,w,26,'#65676b');rect(0,26,w,2,'#a2a3a9');rect(0,31,w,4,'#1d1210');
  for(let x=16;x<w;x+=32){
   disk(x,14,13,'#353840');disk(x-1,13,10,'#9da2a4');disk(x,14,8,'#55595d');disk(x-1,13,3,'#969a9b');
   rect(x-6,39,12,13,'#ad8966');rect(x-5,40,9,10,'#d3b891');
  }
  rect(0,57,w,4,'#805f45');
 });
 area('post','#976f55',(w,h)=>{
  for(let i=0;i<170;i++)rect(noise()*w,noise()*h,1,noise()*h,noise()<.5?'#4e37273b':'#ffdeb329');
  for(const y of [0,18,200,213])rect(0,y,w,7,'#422e27');
 });
 area('wood','#98694a',grain);
 area('bench','#976a4f',(w,h)=>{grain(w,h);for(let j=0;j<h;j+=14)rect(0,j,w,2,'#382519');});
 for(const id of ['door','lattice','bay'])area(id,'#8a6046',(w,h)=>{
  grain(w,h,1200);
  for(let x=0;x<w;x+=16){rect(x,0,2,h,'#60412e');rect(x+2,0,1,h,'#c2875f');}
  if(id!=='door'){
   const height=id==='bay'?118:191;
   rect(5,9,w-10,height,'#251c1b');
   for(let x=11;x<w-6;x+=10){rect(x,10,5,height,'#9f7657');rect(x,10,1,height,'#cb9366');}
   for(let y=29;y<height;y+=29)rect(7,y,w-14,4,'#bf8a62');
  }
  for(const x of [0,w/2-5,w-11]){
   rect(x,0,12,h,'#432d22');rect(x+1,0,8,h,'#755341');
  }
  for(const y of [0,24,h-28,h-10]){
   rect(0,y,w,10,'#463024');rect(0,y,w,6,'#76543c');
   for(const x of [7,w-7])rect(x-6,y-3,33,12,'#302722');
  }
  if(id==='door')for(const x of [79,113]){
   disk(x,117,15,'#271f1b');disk(x,116,11,'#907148');disk(x,116,9,'#403023');
   disk(x,110,4,'#d6ac5e');
  }
 });
 area('trim','#35251e',(w,h)=>{
  for(let x=0;x<w;x+=49)for(let i=0;i<3;i++){
   rect(x+i*4,i*27,46-i*8,9,'#a37450');rect(x+i*4+3,i*27+9,40-i*8,6,'#67442f');
   rect(x+10+i*2,i*27+15,27-i*4,10,'#895f44');
  }
  grain(w,h);
 });
 for(const id of ['balcony','fence'])area(id,'#fff',(w,h)=>{
  c.clearRect(0,0,w,h);
  for(let i=0;i<w;i+=w/18){rect(i,3,7,h,'#785239');rect(i+1,4,2,h,'#c6936a');}
  for(const y of [6,32,h-14]){rect(0,y,w,9,'#4e3426');rect(0,y,w,4,'#ba8760');}
 });
 for(const id of ['wall','plaster','stone'])area(id,id==='stone'?'#888782':'#f0e7cf',(w,h)=>{
  if(id==='stone')for(let y=0;y<h;y+=37)for(let x=y%2?-40:0;x<w;x+=89){
   rect(x+1,y+1,87,35,noise()>.4?'#d5d2c5':'#c5bca9');rect(x+2,y+1,86,3,'#dddacf');
  }
  if(id==='wall')for(let y=21;y<h;y+=18)rect(0,y,w,3,'#c6b596');
  for(let j=0;j<3800;j++)rect(w*noise(),h*noise(),noise()*3,noise()*2,noise()<.28?'#fff6':'#3e3b3722');
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b22194d');g.addColorStop(.6,'#0000');g.addColorStop(1,'#53473547');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 for(const [key,title] of Object.entries({pagoda:'五重塔',toji:'東寺',keigamon:'慶賀門',kondo:'金堂',kodo:'講堂',jikido:'食堂'})){
  area(key,'#a47332',(w,h)=>{
   rect(6,6,w-12,h-12,'#2e231c');
   Array.from(title).forEach((ch,i)=>label(ch,w/2,h/2+(i-(title.length-1)/2)*64,55,'#fadd9b'));
  });
 }
 for(const [key,jp,en] of [['tickets','拝 観 受 付','Temple admission'],['direction','金 堂 ・ 五 重 塔','Main Hall & Pagoda'],
  ['admission','東 寺','Tō-ji'],['arrow','←   五重塔 ・ 講堂   →','']]){
  area(key,'#604333',(w,h)=>{
   grain(w,h);rect(9,9,w-18,h-18,'#37281f');
   label(jp,w/2,en?48:h/2,en?48:40,'#ffefc8');if(en)label(en,w/2,95,25,'#fcf4e2',false);
  });
 }
 area('gate','#c9b89c',(w,h)=>{
  rect(0,0,w,14,'#69472e');rect(0,142,w,14,'#6e5038');
  label('真 言 宗 総 本 山',w/2,46,25,'#44301a');label('東　寺',w/2,102,58,'#30251c');
  rect(279,93,34,35,'#a73929');label('印',296,110,23,'#e8dcb8');
 });
 area('lantern','#f8e7c5',(w,h)=>{
  for(let y=0;y<h;y+=7)rect(0,y,w,1,'#b09372');label('東',w/2,53,35,'#493322');label('寺',w/2,102,35,'#493322');
 });
 const map=new THREE.CanvasTexture(sheet);
 map.name='Tō-ji · roof ceramic, timber and wayfinding';map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
 return map;
}
export function tojiFinish(){
 const finish=templeMaterial(prints);
 finish.material.alphaTest=.48;
 return finish;
}

export function bakePagoda(geometry,ground){
 const {position,normal,uv}=geometry.attributes,weights=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),h=position.getY(i)-ground(x,z);
  const u=uv.getX(i),v=uv.getY(i);
  const light=u>.56&&u<.656&&v>.14&&v<.297;
  const roof=v>.752&&u<.5;
  const up=normal.getY(i),near=Math.max(0,Math.min(1,h*.52));
  const bounce=.16+.16*Math.max(0,-up)+.17*near;
  const wash=light?1:((roof?.23:up<-.1?.64:.42)+.18*Math.cos((x+z)*.73))*near;
  weights[i*2]=Math.round(65535*bounce);weights[i*2+1]=Math.round(65535*wash);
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

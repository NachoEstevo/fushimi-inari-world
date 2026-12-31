import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';

// One 512² sheet for the brick bonds, slate, carved stone and lettering.
// Leave a generous solid gutter around small cells and around the neutral
// sample used by hundreds of unprinted mouldings.
const cells={
 brick:[0,0,224,176],slate:[224,0,160,176],limestone:[384,0,128,176],
 bronze:[0,176,112,172],glass:[112,176,176,172],louvre:[288,176,96,56],leaflet:[288,232,96,116],
 iron:[384,176,128,172],museum:[0,348,281,84],south:[281,348,231,84],
 ticket:[0,432,135,65],exit:[135,432,135,65],gallery:[270,432,201,65]
};
export const museumUV={paper:[.975,.034,.975,.034]};
for(const [id,[x,y,w,h]] of Object.entries(cells)){
 museumUV[id]=[(x+4)/512,1-(y+h-4)/512,(x+w-4)/512,1-(y+4)/512];
}
function prints(){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');
 if(!c)return;
 let state=1897;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 rect(0,0,512,512,'#fff');
 function tile(id,ink,draw){
  const [x,y,w,h]=cells[id];
  c.save();c.translate(x+4,y+4);
  c.beginPath();c.rect(-4,-4,w,h);c.clip();
  rect(-4,-4,w,h,ink);draw(w-8,h-8);c.restore();
 }
 function courses(id,mortar,columns,rows,palette,lead){
  tile(id,mortar,(w,h)=>{
   const l=w/columns,d=h/rows;
   for(let i=-1;i<=rows;i++)for(let j=-1;j<=columns;j++){
    const x=(j-(i%2?.5:0))*l,y=i*d;
    rect(x,y,l-lead,d-lead,palette[Math.floor(rand()*palette.length)]);
    rect(x,y,l-lead,.83,'#ffe5c33b');rect(x,y+d-lead-.72,l,.81,'#20130f39');
    for(let k=0;k<3;k++)rect(x+rand()*(l-4),y+rand()*d,3.8,.8,'#30231b25');
   }
  });
 }
 courses('brick','#d7ab90',9,20,['#a8533c','#a75440','#a95540','#964738','#ac5d46','#9d4937'],.87);
 courses('slate','#303946',11,15,['#616870','#656d72','#626972','#5e656e','#697079'],1.13);
 courses('limestone','#938879',3,7,['#efe4d1','#e5d9c7','#ebdec8','#e2d6bd'],1.39);
 tile('glass','#445664',(w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  for(const [p,col] of [[0,'#25323b'],[.05,'#698892'],[.35,'#90a7af'],[.6,'#82979d'],[1,'#263638']])g.addColorStop(p,col);
  rect(-4,-4,w+8,h+8,g);
  for(let x=-6;x<w;x+=5){
   const y=.69*h+13*Math.cos(x*.06)+13*rand();
   rect(x,y,6,h-y,'#34483e88');
   rect(x,y-rand()*7,5,9,'#35473b4b');
  }
  for(let j=0;j<=4;j++){
   rect(w*j/4-1,0,2,h,'#17201e');rect(w*j/4+1,0,.98,h,'#bec0b7');
  }
 });
 tile('bronze','#222f32',(w,h)=>{
  for(let x=4;x<w;x+=12){
   rect(x,0,10,h,'#405051');rect(x,0,1.7,h,'#978469');
   rect(x+1,0,1.4,h,'#4a4336');
  }
  for(let y=9;y<h;y+=18){rect(0,y,w,3,'#272523');rect(0,y,w,.84,'#b29e71');}
 });
 tile('louvre','#302e2a',(w,h)=>{
  for(let y=0;y<h;y+=5){rect(0,y,w,2.85,'#555451');rect(0,y,w,.9,'#82807a');}
  for(let x=0;x<=w;x+=w/4)rect(x-1,0,2,h,'#3a3934');
 });
 tile('leaflet','#e8e2cb',(w,h)=>{
  rect(0,0,w,h*.29,'#2c3439');
  c.fillStyle='#f7edd4';c.font='bold 14px serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('展 示 案 内',w*.5,h*.15,w-9);
  c.fillStyle='#a23a27';c.beginPath();c.arc(61,54,20,0,2*Math.PI);c.fill();
  for(let j=0;j<4;j++){
   c.fillStyle=['#bcb59a','#a39c82','#726f5f','#494f48'][j];
   c.beginPath();c.moveTo(-1,36+j*13);
   c.bezierCurveTo(28,38+j*22,40,98-j*11,89,40+j*17);
   c.lineTo(89,97);c.lineTo(0,97);c.fill();
  }
  rect(0,97,w,12,'#e8e2cb');rect(9,101,w-18,1.5,'#493f38');
 });
 tile('iron','#273033',(w,h)=>{
  rect(0,0,w,h,'#525a53');
  for(let i=0;i<8;i++){
   const x=w*(i+.5)/8;
   rect(x-1.5,0,3,h,'#17201f');rect(x-1.7,0,.87,h,'#a29c84');
   if(i%2){
    c.strokeStyle='#17201f';c.lineWidth=3;
    for(let j=0;j<4;j++){
     c.beginPath();c.arc(x-w/16,(j+.5)*h/4,w/9,0,Math.PI*2);c.stroke();
    }
   }
  }
  for(let y=4;y<h;y+=h/4)rect(0,y,w,4,'#2c302a');
 });
 for(const [id,ja,en,bg] of [
  ['museum','京 都 国 立 博 物 館','KYOTO NATIONAL MUSEUM','#343b3c'],
  ['south','南 門 入 口','SOUTH GATE  ↑','#722b27'],
  ['ticket','観 覧 券','Tickets','#2b393d'],['exit','出 口','Exit  ↑','#2b393d'],
  ['gallery','平 成 知 新 館','Heisei Chishinkan','#313638']
 ]){
  tile(id,bg,(w,h)=>{
   c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#fff9e7';
   c.font='600 '+Math.round(h*.41)+'px "Hiragino Mincho ProN",serif';c.fillText(ja,w/2,h*.33,w-13);
   c.font='500 '+Math.round(h*.255)+'px system-ui,sans-serif';c.fillText(en,w/2,h*.786,w-14);
  });
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Kyoto · museum masonry and wayfinding';
 map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;
 return map;
}

export const museumFinish=()=>templeMaterial(prints);

export function lightMuseum(geometry,ground){
 const {position,normal,uv,color}=geometry.attributes;
 const coeff=new Uint16Array(position.count*2);
 const glass=museumUV.glass;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),h=Math.max(0,position.getY(i)-ground(x,z));
  const u=uv.getX(i),v=uv.getY(i);
  const sign=v<.32&&u<.94||v>.32&&v<.545&&u>.561&&u<.75,window=v>=glass[1]&&v<=glass[3]&&u>=glass[0]&&u<=glass[2];
  const lit=sign||window,ny=normal.getY(i),lateral=Math.abs(ny)<.54;
  const under=h>2.27&&ny<-.47;
  const base=lit?.87:under?.21:lateral?.55:.42;
  const drive=x>11?.89:.56;
  coeff[2*i]=Math.floor(base*32767);
  coeff[2*i+1]=Math.floor((lit?1.28:under?.13:drive*Math.max(.15,1-h*.042))*32767);
  if(h<1.14&&!lit&&ny<.71){
   const k=.49+.51*h/1.14;
   color.setXYZ(i,k*color.getX(i),k*color.getY(i),k*color.getZ(i));
  }
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(coeff,2,true));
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

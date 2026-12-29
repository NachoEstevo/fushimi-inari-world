import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';

// Shared by the small shrines, the prayer rack and reception window. A
// sheet of hand-drawn motifs rather than photos of worshippers' messages.
const size=512;
const cells={
 paper:[0,0,64,64],timber:[64,0,82,64],kada:[146,0,46,64],copper:[192,0,160,64],ashlar:[352,0,160,64],
 ema:[0,64,256,64],prayers:[256,64,256,64],
 historic:[220,128,44,244],plum:[264,128,112,112],crest:[264,240,112,112],
 title:[376,128,72,244],office:[448,128,64,244],
 window:[0,372,209,140],shoji:[209,372,82,140],blind:[291,372,67,140],marker:[466,372,46,140],
 notice:[358,372,108,96],amulets:[358,468,108,44]
};
for(let i=0;i<5;i++)cells['cranes'+i]=[i*44,128,44,244];
const bounds=Object.fromEntries(Object.entries(cells).map(([key,[x,y,w,h]])=>
 [key,[(x+2)/size,1-(y+h-2)/size,(x+w-2)/size,1-(y+2)/size]]));

export function shrinePanels(origin,normal,floor){
 return merchantDisplay(origin,normal,floor,id=>bounds[id]);
}

function paint(c){
 const rect=(x,y,w,h,tint)=>{c.fillStyle=tint;c.fillRect(x,y,w,h);};
 const shape=(ink,pts)=>{
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  c.fillStyle=ink;c.closePath();c.fill();
 };
 const colors=['#b43035','#de5232','#efa130','#fada55','#80ac42','#439581','#3c87bc','#534a9b','#a9427a'];
 for(const [key,[x,y,w,h]]of Object.entries(cells)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,'#fffaf3');
  if(key==='timber'||key==='office'){
   if(key==='office')rect(0,0,w,h,'#d7ad7f');
   for(let i=0;i<w;i+=3)rect(i,0,i%4+.8,h,i%2?'#633b1b18':'#ad804f17');
  }else if(key==='copper'){
   rect(0,0,w,h,'#e4eeef');
   for(let i=-1;i<4;i++){
    rect(0,i*16,w,1.6,'#25282e66');
    rect(0,i*16+1.6,w,1,'#ffffffd6');
    for(let j=i%2?-22:18;j<w;j+=80)rect(j,i*16,1.3,16,'#5c555364');
   }
  }else if(key==='ashlar'){
   rect(0,0,w,h,'#c5c3bf');
   for(let j=0;j<2;j++){
    rect(0,j*31+1,w,1.4,'#7b7770');
    for(let k=0;k<3;k++){
     const a=k*80-j*40;
     rect(a,j*31+2,1.6,31,'#847f77');
     rect(a+1.6,j*31+3,78,2,'#f8f6ea');
    }
   }
  }else if(key==='ema'||key==='prayers'){
   rect(0,0,w,h,'#4a281f');
   for(let i=0;i<6;i++){
    c.save();c.translate(i*42+23,33+(i*7%5));c.rotate(.048*Math.sin(i*8+y));
    rect(-3,-35,2,23,'#ac6540');rect(0,-35,1,21,'#eed7a3');
    shape(['#cd935f','#ebba85','#dba471'][(i+(key==='ema'?0:1))%3],[[-19,20],[-19,-10],[0,-17],[19,-10],[19,20]]);
    rect(-1.8,-13,3.6,3,'#552b20');rect(-4,-10,8,1.2,'#b3603b');
    // A red flower and gilded cord holes, never a made-up dedication.
    for(let j=0;j<5;j++){
     const a=j*Math.PI*.4;
     rect(Math.cos(a)*4-9,Math.sin(a)*4+1,3.4,3.4,'#ab4635');
    }
    for(let j=1;j<4;j++)rect(1+j*3,-5,1.3,9+(j*i%6),'#82482687');
    c.restore();
   }
  }else if(key.startsWith('cranes')){
   const style=Number(key.slice(-1));
   rect(0,0,w,h,'#a37858');
   for(let j=0;j<6;j++){
    const u=3+j*7;
    for(let i=0;i<35;i++){
     const t=Math.floor(i/4)+style+j%2;
     const tint=(style===2||style===4)&&j%3!==1?'#e9e1cb':colors[(style===3?34-i+j:t)%9];
     const v=i*7+Math.cos(i*4+j)*1.8;
     shape(tint,[[u-6,v+12],[u-4,v-3],[u+1,v+3],[u+5,v-4],[u+4,v+11]]);
     shape('#53232456',[[u,v+4],[u+5,v-4],[u+4,v+9]]);
     shape('#fff5db94',[[u-4,v-3],[u+.5,v+6],[u-2,v+3]]);
    }
   }
   for(let i=0;i<4;i++)rect(i*11+1,0,2,h,'#fff5ea35');
   rect(0,0,w,h,style%3===1?'#fff6de6a':'#fef0d740');
  }else if(key==='plum'||key==='crest'){
   const dark=key==='crest';
   if(dark)rect(0,0,w,h,'#4f3325');
   c.translate(w/2,h/2);c.strokeStyle=dark?'#ae8261':'#a4262c';c.lineWidth=3.4;
   for(let i=0;i<5;i++){
    c.rotate(2*Math.PI/5);c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-41,-33,-7,-57,0,-43);c.bezierCurveTo(7,-57,41,-33,0,0);c.stroke();
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-17);c.stroke();
   }
  }else if(key==='notice'){
   rect(0,0,w,h,'#dab98f');
   c.fillStyle='#654235';c.font='bold 12px "Hiragino Mincho ProN","Yu Mincho",serif';
   c.textBaseline='middle';c.textAlign='center';
   [...'荷田春満旧宅'].forEach((ch,i)=>c.fillText(ch,w-12,13+i*13));
   c.lineWidth=1.5;c.strokeStyle='#946640';c.beginPath();
   c.moveTo(12,11);c.lineTo(66,11);c.lineTo(59,38);c.lineTo(79,47);
   c.lineTo(82,76);c.lineTo(12,83);c.closePath();c.stroke();
   for(const [x,y,w,h]of [[14,74,12,8],[34,48,32,16],[72,66,10,9]])c.strokeRect(x,y,w,h);
  }else if(key==='amulets'){
   rect(0,0,w,h,'#593b31');
   for(let i=0;i<6;i++){
    const x=i*17+12;
    rect(x-1,3,2,9,'#ece0b8');
    shape(colors[(i*5+1)%9],[[x-7,39],[x-7,17],[x-4,12],[x+4,12],[x+7,17],[x+7,39]]);
    rect(x-5,17,10,2,'#e8d6b6');
    for(let j=0;j<3;j++)rect(x-2,22+j*5,4,3,'#f4cd83');
   }
  }else if(key==='window'){
   rect(0,0,w,h,'#3c312a');
   for(let j=0;j<3;j++){
    for(let k=0;k<26;k++)rect(k*10,24+j*42,9,30,(j+k)%6?'#be965273':'#ae655752');
    rect(0,47+j*42,w,7,'#251c19');
   }
   for(let k=0;k<8;k++){
    const x=k*32+4;
    rect(x,105,27,31,['#c9ad7f','#862f28','#487474','#78403d'][k%4]);rect(x+9,105,6,31,'#cbad74');
    rect(x+3,100,22,8,'#f6eee2');rect(x+6,103,12,1,'#967257');
   }
   shape('#aac7c037',[[0,0],[w,0],[w,50],[0,28]]);
   shape('#f3e5ce1b',[[50,0],[100,0],[60,h],[10,h]]);
  }else if(key==='shoji'||key==='blind'){
   rect(0,0,w,h,key==='blind'?'#785944':'#b6afa0');
   for(let j=0;j<h;j+=key==='blind'?6:23)rect(0,j,w,2,'#4d372e');
   if(key==='shoji')for(let i=0;i<w;i+=21)rect(i,0,2.5,h,'#5c4231');
  }
  if(key==='office'||key==='title'||key==='marker'||key==='kada'||key==='historic'){
   const title=key==='title',text=key==='office'?'学徳成就御守授與':key==='kada'?'荷田社':key==='historic'?'史蹟荷田東満舊宅':'東丸神社';
   if(key==='historic')rect(0,0,w,h,'#d4c8ae');
   if(key==='kada')rect(0,0,w,h,'#b08158');
   if(key==='marker')rect(0,0,w,h,'#c2bbab');
   if(title){
    rect(0,0,w,h,'#d3a45b');rect(6,6,w-12,h-12,'#281f1d');
   }
   c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=title?'#f2d497':'#52312a';
   c.font='bold '+(title?44:key==='kada'?13:27)+'px "Hiragino Mincho ProN","Yu Mincho",serif';
   [...text].forEach((s,i)=>c.fillText(s,w/2,12+(i+.53)*(h-24)/text.length,w-15));
  }
  c.restore();
 }
 for(let i=0;i<7000;i++){
  const x=(i*53.237)%size,y=(i*331.119)%size;
  rect(x,y,1,1.7,i%2?'#27171710':'#eef2e81a');
 }
}

const finishes=new WeakMap();
export function shrineFinish(root){
 if(finishes.has(root))return finishes.get(root);
 const canvas=typeof document==='undefined'?null:document.createElement('canvas');
 if(canvas)canvas.width=canvas.height=size;
 const c=canvas?.getContext?.('2d');
 const ready=!!(c?.clip&&c?.bezierCurveTo&&c?.fillText&&c?.rotate&&c?.strokeRect);
 if(ready)paint(c);
 const map=ready?new THREE.CanvasTexture(canvas):new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
 map.name='Azumamaro · senbazuru, ema, plum crest and copper courses';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
 const material=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.87,side:THREE.DoubleSide});
 material.name='Azumamaro · timber, paper and stone';
 finishes.set(root,material);
 return material;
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

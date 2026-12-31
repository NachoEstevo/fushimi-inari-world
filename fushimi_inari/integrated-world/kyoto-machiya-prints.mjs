import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';

// All the small shop windows share one sheet. Signs are separate tall
// rectangles so even a narrow house has the same printed proportions.
const size=1536;
const cells={},uv={paper:[.996,.005,.996,.005]};
function add(key,x,y,w,h){
 cells[key]=[x,y,w,h];
 uv[key]=[(x+3)/size,1-(y+h-3)/size,(x+w-3)/size,1-(y+3)/size];
}
for(let i=0;i<4;i++){
 add('display'+i,i*384,0,384,256);
 add('upper'+i,i*384,256,384,192);
}
for(let i=0;i<6;i++)add('entry'+i,i*256,448,256,192);
add('kawara',0,640,512,256);add('pavers',512,640,512,256);add('masonry',1024,640,512,256);
add('boards',0,896,384,168);add('stucco',384,896,384,168);
add('beam',768,896,384,56);add('under',768,952,384,112);add('mat',1152,896,384,168);
for(let i=0;i<6;i++)add('curtain'+i,i*256,1064,256,128);
const signs=['清水焼','京菓子','抹茶','豆腐','茶房','京扇子','甘味処','八ッ橋','漬物','手仕事','蕎麦','陶器','お食事','茶屋','うどん','ぎをん'];
for(let i=0;i<signs.length;i++)add('sign'+i,i*80,1192,80,288);
add('lamp',1280,1192,152,264);add('basket',1432,1192,104,264);
add('tile',1280,1456,248,80);
export {uv as machiyaUV};

function paint(overlay){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas)return;
 canvas.width=canvas.height=size;
 const c=canvas.getContext('2d');
 c.fillStyle='#fff';c.fillRect(0,0,size,size);
 let seed=7963;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rect(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h);
 }
 function fade(y,h,a,b){
  const f=c.createLinearGradient(0,y,0,y+h);
  f.addColorStop(0,a);f.addColorStop(1,b);return f;
 }
 function tile(key,fill,draw){
  const [x,y,w,h]=cells[key];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,fill);draw(w,h);c.restore();
 }
 function grain(w,h,n,m=29){
  for(let i=0;i<n;i++)rect(random()*w,random()*h,random()*m,.55+random(),i%2?'#371c1220':'#fff3bf1a');
 }
 function joint(x,y,w,h){
  rect(x+2,y+4,w+1,h,'#08090973');
  rect(x,y,w,h,'#503529');
  rect(x,y,w,1.1,'#a07b54');rect(x,y,1,h,'#78553e');
 }
 const font='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
 const names=['器','茶','菓','京','庵','粋'];
 function mark(name,x,y,height,col,bold=600){
  c.fillStyle=col;c.font=bold+' '+height+'px '+font;c.textAlign='center';c.textBaseline='middle';
  c.fillText(name,x,y,height*1.16);
 }
 function ellipse(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
 }
 const pottery=['#6a998c','#b5b5a6','#92795a','#af5a3b','#ece5ce','#486478'];
 for(let k=0;k<4;k++)tile('display'+k,'#2c1f1a',()=>{
  rect(6,8,372,242,fade(8,242,'#2e201c',k===3?'#65452c':'#a87743'));
  for(let j=0;j<3;j++){
   const y=99+j*61;
   rect(8,y-46,368,45,fade(y-46,45,'#ffcf7800','#ffc57442'));
   rect(16,y-54,348,4,'#ffd889');
   for(let i=0;i<8;i++){
    const u=36+i*44,r=9+random()*8;
    const col=pottery[Math.floor(random()*6)];
    ellipse(u+3,y-3,20,5,'#241605a6');
    if(k===0){
     ellipse(u,y-13,r,r*.84,col);rect(u-r,y-19,r*2,5,col);
     ellipse(u,y-19,r,3,'#efdeb9');ellipse(u,y-19,r-1,1.8,'#594537');
     rect(u-r*.84,y-16,3,6,'#fffc');
    }else if(k===1){
     rect(u-13,y-34,26,31,col);rect(u-14,y-38,28,6,'#30231e');
     rect(u-6,y-30,13,20,'#ffead2');mark(i%3?'茶':'抹',u,y-20,10,'#64432c');
    }else if(k===2){
     for(let a=0;a<3;a++){
      rect(u-17,y-10-a*10,34,9,a?col:'#c78458');
      rect(u-7,y-10-a*10,12,9,'#f9d7ac');rect(u-17,y-10-a*10,34,2,'#ffe6b7');
     }
    }else{
     ellipse(u,y-15,15,14,i%2?'#fff1c7':'#d1794b');
     rect(u-15,y-16,30,3,'#aa483d');rect(u-19,y-3,38,4,'#4b281a');
    }
   }
   joint(0,y,384,7);
  }
  rect(0,0,384,256,fade(0,256,'#241b18c9','#220f0000'));
  rect(0,60,384,79,fade(59,80,'#a0bfc44d','#8487790a'));
  for(const x of [0,93,188,283,375])joint(x,0,9,256);
  joint(0,35,384,9);joint(0,233,384,23);grain(384,256,90);
 });
 for(let i=0;i<10;i++){
  const upper=i<4,w=upper?384:256,light=i===0||i===6||i===8;
  tile(upper?'upper'+i:'entry'+(i-4),'#31241e',()=>{
   rect(5,5,w-10,180,fade(5,180,'#261e1a',light?'#f3c47c':'#635e53'));
   for(let y=28;y<182;y+=29)joint(4,y,w-8,3);
   const pitch=[19,10,24,9,8,6,16,10,21,9][i];
   for(let x=7;x<w-4;x+=pitch)joint(x,3,pitch>11?3:4,188);
   if(i===2||i===7){
    for(let y=10;y<152;y+=4)rect(9,y,w-18,3,y%8<4?'#a17c54':'#927049');
    for(let x=17;x<w;x+=36)rect(x,7,2,146,'#513928');
    joint(7,148,w-15,7);
   }
   for(let x=0;x<w;x+=w/(upper?4:2))joint(x,0,8,192);
   joint(w-8,0,8,192);joint(0,0,w,10);joint(0,181,w,11);
   if(!upper)joint(0,148,w,39);
   rect(0,0,w,100,fade(0,100,'#190e08b2','#180a0400'));grain(w,192,190);
  });
 }
 tile('kawara','#333537',()=>{
  for(let y=-5;y<256;y+=32)for(let x=0;x<512;x+=22){
   rect(x,y,21,30,fade(y,30,'#8b9291','#515962'));rect(x,y,6,29,'#777e83');
   rect(x,y,2,29,'#a4aaae');rect(x+6,y,3,30,'#3f454d');rect(x,y+29,20,1,'#afb4b7');
  }
  grain(512,256,330);
 });
 const stone=['#bfb8ad','#cbc5b8','#cec7b9','#aea9a0','#c1bdb7','#cfcac1'];
 for(const wall of [0,1])tile(wall?'masonry':'pavers','#746e64',()=>{
  const h=wall?48:64;
  for(let y=0;y<256;y+=h){
   for(let x=(y/h%2?-61:0);x<512;x+=128){
    const t=stone[Math.floor(random()*6)];
    rect(x+1,y+1,126,h-2,t);rect(x+2,y+1,124,1.4,'#ede5d3');
    rect(x+1,y+h-4,126,3,'#51392536');rect(x+2,y+2,1,h-3,'#a7a198');
   }
  }
  grain(512,256,5100,4.6);
 });
 for(const key of ['boards','beam','stucco','mat','under'])tile(key,key==='stucco'?'#efe4ce':'#885f45',(w,h)=>{
  if(key==='boards'||key==='under')for(let x=0;x<w;x+=key==='boards'?24:12)joint(x,0,key==='boards'?22:6,h);
  if(key==='mat')for(let y=0;y<h;y+=4)rect(0,y,w,3,'#caab77');
  grain(w,h,key==='stucco'?1450:740,key==='stucco'?6:49);
  rect(0,0,w,h,fade(0,h,'#25180d68','#15090200'));
 });
 for(let i=0;i<6;i++)tile('curtain'+i,['#324555','#97432e','#e0cfa8','#4c553b','#6d3b40','#332f36'][i],()=>{
  for(let j=0;j<4;j++){
   const x=j*64;
   for(let k=0;k<9;k++)rect(x+k*7,0,7,128,k%2?'#ffe9d009':'#16130b0f');
   rect(x,0,3,128,'#211813');
  }
  const color=i===2?'#33251f':'#f9ecd2';
  ellipse(128,64,46,46,color);ellipse(128,64,42,42,['#324555','#97432e','#e0cfa8','#4c553b','#6d3b40','#332f36'][i]);
  mark(names[i],128,67,58,color);rect(0,115,256,3,color);
 });
 for(const [i,text]of signs.entries())tile('sign'+i,['#efdfbc','#603827','#f8ebce','#272b2d'][i%4],(w,h)=>{
  const fg=i%2?'#fff1c7':'#37251e';
  grain(w,h,430);c.strokeStyle=fg;c.lineWidth=1.2;c.strokeRect(6,6,68,276);
  const unit=text.length===2?72:66;
  for(let j=0;j<text.length;j++)mark(text[j],40,131+(j+.5-text.length/2)*unit,55,fg,700);
  rect(29,239,22,23,'#a2311f');mark('京',40,251,16,'#fff6d9');
 });
 tile('lamp','#fae6b9',(w,h)=>{
  for(let y=0;y<h;y+=8)rect(0,y,w,1.9,'#7952355e');
  for(const y of [0,33,221,253])rect(0,y,w,9,'#42312c');
  mark('京',76,88,63,'#413129');mark('都',76,166,65,'#413129');
 });
 tile('basket','#906c48',(w,h)=>{for(let y=0;y<h;y+=7)joint(0,y,w,2);});
 tile('tile','#34363a',(w,h)=>{
  for(let x=1;x<w;x+=35){ellipse(x+16,36,16,16,'#25272a');ellipse(x+16,34,14,14,'#717477');ellipse(x+16,35,10,10,'#46464a');}
 });
 overlay?.({c,rect,fade,tile,grain,joint,mark,ellipse});
 const texture=new THREE.CanvasTexture(canvas);
 texture.name='Higashiyama · craft shops and stone lanes';texture.anisotropy=4;texture.colorSpace=THREE.SRGBColorSpace;
 return texture;
}

export const machiyaFinish=overlay=>templeMaterial(()=>paint(overlay));
export function shopLighting(geometry){
 const {position,uv,normal}=geometry.attributes,weights=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i)*size,v=(1-uv.getY(i))*size;
  const down=normal.getY(i)<-.18;
  const light=v<256?1.06:v<640?.46:v>1192&&u>=1280&&u<1432?1.65:v>1064?.48:.11;
  weights[2*i]=down?29491:19660;
  weights[2*i+1]=Math.round(32767*light);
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

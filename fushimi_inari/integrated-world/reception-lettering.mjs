// Original illustrations informed by the shrine catalogue. The two rows on
// the real display cards carry prices. Omit these and keep only the names.
const ink='#2d2019',red='#a92013',paper='#fff1d3',gold='#f3cd76';
const letters={goshuin:['ご朱印受付','GOSHUIN RECEPTION'],books:['御朱印帳','GOSHUIN'],prayers:['祈禱受付'],lots:['おみくじ'],charms:['お札・お守']};
export const amulets=[
 ['green','#176848','厄除御守','厄除守'],['purple','#4a2869','御守','稲荷守'],
 ['orange','#dc2914','御守','稲荷守'],['gold','#cf954c','御守','特別守'],
 ['white','#e5d9bd','開運','開運守'],['rose','#deb1b4','学徳','学徳守']
];
const family='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
function text(c,label,x,y,size,color,width){
 c.fillStyle=color;c.font='bold '+size+'px '+family;c.fillText(label,x,y,width);
}
function vertical(c,label,x,y,step,color){
 for(let i=0;i<label.length;i++)text(c,label[i],x,y+i*step,step,color,step);
}
function stroke(c,x,y,u,v,color,size){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=size;c.stroke();
}

function bag(c,[id,bg,name]){
 c.fillStyle=bg;c.fillRect(0,0,72,128);
 const dark=['gold','white','rose'].includes(id),thread=dark?'#8f3926':gold;
 for(let j=0;j<7;j++)for(let i=0;i<4;i++){
  const x=2+20*i+(j%2)*10,y=j*20;
  for(let k=0;k<5;k++){
   const a=k*Math.PI*.4;
   c.beginPath();c.arc(x+Math.cos(a)*4,y+Math.sin(a)*4,2.7,0,Math.PI*2);
   c.fillStyle=(i+j)%2?'#ffc46e55':'#910f183e';c.fill();
  }
 }
 // Paired rice ears surround the central stem. A pale braided cord loops
 // through the top, with a dark backing visible at the eyelets.
 for(const s of [-1,1]){
  for(let i=0;i<12;i++){
   const a=i*.21,x=36+s*15*Math.sin(a),y=60-16*Math.cos(a);
   stroke(c,x,y,x+s*3*Math.cos(a),y+4*Math.sin(a),thread,2.6);
  }
  c.beginPath();c.ellipse(36+s*9,23,9,7,-s*.35,0,Math.PI*2);
  c.strokeStyle='#5822127a';c.lineWidth=6;c.stroke();c.strokeStyle='#fff8e5';c.lineWidth=4;c.stroke();
  stroke(c,36,25,36+s*7,33,'#f6efda',3);
 }
 vertical(c,name,36,name.length===2?83:73,name.length===2?17:12,thread);
 for(let i=8;i<128;i+=4)stroke(c,0,i,72,i,'#fff3b31a',1);
}

function ofuda(c){
 c.fillStyle='#fff5d8';c.fillRect(0,0,56,128);
 for(const x of [7,44]){c.fillStyle='#c9210d';c.fillRect(x,4,5,120);}
 vertical(c,'伏見稲荷大社',28,20,16,ink);
 c.strokeStyle='#c53024';c.lineWidth=2;c.strokeRect(18,42,20,17);
}

function torii(c,x,y,w,h){
 c.fillStyle='#c42a10';
 for(const s of [-1,1])c.fillRect(x+s*w*.31-w*.052,y+.06*h,w*.104,.94*h);
 c.fillRect(x-w*.49,y,w*.98,h*.13);c.fillRect(x-w*.42,y+h*.28,w*.84,h*.073);
 c.fillStyle='#282123';c.fillRect(x-w*.5,y,w,.035*h);
 for(const s of [-1,1])c.fillRect(x+s*w*.31-w*.058,y+.85*h,w*.116,.15*h);
}

function catalogue(c,id,w){
 c.fillStyle=paper;c.fillRect(0,0,w,128);
 const labels=id==='catalogue'?amulets.map(a=>a[3]):['神札','商売繁昌札','厄除札','神札'];
 labels.forEach((label,i)=>{
  const x=(i+.5)*w/labels.length;
  c.save();
  if(id==='catalogue'){
   const dx=amulets[i][0]==='gold'?17:21;
   c.translate(x-dx,14);c.scale(dx/36,.56);bag(c,amulets[i]);
  }else{
   c.translate(x-14,12);c.scale(.5,.59);ofuda(c);
  }
  c.restore();
  text(c,label,x,105,16,ink,w/labels.length-11);
 });
}

function corridor(c,w,h){
 c.fillStyle='#f7e6c4';c.fillRect(0,0,w,h);
 c.fillStyle='#709780';c.fillRect(0,12,142,h-24);
 for(let i=8;i>=0;i--){
  const k=1-i*.098;torii(c,53+i*10,75-k*61,105*k,97*k);
 }
 text(c,'千本鳥居',209,52,30,red,122);
 text(c,'伏見稲荷大社',209,86,16,ink,114);
}

export function paintReceptionGraphics(c,id,w,h){
 c.textAlign='center';c.textBaseline='middle';
 const a=amulets.find(entry=>entry[0]===id);
 if(a)bag(c,a);
 else if(id==='ofuda')ofuda(c);
 else if(letters[id]){
  const [jp,en]=letters[id];c.fillStyle=paper;c.fillRect(0,0,w,h);
  // Set the characters individually so space between them absorbs the
  // extra width of the long lintels without stretching the brush strokes.
  const slot=(w-16)/jp.length,size=Math.round(Math.min(h*(en?.45:.56),slot*.89));
  const step=Math.min(slot,size*1.5),start=(w-(jp.length-1)*step)/2;
  for(let i=0;i<jp.length;i++)text(c,jp[i],start+i*step,h*(en?.37:.51),size,ink,step);
  if(en){
   c.fillStyle=red;c.font='bold '+Math.round(h*.21)+'px sans-serif';
   c.fillText(en,w/2,h*.765,w-24);
  }
 }else if(id==='catalogue'||id==='paperCatalogue')catalogue(c,id,w);
 else if(id==='corridor')corridor(c,w,h);
 else if(id==='stampNotice'){
  c.fillStyle='#fff6e5';c.fillRect(0,0,w,h);
  c.fillStyle=red;c.fillRect(11,10,w-22,27);
  text(c,'ご朱印受付',w/2,24,13,'#ffffff',w-30);
  for(let j=0;j<8;j++)stroke(c,15,44+j*4,w-(j%4===3?39:18),44+j*4,'#553832',1.15);
  for(let i=0;i<3;i++){
   c.fillStyle=['#392d42','#bc1c14','#836439'][i];c.fillRect(16+26*i,82,17,23);
  }
  text(c,'伏見稲荷大社',w/2,115,9,ink,w-40);
 }else if(id==='stampArrow'){
  c.fillStyle='#fffcf0';c.fillRect(0,0,w,h);vertical(c,'朱印',w/2,44,43,red);
  text(c,'GOSHUIN',w/2,112,9,ink,w-16);
 }else if(id==='form'){
  c.fillStyle='#fff2da';c.fillRect(0,0,w,h);
  text(c,'祈禱申込書',w/2,18,12,ink,w-17);
  for(let i=0;i<7;i++)stroke(c,10,27+i*13,w-10,27+i*13,ink,.8);
  for(const x of [10,28,w-10])stroke(c,x,27,x,105,ink,.8);
 }else if(id==='ema'){
  c.fillStyle='#e1b474';c.fillRect(0,0,w,h);
  for(let j=2;j<h;j+=3)stroke(c,0,j,w,j+1,'#7c411825',1);
  torii(c,w*.39,33,w*.57,h*.57);
  vertical(c,'伏見稲荷大社',w*.81,26,14,ink);
 }else if(id==='sealBook'){
  c.fillStyle='#373040';c.fillRect(0,0,w,h);
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
   c.beginPath();c.arc(i*14,j*14,6,0,Math.PI*2);c.strokeStyle='#b47f519b';c.lineWidth=1;c.stroke();
  }
  // The upright cover is narrower than this atlas cell.
  c.fillStyle=paper;c.fillRect(59,13,42,102);
  c.save();c.translate(80,0);c.scale(1.4,1);vertical(c,'御朱印帳',0,30,22,ink);c.restore();
 }else return false;
 return true;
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

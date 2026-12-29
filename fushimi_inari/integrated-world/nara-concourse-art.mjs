import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';

// All print is drawn for the model. Diagrams are directional graphics, not
// ticket prices or real-time service information. Leave four pixels of trim.
const W=1024,H=896;
const cells={
 floor:[0,0,416,544],departures:[416,0,608,134],exit:[416,134,608,104],
 wicket:[416,238,307,246],gate:[723,238,94,238],reader:[817,238,100,160],
 // The brushed steel is constant along each scanline. Its spare width
 // and the blank margin under the fare machine fit the telephone sign.
 yellow:[917,238,107,200],steel:[817,398,23,86],public:[840,438,184,46],
 riser:[416,484,608,60],landing:[0,544,400,102],steps:[400,544,624,117],sill:[400,661,624,57],
 // The blind slats vary vertically. Keep all their rows and give the fine
 // strokes on the three station guides the spare horizontal samples.
 glass:[0,646,54,250],notice:[54,646,99,188],guide:[153,646,193,250],
 post:[54,834,99,62],return:[346,646,54,68],phone:[656,718,120,132],paper:[656,850,120,46],
 retaining:[400,718,256,178],service:[776,718,148,178],incoming:[924,718,100,178],tactile:[346,714,54,182]
};
export const concourseUV=Object.fromEntries(Object.entries(cells).map(([id,[x,y,w,h]])=>
 [id,[(x+3)/W,1-(y+h-3)/H,(x+w-3)/W,1-(y+3)/H]]));

const ink='#182025',gold='#ffcf21',cream='#fffdf6',blue='#18679a';
const font='"Helvetica Neue",Arial,"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
function paint(c,id,w,h){
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
 const text=(s,x,y,size,color=ink,max=w-10)=>{
  c.font='bold '+size+'px '+font;c.fillStyle=color;c.fillText(s,x,y,max);
 };
 const grad=(axis,...colors)=>{
  const g=c.createLinearGradient(0,0,axis?w:0,axis?0:h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 };
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const wash=(n,alpha)=>{
  let seed=9731;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  c.globalAlpha=alpha;
  for(let k=0;k<n;k++)rect(rand()*w,rand()*h,1+rand()*2,.5+rand(),k%2?'#190e0a':'#fffdeb');
  c.globalAlpha=1;
 };
 c.textAlign='center';c.textBaseline='middle';
 rect(0,0,w,h,'#fff');
 if(id==='floor'){
  // +u (towards the street) is up in this plan. The grooves continue
  // through the middle lane and the two bands of studs mark changes.
  rect(0,0,w,h,'#96938d');
  for(let j=0;j<18;j++)for(let i=0;i<14;i++){
   const x=i*30,y=j*31,b=j>11?128:171;
   const r=b+Math.round(6*Math.sin(i*529+j*907));
   rect(x,y,29.2,30.2,'rgb('+r+','+(r-1)+','+(r-4)+')');
   rect(x,y,29,.85,'#fffdec55');
  }
  for(const x of [65,160,256,351]){
   const g=c.createRadialGradient(x,247,11,x,247,47);g.addColorStop(0,'#201810ac');g.addColorStop(1,'#20181000');
   c.save();c.translate(0,-247);c.scale(1,2);rect(x-49,180,98,135,g);c.restore();
  }
  wash(24800,.23);
  for(let k=0;k<21;k++){
   const j=k*26;
   rect(195,j,26,25,'#c99c32');
   for(let i=0;i<4;i++){
    rect(199+5*i,j+1,3,22,'#8e6a1e');rect(199+5*i,j+1,2,21,'#eccc56');
   }
  }
  for(const y of [35,443]){
   rect(43,y,330,23,'#d1a13b');
   for(let x=45;x<371;x+=4)for(let v=3;v<22;v+=4){
    dot(x,y+v,1.7,'#73511d');dot(x-.4,y+v-.6,1.4,'#f9d455');
   }
  }
  for(const x of [65,160,256,351]){
   rect(x-17,195,34,108,'#403c32');rect(x-15,193,30,109,'#65625b');
   rect(x-17,191,34,2,'#3a3630');
  }
  rect(0,0,w,h,grad(1,'#140c086b','#fff6db03','#12090162'));
  rect(0,0,w,h,grad(0,'#ffefd411','#11090440','#1109080b','#11080455'));
 }else if(id==='exit'){
  rect(0,0,w,h,'#121619');rect(3,4,334,h-8,gold);
  // The 602 × 98 sampled area hangs on a 5.5:1 sign.
  c.scale(1.12,1);
  text('↑',38,46,72);text('出口',104,34,37);text('Exit',104,72,26);
  text('伏見稲荷大社',221,36,23);text('Fushimi Inari Taisha',221,70,15,ink,145);
  text('←',338,51,46,cream);text('のりこし精算',450,35,26,cream);
  text('Fare adjustment',450,69,20,cream,162);
 }else if(id==='departures'){
  // Looking in from Hommachi, the Nara side is on the left. Keep the
  // amber/green dot matrix as wayfinding, with no simulated live timetable.
  rect(0,0,w,h,grad(0,'#3d3834','#141413','#292523'));
  for(const [i,x]of [6,361].entries()){
   rect(x+2,4,239,126,'#54524f');rect(x+4,6,235,122,'#161715');
   rect(x+10,11,26,26,'#a87526');text('D',x+23,24,20,cream);
   text('奈良線',x+61,17,13,cream,44);text('Nara Line',x+61,33,10,cream,46);
   text(i?'京都方面':'宇治・奈良方面',x+157,23,20,cream,139);
   text(i?'for Kyoto':'for Uji, Nara',x+157,45,17,cream,141);
   rect(x+11,59,221,52,'#080e0e');
   text('普通',x+43,85,25,'#c6ef77',54);
   text(i?'京 都':'奈 良',x+135,85,35,'#ffb23b',112);
   text(i?'1':'2',x+213,85,34,'#e2ed79');
   for(let j=12;j<233;j+=3)rect(x+j,60,.66,51,'#18090166');
   for(let j=61;j<111;j+=3)rect(x+11,j,221,.66,'#18090166');
   text('Local',x+43,119,12,cream);text('Destination',x+135,119,12,cream);text('Track',x+211,119,12,cream);
  }
  dot(304,67,55,'#4d4b3f');dot(304,67,53,'#121813');dot(304,67,50,'#2e4027');
  for(let i=1;i<=60;i++){
   const a=i*Math.PI/30,x=Math.sin(a),y=-Math.cos(a);
   dot(304+47*x,67+47*y,i%5?.85:1.6,'#d3e06a');
   if(i%5===0)text(String(i/5),304+36*x,67+36*y,13,'#efff7a');
  }
  dot(304,67,4,'#ecff7d');
 }else if(id==='wicket'){
  rect(0,0,w,h,grad(0,'#3b4041','#b2a385','#685e4e','#383936'));
  rect(0,13,w,48,'#205689');text('きっぷうりば',w/2,38,30,cream);
  for(let j=0;j<6;j++)rect(0,69+4*j,w,2,'#e9e8cf44');
  rect(9,113,83,102,cream);text('ご 案 内',50,130,17);
  for(let j=0;j<7;j++)rect(19,149+j*7,63-j%3*12,2,'#6c7977');
  rect(149,131,105,68,ink);rect(156,138,92,54,'#505d60');
  rect(191,193,19,14,ink);rect(169,204,64,6,ink);
  rect(0,216,w,30,'#b9b8ad');
  for(let i=0;i<5;i++)rect(274,199-17*i,31,16,i%2?'#93482c':'#e2bd74');
  rect(0,0,w,h,grad(1,'#1012127a','#f8eee517','#141822b8'));
  c.transform(1,0,-.5,1,0,0);
  for(const x of [89,112,224,281,310])rect(x,0,14,h,'#deedf015');
 }else if(id==='gate'){
  rect(0,0,w,h,grad(1,'#616463','#c4c3bd','#969791'));
  rect(2,2,w-4,103,ink);rect(13,12,w-26,49,'#091514');text('↑',47,35,51,'#7ff0b2');
  rect(13,70,w-26,19,'#565a57');rect(15,77,w-30,7,'#141815');
  rect(1,105,92,95,blue);text('IC',47,133,32,cream);
  text('きっぷ',47,166,16,cream);text('Tickets',47,185,12,cream);
  rect(0,206,w,32,'#282826');
 }else if(id==='incoming'){
  rect(0,0,w,h,grad(1,'#6c7272','#cacdc7','#a19d92','#636564'));
  rect(3,3,w-6,86,grad(0,'#fc7a27','#d95115','#b2430f'));
  rect(10,10,w-20,49,'#111b19');text('↑',50,36,40,'#b4ee90');
  rect(17,66,w-34,14,'#66361e');rect(22,69,w-44,5,'#261e17');
  rect(12,90,w-24,65,'#313739');rect(14,93,w-28,59,'#878c8a');
  rect(25,104,50,33,blue);text('IC',50,122,23,cream);
  rect(1,157,w,21,'#242626');
  for(const x of [8,92])for(const y of [84,148])dot(x,y,2,'#302e2b');
 }else if(id==='reader'){
  rect(0,0,w,h,'#121920');rect(9,10,82,45,'#29435b');
  text('IC',50,32,23,cream);
  dot(50,101,41,'#2d3842');dot(50,101,36,'#61cfff');dot(50,101,31,'#195087');
  rect(29,88,42,27,'#fffff9');rect(29,92,42,5,'#25689a');rect(32,108,9,3,'#194586');
 }else if(id==='yellow'){
  rect(0,0,w,h,'#f3cb38');text('のりこし',53,17,16);text('精 算',53,36,19);
  text('Fare adjustment',53,53,10);rect(12,69,83,57,'#172126');rect(18,73,71,48,'#447c93');
  rect(24,78,57,6,'#dbede6');
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)rect(25+i*18,89+j*9,15,6,j===2?'#dba152':'#d3e0d8');
  rect(11,138,52,9,ink);rect(13,139,49,3,'#89bc59');dot(82,143,13,ink);
  rect(15,169,78,20,ink);rect(17,172,74,4,'#eacc86');
 }else if(id==='steel'){
  rect(0,0,w,h,grad(0,'#9a9f9e','#e2e2dc','#929799','#747b7d','#b5b6af'));
  for(let j=0;j<h;j+=2)rect(0,j,w,.65,j%3?'#0003':'#fff3');
 }else if(id==='sill'){
  // One row of stone between the gallery and the street. The warnings
  // belong on the outside landing, not on an imaginary extra tread.
  rect(0,0,w,h,grad(0,'#b3afa5','#a9a69e','#9c9993'));
  for(let j=0;j<=9;j++){
   const x=3+(w-6)*j/9;
   rect(x,0,1.6,h,'#787770');rect(x+1.6,0,1,h,'#d8d4c9');
  }
  wash(1630,.16);
  rect(0,0,w,h,grad(1,'#31211142','#33241300','#24170d00','#34241b41'));
 }else if(id==='steps'){
  rect(0,0,w,h,grad(0,'#504c47','#88867c','#a09d92','#87847c'));
  for(let i=0;i<5;i++){
   rect(0,h-48+i*6,w,4,'#303536');rect(0,h-48+i*6,w,1.25,'#7b7c76');
  }
  rect(0,h-14,w,8,'#ccb453');wash(18440,.21);
  rect(0,0,w,h,grad(1,'#190e0877','#211f1811','#1b110d07','#190d087b'));
 }else if(id==='riser'){
  rect(0,0,w,h,'#f3c52d');rect(0,0,94,h,'#178652');rect(94,0,213,h,'#1264ae');
  rect(0,0,w,8,'#171817a4');rect(0,8,w,2,'#fff2c350');
  for(const x of [47,201,460])text(x===460?'↓':'↑',x,30,42,cream);
  wash(2100,.17);
 }else if(id==='landing'||id==='tactile'){
  rect(0,0,w,h,'#d6a938');
  for(let i=8;i<w;i+=11)for(let j=8;j<h;j+=11){
   dot(i,j,3.8,'#846123');dot(i-.5,j-1,3.2,'#e4ba42');dot(i-1,j-2.4,1,'#fff6b8');
  }
  for(let i=2;i<w;i+=47)rect(i,0,1,h,'#4b3a1b88');
  for(let j=2;j<h;j+=47)rect(0,j,w,1,'#4b3a1b88');
 }else if(id==='guide'){
  // Lay out in the proportions of the street sign (.626 × 1.499 m).
  c.scale(w/106,1);
  rect(0,0,106,h,'#f3f2e9');rect(0,0,106,32,'#182b35');
  text('稲荷駅',53,18,21,cream);text('Inari Station',53,43,14,ink,91);
  rect(8,53,90,2,'#397aa5');rect(8,89,90,2,'#397aa5');
  for(let i=0;i<2;i++){
   const y=61+36*i;
   rect(8,y,19,21,i?'#825f36':blue);text(i?'2':'1',17.5,y+11,16,cream);
   text(i?'宇治・奈良':'京 都',63,y+4,13,ink,66);
   text(i?'Uji, Nara':'Kyoto',63,y+18,11,ink,66);
  }
  rect(7,126,92,21,blue);text('構内案内図',53,137,14,cream);
  for(const y of [156,179])rect(11,y,82,9,'#c8a377');
  for(const x of [26,57])rect(x,152,6,42,'#877668');
  rect(12,169,80,2,'#393a3e');rect(12,174,80,2,'#393a3e');
  rect(43,191,33,9,'#6b8865');dot(56,201,3,'#b74430');
  for(const x of [13,57])for(let i=0;i<6;i++)rect(x,209+i*4,33-i%3*4,1.4,'#606d70');
  rect(0,234,106,16,'#646865');
 }else if(id==='post'){
  rect(0,0,w,h,grad(0,'#ea3d22','#bc2514'));
  for(const x of [7,52]){
   rect(x,6,39,30,cream);rect(x,8,39,5,x>50?blue:'#b44432');
   rect(x+2,17,35,8,'#2b231d');rect(x,15,39,3,'#7c736c');
   for(let j=0;j<5;j++)rect(x+3+j*7,29,4,3,'#4d433c');
  }
  text('〒',47,45,14,cream);text('POST',47,55,8,cream);
 }else if(id==='phone'){
  rect(0,0,w,h,grad(1,'#1e2221','#272d28','#282b22','#212426'));
  rect(9,9,102,31,'#514f46');rect(10,10,100,28,'#171c19');
  rect(14,15,42,15,grad(0,'#617c64','#aaba7e'));text('0',52,23,10,'#304437');
  dot(103,18,4,'#bc352b');text('¥10 · 100',81,23,8,cream);
  rect(9,48,48,18,'#3f4438');rect(12,53,42,6,ink);rect(13,54,39,2,'#c9c6b2');
  text('カード',33,73,10,cream);
  rect(7,81,51,12,'#51534b');rect(11,83,44,6,'#121717');rect(10,87,46,2,'#85877a');
  text('返却',25,111,8,cream);dot(46,111,8,'#b02c21');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const x=63+16*j,y=46+i*19;
   rect(x,y,14,17,'#060907');rect(x,y,14,14,grad(0,'#e4e3d2','#91978f'));
   text('123456789*0#'[3*i+j],x+7,y+7,11,ink);
  }
 }else if(id==='return'){
  rect(0,0,w,h,'#58883f');rect(8,8,38,52,'#233322');
  rect(10,13,34,37,grad(0,'#919785','#3c413d','#1a2019'));rect(11,47,32,5,'#afba9c');
 }else if(id==='public'){
  rect(0,0,w,h,grad(0,'#bdb8a9','#ebe9d5','#beb9a9'));
  c.letterSpacing='2px';
  text('公 衆 電 話',w/2,16,19,ink);text('TELEPHONE',w/2,33,13,ink);
 }else if(id==='glass'){
  rect(0,0,w,h,grad(0,'#393e43','#586168','#a5aba1','#9c9a89','#433f3d'));
  for(let j=0;j<h;j+=6)rect(0,j,w,2,'#25242366');
  rect(0,0,w,h,grad(1,'#050e1580','#d8e9f422','#10191980'));
 }else if(id==='notice'){
  rect(0,0,w,h,'#fffae9');rect(0,0,w,30,'#365883');
  c.scale(w/146,h/250);
  text('ご案内',73,24,24,cream);text('Information',73,59,15);
  for(let j=0;j<11;j++)rect(18,147+j*7,101-j%4*8,2,'#354b5f');
  rect(12,91,120,4,'#ac5c32');rect(48,101,82,4,'#4a8c5e');
  for(let j=0;j<6;j++)dot(18+20*j,93,5,j===2?'#d88236':'#374143');
  text('稲荷',58,126,15);
 }else if(id==='retaining'||id==='service'){
  rect(0,0,w,h,grad(0,'#726f64','#b9b1a0','#aaa599','#7b796b'));
  for(let x=7;x<w;x+=57)rect(x,0,1.6,h,'#241e1738');
  for(let x=19;x<w;x+=57)for(let y=39;y<h;y+=84){
   dot(x,y,2,'#5f594f');dot(x,y-1,1,'#a5a38e');
  }
  for(let i=0;i<w;i+=2)rect(i,0,1.4,h*(.65+.35*Math.sin(i*731)),'#4932131a');
  wash(12934,.18);
 }
}
export function concourseFinish(){
 const m=new THREE.MeshStandardMaterial({name:'JR Inari · ticket hall and fixtures',vertexColors:true,
  roughness:.69,metalness:.08,side:THREE.DoubleSide,emissive:'#fffefa',emissiveIntensity:.37});
 m.userData.glassCells=[{kind:'glass',box:concourseUV.glass}];
 if(!globalThis.document?.createElementNS)return m;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');if(!c)return m;
 const glow=document.createElement('canvas');glow.width=W/2;glow.height=H/2;
 const g=glow.getContext('2d');if(!g)return m;
 g.fillStyle='black';g.fillRect(0,0,W,H);
 const light={exit:1,departures:1,gate:.68,incoming:.54,reader:1,yellow:.61,wicket:.43,notice:.36,glass:.22,phone:.18,public:.61,floor:.17,sill:.07,steps:.16,riser:.26,landing:.23};
 for(const [id,[x,y,w,h]]of Object.entries(cells)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  paint(c,id,w,h);c.restore();
  const k=light[id];if(!k)continue;
  g.globalAlpha=k;g.drawImage(canvas,x,y,w,h,x/2,y/2,w/2,h/2);
 }
 const paintCells=c=>{for(const [id,[x,y,w,h]]of Object.entries(cells)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();paint(c,id,w,h);c.restore();
 }};
 for(const [key,source]of [['map',canvas],['emissiveMap',glow]]){
  const tex=new THREE.CanvasTexture(source);
  tex.name='Inari · concourse '+key;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  m[key]=key==='map'?sharpPrint(tex,paintCells):tex;
 }
 return m;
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

import {signArt,signRects} from './keihan-sign-layout.mjs';
import {boardSpace,line,gothic} from './keihan-sign-type.mjs';

// Lower rows of the shared shop sheet. The observed hardware, notices
// and products are redrawn locally. No photographs, addresses, schedules or
// advertising copy are baked in.
export const approachCells=new Map([
 ...signRects('daily','kimono','doraimon'),['clinic',[0,1088,178,64]],
 ['mio',[184,1024,116,64]],['dentist',[178,1088,56,64]],['tickets',[234,1088,74,64]],
 ['nishi',[944,1492,296,44]],['platforms',[434,1088,174,64]],
 ['capsule',[608,1024,144,128]],['cabinet',[752,1024,192,128]],
 ['pastry',[944,1024,128,128]],['guide',[1072,1024,96,128]],
 ['groceries',[1168,1024,192,128]],['blinds',[1360,1024,48,64]],
 ['postOffice',[428,1492,248,44]],['takeuchi',[676,1492,268,44]],
 ['jrPlan',[1360,1088,88,64]],['deli',[1448,1088,88,64]]
]);

export const bridgeCells=new Map([
 ['honkeWall',[1464,808,72,216]],['picoPoster',[736,916,80,108]],
 ['picoBar',[816,916,200,54]],['picoMint',[816,970,100,54]],['taiyaki',[916,970,100,54]],
 ['picoMenu',[1016,916,80,108]],['miso',[1096,916,40,108]],['yuko',[1136,916,40,108]],
 ['omiya',[1176,916,102,54]],['omiyaDoor',[112,916,144,54]],
 ...signRects('hto'),['yayoi',[840,1408,404,84]],
 ['olive',[1382,916,82,54]],['kyoshin',[1382,970,82,54]],
 ...signRects('terrace'),['asahi',[1368,1348,84,60]],['burger',[1452,1348,84,60]]
]);

export function paintApproach(c,key,w,h){
 const {id=key,aspect}=signArt.get(key)??{};
 const white='#f8f7ec',red='#bd2c28',navy='#34424d',ink='#39302b',paper='#fff3d8';
 const sans='"Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", sans-serif';
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
 const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const label=(x,y,size,text,fill=ink,width=w-10,font=sans)=>{
  c.font='bold '+size+'px '+font;c.fillStyle=fill;c.fillText(text,x,y,width);
 };
 const gradient=(a,b)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,0,w,h,g);
 };
 const mincho='"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif';
 const column=(text,x,y,pitch,size,color=ink)=>{
  for(const [j,ch]of [...text].entries())label(x,y+j*pitch,size,ch,color,size,mincho);
 };
 rect(0,0,w,h,white);
 if(id==='terrace'){
  gradient('#93dbd2','#fff3ce');
  const width=boardSpace(c,w,h,aspect);
  if(aspect>3){
   line(c,'伏見稲荷テラス',0,-14,width*.94,48,ink,gothic);
   line(c,'FUSHIMI INARI TERRACE',0,26,width*.91,19,navy,gothic,5);
  }else{
   line(c,'FOOD & DRINK',0,-27,width*.91,22,navy,gothic);
   line(c,'伏見稲荷テラス',0,1,width*.95,26,ink,gothic);
   rect(-width*.43,20,width*.86,2,red);
   line(c,'FUSHIMI INARI TERRACE',0,34,width*.89,12,ink,gothic);
  }
 }else if(id==='asahi'){
  gradient('#164990','#102e68');
  label(42,24,24,'Asahi',white,70,'Georgia, serif');
  rect(12,40,60,2,'#6987bd');
 }else if(id==='burger'){
  gradient('#252223','#3e2821');
  for(let i=0;i<10;i++)rect(14+i,17-i,56-i*2,4,'#e09948');
  rect(12,17,60,6,'#e7a354');
  for(let j=0;j<9;j++)disc(19+j*5.7,13+j%3*3,.99,paper);
  for(let i=0;i<2;i++){
   const y=25+i*10;
   rect(15,y,55,6,'#82432e');rect(14,y-3,56,3,'#c34428');
   for(let j=0;j<7;j++)disc(16+8.4*j,y+6,3,'#8aa03b');
  }
  rect(13,42,58,7,'#eeaf56');rect(21,49,42,2,'#c9863c');
 }else if(id==='honkeWall'){
  rect(0,0,w,h,'#ebe2cd');
  column('手焼き',57,16,15,14);
  column('稲荷せんべい処',39,26,14.4,15);
  column('いな里屋本家',19,91,20,23);
 }else if(id==='miso'){
  column('味噌せんべい',w/2,17,15,17);
  rect(26,7,6,20,red);
 }else if(id==='yuko'){
  rect(0,0,w,28,'#cf4f46');label(w/2,16,11,'京銘菓',white);
  column('夕子',w/2,47,32,26,red);
 }else if(id==='omiya'||id==='omiyaDoor'){
  const door=id==='omiyaDoor';
  if(!door)gradient('#615d5d','#322e30');
  const width=boardSpace(c,w,h,door?4.2:3.23);
  line(c,'近江家',0,0,width*.88,72,door?ink:white,mincho,23);
 }else if(id==='picoPoster'){
  gradient('#474249','#302f34');
  label(21,11,8,'Organic',paper);
  label(40,24,18,'COFFEE',white);
  rect(26,38,28,30,white);rect(28,40,24,26,'#393538');rect(23,36,34,6,white);
  label(40,54,12,'Pico',white,21,'Georgia, serif');
  label(40,80,11,'Take Out',white);rect(26,90,20,6,'#5edbae');
  for(let j=0;j<8;j++)rect(46+j,85+j,1,16-j*2,'#5edbae');
 }else if(id==='picoMint'){
  rect(0,0,w,h,'#27aa87');label(w/2,18,19,'Pico',white,70,'Georgia, serif');
  label(w/2,37,10,'Coffee & Smoothies',white);
 }else if(id==='picoMenu'){
  gradient('#363539','#273434');label(w/2,13,11,'Pico',white);
  for(let i=0;i<12;i++){
   const x=17+(i%3)*23,y=26+Math.floor(i/3)*21;
   rect(x-6,y,12,10,['#cc9570','#ebe3bf','#89b383','#d9898e'][i%4]);
   rect(x-7,y-2,14,2,white);rect(x-8,y+12,16,1,white);rect(x-5,y+14,10,1,white);
  }
 }else if(id==='taiyaki'){
  gradient('#8b4841','#bb8043');
  disc(27,28,17,'#f6cf7d');disc(22,25,2,'#86442c');
  for(let j=0;j<9;j++)rect(42+j,26-j,1,4+j*2,'#f6cf7d');
  label(74,28,16,'たい焼き',white,39,mincho);
 }else if(id==='picoBar'){
  gradient('#3b3437','#302d2d');
  label(100,14,17,'Pico',white,84,'Georgia, serif');
  label(100,34,15,'COFFEE     HOT CHOCOLATE',paper);
  for(let i=0;i<6;i++)rect(i*31+10,45,26,1,'#fff8e1af');
 }else if(id==='hto'){
  rect(0,h*.48,w,h*.52,'#275597');
  const width=boardSpace(c,w,h,aspect);
  line(c,'HTOビル',0,-26,width*.86,31,'#37547b',gothic,8);
  line(c,'税理士事務所',0,23,width*.91,34,white,gothic,9);
 }else if(id==='olive'){
  gradient('#5f775e','#354d45');
  label(w/2,15,11,'美 容 室',paper,w-18);
  label(w/2,35,18,'オリーブ',white,w-11,mincho);
 }else if(id==='kyoshin'){
  label(w/2,18,14,'京都信用金庫',ink);
  label(w/2,36,13,'稲荷支店','#504b46',w-20);
 }else if(id==='yayoi'){
  rect(0,0,w,h,'#282c30');
  const width=boardSpace(c,w,h,5.72);
  line(c,'弥生刃物',0,-27,width*.7,28,white,gothic,28);
  line(c,'YAYOI KNIFE',0,15,width*.88,37,white,'Arial,sans-serif',14);
 }else if(id==='daily'){
  rect(0,0,w,h,'#373947');
  const width=boardSpace(c,w,h,aspect);
  line(c,'Daily',0,-9,width*.92,61,white,'Georgia,serif');
  line(c,'YAMAZAKI',0,31,width*.84,15,white,'Arial,sans-serif',24);
 }else if(id==='mio'){
  const width=boardSpace(c,w,h,3.46);
  line(c,'ミオパーク',0,0,width*.91,68,red,gothic);
 }else if(id==='clinic'||id==='dentist'){
  rect(0,0,w,h,'#463335');
  const clinic=id==='clinic',width=boardSpace(c,w,h,clinic?2.51:.8);
  if(clinic){
   line(c,'のぞえ',0,-21,width*.83,32,white,gothic,12);
   line(c,'歯科医院',0,19,width*.91,36,white,gothic,6);
  }else line(c,'歯',0,0,width*.83,69,white,gothic);
 }else if(id==='nishi'){
  rect(0,0,w,h,'#243448');
  const width=boardSpace(c,w,h,6.03);
  line(c,'NISHI CLINIC BLDG.',0,0,width*.93,51,white,'Arial,sans-serif',1);
 }else if(id==='doraimon'){
  rect(0,0,w,h,'#c78e4e');
  for(let i=0;i<h;i+=4)rect(0,i,w,1,'#885a3e53');
  const width=boardSpace(c,w,h,aspect);
  line(c,'伏見稲荷',0,-30,width*.87,21,ink,gothic,14);
  line(c,'土雷門',0,13,width*.89,51,ink,mincho,12);
 }else if(id==='platforms'){
  rect(0,0,w,h,'#34332e');
  for(let j=0;j<2;j++){
   const x=j*84+6;
   rect(x,8,16,24,'#925733');label(x+8,20,13,'D',white,13);
   label(x+48,19,13,j?'京都':'宇治・奈良',white,55);
   label(x+48,35,10,j?'Kyoto':'Uji, Nara',white,55);
   rect(x,49,76,4,j?'#588451':'#b27635');
  }
 }else if(id==='kimono'){
  rect(0,0,w,h,'#feeddb');
  const width=boardSpace(c,w,h,aspect);
  if(aspect>4)line(c,'KIMONO RENTAL',0,0,width*.92,61,red,'Arial,sans-serif',3);
  else if(aspect<1){
   // The stair marker above this card already carries the English name.
   // Match the indigo garment on the stand alongside the stairs.
   rect(-28,-35,56,24,'#344274');rect(-15,-25,30,33,'#344274');
   for(const side of [-1,1]){
    c.save();c.translate(7*side,-30);c.rotate(.49*side);rect(-2,-9,4,20,white);c.restore();
    for(let j=0;j<2;j++)disc(22*side,-28+9*j,2,'#df8691');
   }
   rect(-15,-17,30,9,'#e7b457');
   line(c,'着物',0,26,width*.88,23,red,mincho,6);
  }else{
   line(c,'KIMONO',0,-17,width*.9,30,red,'Arial,sans-serif',4);
   line(c,'RENTAL',0,17,width*.9,30,red,'Arial,sans-serif',4);
  }
 }else if(id==='postOffice'||id==='takeuchi'){
  const post=id==='postOffice';
  const width=boardSpace(c,w,h,post?6.49:7.25);
  line(c,post?'伏見稲荷郵便局':'竹内歯科医院',0,0,width*.91,72,post?red:'#2e6e65',gothic,12);
 }else if(id==='blinds'){
  gradient('#626560','#c6cac2');
  for(let y=1;y<h;y+=3){
   rect(0,y,w,1,'#151f28b2');rect(0,y+1,w,1,'#f1efe076');
  }
  for(let x=17;x<w;x+=48)rect(x,0,1,h,'#293531a7');
  c.fillStyle='#2b42483a';c.beginPath();c.moveTo(0,23);c.lineTo(w*.68,0);c.lineTo(w*.53,h);c.lineTo(0,h);c.fill();
 }else if(id==='tickets'){
  rect(0,0,w,h,'#315986');label(w/2,23,21,'きっぷ',white);label(w/2,43,13,'Tickets',white);
 }else if(id==='jrPlan'){
  rect(0,0,w,16,navy);label(w/2,9,10,'路線案内',white);
  rect(11,25,w-20,3,'#5780b4');rect(54,22,3,29,'#5780b4');rect(12,43,w-22,3,'#aa5a37');
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)disc(12+i*12,26+j*18,2,i===2&&j===0?red:'#213737');
 }else if(id==='guide'){
  gradient('#a8cfda','#ece9ce');
  rect(0,0,w,24,'#f4efde');label(w/2,14,15,'伏見稲荷大社');
  for(let j=0;j<3;j++)for(let i=-4;i<6;i++)disc(12*i+7,63+j*16+11*Math.sin(i*.7+j),17,['#8cad8f','#6f8974','#4f7056'][j]);
  rect(2,94,w-4,34,'#f5ead0');
  for(const s of [-1,1])rect(44+s*20,51,8,44,red);
  for(const y of [45,58])rect(16,y,64,6,red);
  rect(12,42,72,4,ink);label(48,110,15,'表参道');
 }else if(id==='pastry'||id==='deli'){
  const big=id==='pastry';
  rect(0,0,w,h,big?'#bc4743':'#e6ab34');label(w/2,big?19:10,big?20:13,big?'焼きたて':'おにぎり',white);
  if(big)for(let i=0;i<3;i++){
   const x=29+i*34,y=51+(i%2)*20;
   disc(x,y,24,'#954b24');disc(x-1,y-3,22,'#e5a24c');
   for(let j=-1;j<=1;j++)rect(x-12,y+7*j,24,3,'#f5dd95');
  }else for(let j=0;j<2;j++){
   const x=18+j*32;
   c.fillStyle=white;c.beginPath();c.moveTo(x+10,17);c.lineTo(x-6,52);c.lineTo(x+27,52);c.fill();rect(x+3,38,13,16,ink);
  }
  if(big){rect(0,94,w,28,paper);label(w/2,108,17,'BAKERY',ink,w-21);}
 }else if(id==='capsule'){
  gradient('#dcb5b0','#f0e4d5');
  rect(6,5,w-12,24,'#27496b');label(w/2,17,18,'カプセル',white);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const x=28+i*43,y=53+j*43;
   disc(x,y,19,[red,'#477aa4','#c48429','#ac3b67','#419270','#7a57a7'][i+j*3]);
   disc(x-5,y-5,11,'#f7eed6');disc(x-7,y-5,2,ink);disc(x,y-5,2,ink);disc(x-3,y+1,2,red);
  }
 }else{
  const fridge=id==='cabinet',rows=fridge?3:5,n=fridge?7:14;
  gradient(fridge?'#c0d4de':'#464749',fridge?'#edf2f2':'#938d7a');
  const inks=[red,'#568693','#ecb036','#e9d3ae','#397845','#5080b5','#f3eff2'];
  for(let i=0;i<rows;i++){
   const v=(i+1)*(h-8)/rows+1;
   rect(0,v-3,w,3,white);rect(0,v,w,2,navy);
   for(let j=0;j<n;j++){
    const x=6+j*(w-9)/n,color=inks[(j*3+i*5)%7];
    if(fridge){
     rect(x+3,v-28,15,21,color);rect(x+6,v-33,9,5,color);rect(x+7,v-36,7,4,'#e4eef3');
     rect(x+3,v-22,15,8,(i+j)%2?white:navy);rect(x+5,v-25,2,16,'#f9f9dd7c');
     rect(x+4,v-6,13,3,'#386cb4');
    }else{
     const high=13+(i+j*5)%6;
     rect(x,v-high-3,11,high,color);rect(x,v-13,11,6,paper);rect(x+5,v-12,2,4,navy);
     rect(x+2,v-high-3,2,high,'#ffffff46');
    }
   }
  }
  rect(0,0,w,4,white);rect(0,18,w,9,'#dfedef26');
 }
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

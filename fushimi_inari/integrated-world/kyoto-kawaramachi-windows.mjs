// Painted displays at the back of the glass. The foreground uses shelves,
// plinths, garments and accessories in the same opaque geometry batch.
const ink='#27211e',gold='#d4a968',white='#fff4d9';
const color=['#345264','#d9a872','#8c3b38','#608764','#4b4150','#fcf0da'];

export function windowArt({area,rect,oval,band,text}){
 area('stone','#aea48d',(w,h)=>{
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){
   const x=i*32,y=j*17;
   rect(x,y,31.4,16.5,['#e3dbc9','#e2d8c4','#eee7d9','#ddd3be'][(i*7+j*17+i*j)%4]);
   rect(x,y,31,1,'#ffead875');
  }
  for(let i=0;i<341;i++)rect(i*11%w,i*29%h,.85,.75,'#74573446');
 });
 area('screen',ink,(w,h)=>{
  for(let i=0;i<15;i++)for(let j=0;j<9;j++){
   const x=i*11.48,y=j*11.5;
   rect(x,y,11,10.8,['#4e4a46','#605a53','#474340'][(j+i)%3]);
   rect(x+1,y+1,5,9,'#74746b');
   rect(x+3,y+3,6,5,'#292827');
  }
 });
 area('fins','#362d2a',(w,h)=>{
  for(let i=0;i<22;i++){
   rect(i*7,0,4,h,'#815c39');rect(i*7,0,1,h,'#cca46e');
  }
  rect(0,3,w,3,ink);rect(0,h-5,w,2,ink);
 });
 area('panes','#1a232a',(w,h)=>{
  const sky=band(0,h,'#91b1c0','#233444');
  for(let i=0;i<5;i++){
   const x=4+i*37;
   rect(x,3,35,h-7,sky);
   rect(x+1,12,34,2,'#e8eee680');rect(x+4,76-i%3*6,31,33,'#20242162');
   for(let j=0;j<5;j++)rect(x+11,75-i%3*6+j*5,22,1,'#eeeeef33');
   rect(x-1,2,1,h-3,'#c2c9b5');
  }
  rect(0,67,w,2,'#212b30');rect(0,72,w,1,'#b4cace');
  rect(0,h-6,w,6,'#252d33');
 });
 area('sky','#77949d',(w,h)=>{
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const x=i*42,y=j*51;
   rect(x+1,y+1,40,49,band(y,49,'#d5e3e3','#eef3de'));
   for(let k=0;k<12;k++)rect(x+k*3+2,y,1,49,'#594d3217');
  }
 });
 area('tiles','#968d84',(w,h)=>{
  for(let i=0;i<16;i++)for(let j=0;j<8;j++)rect(i*12,j*13,11.3,12.3,
   (i+j)%3?'#c8beab':'#d6c9b8');
  for(let i=0;i<200;i++)oval(i*31%w,i*27%h,.7,.5,'#52483452');
 });
 area('floor','#8d8374',(w,h)=>{
  for(let i=0;i<11;i++)for(let j=0;j<6;j++){
   const x=i*21.5-j%2*10.75,y=j*20.5;
   rect(x,y,21,20,['#cec2aa','#c9bca1','#e1d7b7'][(i+j)%3]);
   if(j===0||j===5)rect(x,y,21,20,'#45322340');
   if(i%6===2&&j===2)rect(x,y,21,20,'#80634b');
   rect(x,y,21,.7,'#f2e7d2');
  }
 });
 area('door','#182328',(w,h)=>{
  rect(4,4,w-8,h-8,band(0,h,'#465764','#1d2124'));
  for(let j=0;j<5;j++){
   rect(8+j*6,15+j*9,w-16-j*12,2,'#ffdb977d');
   rect(9+j*14,69,8,41,'#54636c57');
  }
  rect(w/2-2,0,4,h,'#1f2020');rect(2,69,w-4,2,'#d7d6c3');
  for(const d of [-1,1]){
   rect(w/2+d*6,56,2,23,white);
   rect(w/2+d*20-5,39,12,12,'#e2d8bf');
  }
 });
 area('show',ink,(w,h)=>{
  rect(5,5,w-10,h-10,band(6,h-11,'#d6a863','#63492f'));
  for(let k=0;k<4;k++){
   const x=11+k*35;
   rect(x+11,16,6,79,'#fbebbf35');
   oval(x+14,12,6,3,white);
   rect(x+1,52,29,51,color[(k+1)%5]);
   rect(x+3,57,25,39,color[5-k]);
   rect(x+2,66,23,16,'#e6c590');
  }
  rect(5,h-17,w-10,7,'#422c17');
 });
 area('brochure',white,(w,h)=>{
  rect(3,3,w-6,26,'#275448');text('市バス',w/2,16,16,white,w-18);
  for(let j=0;j<7;j++){
   rect(5,36+j*11,16,9,j%3?'#3e6b4c':'#873b3e');
   text(String([4,5,7,17,80,205,207][j]),13,41+j*11,8,white,14);
   for(let i=0;i<7;i++)rect(i*8+24,38+j*11,5,3,ink);
   rect(22,44+j*11,w-28,1,'#505150');
  }
 });
 area('sign',white,(w,h)=>{
  rect(2,3,w-4,26,'#65263b');text('阪 急',w/2,16,18,white,w-22);
  text('京都',w/2,46,27,ink,w-14);text('河原町',w/2,73,21,ink,w-10);
  text('HK 86',w/2,98,16,'#65263b',w-14);
 });
 area('vertical','#4c271b',(w,h)=>{
  [...'御旅所'].forEach((s,i)=>text(s,w/2,25+i*35,24,gold,w-8,true));
 });
 area('autumn','#d8b894',(w,h)=>{
  rect(5,4,w-10,h-8,band(0,h,'#a43a28','#622219'));
  for(let j=0;j<39;j++){
   const x=j*29%w,y=j*47%h;
   for(let i=0;i<5;i++)oval(x+Math.cos(i*1.257)*7,y+Math.sin(i*1.257)*7,7,2.6,
    j%3?'#dd8d4b':'#ce4932',i*1.257);
  }
  text('京の彩り',w/2,64,23,white,w-24,true);
 });
 area('perfume','#50362e',(w,h)=>{
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const x=6+i*27,y=j*38+7;
   rect(x,y+7,21,22,color[(i+j)%5]);
   rect(x+2,y+9,17,16,'#fde3cb93');
   rect(x+5,y,11,8,gold);rect(x+2,y+8,2,19,white);
   rect(x+7,y+14,10,7,white);rect(x+9,y+17,6,1,ink);
   rect(x-3,y+30,28,2,gold);
  }
 });
 area('shelf_fashion','#ae8666',(w,h)=>{
  rect(0,0,w,h,band(0,h,'#f0d3a9','#735941'));
  rect(0,11,w,3,ink);
  for(let j=0;j<6;j++){
   const x=j*24+6;
   rect(x+17,14,2,12,ink);
   const hue=color[(j+2)%6];
   rect(x+3,27,35,27,hue);rect(x+8,25,24,75,hue);
   rect(x+8,45,4,55,'#170f096c');rect(x+18,27,2,72,'#eed8a8b9');
   oval(x+20,28,5,5,'#b89372');
   rect(x+24,43,5,3,white);
  }
  rect(6,104,w-12,6,'#9f7a59');
 });
 area('shelf_shoes','#57382c',(w,h)=>{
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=i*55+6,y=j*30+5;
   rect(x-2,y+24,56,3,gold);
   const hue=color[(i+j)%6];
   rect(x+3,y+5,16,14,hue);oval(x+24,y+15,22,5,hue,.191);
   rect(x+5,y+5,12,3,ink);
   for(let k=0;k<3;k++)rect(x+18+k*4,y+9+k,1.7,3,white);
   rect(x+2,y+18,44,4,white);rect(x+16,y+11,8,2,white);
  }
 });
 area('shelf_leather','#674b32',(w,h)=>{
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const x=6+40*i,y=8+39*j,tone=color[(i+j)%6];
   rect(x+8,y,17,11,tone);rect(x+11,y+2,11,8,'#674b32');
   rect(x,y+7,34,21,tone);rect(x,y+13,34,1.5,'#372314');
   rect(x+14,y+11,6,5,gold);rect(x-3,y+29,41,3,gold);
  }
 });
 area('shelf_tech','#222224',(w,h)=>{
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=i*55+4,y=j*40+6;
   rect(x,y,49,30,'#151d23');
   rect(x+2,y+2,45,26,band(y+2,26,color[(i+j)%5],'#4f93aa'));
   oval(x+35,y+11,6,6,white);rect(x+4,y+19,41,7,'#345859');
   rect(x+22,y+30,5,4,'#58595c');
   rect(x-1,y+35,55,2,'#d3d2d2');
  }
 });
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

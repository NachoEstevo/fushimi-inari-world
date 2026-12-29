import {boardSpace,line,gothic} from './keihan-sign-type.mjs';

// Two shop strips and a 60 × 216 engraving on the existing sheet. The names
// and product categories are sourced. All artwork drawn on this canvas.
export const inariStreetCells=new Map([
 ['shagohyo',[996,592,60,216]],
 ['salmon',[1056,592,272,68]],['salmonCloth',[1056,660,272,40]],
 ['salmonMenu',[1328,592,124,108]],['salmonBowl',[1452,592,84,108]],
 ['kamiya',[1056,700,142,58]],['kamiWrap',[1198,700,65,58]],
 ['kamiCloth',[1263,700,62,58]],['kirin',[1325,700,211,58]],['matsui',[1214,1372,122,36]],
 ['cosmo',[1056,758,137,50]],['colour',[1193,758,74,50]],
 ['jizoTop',[1267,758,70,25]],['jizoBase',[1267,783,70,25]],
 ['oldLine',[1337,758,123,50]],['lampYear',[1460,758,76,50]],
 // The lantern ribs and shutter slats repeat along X. Keeping their full
 // vertical resolution frees the previous 96 × 108 lantern rectangle.
 ['seven',[640,916,72,72]],['sevenStripe',[712,916,24,72]],['cerema',[1244,1408,292,84]],
 // Hommachi, in the space beside the two shortened wall and paving tiles.
 ['shrineBlade',[332,808,28,108]],['ousu',[360,808,28,108]],['ujiTea',[388,808,28,108]],
 ['apis',[416,808,96,36]],['inaSoft',[416,844,96,34]],['kimonoStair',[416,878,96,38]],
 // Beside the small printed medicine packets in the same row.
 ['nakano',[1152,808,32,108]],['kyotoBank',[1184,808,32,108]],
 ['nakanoAwning',[1176,970,206,54]],['ramenFlag',[1216,838,32,78]],['parkingBlade',[1248,838,32,78]],
 ['terakoya',[112,970,144,54]],['senbeiPoster',[544,952,44,72]],['entryRound',[588,952,52,52]],
 ['parkingLabel',[640,988,96,36]]
]);

export function paintInariStreet(c,id,w,h){
 const white='#f8f4df',red='#b5202e',ink='#2d2725',tan='#ba945e';
 const rect=(x,y,a,b,fill)=>{c.fillStyle=fill;c.fillRect(x,y,a,b);};
 const sans='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
 const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
 const text=(x,y,size,value,fill=ink,width=w-12,family=sans)=>{
  c.font='bold '+size+'px '+family;c.fillStyle=fill;c.fillText(value,x,y,width);
 };
 const oval=(x,y,r,s,fill)=>{c.beginPath();c.ellipse(x,y,r,s,0,0,2*Math.PI);c.fillStyle=fill;c.fill();};
 function bowl(x,y,r){
  oval(x,y+r*.15,r*.99,r*.85,'#34180683');
  oval(x,y,r,r*.86,white);oval(x,y,r*.887,r*.747,'#b67d53');
  oval(x,y,r*.846,r*.718,'#f1b880');
  for(let j=0;j<7;j++){
   const dx=Math.cos(j*2.3)*r*.5,dy=Math.sin(j*2.3)*r*.42;
   oval(x+dx,y+dy,r*.26,r*.182,['#a94d2c','#e3914e','#81974b','#f0df94'][j%4]);
  }
  oval(x+r*.46,y-r*.24,r*.202,r*.23,white);
  oval(x+r*.46,y-r*.24,r*.128,r*.154,'#ec782a');
  for(let j=0;j<5;j++)rect(x-r*.245,y+r*.085*j,r*.498,1.66,j%2?'#dc6329':'#fff3ca');
 }
 rect(0,0,w,h,white);
 if(id==='terakoya'){
  rect(0,0,w,h,'#edc692');
  const width=boardSpace(c,w,h,4.1);
  line(c,'おかき処',0,-31,width*.62,21,'#8f3423',mincho,14);
  line(c,'寺子屋本舗',0,13,width*.92,52,'#291719',mincho,13);
 }else if(id==='senbeiPoster'){
  for(const [i,ch]of [...'ぬれせんべい'].entries())text(33,9.4+i*8.3,10,ch,ink,12,mincho);
  for(const [x,y,size]of [[14,37,8],[26,56,10],[13,62,11]]){
   rect(x-1,y-15,3,18,'#ae7746');
   oval(x,y,size,size*.8,'#894822');
   oval(x,y,size*.94,size*.75,'#bc7334');
   for(let j=0;j<9;j++)oval(x+Math.sin(j*5)*7,y+Math.cos(j*3)*4,1.35,1,'#773d25');
  }
 }else if(id==='entryRound'){
  // Hand-drawn floral roundel for the little plaster return. The
  // photographed corner has a framed round illustration here in 2026.
  rect(0,0,w,h,'#e9dac0');oval(26,26,22,22,ink);oval(26,26,20,20,'#e6bdbd');
  for(let i=0;i<12;i++){
   const x=26+15*Math.cos(i*Math.PI/6),y=26+15*Math.sin(i*Math.PI/6);
   oval(x,y,3,3,i%2?red:'#704e60');oval(x,y,1.1,1.1,white);
  }
  for(let i=0;i<5;i++)oval(26+6*Math.sin(i*1.257),26-6*Math.cos(i*1.257),4,4,white);
  oval(26,26,3,3,tan);
 }else if(id==='shrineBlade'||id==='ousu'||id==='ujiTea'){
  const chars=id==='shrineBlade'?'伏見稲荷大社':id==='ousu'?'おうすソフト':'宇治抹茶';
  const sign=id==='shrineBlade',pitch=95/chars.length;
  rect(0,0,w,h,sign?'#fffefe':'#009563');
  for(const [i,ch]of [...chars].entries())text(w/2,h*.5+pitch*(i-(chars.length-1)/2),Math.min(19,pitch*.938),ch,sign?red:white,w-7,mincho);
 }else if(id==='apis'){
  rect(0,0,w,h,'#078c78');
  text(w/2,18.7,16,'アピス薬局','#ffffff',78);
 }else if(id==='inaSoft'){
  rect(0,0,w,h,'#f4efdf');
  text(w/2,18,14,'稲荷のイーナ','#195d38',84,mincho);
 }else if(id==='kimonoStair'){
  text(w/2,12,10,'KIMONO RENTAL','#b5454f',83);
  text(w/2,26,14,'2F ↗','#9b3743',66);
 }else if(id==='nakano'||id==='kyotoBank'||id==='ramenFlag'){
  const bank=id==='kyotoBank',noodles=id==='ramenFlag';
  const name=bank?'京都銀行':noodles?'ラーメン':'なかの眼科';
  const pitch=(h-(bank||noodles?14:23))/name.length;
  rect(0,0,w,h,noodles?'#ffd849':'#f7f6f0');
  for(const [i,ch]of [...name].entries()){
   if(ch==='ー')rect(w/2-1.3,9+pitch*i,2.6,pitch-4,red);
   else text(w/2,7+pitch*(i+.5),Math.min(20,pitch),ch,bank||noodles?red:'#245483',w-9);
  }
  if(!bank&&!noodles){rect(4,92,w-8,13,'#dfabc1');text(w/2,98.2,8,'稲荷','#643961',21);}
 }else if(id==='nakanoAwning'){
  rect(0,0,w,h,'#534844');
  const width=boardSpace(c,w,h,5.09);
  line(c,'なかの眼科',0,0,width*.87,66,white,gothic,9);
 }else if(id==='parkingLabel'){
  rect(0,0,w,h,'#fffaf4');
  const width=boardSpace(c,w,h,3.41);
  line(c,'駐車場',0,0,width*.9,73,red,gothic,11);
 }else if(id==='parkingBlade'){
  rect(0,0,w,h,'#fef9ef');text(w/2,17,21,'P',red,21);
  text(w/2,35,9,'24h','#761b24',20);rect(4,46,24,25,ink);text(w/2,58,18,'空',white,18);
 }else if(id==='seven'){
  rect(0,0,w,h,'#f6f5ee');
  rect(7,7,w-14,h-14,'#138064');
  rect(10,10,w-20,h-20,'#fbfaf3');
  rect(17,13,39,10,'#e77c2e');
  c.beginPath();c.moveTo(44,24);c.lineTo(57,24);c.lineTo(39,58);c.lineTo(24,58);
  c.closePath();c.fillStyle='#c33127';c.fill();
  rect(21,32,32,11,'#faf9ef');
  text(36,38,11,'ELEVEN','#106347',36);
 }else if(id==='sevenStripe'){
  for(const [y,tint]of [[13,'#cb6934'],[32,'#277365'],[51,'#aa3936']])rect(0,y,w,7,tint);
 }else if(id==='cerema'){
  rect(0,0,w,h,'#76797a');
  const width=boardSpace(c,w,h,3.31);
  c.transform(1,0,-.19,1,0,0);
  line(c,'cerema',2,4,width*.86,62,'#262927','Arial,sans-serif');
  line(c,'cerema',0,0,width*.86,62,'#fff9e9','Arial,sans-serif');
 }else if(id==='shagohyo'){
  rect(0,0,w,h,'#c4bdb3');
  // Chiselled, recessed lettering has a dark upper cut and a lit lower lip.
  for(let i=0;i<1750;i++)rect((i*3.75433)%w,(i*i*.04355)%h,.74,.61,i%2?'#51474140':'#fdf2dd66');
  for(const [i,letter]of [...'伏見稲荷大社'].entries()){
   const y=24+i*33.65;
   text(30,y+1.8,32,letter,'#f4ede1',37,mincho);
   text(30,y-1.2,32,letter,'#302a2b',37,mincho);
   text(30,y,32,letter,'#655b56',37,mincho);
  }
 }else if(id==='salmon'){
  rect(0,0,w,h,ink);rect(5,5,w-10,h-10,'#fffdf3');
  oval(25,22,11,9,'#dd6540');
  for(let j=0;j<4;j++)rect(16,16+3*j,7+j*2,1,white);
  const width=boardSpace(c,w,h,4.08);
  line(c,'サーモンnoodle 伏見稲荷店',10,-22,width*.71,19,ink,gothic,3);
  line(c,'SALMON NOODLE',-36,14,width*.72,29,ink,'Arial,sans-serif');
  rect(126,-3,59,35,'#af362c');
  line(c,'京都',155,14,50,21,white,mincho,5);
 }else if(id==='salmonCloth'){
  rect(0,0,w,h,'#c82629');
  for(let j=0;j<w;j+=16)rect(j,0,3,h,'#5f1d192a');
  // The two outer leaves sit behind the paper lanterns. Set the name
  // on the four clear leaves, keeping the gaps between letters.
  const step=boardSpace(c,w,h,6.17)/6;
  for(const [i,part]of ['SAL','MON','NOO','DLE'].entries()){
   const x=step*(i-1.5)+(i<2?-3:3);
   line(c,part,x,0,step*.91,32,white,'Arial,sans-serif',1);
  }
 }else if(id==='salmonMenu'){
  for(const i of [0,1])for(const j of [0,1]){
   const x=5+i*58,y=5+j*50;
   rect(x,y,56,47,['#d3462b','#4d6762','#a99264','#3b322e'][i+j*2]);
   bowl(x+19,y+24,17);
   for(let n=0;n<5;n++)rect(x+38,y+8+6*n,14-n%2*4,2,white);
  }
 }else if(id==='salmonBowl'){
  rect(0,0,w,h,'#e7743b');rect(4,4,w-8,h-8,'#462320');
  bowl(42,44,35);text(42,89,13,'サーモン',white);
 }else if(id==='kamiya'){
  rect(0,0,w,h,'#a8967c');
  for(let i=0;i<h;i+=2)rect(0,i,w,1,i%3?'#c8bcaa':'#907e6c');
  text(w/2+1,h/2+2,38,'加 美 屋','#e6d5b5',w-22,mincho);
  text(w/2,h/2,38,'加 美 屋','#433c37',w-22,mincho);
 }else if(id==='kamiCloth'||id==='kamiWrap'){
  rect(0,0,w,h,id==='kamiCloth'?red:'#fce1bc');
  for(let a=0;a<6;a++)oval(w*.5+Math.cos(a*Math.PI/3)*12,h*.5+Math.sin(a*Math.PI/3)*12,6,6,id==='kamiCloth'?white:'#d36965');
  oval(w*.5,h*.5,6,6,tan);
 }else if(id==='kirin'){
  rect(0,0,w,h,'#e5dcc8');rect(5,5,w-10,4,'#ba593a');
  const width=boardSpace(c,w,h,3.36);
  line(c,'きりん画房',0,6,width*.92,56,'#544138',gothic,3);
 }else if(id==='matsui'){
  rect(0,0,w,h,'#313747');
  const width=boardSpace(c,w,h,2.66);
  line(c,'松井酒店',0,0,width*.93,61,white,mincho);
 }else if(id==='cosmo'){
  rect(0,0,w,h,'#ab865f');
  const width=boardSpace(c,w,h,4.44);
  line(c,'コスモ稲荷',0,0,width*.88,62,ink,gothic,7);
 }else if(id==='colour'){
  for(let j=0;j<7;j++){
   const x=j*10+4;
   rect(x,2,9,h-5,['#397c8d','#da6846','#6d8242','#dab348','#884e6e'][j%5]);
   rect(x+2,9,5,16,white);rect(x+1,30,7,5,ink);
  }
 }else if(id==='jizoTop'||id==='jizoBase'){
  // Read down the incense pillar. Rotate two short runs of stone-cut
  // letters into the space recovered by repeating the seven colour swatches.
  const chars=id==='jizoTop'?'腹帯':'地蔵尊';
  rect(0,0,w,h,'#a59c90');
  for(const [j,glyph] of [...chars].entries()){
   c.save();c.translate(w/2+(j-(chars.length-1)/2)*(w-6)/3,h/2);c.rotate(-Math.PI/2);
   text(0,.94,17,glyph,'#dcd7cd',16,mincho);
   text(0,-.17,17,glyph,'#39332e',16,mincho);
   c.restore();
  }
 }else if(id==='oldLine'){
  rect(1,0,w-2,h,'#dedbcc');text(w/2,26,19,'旧東海道本線',ink,w-28,mincho);
 }else if(id==='lampYear'){
  text(w/2,16,12,'明治十二年',ink);
  text(w/2,34,16,'1879',ink,w-20,'Georgia,serif');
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

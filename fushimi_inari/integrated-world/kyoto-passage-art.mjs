import {counterArtwork} from './kyoto-passage-food.mjs';

// Original prints for the light boxes along the free passage. Units are
// canvas pixels. The geometric panels take their aspect from these cells.
export const boards={
 south:['↑','八条口','Hachijō Exit'],north:['↑','烏丸口','Karasuma Exit'],
 right:['→','八条口','Hachijō Exit'],left:['←','八条口','Hachijō Exit'],
 westGate:['JR','西口改札','West Gate','#116198'],central:['JR','中央口','Central Gate','#116198'],
 bullet:['JR','新幹線中央口','Shinkansen Central Gate','#df631e'],kintetsu:['K','近鉄京都駅','Kintetsu Kyoto Station','#193f79'],
 station:['JR','京都駅  八条口','Kyoto Station    Hachijō Exit','#263a44'],
 passage:['2F','南北自由通路','North–South Passage','#273a42'],
 terrace:['2F','みやこ夢てらす','Miyako Yume Terrace','#63463b'],
 tickets:['券','きっぷうりば','Tickets','#146552'],
 bento:['弁','京のお弁当','KYOTO   •   EKIBEN','#843922'],
 cafe:['茶','京  茶  房','KYOTO TEA ROOM','#315749'],
 info:['i','京なび   観光案内所','Tourist Information','#2e5675'],
 bus:['↙','バス   タクシー','Bus    /    Taxi']
};

const ink='#18232b',white='#fffcf1';
export function drawPassageArt(c,area){
 function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h);}
 function type(label,x,y,h,limit,t=white,bold=660,align='left'){
  const font=size=>bold+' '+size+'px system-ui, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  c.font=font(h);
  const advance=c.measureText(label).width;
  if(advance>limit)c.font=font(Math.floor(h*limit/advance));
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=t;c.fillText(label,x,y);
 }
 counterArtwork(c,area,type);
 for(const [id,[symbol,ja,en,tint]]of Object.entries(boards)){
  area(id,tint??'#f9c835',(w,h)=>{
   const t=tint?white:ink;
   if(tint)rect(13,13,h-26,h-26,white);
   type(symbol,h*.5,h*.498,symbol.length===1?73:54,h-36,tint??ink,780,'center');
   rect(h+2,13,2,h-26,t);
   type(ja,h+23,40,48,w-h-40,t);
   type(en,h+24,90,28,w-h-39,t,520);
  });
 }
 // Distinguish destinations without assigning a fixed departure time to
 // a moving train. Keep the three panels at the aspect of their casings.
 for(const [key,title,rows]of [
  ['board','JR 西日本',[['京都線','大阪','Osaka'],['奈良線','奈良','Nara']]],
  ['kintetsuBoard','近鉄京都線',[['急行','奈良','Nara'],['特急','橿原神宮前','Kashiharajingu-mae']]],
  ['bulletBoard','新幹線',[['のぞみ','東京','Tokyo'],['ひかり','新大阪','Shin-Osaka']]]
 ]){
  area(key,'#141e22',(w,h)=>{
   const t=h/85;
   rect(0,0,w,23*t,key==='bulletBoard'?'#8e4626':'#234155');
   type(title,9*t,12*t,14*t,103*t);
   type('Destinations',118*t,12*t,12*t,112*t);
   rows.forEach(([service,stop,en],i)=>{
    const y=(38+i*29)*t;
    rect(0,y+12*t,w,1.2*t,'#405151');
    rect(6*t,y-10*t,48*t,21*t,i?'#3f7c70':'#9d4a2d');
    type(service,30*t,y,13*t,43*t,white,680,'center');
    type(stop,62*t,y,15*t,78*t,'#f4cb63');
    type(en,145*t,y,13*t,96*t,'#a6ecc9');
   });
   for(let i=24;i<82;i+=3)rect(0,i*t,w,.56*t,'#1518184d');
  });
 }
 area('machine','#e8eae3',w=>{
  rect(0,0,w,42,'#245947');type('きっぷ   Tickets',18,22,22,w-36);
  for(let i=0;i<6;i++){
   const x=12+i%3*77,y=51+Math.floor(i/3)*46;
   rect(x,y,71,39,i%2?'#afced0':'#b0cfbc');
   type(150+i*30,x+36,y+20,18,56,ink,630,'center');
  }
  rect(12,148,224,11,'#3c6d83');
 });
 // Printed local travel posters. Silhouettes are hand drawn, never photos.
 for(const id of ['spring','inari']){
  const day=id==='spring';
  area(id,day?'#c7dce1':'#e89770',(w,h)=>{
   c.fillStyle=day?'#ffefd8':'#ffdb86';c.beginPath();c.arc(day?173:63,104,44,0,7);c.fill();
   for(let j=0;j<3;j++){
    c.fillStyle=(day?['#78a4a1','#477775','#315355']:['#9e5c53','#62404a','#2f3044'])[j];
    c.beginPath();c.moveTo(0,h);
    for(let x=0;x<w+5;x+=5)c.lineTo(x,139+39*j-28*Math.cos(x*.024+j*2.7)+Math.sin(x*1.7)*3);
    c.lineTo(w,h);c.fill();
   }
   c.fillStyle=day?'#253e43':'#a3321c';
   if(day){
    rect(94,116,35,143,'#332f30');rect(110,54,4,57,ink);
    for(let i=0;i<5;i++){
     const y=102+i*28,d=32+i*6;
     c.fillStyle='#253e43';c.beginPath();c.moveTo(112-d,y+13);c.lineTo(112,y-10);c.lineTo(112+d,y+13);c.fill();
     rect(92,y+14,39,5,'#d6b48a');
    }
    for(let i=1;i<89;i++){
     c.beginPath();c.fillStyle=i%3?'#f6c2bf':'#ffdfcd';c.arc((73*i)%269-10,52+45*Math.cos(i*24.83),2+i%8,0,7);c.fill();
    }
   }else for(let j=4;j>=0;j--){
    const d=84-j*16,y=118+26*j,t=d*.176;
    for(const s of [-1,1])rect(124+d*s*.72-t*.5,y,t,253-y,'#db3e19');
    rect(124-d,y,2*d,t,'#eb4c23');rect(124-1.09*d,y-4,d*2.18,t*.42,ink);
    rect(124-d*.95,y+2.04*t,1.9*d,t*.68,'#e34620');
   }
   type(day?'京   都':'伏見稲荷',w*.5,h-84,38,181,white,630,'center');
   type(day?'K Y O T O':'FUSHIMI  INARI',w*.5,h-38,18,182,white,570,'center');
  });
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

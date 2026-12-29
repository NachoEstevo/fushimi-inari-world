import {signArt,signRects} from './keihan-sign-layout.mjs';
import {boardSpace,line,column,mincho} from './keihan-sign-type.mjs';

// Hommachi's strip of the shared shop sheet. Hand-set text and local
// patterns, without image, menu, price or brand mark from the photographs.
const cream='#fffae8',red='#b43528',ink='#312b28',pine='#145a44';
const tall=[
 ['shichimi',88,'七味とうがらし','#8f1e17',cream],
 ['ohtani',48,'大谷茶園',cream,pine],['imoyaki',43,'やきいも',red,cream],
 ['shincha',49,'新 茶','#c94848',cream],['ricePot',42,'栗赤飯','#f3dc85','#9d3129'],
 ['sugita',38,'杉田公認会計士事務所','#eff1ec','#223563'],
 ['kashiya',45,'募集中','#df4727',cream],['teaLabel',42,'宇治茶','#f1dcd0',pine],
 ['spiceLabel',52,'七 味','#30221d',cream],['tailor',43,'洋服直し','#ba777a',cream],
 ['cooperative',44,'京都信用金庫','#eeeae0','#384874'],['meikaku',40,'合気道鳴鶴会','#d5a274',ink]
];
const bladeRatio={shichimi:.5,ohtani:.31,imoyaki:.23,shincha:.32,ricePot:.4,sugita:.28,
 kashiya:.25,teaLabel:.45,spiceLabel:.78,tailor:.31,cooperative:.23,meikaku:.36};
const y=1280;
export const hommachiCells=new Map([
 ['futaba',[0,y,312,77]],...signRects('imoya','hashimoto'),
 ['kyotoTile',[960,y,97,128]],['terracotta',[1057,y,60,128]],['miki',[1117,y,21,128]],
 ['haneikai',[1138,y,76,48]],['hie',[1138,y+48,76,26]],
 ['hanai',[1138,y+74,76,27]],['kiosk',[1138,y+101,76,27]],
 ['limewash',[1214,y,66,92]],['bakedClay',[1280,y,56,92]],['shinkin',[1240,1492,296,44]],
 ['chushin',[1336,y,32,128]]
]);
let next=312;
for(const [key,pitch]of tall){hommachiCells.set(key,[next,y,pitch,128]);next+=pitch;}
hommachiCells.set('kyotoTea',[next,y,960-next,62]);
hommachiCells.set('dialScale',[next,y+62,934-next,66]);

hommachiCells.set('opal',[934,y+62,26,66]);

export function paintHommachi(c,key,w,h){
 const {id=key,aspect}=signArt.get(key)??{};
 const rect=(x,y,a,b,fill)=>{c.fillStyle=fill;c.fillRect(x,y,a,b);};
 const oval=(x,y,r,s,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,s,0,0,2*Math.PI);c.fill();};
 const label=(x,y,size,width,value,tint)=>{
  c.font='bold '+size+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  c.fillStyle=tint;c.fillText(value,x,y,width);
 };
 let state=9759;
 const noise=()=>((state=Math.imul(16807,state)>>>0)/4294967296);
 const speckle=(n,r)=>{
  for(let i=0;i<n;i++)rect(noise()*w,noise()*h,r*noise()+.6,r*.85+.7,noise()<.48?'#e8dfcf29':'#2f201425');
 };
 if(id==='haneikai'){
  rect(0,0,w,h,'#281f20');rect(4,4,w-8,h-8,'#c69e76');rect(5,5,w-10,h-10,'#602127');
  label(w/2,17,13,w-14,'I N A R I',cream);label(w/2,32,11,w-14,"HAN'EIKAI",cream);
  return;
 }
 if(id==='miki'){
  rect(0,0,w,h,'#385557');
  [...'美容室 美姫'].forEach((s,i)=>label(w*.5,h*(i+.61)/6.22,15.8,w-5,s,cream));
  return;
 }
 if(id==='hie'||id==='hanai'||id==='kiosk'){
  const dentist=id==='hanai';
  rect(0,0,w,h,dentist?'#28716a':'#f0e9da');
  label(w/2,h*.5+1,16,w-10,dentist?'花井歯科':id==='hie'?'理 容 ひえ':'た ば こ',dentist?cream:id==='hie'?'#393133':'#a2221c');
  return;
 }
 if(id==='chushin'){
  rect(0,0,w,h,'#e5e3df');
  const width=boardSpace(c,w,h,.15);
  column(c,'京都中央信用金庫',0,0,width*.85,94,'#2c2d31');
  return;
 }
 const sign=tall.find(t=>t[0]===id);
 if(sign){
  const [,,text,bg,fg]=sign;
  rect(0,0,w,h,bg);
  for(let j=0;j<w;j+=3)rect(j,0,1,h,j%2?'#220e160d':'#ffffff15');
  if(id==='sugita'||id==='cooperative')for(const x of [3,w-6])rect(x,0,3,h,'#515875');
  const width=boardSpace(c,w,h,bladeRatio[id]);
  if(id==='shichimi'){
   // The counter hides the bottom quarter of the cloth. Read the two
   // columns from right to left, above the first shelf of spice boxes.
   column(c,text.slice(0,2),width*.145,-6,width*.46,50,fg);
   column(c,text.slice(2),-width*.25,-11,width*.31,64,fg);
   line(c,'伏見稲荷',width*.145,-39,width*.57,7.3,cream);
  }else column(c,text.replaceAll(' ',''),0,0,width*.85,91,fg);
  return;
 }
 if(id==='hashimoto'||id==='shinkin'){
  const house=id==='hashimoto';
  rect(0,0,w,h,house?'#f1eee1':'#353136');
  const width=boardSpace(c,w,h,house?aspect:7.25);
  if(house&&aspect<1.5){
   line(c,'橋本',0,-21,width*.9,37,'#316346');
   line(c,'商店',0,21,width*.9,37,'#316346');
  }else line(c,house?'橋本商店':'京都信用金庫',0,0,width*.93,72,house?'#316346':'#edeadf',mincho,house?3:13);
 }else if(id==='futaba'||id==='imoya'){
  const wood=id==='futaba';
  rect(0,0,w,h,wood?'#a96a3d':'#d69670');
  for(let j=0;j<h;j+=1.4)rect(noise()*-110,j,noise()*w+w*.58,noise()*1.7,j%2>1?'#160c0626':'#fff2cc17');
  for(const x of [6,w-6])oval(x,9,1.6,1.5,'#413327');
  if(wood){
   label(62,42,39,89,'稲荷',cream);
   for(const [i,s]of [...'ふたば'].entries())label(144+i*58,43+(i%2)*2,59,62,s,cream);
  }else{
   const width=boardSpace(c,w,h,aspect);
   if(aspect>10){
    c.fillStyle='#ffebc7';
    for(const s of [-1,1]){
     c.fillRect(s*width*.34,-2,s*width*.11,4);
     c.save();c.translate(s*width*.32,0);c.rotate(Math.PI/4);c.fillRect(-8,-8,16,16);c.restore();
    }
   }
   line(c,'いなりのいもや',0,0,width*.92,74,cream,mincho,aspect>10?40:2);
  }
 }else if(id==='opal'){
  rect(0,0,w,h,cream);
 }else if(id==='kyotoTea'||id==='dialScale'){
  rect(0,0,w,h,'#d2cbc2');
  const x=w/2,k=h/2;
  oval(x,k,x-4,k-3,cream);
  if(id==='kyotoTea'){
   label(x,k-13,8,w-24,'宇 治 銘 茶',red);label(x,k+2,15,w-10,'大谷茶園',pine);
   label(x,k+16,7,w-25,'京 都',red);
  }else{
   for(let i=1;i<=29;i++){
    const a=i*Math.PI/15;oval(x+Math.sin(a)*21,k+Math.cos(a)*21,i%5?.64:1.64,1,ink);
   }
   c.save();c.translate(x,k);c.rotate(-.37);rect(-1,-20,2,24,red);c.restore();
   oval(x,k,2,2,ink);
  }
 }else if(id==='kyotoTile'){
  rect(0,0,w,h,'#aea9a7');
  for(let j=-12;j<h;j+=21)for(let i=-6;i<w;i+=16){
   const g=c.createLinearGradient(i,0,i+16,0);
   for(const [t,v]of [[0,'#4a4846'],[.13,'#82878a'],[.61,'#5e6369'],[.82,'#a2acb2'],[1,'#525357']])g.addColorStop(t,v);
   rect(i,j,16,21,g);
   rect(i,j,16,2,'#22201ec6');rect(i,j+18,16,1,'#e4edf567');
   rect(i,j,16,21,noise()<.4?'#17090421':'#584b4904');
  }
  speckle(1580,1.2);
 }else if(id==='terracotta'){
  rect(0,0,w,h,'#ddaa7c');
  const colors=['#853919','#9f401b','#853310','#7b2e14','#af5527','#76371e'];
  for(let y=-6;y<h;y+=10)for(let x=-6;x<w;x+=10){
   rect(x,y,9.12,9.12,colors[Math.floor(noise()*colors.length)]);
   rect(x,y,8,1,'#ffffff49');rect(x,y+8,9,1,'#321501ba');
  }
 }else if(id==='bakedClay'){
  rect(0,0,w,h,'#d4965d');
  for(let i=0;i<h;i+=2)rect(0,i,w,noise()*2.4,noise()<.55?'#63221a39':'#ffe7b535');
  speckle(450,1.3);
 }else{
  rect(0,0,w,h,'#faf6ed');
  for(let i=0;i<74;i++)oval(noise()*w,noise()*h,noise()*8,noise()*31,noise()<.5?'#ffffff0c':'#87664204');
  for(let i=0;i<1354;i++)rect(noise()*w,noise()*h,.72,1.24,noise()>.46?'#ffffff11':'#6643210b');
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

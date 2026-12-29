// The menus and storefront categories are based on the market surveys.
// Original lettering and illustrations, without prices or copied logos.
import {coneArt} from './keihan-dessert-print.mjs';
import {signCells,signArt} from './keihan-sign-layout.mjs';
import {boardSpace,line,column,splitLabel,gothic,mincho} from './keihan-sign-type.mjs';

const white='#fff8e8',red='#c5352b',ink='#222123',cream='#ffebb5';
const lettering={
 beef:['KOBE BEEF',ink,white],yuba:['生ゆばチーズ','#9c2720',cream],
 nigiri:['寿司',white,ink],seaStick:['海鮮串','#22405b',white],
 gyoza:['餃子',red,white],seaGrill:['海鮮焼','#283639',cream],
 daifuku:['いちご大福','#f7dede','#8c1635'],sweets:['SWEETS','#fff0da','#9b325b'],
 takoyaki:['たこ焼き','#e9cc83','#461720'],yakitori:['焼き鳥','#352422',cream],
 tempura:['天ぷら','#fff6da','#462328'],yomeiri:['きつねの嫁入り',white,'#3c211e'],
 owl:['OWL TEA','#a52331',white],inariBar:['御食事処いなり',white,'#1f4264'],
 mako:['Sometime',white,ink],gou:['Cafe グー','#4c4445',white],
 ippachi:['一八屋酒店',white,'#332724'],ohanabatake:['OHANABATAKE',ink,white],
 maru:['まるもち家','#eac59a',ink],kanoko:['kanoko cafe',ink,white]
};
const pictures=new Set(['steak','visitorMap','chouchin','barrel','sandwich','waffle','cone','boba','mochiCloth']);
export const marketCells=new Map([...signCells].filter(([key])=>{
 const {id}=signArt.get(key);
 return pictures.has(id)||id in lettering;
}));

function disc(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();
}

function blossom(c,x,y,r,tint){
 c.save();c.translate(x,y);c.fillStyle=tint;
 for(let j=0;j<8;j++){
  c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,-r*.53,r*.17,r*.45,0,0,Math.PI*2);c.fill();
 }
 disc(c,0,0,r*.22,'#e2af66');c.restore();
}

function fox(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/32,r/32);
 for(let i=0;i<18;i++)disc(c,35*Math.cos(i*2.4),45*Math.sin(i*2.4),17,[red,'#98546d','#bf865e','#e59c79'][i%4]);
 for(const [u,v]of [[-24,-32],[21,27],[-25,30],[27,-31]])blossom(c,u,v,15,'#ffe1ad');
 c.fillStyle=white;c.beginPath();c.moveTo(-29,-34);c.lineTo(0,-22);c.lineTo(29,-34);
 c.quadraticCurveTo(32,13,0,31);c.quadraticCurveTo(-32,13,-29,-34);c.fill();
 for(const side of [-1,1]){
  c.save();c.translate(13*side,0);c.rotate(-side*.38);
  c.fillStyle=red;c.fillRect(-8,-7,16,4);c.fillRect(-6,6,12,3);
  c.fillStyle=ink;c.fillRect(-6,-1,12,4);c.restore();
 }
 disc(c,0,15,3.5,ink);c.restore();
}

function shopName(c,id,w){
 const [text,bg,color]=lettering[id],half=w/2;
 const font=['gyoza','nigiri','yakitori','maru','daifuku','inariBar','ippachi'].includes(id)?mincho:gothic;
 if(w>=93&&w<=262&&splitLabel(c,id,w,color,font))return;
 if(id==='yomeiri'){
  if(w<100){
   fox(c,0,-25,12);
   line(c,'きつねの',0,10,w*.9,16,color,mincho);
   line(c,'嫁入り',0,32,w*.9,19,color,mincho);
  }else{
   for(const side of [-1,1])fox(c,side*(half-64),0,34);
   line(c,'KITSUNE NO YOMEIRI',0,-31,w*.59,14,color,gothic,20);
   line(c,text,0,11,w*.72,52,color,mincho,26);
  }
 }else if(w<93){
  column(c,text,0,0,w*.85,92,color,font);
 }else if(id==='mako'){
  line(c,text,0,-26,w*.87,28,color,'Georgia,serif',14);
  line(c,'Mako',0,15,w*.83,44,color,'Georgia,serif',10);
 }else if(id==='beef'){
  if(w>800){
   c.fillStyle='#e2bb77';
   for(const s of [-1,1]){
    c.fillRect(s*half,-2,-s*w*.156,4);
    c.save();c.translate(s*w*.32,0);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore();
   }
  }
  line(c,text,0,0,w>800?w*.59:w*.9,65,color,'Arial,sans-serif',w>800?13:2);
 }else if(id==='ohanabatake'){
  for(const s of [-1,1])blossom(c,(half-62)*s,0,28,'#efcf94');
  line(c,text,0,0,w*.8,64,color,'Arial,sans-serif',29);
 }else if(id==='owl'){
  if(w>550)for(const side of [-1,1]){
   c.save();c.translate(side*(half-62),0);
   c.fillStyle=cream;c.beginPath();c.moveTo(-25,-27);c.lineTo(0,-16);c.lineTo(25,-27);
   c.quadraticCurveTo(29,26,0,27);c.quadraticCurveTo(-29,26,-25,-27);c.fill();
   for(const x of [-10,10])disc(c,x,-3,6,bg);
   disc(c,0,5,3,bg);c.restore();
  }
  line(c,text,0,0,w>550?w*.69:w*.89,63,color,'Arial,sans-serif',10);
 }else{
  const spaced=id==='nigiri'||id==='gyoza';
  line(c,text,0,0,w*.89,spaced?74:68,color,font,spaced?33:8);
 }
}

function pharmacy(c,id,w){
 const navy='#243880',orange='#f9822d',wide=id==='pharmacy';
 if(id==='daruma'){
  column(c,'くすり',0,-6,w*.85,78,'#bc2040',gothic);
  line(c,'ダルマ薬局',0,39,w*.92,6,ink,gothic);
 }else if(wide){
  c.fillStyle=orange;c.fillRect(-w*.31,-48,w*.53,96);
  line(c,'薬',-w*.4,0,w*.16,79,red,gothic);
  line(c,'ダイコク',-w*.045,0,w*.49,74,navy,gothic,19);
  line(c,'免税',w*.36,-15,w*.23,42,red,gothic,23);
  line(c,'Tax Free',w*.36,24,w*.24,24,red,gothic,4);
 }else{
  c.fillStyle=orange;c.fillRect(-w/2,-30,w,60);
  line(c,'薬',0,-40,w*.76,15,red,gothic);
  column(c,'ダイコク',0,0,w*.86,59,navy,gothic);
  line(c,'免税',0,36,w*.75,8,red,gothic);
  line(c,'Tax Free',0,45,w*.91,5,red,gothic);
 }
}

// Food cards share a family of illustrations. Vary the number of samples
// on display to fit the sign, keeping the cups, cones and waffles round.
function foodSamples(c,id,w){
 const count=w<90?1:w<132?2:3,pitch=Math.min(w/count,69),r=Math.min(pitch/2.24,30);
 for(let i=0;i<count;i++){
  const x=(i-(count-1)/2)*pitch;
  if(id==='waffle'){
   disc(c,x,-10,r,'#8d411f');disc(c,x,-11,r*.91,'#eca950');
   for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++)if(u*u+v*v<11){
    c.fillStyle='#b86326';c.fillRect(x+(u-.33)*r*.25,-11+(v-.33)*r*.25,r*.17,r*.17);
   }
   for(const v of [-1,0,1])disc(c,x+v*r*.34,-14+Math.sin(v)*8,r*.24,[ink,white,red][i]);
  }else if(id==='boba'){
   c.fillStyle=['#88ad63','#cd9151','#c17b93'][i];c.fillRect(x-15,-27,30,44);
   c.fillStyle='#fffef2';c.fillRect(x-17,-30,34,5);c.fillRect(x-12,-24,3,30);
   c.fillStyle=ink;c.fillRect(x+2,-42,4,12);
   for(let j=0;j<8;j++)disc(c,x+j%4*7-10,12-7*(j>>2),3,ink);
  }else{
   coneArt(c,x,-6,Math.min(.87,pitch/42),i%2===0);
  }
 }
 const text=id==='cone'?'SOFT CREAM':id==='boba'?'ICE & HOT':'WAFFLE';
 line(c,text,0,34,w*.92,16,ink,gothic,4);
}

function picture(c,id,w){
 if(id==='visitorMap'){
  c.fillStyle='#297bad';c.fillRect(-w/2+4,-30,w-8,76);
  for(const [x,y,r]of [[-42,-9,18],[-23,9,10],[-19,24,7],[14,-10,15],[19,11,11],[39,-4,17],[48,26,6]]){
   disc(c,x,y,r,'#82a662');disc(c,x+2,y-3,r*.61,'#b9cc72');
  }
  for(let i=0;i<35;i++)disc(c,i*28%100-50,i*21%48-12,2,i%2?red:white);
  line(c,'KOBE BEEF',0,-40,w*.9,13,white,gothic,11);
 }else if(id==='sandwich'){
  const n=w<130?1:2;
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*76;
   c.fillStyle='#bc6330';c.fillRect(x-35,-16,70,51);
   for(let j=0;j<3;j++){
    c.fillStyle=['#f2c678','#84983e','#893921'][j];c.fillRect(x-33,-13+j*12,66,12);
   }
   for(let j=0;j<12;j++)disc(c,x-30+j*5.4,13+4*Math.sin(j*2.3),5,j%2?'#903d21':'#c75c2f');
   c.fillStyle='#ffe0a6';c.fillRect(x-34,20,68,11);
  }
  line(c,'HOT SAND',0,-33,w*.94,16,red,gothic,3);
  c.fillStyle='#435647';c.fillRect(-w/2,39,w,15);
 }else if(id==='steak'){
  c.save();c.translate(-w*.44,-29);c.rotate(-.12);
  for(let j=0;j<8;j++){
   const x=j*10;
   c.fillStyle=j%3?'#a42c20':'#be3928';c.fillRect(x,0,11,59);
   c.fillStyle='#f4ae85';c.fillRect(x,0,10,6);
   for(let i=0;i<7;i++){
    c.fillRect(x+2*Math.sin(i+j),6+i*7,7,1.6);c.fillRect(x+4,7+i*7,1.7,4);
   }
  }
  c.restore();c.fillStyle='#290f09d8';c.fillRect(-w/2,22,w,30);
  if(w<76){
   line(c,'KOBE',0,29,w*.9,10,cream,'Arial,sans-serif');
   line(c,'BEEF',0,40,w*.9,10,cream,'Arial,sans-serif');
  }else line(c,'KOBE BEEF',0,35,w*.92,15,cream,'Georgia,serif',2);
 }else foodSamples(c,id,w);
}

const grounds={
 steak:'#281e1a',visitorMap:'#272729',sandwich:'#fff4d8',cone:'#fff5de',waffle:'#ffe0c6',boba:'#ffe0c6',
 chouchin:'#e72d15',barrel:'#deb273'
};
export function paintMarket(c,key,w,h){
 const {id,aspect}=signArt.get(key);
 const rect=(x,y,a,b,tint)=>{c.fillStyle=tint;c.fillRect(x,y,a,b);};
 rect(0,0,w,h,lettering[id]?.[1]??grounds[id]??white);
 if(id==='mochiCloth'){
  const pitch=(w-6)/4;
  c.fillStyle=ink;c.font='bold '+Math.floor(Math.min(h-12,pitch*.81))+'px '+mincho;
  for(const [j,ch]of [...'水まる餅'].entries())c.fillText(ch,3+(j+.5)*pitch,h/2);
  for(let j=1;j<4;j++)rect(3+j*pitch,h*.21,1,h,'#5b393136');
 }else if(id==='chouchin'){
  for(let y=0;y<h;y+=4){rect(0,y,w,1,'#a4241b');rect(0,y+1,w,1,'#ff6037');}
 }else if(id==='barrel'){
  for(let x=1;x<w;x+=6){rect(x,0,5,h,x%3?'#eabd77':'#ca9550');rect(x,0,.8,h,'#634428');}
  for(const y of [5,10,h-18,h-11]){rect(0,y,w,4,'#553414');rect(0,y,w,2,'#e0bb6f');}
 }else{
  c.save();
  const width=boardSpace(c,w,h,aspect);
  if(id in lettering)shopName(c,id,width);
  else if(pictures.has(id))picture(c,id,width);
  else pharmacy(c,id,width);
  c.restore();
 }
 const shade=c.createLinearGradient(0,0,0,h);
 for(const [k,t]of [[0,'#240c0366'],[.17,'#3c130000'],[.73,'#ffffff09'],[1,'#2d130444']])shade.addColorStop(k,t);
 rect(0,0,w,h,shade);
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

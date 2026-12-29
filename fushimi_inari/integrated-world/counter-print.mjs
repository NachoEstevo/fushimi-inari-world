import {dessertPrint} from './keihan-dessert-print.mjs';

// Padded spaces between the street signs, plus the last column of the
// kitchen swatch. Reuse the shop sheet even on the nearest display tables.
export const counterCells=new Map(Object.entries({
 teaCup:[594,700,70,54],soyCup:[594,754,70,54],matchaSample:[96,808,70,108],
 broth:[968,808,56,54],riceBowl:[968,862,56,54],teaFoam:[680,1244,36,36],
 porcelain:[576,572,100,20],pearls:[588,1004,52,20],
 berrySkin:[620,512,56,32],gift:[1252,560,64,32],
 salmonCut:[388,1256,68,24],seared:[456,1256,64,24],
 riceGrain:[216,136,60,20],flour:[276,136,72,20],soyGlaze:[348,136,88,20],
 brew:[1516,368,20,88],reserve:[1516,504,20,88],
}));

// Elliptical details stay legible on the narrow top of a bowl at eye level.
// Local coordinates in a 56 × 54 chip. The rim falls inside the UV gutter.
function paintBowl(c,id,w,h){
 c.save();c.scale(w/56,h/54);
 const oval=(x,y,a,b,t,r=0)=>{
  c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fillStyle=t;c.fill();
 };
 const tea=id==='teaFoam',rice=id==='riceBowl';
 c.fillStyle='#fff3cc';c.fillRect(0,0,56,54);
 oval(28,27,22.7,22.3,'#62412b');
 oval(28,27,21.6,21,rice?'#f8edce':tea?'#fff4bf':'#9e4621');
 if(tea){
  for(let i=1;i<48;i++){
   const a=i*2.4,r=17.5+i%4;
   oval(28+Math.cos(a)*r,27+Math.sin(a)*r,.8+i%3*.3,.88,'#fffbea');
  }
  oval(20,19,8,2,'#fffdf48c',-.68);
 }else{
  for(let i=1;i<64;i++){
   const a=i*2.4,r=2.43*Math.sqrt(i),x=28+Math.cos(a)*r,y=27+Math.sin(a)*r;
   oval(x,y,2.2,.89,rice?(i%2?'#ccab75':'#fffefa'):(i%3?'#e29841':'#ffcc6c'),a*.32);
  }
  // Scallion, nori, egg, and alternating slices over rice or noodles.
  for(let i=0;i<3;i++){
   oval(22+8*i,36-i*1.4,5,9,'#78401e',.63);
   oval(22+8*i,34-i*1.4,4.4,8,rice?'#eb652c':'#cd7740',.63);
   oval(21+8*i,34-i*1.4,1,6,'#ffcca8',.63);
  }
  oval(19,18,8.1,6.6,'#ffefbd',-.55);
  oval(20,19,4.7,4.3,'#ff940e');
  for(let j=0;j<4;j++)oval(17+j*2,31+j,1.2,6,'#223320',.44);
  for(let i=1;i<23;i++){
   const a=i*2.4,r=1.79*Math.sqrt(i);
   oval(36+Math.cos(a)*r,20+Math.sin(a)*r,2,.94,i%2?'#316b2c':'#a6c655',a);
  }
 }
 c.restore();
}

export function paintCounter(c,id,w,h){
 if(['teaCup','soyCup','matchaSample'].includes(id))return dessertPrint(c,id);
 if(['broth','riceBowl','teaFoam'].includes(id))return paintBowl(c,id,w,h);
 const rect=(x,y,a,b,t)=>{c.fillStyle=t;c.fillRect(x,y,a,b);};
 const oval=(x,y,a,b,t,r=0)=>{
  c.fillStyle=t;c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fill();
 };
 const sheen=(...colors)=>{
  const g=c.createLinearGradient(0,0,0,h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));rect(0,0,w,h,g);
 };
 rect(0,0,w,h,'#fffdfa');
 if(id==='brew'||id==='reserve'){
  const red=id==='brew';
  rect(0,0,w,h,red?'#fff1ce':'#272740');
  rect(4,0,1,h,'#d49d43');rect(w-5,0,1,h,'#d49d43');
  c.font='bold 10px "Hiragino Mincho ProN","Yu Mincho",serif';
  c.fillStyle=red?'#2f1d19':'#ffe8ab';
  c.save();c.scale(1,1.71);
  for(const [i,glyph] of [...(red?'日本酒':'純米酒')].entries())c.fillText(glyph,10,11+i*10.6);
  c.restore();
  rect(6,68,8,10,'#c7381b');rect(8,70,4,1,'#ffdab6');rect(8,73,1,3,'#ffd7a7');
 }else if(id==='gift'){
  sheen('#e1aa71','#ffefd6','#fffdf5','#f7d7c5','#ebb180');
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const x=i*12+6*(j%2),y=4+j*9;
   for(let k=0;k<5;k++)oval(x+2*Math.cos(k*1.257),y+2*Math.sin(k*1.257),1.3,1.2,'#782b305c');
  }
  rect(0,8,w,2,'#87532a');rect(0,10,w,1,'#fff8cf');
  const mid=w*.68;
  rect(0,21,w,1,'#b77951');rect(mid-8,0,17,h,'#ffeed0');rect(mid-7,0,1,h,'#d49e46');
  for(let k=0;k<5;k++)oval(mid+3*Math.cos(k*1.257),15+3*Math.sin(k*1.257),2.4,2.4,'#aa2822');
  oval(mid,15,2,2,'#f8c965');
 }else if(id==='porcelain'){
  sheen('#d69647','#fffdf8','#ecc896','#fffdfa','#e9c69c','#fffaea','#ac7760');
  for(const y of [4,6,15])rect(0,y,w,1.2,'#70401b');
  for(let i=0;i<12;i++){
   oval(3+i*8,11,4,.94,'#794528',i%2?-.6:.6);
   oval(3+i*8,11,2,.69,'#fffcef',i%2?-.6:.6);
  }
 }else if(id==='pearls'){
  sheen('#f3e2cc','#fffefc','#f9d8b0','#995440');
  for(let i=0;i<9;i++){
   const x=i*6,y=14-2*Math.sin(i*3.65);
   oval(x,y,3,1.65,'#291818');oval(x-.55,y-.8,1,.49,'#f0c5b2');
  }
  rect(0,4,w,1,'#86654a');rect(0,5,w,.8,'#fff');
 }else if(id==='berrySkin'){
  sheen('#e6371a','#ff7051','#fa3a23','#de1f19','#8d0d10');
  for(let j=0;j<5;j++)for(let i=0;i<10;i++){
   const x=3+i*5.6+(j%2)*2.8,y=4+j*6.2;
   oval(x,y,.82,1.52,'#671f1eb0');oval(x+.15,y+.7,.7,1.1,'#fff7c7');
  }
 }else{
  const char=id==='seared',soy=id==='soyGlaze';
  if(char||soy)sheen('#5b1d10','#d37641','#fff4af','#c06732','#913d1c');
  if(id==='salmonCut'||char||soy){
   for(let i=-1;i<9;i++){
    const x=i*11,y=16+Math.cos(i)*4;
    oval(x,y,char?2.6:1,21,char?'#411308c9':soy?'#83321e96':'#b9402778',.49);
    oval(x+2,y,1,21,'#ffe7bea9',.49);
   }
  }
  for(let i=1;i<92;i++){
   const x=i*37.37%w,y=i*i*2.43%h;
   if(id==='riceGrain')oval(x,y,1.87,.87,i%2?'#efcb9e':'#fffefa',i);
   else rect(x,y,.61+i%4*.31,.53+i%3*.36,i%3?(soy||char?'#54190d95':'#a7623735'):'#ffffeda9');
  }
 }
}

// The fixed rear planes sit up to two metres behind the displayed stock.
// Keep their rows smaller, darker and denser than the foreground samples.
export function paintShelves(c,id,w,h){
 const rect=(x,y,a,b,t)=>{c.fillStyle=t;c.fillRect(x,y,a,b);};
 const shade=(x,y,a,b,colors)=>{
  const g=c.createLinearGradient(x,y,a,b);
  colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t));return g;
 };
 const kitchen=id==='kitchen',drinks=id==='bottles',columns=kitchen?8:drinks?15:10;
 const pitch=(w-10)/columns;
 for(let row=0;row<3;row++){
  const y=31+row*35;
  rect(0,y-32,w,37,shade(0,y-32,0,y,['#130f0e','#4f382c','#25170e']));
  for(let i=0;i<columns;i++){
   const seed=(i*13+row*11+i*row)%17;
   const x=5+(i+.5)*pitch,r=pitch*.414;
   if(kitchen){
    const tone=['#b77436','#cfdfd7','#843020','#e0cba0'][seed%4];
    const porcelain=shade(x-r,0,x+r,0,['#463329',tone,tone,'#54362c']);
    const count=1+seed%5;
    for(let j=0;j<count;j++){
     const v=y-j*4.5;
     c.beginPath();c.moveTo(x-r,v-8);c.lineTo(x+r,v-8);c.lineTo(x+r*.56,v);c.lineTo(x-r*.56,v);
     c.fillStyle=porcelain;c.fill();
     rect(x-r,v-8.5,r*2,1.2,'#ffeccd');
     rect(x-r*.89,v-6.2,r*1.78,1,'#492720aa');
     rect(x-r*.62,v-7.5,1.9,3,'#fffbea8a');
    }
   }else if(drinks){
    const v=y-14-seed%6;
    const glass=['#8d4625','#3c5945','#394453','#97582e','#c99a63'][seed%5];
    const label=['#ffeecc','#f6d16f','#9b2920','#dedda0'][seed%4];
    const edge='#221512';
    rect(x-5.4,v,10.8,y-v,shade(x-5,0,x+5,0,[edge,glass,glass,edge]));
    rect(x-2.4,v-7,4.8,6,glass);rect(x-3,v-8.6,6,3,seed%2?'#dfb057':'#8d4929');
    c.beginPath();c.ellipse(x,v,5.4,3.5,0,0,Math.PI*2);c.fillStyle=glass;c.fill();
    rect(x-4.8,v+3,9.6,y-v-6,label);
    rect(x-.8,v+4.5,1.4,y-v-9,seed%4===2?'#fff4d8':edge);
    rect(x+1.4,y-6,1.7,1.7,'#972218');
    rect(x-3.6,v-2,1.4,y-v,'#fffadb77');
   }else{
    const tone=['#ab453a','#c8985a','#8b9266','#e0b478','#447d80','#ab7878'][seed%6];
    const packet=shade(x-r,0,x+r,0,['#614237',tone,tone,'#5e3a2f']);
    const height=8+seed%5;
    for(let j=0;j<1+seed%Math.floor(28/height);j++){
     const v=y-height*(j+1);
     rect(x-r,v,r*2,height-1,packet);
     rect(x-r,v,r*2,1.7,'#ffdaa590');
     rect(x+r*.22,v,r*.39,height-1,'#ffefd2');
     rect(x-r*.63,v+3,3.2,2.9,'#872a22');
     rect(x-r*.42,v+4,1.2,1.2,'#ffe1a5');
    }
   }
  }
  rect(0,y,w,5,'#5b3f2d');rect(0,y,w,1.3,'#c5955e');rect(0,y+3,w,2,'#1f160faa');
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

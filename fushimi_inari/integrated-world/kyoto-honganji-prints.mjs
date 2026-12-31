import * as THREE from 'three';

// Small private sheet for the district. The existing civic sheet handles
// granite, gravel, lanterns and concrete. No image downloads are needed.
const cells={
 kawara:[2,2,252,118],grain:[260,2,132,42],stone:[398,2,110,42],soffit:[260,48,248,50],
 lattice:[2,126,124,158],door:[134,126,124,158],bracket:[264,104,244,62],
 seal:[264,170,244,84],endTiles:[264,260,244,30],gate:[2,296,252,73],
 square:[2,375,252,73],hall:[2,455,118,44],amida:[126,455,128,44],
 plan:[260,296,248,164],frieze:[260,466,136,38],lantern:[401,466,107,40]
};
export const templeUV={paper:[.995,.011,.995,.011]};
for(const [id,[x,y,w,h]] of Object.entries(cells)){
 templeUV[id]=[(x+1)/512,1-(y+h-1)/512,(x+w-1)/512,1-(y+1)/512];
}

export function templePrints(){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');
 if(!c)return;
 let state=770;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
 const disc=(x,y,r,ink)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();};
 const type=(s,x,y,h,w,ink)=>{
  c.font='bold '+h+'px "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=ink;c.fillText(s,x,y,w);
 };
 const gold='#e4bc70',black='#292426',ivory='#eee3cd';
 function area(key,bg,draw){
  const [x,y,w,h]=cells[key];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,bg);draw(w,h);c.restore();
 }
 rect(0,0,512,512,'white');
 area('kawara','#808587',(w,h)=>{
  for(let j=0;j<7;j++)for(let i=-1;i<16;i++){
   const x=i*w/16,y=j*h/7;
   rect(x,y,w/16,h/7,['#85888a','#878d90','#818588','#82898b'][Math.floor(rand()*4)]);
   rect(x,y+h/7-2,16,2,'#5c6367');rect(x,y+h/7-3,16,.95,'#b7bdbd');
  }
  for(let x=0;x<w;x+=w/16){
   rect(x+2,0,6,h,'#545a5f');rect(x+2,0,4,h,'#939ba1');rect(x+3,0,1.5,h,'#c7cac9');
   for(let j=0;j<7;j++)rect(x+2,j*h/7+4,5,1.5,'#65696a');
  }
 });
 area('grain','#f8f3ed',(w,h)=>{
  for(let i=0;i<98;i++)rect(rand()*w,rand()*h,4+rand()*68,.3+rand(),i%4?'#6b503d3b':'#fffaf57d');
 });
 area('stone','#c9c6c1',(w,h)=>{
  for(let i=0;i<2;i++)for(let j=-1;j<=3;j++){
   const x=(j-i*.5)*w/3,y=i*h/2;
   rect(x,y,w/3,h/2,['#d8d5cf','#e4e1d8','#d1d0ca','#e0dfda'][Math.floor(4*rand())]);
   rect(x,y,w/3,.94,'#9e9991');rect(x,y,.89,h/2,'#989691');
  }
  for(let i=0;i<710;i++)rect(rand()*w,rand()*h,.43+rand(),.48+rand(),i%3?'#39382e23':'#fffefa56');
 });
 area('lantern','#f3ecd5',(w,h)=>{
  rect(2,2,w-4,h-4,'#867b67');rect(3,3,w-6,h-6,ivory);
  type('法 語 行 灯',w*.5,17,18,w-18,'#36312b');type('真 宗 本 廟',w*.5,30,7,w-20,'#615349');
 });
 area('soffit','#392923',(w,h)=>{
  for(let j=0;j<8;j++)rect(0,j*h/8,w,1.1,'#735343');
  for(let j=0;j<12;j++){
   const x=(j+.5)*w/12;
   rect(x-7,0,14,h,'#241c1a');rect(x-5,0,9,h,'#a6754f');rect(x-5,0,1,h,'#e8b889');
   rect(x-5,1,9,5,'#5a4538');rect(x-4,2,7,3,'#b6996d');
  }
  for(const y of [8,31]){
   rect(0,y,w,5,'#432a22');rect(0,y,w,3.5,'#956645');rect(0,y,w,1,'#d0a470');
  }
 });
 area('lattice','#413e37',(w,h)=>{
  for(let i=0;i<2;i++){
   const x=3+i*60;
   rect(x,3,58,151,'#715040');rect(x+4,9,50,110,'#282b2a');
   for(let j=0;j<9;j++)rect(x+7+5.5*j,9,2.5,110,'#8c7161');
   for(let j=0;j<7;j++)rect(x+4,11+16*j,50,2.7,'#765947');
   rect(x+5,126,47,21,'#584237');rect(x+5,126,47,2,'#3b302b');
  }
 });
 area('door','#4f3425',(w,h)=>{
  for(let x=4;x<w;x+=18){
   rect(x,0,15,h,'#72503e');rect(x+1,0,1,h,'#876552');
  }
  for(let y=12;y<h;y+=33){
   rect(0,y,w,8,'#342f2c');rect(0,y,w,1,'#81786b');
   for(let x=7;x<w;x+=13){disc(x,y+4,2.7,black);disc(x-.3,y+3.6,1.5,gold);}
  }
 });
 area('bracket','#342c28',(w,h)=>{
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const x=(i+.5)*w/5,y=h-16*(j+1),r=8+5*j;
   rect(x-8,y,16,17,'#835d46');rect(x-r,y,r*2,7,'#bd8e67');
   rect(x-r,y+1,r*2,2,'#e0b997');rect(x-4,y-1,8,9,'#5c3929');
  }
 });
 area('seal','#493429',(w,h)=>{
  rect(3,3,w-6,h-6,gold);rect(8,8,w-16,h-16,'#192025');
  rect(11,11,w-22,h-22,'#9e743f');rect(12,12,w-24,h-24,'#192025');
  for(const x of [6,w-6])for(const y of [6,h-6])disc(x,y,4,'#f2dc8b');
  type('真宗本廟',w*.5,h*.52,49,w-38,'#f9d790');
 });
 area('endTiles','#383d40',(w,h)=>{
  for(let t=0;t<9;t++){
   const x=(t+.5)*w/9;
   disc(x,15,12.3,'#81898b');disc(x,15,10.6,'#4d5357');
   for(let k=0;k<8;k++)disc(x+6*Math.cos(k*.7854),15+6*Math.sin(k*.7854),2,'#acb0ad');
   disc(x,15,2.5,'#c2c2b9');
  }
 });
 for(const [id,ja,en] of [['gate','東 本 願 寺','HIGASHI HONGANJI'],['square','お東さん広場','OHIGASHI-SAN HIROBA']]){
  area(id,id==='gate'?'#4a342c':'#365248',(w,h)=>{
   type(ja,w/2,22,31,w-18,ivory);type(en,w/2,53,15,w-21,gold);
  });
 }
 for(const [id,txt] of [['hall','御影堂'],['amida','阿弥陀堂']]){
  area(id,'#382c25',w=>type(txt,w/2,22,29,w-12,ivory));
 }
 area('plan',ivory,(w)=>{
  rect(0,0,w,26,'#403329');type('境内案内図    Visitor map',w/2,14,16,220,ivory);
  rect(14,31,220,111,'#cad6b5');rect(25,77,177,53,ivory);
  for(const [x,y,a,b] of [[40,45,46,44],[110,37,64,58],[136,114,18,22],[66,116,12,17],[100,96,10,8]]){
   rect(x,y,a,b,'#614433');rect(x+2,y+2,a-4,b-4,'#a6734c');
  }
  rect(14,137,220,5,'#7499ac');rect(141,131,8,15,'#8e6c50');disc(145,147,4,'#b13827');
 });
 area('frieze','#45382f',(w,h)=>{
  for(let i=0;i<5;i++){
   const x=(i+.5)*w/5;
   for(let j=0;j<12;j++)disc(x+9*Math.cos(j*.524),h*.5+9*Math.sin(j*.524),3.5,'#b99659');
   disc(x,h*.5,7,'#5d4837');disc(x,h*.5,4.5,gold);
  }
 });
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.name='Kyoto · Higashi Hongan-ji tile and timber';
 return map;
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

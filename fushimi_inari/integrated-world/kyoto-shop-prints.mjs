// Original, opaque shelf and menu prints. Each window sees the same
// palette as its 3D wares without needing transparency or another draw.
export function paintWares({c,rect,disk,area,text}){
 const cream='#fff2d0',umber='#492f21',iron='#373432',gold='#e4b460',coral='#a1351a';
 function shine(w,h){
  const g=c.createLinearGradient(0,h*.45,0,h);
  g.addColorStop(0,'#24384100');g.addColorStop(1,'#18121487');
  rect(0,0,w,h,g);
  c.save();c.transform(1,0,-.28,1,0,0);
  for(const [x,r]of [[40,9],[55,3],[w*.89,15]])rect(x,0,r,h,'#fffaff19');
  c.restore();
 }
 function bottle(x,y,d,col){
  rect(x-3,y-30-d,6,7,col);rect(x-4,y-30-d,8,3,gold);
  rect(x-6,y-24-d,12,25+d,col);rect(x-5,y-16,10,11,cream);
  rect(x-2,y-14,3,6,coral);rect(x-5,y-22-d,2,22+d,'#ffefd948');
 }
 function soup(x,y,r){
  const spot=(u,v,size,ink)=>disk(x+u*r,y+v*r,r*size,ink);
  spot(0,0,1,cream);spot(0,0,.91,coral);spot(0,0,.87,'#f8c773');
  spot(0,0,.8,'#9b471e');
  for(let i=0;i<8;i++){
   const a=i*1.41;
   spot(Math.cos(a)*.44,Math.sin(a)*.44,.211,'#ffc567');
   spot(Math.cos(a)*.44,Math.sin(a)*.44,.149,'#ae5825');
  }
  for(const u of [-.37,.09]){
   spot(u,-.407,.33,'#e8905e');spot(u,-.407,.265,'#fec388');
   spot(u,-.407,.212,'#be7143');spot(u,-.407,.121,'#df9964');
  }
  spot(.456,.18,.281,cream);spot(.44,.2,.16,'#f58b13');
  for(let i=0;i<22;i++)spot(-.28+Math.sin(i*3)*.3,.2+Math.cos(i*.91)*.22,
   i%3?.081:.054,['#41642a','#839836','#9eaf46'][i%3]);
 }
 area('broth',cream,()=>soup(47,47,45));
 area('tin','#f5dda1',(w,h)=>{
  for(const y of [3,h-9])rect(3,y,w-6,5,coral);
  [...'宇治茶'].forEach((s,j)=>text(s,26,20+19*j,17,umber,34,true));
 });
 area('teaMenu','#254637',(w,h)=>{
  rect(5,5,w-10,h-10,cream);rect(7,7,w-14,h-14,'#254637');
  text('宇 治 茶',83,31,26,cream,136,true);rect(20,53,126,2,gold);
  for(let j=0;j<3;j++){
   const y=85+53*j;
   disk(39,y,20,umber);disk(39,y,17,'#e6e3c8');disk(39,y,14,['#85a54a','#bfd351','#ac6534'][j]);
   text(['抹茶','煎茶','ほうじ茶'][j],109,y-5,20,cream,85,true);
   text(['Matcha','Sencha','Hojicha'][j],109,y+14,13,gold,85);
  }
 });
 area('menu','#fbecd1',w=>{
  rect(5,5,w-10,46,coral);text('お品書き',83,29,23,cream,137,true);
  soup(83,111,53);
  text('らーめん',83,182,22,iron,125);rect(16,199,w-32,2,coral);
  text('醤 油   ·   餃 子',83,216,18,coral,136,true);
 });
 area('lattice','#35211a',(w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#704930');g.addColorStop(.35,'#f2cf8d');g.addColorStop(1,'#bd8648');
  rect(6,6,w-12,h-12,g);
  for(let i=0;i<10;i++){
   rect(6+13*i,0,4,h,'#442618');rect(6+13*i,0,1,h,'#a67848');
  }
  for(let i=0;i<5;i++)rect(0,6+47*i,w,5,'#5d3623');
 });
 area('wood','#774423',(w,h)=>{
  for(let i=0;i<13;i++){
   rect(i*11,0,2,h,'#462b20');rect(i*11+2,0,1,h,'#ae7143');
   for(let j=0;j<4;j++)rect(i*11+4+(j*3+i)%6,(i*29+j*39)%h,1,48,'#f4b26a36');
  }
  for(const y of [6,32,h-29,h-9])rect(0,y,w,5,'#44271b');
 });
 // Keep ground and foliage on unlit texels. The leaf value map takes
 // the block's vertex tint, avoiding a second mesh or a cutout shader.
 area('foliage','#acacac',(w,h)=>{
  for(let i=0;i<208;i++){
   const x=(i+Math.sin(i*11.19)*37+w)%w,y=(i*19.13+Math.cos(i*3.1)*24+h)%h;
   disk(x,y,1.2+i%3,['#676767','#949494','#cecece','#ededed'][i%4]);
   rect(x-1,y-1,2,1,'#efefef6f');
  }
 });
 area('guide','#cb942e',(w,h)=>{
  for(let y=3;y<h-2;y+=3){rect(0,y,w,2,'#ffce53');rect(0,y+2,w,.6,'#795426');}
  for(let x=2;x<w;x+=9)rect(x,0,.7,h,'#a66d21');
 });
 area('tactile','#d3a338',(w,h)=>{
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
   const x=5+i*7,y=5+j*7;
   disk(x,y,2.8,'#9d742d');disk(x,y-1,2.3,'#f5c556');
  }
 });
 area('cycle','#42595e',()=>{
  for(const x of [9,23]){disk(x,24,6,cream);disk(x,24,4.4,'#42595e');}
  c.strokeStyle=cream;c.lineWidth=1.8;
  c.beginPath();c.moveTo(9,24);c.lineTo(13,15);c.lineTo(20,15);c.lineTo(16,24);c.closePath();
  c.moveTo(16,24);c.lineTo(12,12);c.moveTo(9,12);c.lineTo(15,12);
  c.moveTo(23,24);c.lineTo(19,10);c.lineTo(23,10);c.stroke();
 });
 area('paving','#928e86',(w,h)=>{
  const l=(w-4)/6,d=(h-4)/3;
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   const x=i*l+2,y=j*d+2;
   rect(x,y,l-.426,d-.442,['#b8b4aa','#bcbbb2','#bdb5ac','#b6b4ac'][(i+3*j)%4]);
   rect(x,y,l-.46,.526,'#cfccbf');
   for(let k=0;k<8;k++)rect(x+(i+3*k)%11,y+(j+7*k)%10,1.1,.82,'#6c615933');
  }
 });
 area('glass','#284752',(w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#426d7b');sky.addColorStop(.74,'#b8b5a1');sky.addColorStop(1,'#404138');
  rect(0,0,w,h,sky);
  for(let i=0;i<6;i++){
   const x=i*24,y=85+(i*43)%28;
   rect(x,y,24,h-y,'#405257');rect(x+2,y-4,13,5,'#42575d');
   for(let j=0;j<3;j++)rect(x+5,y+5+11*j,15,6,'#52656b');
  }
  rect(0,143,w,21,'#4f5554');rect(0,166,w,20,'#354448');
  const reflected=c.createLinearGradient(0,0,w,0);
  reflected.addColorStop(0,'#22363de8');reflected.addColorStop(.66,'#22363d8a');reflected.addColorStop(1,'#213039ba');
  rect(0,0,w,h,reflected);
  for(let j=0;j<2;j++)rect(0,68+j*73,w,1.4,'#d9e4d53a');
  rect(0,9,w,3,'#fef1cc');shine(w,h);
 });
 area('window','#36241d',(w,h)=>{
  for(const x of [9,93]){
   rect(x,0,27,h,'#684431');rect(x+3,0,22,h,'#f6c680');
  }
  rect(0,12,w,4,'#f1b374');
  for(const x of [38,89]){
   rect(x,0,2,51,iron);disk(x+1,51,10,'#ffefbd');rect(x-12,39,26,12,iron);
  }
  for(let j=0;j<8;j++)rect(39+j*7,6,3,h,'#714b36');
  rect(0,106,w,52,'#905732');rect(0,106,w,2,'#ffc978');
  rect(0,157,w,52,'#392b25');
  for(let i=0;i<6;i++)rect(4+i*22,110,2,47,'#6e4532');
  for(const x of [14,102]){
   rect(x,159,22,8,'#957259');rect(x+3,166,3,31,umber);rect(x+16,166,3,31,umber);
  }
  for(let i=0;i<3;i++)rect(58+i*3,92-i*6,1,15+i*6,'#b2915c');
  for(let i=0;i<8;i++)disk(61+Math.cos(i*2.4)*7,78+Math.sin(i*1.8)*9,4,'#667038');
  rect(54,93,15,12,'#dcc9ad');
  shine(w,h);
 });
 for(const key of ['rows','bakes','produce','trays'])area(key,umber,(w,h)=>{
  for(let j=0;j<2;j++){
   const y=44+49*j;
   rect(0,y-39,w,38,'#61402c');
   if(key==='rows'){
    for(let i=0;i<11;i++)bottle(14+17*i,y,(i*3+j*5)%7,['#a45032','#679a60','#f9b245','#e1d3b2'][(j+(i>>1))%4]);
   }else for(let i=0;i<4;i++){
    const x=28+47*i;
    rect(x-21,y-33,42,32,'#bd8547');rect(x-19,y-31,38,28,'#3d2718');
    if(key==='trays'){
     if(i%2===j)soup(x,y-17,17);
     else{
      disk(x,y-17,15,cream);
      for(let k=-1;k<=1;k++){rect(x+5*k-2,y-27,4,20,'#d5843a');rect(x+5*k-2,y-15,4,3,'#913a1f');}
     }
    }else for(let k=0;k<6;k++){
     const u=x+(k%3-1)*12,v=y-23+12*(k>>1);
     if(key==='produce'){
      disk(u,v,6,['#bc4332','#70933f','#f49b20','#ebbf3a'][(i+j)%4]);
      disk(u-2,v-2,2,'#fff3b583');
     }else{
      disk(u,v,6,i%2?'#cf762e':'#e9b460');
      rect(u-4,v-2,7,2,i%2?'#fcd98f':'#ac6534');
     }
    }
    rect(x-10,y-5,20,6,cream);rect(x-8,y-3,9,2,coral);
   }
   rect(0,y,w,7,'#c68140');rect(0,y,w,2,'#ffcc7f');
  }
 });
 area('books','#3f2920',(w,h)=>{
  for(let i=0;i<16;i++){
   const x=6+i*7,y=11+i*13%17;
   rect(x,y,6,h-y,['#dc9755','#74848d',cream,coral,'#738067'][i%5]);
   rect(x+2,y+6,3,13,iron);rect(x,68,6,4,gold);
  }
 });
 area('cooler','#b3b2a6',()=>{
  c.scale(76/104,76/104);
  disk(52,52,47,'#454c47');disk(52,52,12,'#9c9e8d');
  for(let i=0;i<9;i++)rect(6+11*i,4,2,96,'#aeb1a7');
  for(let i=0;i<13;i++)rect(4,6+i*8,96,2,'#cbc8b9');
 });
 area('round','#b8331d',()=>{disk(38,38,33,cream);disk(38,38,30,coral);text('味',38,38,42,cream,57,true);});
 area('map','#273f42',()=>{text('京 都',38,17,17,cream,66);text('KYOTO',38,37,13,cream,66);});
 area('open','#f4daaa',(w,h)=>{
  rect(4,5,w-8,h-10,'#744725');rect(5,6,w-10,h-12,'#ffe1a7');
  [...'営業中'].forEach((s,j)=>text(s,20,23+24*j,21,j===2?coral:umber,26,true));
 });
 area('leaf','#f7e4b8',(w,h)=>{
  rect(2,2,w-4,h-4,'#30513b');rect(3,3,w-6,h-6,'#fff4cb');
  text('抹',20,21,21,'#28432d',28,true);text('茶',20,44,21,'#28432d',28,true);
  disk(19,60,4,coral);
 });
 // A baked wash of warm light over plaster, counters and the floor.
 // One small print replaces all local lights and their shadow maps.
 area('wash','#8c6654',(w,h)=>{
  const light=c.createRadialGradient(w*.5,h*.22,2,w*.5,h*.22,h*.77);
  light.addColorStop(0,'#fffde7');light.addColorStop(.55,'#e7ceaa');light.addColorStop(1,'#956f58');
  rect(0,0,w,h,light);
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

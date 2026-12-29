// Original travel illustrations and platform details. The scenes evoke the
// line's destinations. They are not scanned advertisements or a schedule.
import {wallYaw,wallX} from './keihan-station-platform.mjs';
import {postLines,postX} from './keihan-platform-canopy.mjs';

export const directionArt=i=>[0,150*i,900,150];
export const guideGrid=[0,456,261,118],drain=[266,456,117,118],bars=[390,456,241,118];
export const rampSoffit=[636,456,264,118];
const prints=[[906,0,245,286],[906,289,245,286]];
const fill=(c,ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
const circle=(c,ink,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();};
const type=(c,t,font,color,x,y,w)=>{
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=font;c.fillText(t,x,y,w);
};
function travelPrint(c,index){
 const [x,y,w,h]=prints[index];
 c.save();c.translate(x,y);
 c.beginPath();c.rect(0,0,w,h);c.clip();
 const sky=c.createLinearGradient(0,0,0,181);
 sky.addColorStop(0,index?'#5b5987':'#d1ded8');
 sky.addColorStop(1,index?'#ffa269':'#fff0b6');
 fill(c,sky,0,0,w,h);
 circle(c,index?'#ffce79':'#d57442',index?171:184,101,index?29:25);
 if(!index){
  for(const [i,ink]of ['#94aa7a','#4c8766','#245f4e'].entries()){
   c.beginPath();c.moveTo(0,270);
   for(let x=0;x<=w;x+=5)c.lineTo(x,136+i*30+17*Math.sin(x/44+i*4)+7*Math.sin(x/23+i));
   c.lineTo(w,280);c.fillStyle=ink;c.fill();
  }
  for(let i=0;i<7;i++){
   c.strokeStyle=i%2?'#aed263':'#82b456';c.lineWidth=5;
   c.beginPath();c.moveTo(-2,164+i*10);c.quadraticCurveTo(94,143+i*12,245,222+i*9);c.stroke();
  }
  for(let i=0;i<4;i++){
   const X=38+i*13,Y=94+Math.sin(i)*9;
   fill(c,'#1f584c',X-1,Y,3,60);
   c.fillStyle='#1f584c';c.beginPath();c.moveTo(X,Y-8);c.lineTo(X-12,Y+49);c.lineTo(X+13,Y+49);c.fill();
  }
  type(c,'宇  治','bold 53px serif','#1f584c',119,50,187);
  type(c,'お茶の里','bold 17px serif','#1f584c',119,90,69);
 }else{
  fill(c,'#535777',0,158,w,85);
  for(let i=0;i<14;i++){
   const top=144-(i*41%31)-(i===3?30:0);
   fill(c,i%2?'#484d67':'#344256',i*19-6,top,18,165-top);
   for(let j=0;j<3;j++)fill(c,'#fadb87',i*19+2,top+5+j*7,9,2);
   fill(c,i%2?'#be7371':'#e8a66f',i*17,169,3,(i*39)%57);
  }
  c.strokeStyle='#202e47';c.lineWidth=7;
  for(let i=0;i<4;i++){
   c.beginPath();c.arc(35+i*71,193,37,Math.PI,Math.PI*2);c.stroke();
  }
  fill(c,'#202e47',0,151,w,8);
  for(let i=0;i<9;i++)circle(c,'#ffd787',i*30,147,3);
  for(let i=0;i<36;i++)fill(c,'#ea9e83',((29*i)%255)-6,188+(i*11)%48,4+i%18,2);
  type(c,'水の都','bold 44px serif','#fff6de',122,47,178);
  type(c,'中 之 島','bold 17px serif','#fff6de',122,86,126);
 }
 fill(c,'#f6f1db',0,235,w,52);
 type(c,index?'O S A K A':'U J I','bold 24px serif','#12473e',121,257,160);
 c.strokeStyle='#fff4da';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.restore();
}

export function paintPlatformGallery(c){
 c.save();
 travelPrint(c,0);travelPrint(c,1);
 c.translate(0,456);
 // Directional tiles use parallel ridges, distinct from warning dots.
 fill(c,'#936521',0,0,261,118);
 for(let x=1;x<260;x+=65){
  fill(c,'#d6ac47',x,1,64,116);
  for(let i=0;i<4;i++){
   const y=i*28+11;
   fill(c,'#ac8134',x+4,y,60,10);
   fill(c,'#f1ca65',x+4,y,58,7);
   fill(c,'#fee490',x+5,y,56,2);
  }
 }
 fill(c,'#71706c',266,0,117,118);
 circle(c,'#282f31',324,59,57);circle(c,'#969a92',324,59,53);circle(c,'#646461',324,59,48);
 for(let i=-5;i<=5;i++){
  const h=Math.sqrt(44**2-(i*8)**2);
  fill(c,'#293437',322+i*8,59-h,5,2*h);
 }
 fill(c,'#aa281e',390,0,241,118);fill(c,'#082624',390,5,241,108);
 for(let i=0;i<12;i++){
  fill(c,'#155848',390+i*20,5,11,108);
  fill(c,'#307e62',390+i*20,5,1,108);
 }
 // Recessed transverse slats between the red cross-members, as seen
 // over the east steps. Use the blank space to the right of the grille.
 c.translate(rampSoffit[0],0);
 const timber=c.createLinearGradient(0,0,264,0);
 for(const [u,tone]of [[0,'#554332'],[.19,'#9d7653'],[.52,'#b08762'],[.8,'#997755'],[1,'#574335']]){
  timber.addColorStop(u,tone);
 }
 fill(c,timber,0,0,264,118);
 for(let i=0;i<15;i++){
  const y=i*8;
  fill(c,'#2a201cad',0,y,264,2);
  fill(c,'#efcb9163',0,y+2,264,1);
  fill(c,i%3?'#76563e33':'#edd3971f',0,y+3,264,5);
 }
 c.restore();
}

export function platformGallery({box,panel,sleeve}){
 const yaw=wallYaw+Math.PI/2;
 for(const [i,z] of [[0,-172.8],[1,-166.4]]){
  box(.053,1.402,1.221,wallX(z)-.129,1.74,z,'#213138',yaw);
  panel(prints[i],1.149,1.334,wallX(z)-.162,1.74,z,wallYaw);
 }
 // The end return is oblique, following the next two points of the wall.
 const turn=-Math.atan(.356/4.789);
 box(4.716,.064,.066,-300.738,1.064,-201.312,'#273039',turn);
 box(3.158,.584,.072,-300.738,1.76,-201.302,'#233039',turn);
 panel(directionArt(2),3.056,.511,-300.74,1.76,-201.259,turn);
 for(const [i,z] of postLines.entries()){
  if(i%2===0)continue;
  const x=postX(z);
  sleeve(x-.166,z+.117,0,3.111,.046,'#45575d',7);
  panel(drain,.319,.319,x-.424,.005,z+.146,0,false,'floor');
 }
}

// A static destination board, seen along the approach to the gates.
export function drawDirectionDisplay(c){
 const w=c.canvas.width,h=c.canvas.height;
 c.save();c.scale(w/896,h/192);
 fill(c,'#132128',0,0,896,192);fill(c,'#263153',8,8,880,63);
 type(c,'淀屋橋・中之島方面','bold 49px sans-serif','#f9f6db',342,40,654);
 type(c,'2','bold 51px sans-serif','#fff4db',836,40,88);
 fill(c,'#0e161d',8,78,880,105);
 type(c,'京阪本線','bold 46px sans-serif','#87e4a7',126,129,210);
 type(c,'Osaka  /  Yodoyabashi','bold 52px sans-serif','#ffb263',550,130,614);
 c.fillStyle='#0e161d69';
 for(let y=81;y<181;y+=4)c.fillRect(9,y,877,1);
 for(let x=9;x<888;x+=4)c.fillRect(x,79,1,104);
 c.restore();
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

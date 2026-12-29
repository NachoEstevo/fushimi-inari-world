// Repurpose the right strip of the station sheet. The locker's original
// 3:2 cell stretched its foxes horizontally across a 1.76:1 cabinet.
// Negative widths denote quarter-turned prints in the station atlas.
import {postX} from './keihan-platform-canopy.mjs';
import {directionArt} from './keihan-platform-gallery.mjs';
import {lockerZ,wallX,wallYaw} from './keihan-station-platform.mjs';

export const caseArt={
 lockers:[1152,0,-245,432], panorama:[1401,0,-135,432],
 stop:[1152,436,104,140], luggage:[1260,436,276,68], exit:[1260,508,276,68]
};
const black='#182735',steel='#849499',paper='#fffae5',alert='#c52b18',ochre='#ffc748';
function fill(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
function disc(c,color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function type(c,x,y,text,size,color,width){
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px sans-serif';
 c.fillStyle=color;c.fillText(text,x,y,width);
}

// A single continuous illustration crosses the powder-coated doors. Draw
// the locks and shadows last so that they sit above the white tails.
function lockers(c,fox){
 const shade=c.createLinearGradient(0,0,0,245);
 for(const [at,color]of [[0,'#222936'],[.21,'#445369'],[.75,'#343e56'],[1,'#1c2132']])shade.addColorStop(at,color);
 fill(c,shade,0,0,432,245);
 for(const args of [[24,18,1,1],[260,34,1.04,-1],[317,15,.92,1],[150,125,1,-1],[254,130,1,1]])fox(c,...args);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const x=i*86.4,y=j*245/3,id=1+j+3*i;
  c.save();c.translate(x,y);
  c.strokeStyle='#10171f';c.lineWidth=2;c.strokeRect(1,1,84.4,79.66);
  fill(c,'#b8c4cf95',2,2,82,1);fill(c,'#adbace66',2,2,1,77);
  fill(c,'#0a142062',3,77,81,2);
  for(const h of [10,63]){
   fill(c,'#131c27',1,h,4,9);fill(c,'#929da4',2,h,2,7);
  }
  fill(c,'#212f3e',7,6,23,14);type(c,18.5,13.5,String(id).padStart(2,'0'),12,paper,20);
  fill(c,'#13213287',64,11,19,63);fill(c,'#101622',65,10,17,61);
  fill(c,'#acb7bf',66,11,15,29);fill(c,'#303a47',68,14,11,5);
  fill(c,'#c1c5bc',70,15,7,1);fill(c,'#424a56',70,23,7,14);
  fill(c,'#0d1622',72,24,2,11);
  disc(c,'#a0aab1',73.5,50,6.5);disc(c,'#37414a',73.5,50,4.8);
  fill(c,paper,69.5,49,8,2);
  fill(c,id%4?'#6fc288':'#d36c47',69,64,9,3);
  c.restore();
 }
}

// Original woodblock-style line poster. A sweeping bridge crosses the river
// in front of the eastern hills. Nothing here represents a real timetable.
function panorama(c){
 const sky=c.createLinearGradient(0,0,0,134);
 for(const [at,color]of [[0,'#44747c'],[.34,'#f5c187'],[.63,'#fce0aa'],[1,'#ce7346']])sky.addColorStop(at,color);
 fill(c,sky,0,0,432,135);
 disc(c,'#fff1bd',305,49,28);
 for(const [x,y,w]of [[283,40,69],[234,45,58],[133,26,50],[129,31,89],[376,26,70]])fill(c,'#ffe9b580',x,y,w,2);
 for(const [j,color]of ['#8e7971','#656b70','#285861'].entries()){
  c.fillStyle=color;c.beginPath();c.moveTo(0,97);
  for(let x=0;x<=432;x+=3){
   const y=42+14*j+14*Math.sin(.021*x-3.8+j)+5*Math.sin(.063*x+j)+2*Math.sin(.19*x);
   c.lineTo(x,y);
  }
  c.lineTo(432,97);c.fill();
 }
 for(let j=0;j<36;j++){
  const x=132+9*j,h=5+(j*7%13),y=94-h;
  fill(c,black,x,y,10,h);fill(c,'#ffc577',x+4,y+3,2,2);
 }
 fill(c,'#5d7875',0,94,432,41);
 for(let i=0;i<98;i++)fill(c,i%5?'#ffcb8780':'#233c4194',132+i*31%300,95+i*11%40,5+i%21,1.5);
 for(let i=0;i<18;i++)fill(c,'#ffd595',267+i*7%44,95+i*3%40,22+i%10,2);
 // The five eaves widen toward the base. Leave small breaks of gold
 // underneath each roof, the same colour as the reflection in the river.
 fill(c,black,218,12,2,68);
 for(let j=0;j<5;j++){
  const y=28+10*j,r=13+2.1*j;
  fill(c,black,219-r*.58,y,1.16*r,14);
  c.fillStyle=black;c.beginPath();c.moveTo(219-r,y+4);c.quadraticCurveTo(212,y+4,219,y-4);
  c.quadraticCurveTo(225,y+4,219+r,y+4);c.lineTo(219+r-3,y+7);c.lineTo(222-r,y+7);c.fill();
  fill(c,'#f0a662',219-r*.48,y+7,r*.96,1.5);
 }
 const bridge=x=>98+((x-290)/46)**2;
 for(let x=126;x<445;x+=2)fill(c,'#9c3421',x,bridge(x),2.3,6);
 for(let x=128;x<444;x+=12){
  fill(c,alert,x,bridge(x)-8,2,10);
  fill(c,paper,x,bridge(x)-9,2,2);
  fill(c,'#df7032',x,bridge(x)-6,13,2);
  if((x-128)%48===0)fill(c,black,x,bridge(x)+6,6,30);
 }
 fill(c,'#16363c',0,0,135,135);fill(c,'#ba3c29',131,0,3,135);
 type(c,65,36,'京　都',35,paper,110);
 type(c,65,72,'K Y O T O',17,paper,102);
 fill(c,'#e08d53',33,90,64,2);
 type(c,65,110,'京 阪 電 車',12,paper,99);
 c.strokeStyle=paper;c.lineWidth=2;c.strokeRect(5,5,422,125);
}

function stop(c){
 fill(c,alert,0,0,104,140);
 type(c,52,20,'STOP',31,paper,92);type(c,52,45,'非常ボタン',17,paper,94);
 fill(c,ochre,3,58,98,79);
 disc(c,black,52,97,34);disc(c,'#dad8bd',52,97,30);disc(c,'#66231d',52,97,25);
 for(const x of [10,94])for(const y of [65,130])disc(c,black,x,y,2.5);
}

function luggage(c){
 fill(c,'#194e55',0,0,276,68);
 fill(c,paper,7,6,56,56);fill(c,black,15,23,40,29);
 fill(c,black,26,16,18,8);fill(c,paper,29,19,12,4);
 for(const x of [21,46])fill(c,paper,x,23,3,29);
 type(c,168,23,'コインロッカー',25,paper,189);type(c,168,49,'Coin Lockers',18,paper,175);
}

function exit(c){
 fill(c,ochre,0,0,276,68);
 type(c,55,35,'改札口',28,black,96);type(c,150,35,'Gates',26,black,82);
 c.strokeStyle=black;c.lineWidth=7;c.beginPath();c.moveTo(204,34);c.lineTo(259,34);
 c.moveTo(238,13);c.lineTo(259,34);c.lineTo(238,55);c.stroke();
}

export function paintPlatformCases(c,fox){
 for(const [id,paint]of Object.entries({lockers,panorama,stop,luggage,exit})){
  const [u,v,w,h]=caseArt[id];
  c.save();c.beginPath();c.rect(u,v,Math.abs(w),h);c.clip();
  if(w<0){c.translate(u,v+h);c.rotate(-Math.PI/2);}
  else c.translate(u,v);
  paint(c,fox);c.restore();
 }
}

// A small red emergency switch under the public-facing warning plate. Its
// casing stays inside the width of the post, off the tactile strip.
function postSwitch({box,beam,panel,sleeve},z){
 const x=postX(z);
 for(const y of [1.143,1.402])sleeve(x,z,y-.017,y+.017,.162,steel,12);
 box(.234,.338,.087,x,1.27,z-.17,'#6c3225');
 box(.227,.324,.05,x,1.27,z-.206,alert);
 panel(caseArt.stop,.218,.296,x,1.27,z-.234,Math.PI);
 beam([x,1.21,z-.23],[x,1.21,z-.252],.046,'#ed3322',10);
 box(.044,1.68,.035,x,2.264,z-.162,steel);
 for(const y of [1.61,2.367])box(.062,.029,.052,x,y,z-.155,black);
}

function coinLockers({box,panel}){
 const z=lockerZ;
 panel(caseArt.lockers,3.222,1.827,-300.184,.988,z,-Math.PI/2);
 box(.712,.153,3.26,-299.82,.076,z,black);
 box(.751,.052,3.28,-299.82,1.931,z,black);
 for(const side of [-1,1]){
  const end=z+side*1.635;
  box(.724,1.876,.034,-299.818,.99,end,'#343849');
  for(const h of [.532,1.371])panel([1008,576,172,192],.642,.714,-299.82,h,end+side*.02,side<0?Math.PI:0);
 }
 // Fit every steel key to the centre of its painted ring. The small inset
 // is the same 1.5 px border used by the mip-safe frame of the other cases.
 const [, ,w,h]=caseArt.lockers;
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const Z=z+3.222*((i*h/5+73.5-1.5)/(h-3)-.5);
  const y=.988+1.827*(.5-(j*(-w)/3+50-1.5)/(-w-3));
  if((1+j+i*3)%4===0)continue;
  box(.044,.019,.043,-300.202,y,Z,steel);
  box(.018,.083,.03,-300.218,y-.032,Z,'#d94f25');
 }
 box(.063,.361,1.398,-300.12,2.111,z,black);
 panel(caseArt.luggage,1.334,.32,-300.155,2.111,z,-Math.PI/2);
}

export function platformCases(f){
 coinLockers(f);
 postSwitch(f,-179.03);
 // The panoramic print faces the turn toward the exit. The station
 // identifier and barrier arrow occupy the last bays before the gates.
 const {box,panel}=f;
 for(const [art,z,y,w,h]of [
  [caseArt.panorama,-176,1.742,2.994,.921],
  [directionArt(2),-160,1.806,2.87,.478],
  [caseArt.exit,-156.8,1.806,2.198,.524]
 ]){
  const x=wallX(z)-.165;
  box(.067,h+.078,w+.082,x,y,z,'#171e22',wallYaw+Math.PI/2);
  box(.012,h+.042,w+.043,x-.036,y,z,steel,wallYaw+Math.PI/2);
  panel(art,w,h,x-.046,y,z,wallYaw);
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

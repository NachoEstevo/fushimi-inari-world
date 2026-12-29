import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';

// One 512-pixel sheet shared by both platforms. The lower-right white swatch
// carries bare vertex colours, including the red trusses and painted steel.
const tiles={
 kyotoName:[2,2,252,82],naraName:[258,2,252,82],
 kyoto:[2,88,242,51],nara:[248,88,262,51],
 exit:[2,143,508,80],lift:[228,418,120,39],
 one:[434,295,35,49],two:[473,295,35,49],
 tarmac:[2,227,128,126],masonry:[134,227,134,77],
 rib:[134,308,134,45],glass:[272,227,144,64],trestle:[272,295,104,58],grate:[380,295,50,58],
 warning:[2,357,222,58],tactile:[228,357,220,57],guide:[65,419,159,16],
 stripes:[452,447,58,26],call:[420,227,48,64],
 water:[452,357,19,41],tea:[472,357,19,41],coffee:[492,357,18,41],
 citrus:[452,400,19,43],notice:[473,400,37,43],
 arrow:[472,227,36,32],upExit:[352,418,96,39],stair:[472,262,36,29],
 stop:[2,419,29,91],post:[35,419,26,91],line:[65,438,84,72],
 marker:[153,438,71,72],step:[228,461,220,22],stepArrows:[228,486,220,24],paper:[479,491,4,4]
};
export const platformUV=Object.fromEntries(Object.entries(tiles).map(([key,[x,y,w,h]])=>
 [key,[(x+2)/512,1-(y+h-2)/512,(x+w-2)/512,1-(y+2)/512]]));

function printSigns(tile,rect,label){
 const dark='#1f242a',white='#fffef9',yellow='#ffce28',blue='#124783';
 const destinations=[['とうふくじ','Tōfukuji'],['じぇいあーるふじのもり','JR-Fujinomori']];
 for(const [line,east]of [['kyoto',false],['nara',true]]){
  tile(line+'Name',white);
  label('JR',43,19,15,23,blue);rect(226,9,18,18,blue);label('京',235,18,14,15,white);
  label('稲　荷',126,23,30,91,dark);label('いなり   Inari',126,47,13,118,dark);
  rect(0,56,252,26,'#984729');
  for(let side=0;side<2;side++){
   const [jp,en]=destinations[side===+east?1:0],x=side?176:61;
   label(jp,x,63,10,105,white);label(en,x,73,9,102,white);
  }
  label('→',237,68,18,21,white);
  tile(line,white);
  rect(6,6,37,39,dark);label(east?'2':'1',25,26,34,32,white);
  rect(49,10,22,22,'#994a22');label('D',60,21,19,18,white);
  label('奈良線',92,17,11,37,dark);label('Nara Line',92,30,9,37,dark);
  label(east?'宇治・奈良方面':'京都方面',east?187:176,17,19,138,dark);
  label(east?'for Uji, Nara':'for Kyoto',east?187:176,37,14,133,dark);
  tile(east?'two':'one',white);label(east?'2':'1',17.5,25,37,26,dark);
 }
 // These boards have different physical proportions from their packed
 // tiles. Lay out the type on the faces, allowing for the two-pixel trim.
 tile('exit',yellow,300,49);
 label('↓',28,24,40,37,dark);label('出 口',80,16,22,66,dark);label('Exit  출구',80,36,14,67,dark);
 label('伏見稲荷大社',205,16,19,151,dark);label('Fushimi Inari Taisha',205,36,15,163,dark);
 tile('arrow',white);
 for(let i=0;i<11;i++)rect(17-i,5+i,2*i+2,1,dark);
 rect(15,10,6,17,dark);
 tile('upExit',yellow,131,39);label('↑  出口',65.5,19,27,115,dark);
 tile('stair',white);label('↱',18,14,25,26,dark);
 for(let i=0;i<3;i++)rect(4+i*6,22-i*4,6,5+i*4,dark);
 tile('lift',yellow,203,49);label('↑',27,24,38,36,dark);
 label('エレベーター',121,16,21,140,dark);label('Elevator',121,36,17,135,dark);
 tile('call',blue,58,75);label('↕',29,23,33,40,white);
 label('昇降機',29,46,13,49,white);label('Elevator',29,62,11,50,white);
 tile('stop',yellow,17,72);tileVertical('列車に注意',12);
 tile('post',white,17,72);tileVertical('いなり',13);
 function tileVertical(word,size){
  [...word].forEach((s,j)=>label(s,8.5,(j+.5)*64/word.length+4,size,13,dark));
 }
 tile('line','#3a917c');label('乗車位置',42,23,17,74,white);label('↑',42,49,27,55,white);
}

function fixtures(c,tile,rect,label){
 for(const tileName of ['step','stepArrows']){
  tile(tileName,'#cccac2');
  rect(0,1,220,3,'#867762');rect(0,19,220,4,'#adaaa2');
  rect(71,0,3,24,'#434479');rect(74,0,3,24,'#d7a52e');
  if(tileName==='step')continue;
  for(const [x,up]of [[37,true],[112,false],[180,false]]){
   c.fillStyle=up?'#263974':'#db9c2a';c.beginPath();c.arc(x,12,8,0,2*Math.PI);c.fill();
   label(up?'↑':'↓',x,12,16,14,up?'#fff':'#26242a');
  }
 }
 // Each bottle uses its own cell so the same four labels can be read at
 // platform distance without allocating a second sheet for the cabinets.
 for(const [id,ink,drink,word]of [
  ['water','#356695','#afdbea','水'],['tea','#296746','#afd05a','茶'],
  ['coffee','#6c3527','#be6544','珈琲'],['citrus','#c85423','#eca936','橙']
 ]){
  tile(id,'#d8e2df');
  const can=id==='coffee',top=can?12:9;
  if(!can){
   rect(7,6,5,4,drink);rect(6,5,7,3,ink);
   rect(5,9,9,3,drink);
  }
  rect(4,top+2,11,29-top,drink);
  rect(4,16,11,11,ink);rect(5,16,9,1,'#fff4cf');
  label(word,9.5,22,8,10,'#fff');
  rect(5,top+2,1.5,28-top,'#ffffff73');rect(13,top+2,2,28-top,'#1f2f3a47');
  rect(3,31,13,1,'#606d6e');rect(3,34,13,4,'#26343d');rect(5,35,8,2,'#77b9d1');
 }
 tile('notice','#f1f2ea');
 rect(2,2,33,7,'#f9b044');
 for(const y of [12,15,18,24,28,31])rect(5,y,y%2?17:28,1.2,'#536366');
 rect(6,35,21,3,'#ba6233');
}

function finishes(c,tile,rect){
 let seed=191;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 function speckle(){
  // Grain keeps its Normal size when the sheet is painted with more pixels.
  const s=c.canvas.width/512,size=512*s,img=c.getImageData(0,0,size,size),a=img.data;
  for(const name of ['tarmac','masonry','rib','warning','tactile','step','stepArrows']){
   const [x,y,w,h]=tiles[name];
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const d=(random()-.5)*(name==='tarmac'?42:21);
    for(let n=0;n<s*s;n++){const k=4*((j*s+Math.floor(n/s))*size+i*s+n%s);a[k]+=d;a[k+1]+=d;a[k+2]+=d;}
   }
  }
  c.putImageData(img,0,0);
 }
 tile('tarmac','#64645f');
 tile('masonry','#524b42',168,100);
 for(let j=0;j<6;j++){
  let x=-random()*39;
  while(x<168){
   const w=29+random()*22;
   rect(x,1+j*16.5,w-1.1,15.5,'hsl(30,13%,'+(58+random()*17-3*j)+'%)');
   rect(x+1,1+j*16.5,w-3,1,'#ddceb3');x+=w;
  }
 }
 tile('rib','#efefef',168,56);
 for(let i=0;i<168;i+=7){rect(i+1,0,2.5,56,'#cbc8c1');rect(i,0,1,56,'#aaa59e');rect(i+3,0,1,56,'#fffcf6');}
 tile('glass','#84999f',172,84);
 const glass=c.createLinearGradient(0,0,0,84);
 for(const [y,color]of [[0,'#415155'],[.14,'#6d8089'],[.87,'#c4d2d3'],[1,'#acb9b9']])glass.addColorStop(y,color);
 rect(0,0,172,84,glass);rect(6,0,3,84,'#ffffff14');
 tile('trestle','#34383a',110,72);
 for(let y=0;y<72;y++){
  const a=8+y*1.37;
  rect(a,y,7,1,'#717779');rect(101-a,y,8,1,'#555958');
 }
 rect(0,0,110,8,'#757b7a');rect(0,0,110,2,'#c4bfae');
 for(const x of [0,103]){rect(x,0,7,72,'#80878a');rect(x+1,0,1.5,72,'#c8c7bd');}
 tile('grate','#4d5050',58,72);
 for(let i=1;i<58;i+=5)rect(i,0,1.6,72,'#898983');
 for(let i=2;i<72;i+=9)rect(0,i,58,1,'#b2b0aa');
 tile('warning','#838687',222,74);
 for(let i=-2;i<6;i++)for(let j=0;j<74;j++)rect(2+i*54+j*.68,j,17,1,'#dfae62');
 tile('marker','#7b8080');
 for(let i=0;i<43;i++){
  const w=i*.52;
  if(i>17&&i<36){rect(35-w,14+i,8,1,'#fffbef');rect(35+w-8,14+i,8,1,'#fffbef');}
  else rect(35-w,14+i,2*w+1,1,'#fffbef');
 }
 tile('tactile','#ad7333');
 for(let i=0;i<4;i++){
  rect(2+i*54,2,53,49,'#f6c869');rect(2+i*54,50,53,1,'#98682e');
  for(let j=0;j<5;j++)for(let k=0;k<5;k++){
   const x=7+i*54+j*10.7,y=7+k*9.7;
   for(const [o,r,col] of [[1,3,'#a67331'],[0,2.6,'#eab55c'],[-.85,1.75,'#ffe198']]){
    c.fillStyle=col;c.beginPath();c.arc(x,y+o,r,0,2*Math.PI);c.fill();
   }
  }
 }
 tile('guide','#ce9241',220,50);
 for(let i=3;i<50;i+=11){rect(0,i,220,7,'#f2c65e');rect(0,i,220,1,'#ffde95');}
 for(let i=2;i<220;i+=54)rect(i,0,1,50,'#8a5a2a');
 tile('stripes','#cb4339',70,38);
 for(let i=-1;i<6;i++)for(let j=0;j<38;j++)rect(2+i*43+j,j,18,1,'#fffdf5');
 c.restore();speckle();
}

function platformMap(){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas)return null;
 canvas.width=canvas.height=512;
 const c=canvas.getContext?.('2d');if(!c)return null;
 paintPlatform(c);
 const map=new THREE.CanvasTexture(canvas);
 map.name='Inari · enamel, pressed sheet and boarding lanes';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 // The smallest sheet carries the largest hanging signs.
 return sharpPrint(map,paintPlatform,3);
}

function paintPlatform(c){
 const rect=(x,y,w,h,paint)=>{c.fillStyle=paint;c.fillRect(x,y,w,h);};
 const label=(s,x,y,size,max,paint)=>{
  c.font='bold '+size+'px "Hiragino Sans","Yu Gothic",sans-serif';
  c.fillStyle=paint;c.fillText(s,x,y,max);
 };
 function tile(name,color,dx,dy){
  const [x,y,w,h]=tiles[name];
  c.restore();c.save();c.translate(x,y);
  c.beginPath();c.rect(0,0,w,h);c.clip();rect(0,0,w,h,color);
  if(dx)c.scale(w/dx,h/dy);
 }
 rect(0,0,512,512,'#ffffff');
 c.textBaseline='middle';c.textAlign='center';c.save();
 printSigns(tile,rect,label);fixtures(c,tile,rect,label);finishes(c,tile,rect);
}

export function platformMaterial(){
 const material=new THREE.MeshStandardMaterial({
  name:'JR Inari · twin platforms and overbridges',map:platformMap(),
  vertexColors:true,roughness:.8,side:THREE.DoubleSide
 });
 material.userData.glassCells=[{kind:'glass',box:platformUV.glass}];
 return material;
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

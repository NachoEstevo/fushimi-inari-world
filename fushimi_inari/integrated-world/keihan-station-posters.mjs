import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';

// Original passenger information and travel prints. Routes and directions
// refer to the operator's KH34 page and April 2026 station diagram.
// https://www.keihan.co.jp/traffic/station/151/info.html
// https://inari.jp/en/access/
export const KEIHAN_POSTER_CONTENT=Object.freeze(['Keihan line guide','Platform 2 information','Shrine access']);
const cream='#fff7df',ink='#1f383b',teal='#11665a',red='#b43220';
const font='"Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", sans-serif';
// The wall and ramp cases are .878 and .899 wide per metre of height.
// Their shared 512 × 640 prints expand horizontally by about 11%.
const typeWidth=.9;
function type(c,text,x,y,size,color=ink,weight=600,max=458){
 c.save();c.scale(typeWidth,1);
 c.fillStyle=color;c.font=weight+' '+size+'px '+font;
 c.fillText(text,x/typeWidth,y,max/typeWidth);c.restore();
}
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
function disc(c,color,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function mountain(c,top,amplitude,color){
 c.beginPath();c.moveTo(-5,640);
 for(let x=-5;x<=520;x+=5)c.lineTo(x,top+amplitude*(.58*Math.sin(x*.015+top)+.36*Math.cos(x*.041)+.085*Math.cos(x*1.3)));
 c.lineTo(520,640);c.fillStyle=color;c.fill();
}
function trees(c,base,scale,color){
 c.fillStyle=color;
 for(let i=0;i<24;i++){
  const x=i*22,h=scale*(.67+.25*Math.sin(i*.74)+.16*Math.cos(i*2.9));
  c.beginPath();c.moveTo(x,base-h);c.lineTo(x-17,base);c.lineTo(x+17,base);c.fill();
 }
}

function lineGuide(c){
 rect(c,teal,0,0,512,134);
 type(c,'京阪電車 路線案内',30,65,51,cream);
 type(c,'Keihan Main Line',31,111,33,cream);
 rect(c,'#f2efdf',0,134,512,506);
 for(let i=0;i<7;i++)rect(c,i%2?'#e7e8da':'#f7f4ea',0,138+i*63,512,63);
 const stops=[['三条','Sanjo'],['祇園四条','Gion-shijo'],['東福寺','Tofukuji'],['伏見稲荷','Fushimi-inari'],['丹波橋','Tambabashi'],['京橋','Kyobashi'],['淀屋橋','Yodoyabashi']];
 rect(c,'#ecbe88',0,327,512,63);rect(c,teal,58,168,12,385);
 for(const [i,[jp,en]]of stops.entries()){
  const y=168+i*63;
  disc(c,i===3?red:teal,64,y,i===3?19:14);disc(c,cream,64,y,8);
  type(c,jp,104,y+11,34);type(c,en,261,y+10,29,ink,600,232);
 }
 type(c,'主要駅のみ表示  /  Selected stops',33,617,24,teal);
}
function platform(c){
 rect(c,'#f8f4e6',0,0,512,640);
 rect(c,teal,0,0,512,22);rect(c,teal,29,51,96,96);
 c.textAlign='center';type(c,'KH',77,86,31,cream);type(c,'34',77,134,54,cream,700);
 type(c,'伏見稲荷',322,104,78,ink,700,329);type(c,'ふしみいなり',322,151,30);
 type(c,'Fushimi-inari',256,224,62,ink,650);
 rect(c,teal,0,249,512,102);
 type(c,'鳥羽街道',101,292,29,cream);type(c,'Tobakaido',101,327,21,cream);
 type(c,'龍谷大前深草',374,292,29,cream);type(c,'Ryukokudai-mae-fukakusa',374,327,20,cream,600,236);
 disc(c,cream,218,300,24);disc(c,teal,218,300,13);
 rect(c,'#ecdec3',32,373,448,184);
 rect(c,'#224479',32,373,107,184);
 type(c,'2',85,472,85,cream,700);type(c,'のりば',85,521,25,cream);
 c.textAlign='left';type(c,'淀屋橋・中之島線方面',159,427,31,ink,700,302);
 type(c,'Osaka',159,479,42,ink,700);
 type(c,'Yodoyabashi / Nakanoshima',159,524,23,ink,600,306);
 type(c,'京阪電車   KEIHAN',32,612,27,teal,600,241);rect(c,teal,289,595,191,7);
}

// Draw the station's travel poster at the full print resolution in High.
// The nested gates converge on a bright opening. Late sunlight falls at
// an angle across the path, with a pair of lamps on the nearest lintel.
function paintedGate(c,i){
 const k=.703**i;
 c.save();c.translate(256,323);c.scale(k,k);
 c.beginPath();c.moveTo(-159,151);c.lineTo(105,132);c.lineTo(112,139);c.lineTo(-125,152);
 c.fillStyle='#b76037';c.fill();
 for(const s of [-1,1]){
  const x=s*171;
  rect(c,'#862c1e',x-20,-217,40,365);rect(c,'#f25122',x-20,-217,30,365);
  rect(c,'#ffb549',x-20,-217,6,365);
  rect(c,'#95281f',x-20,-158,40,12);rect(c,ink,x-22,103,44,50);
  rect(c,'#417071',x-21,104,7,47);
  rect(c,'#f27a2d',x-31,-204,62,9);
 }
 rect(c,red,-225,-181,450,23);rect(c,'#ff8d36',-225,-181,450,7);
 for(const [y,h,color]of [[-222,29,'#e7461c'],[-238,18,'#142e36'],[-238,4,'#49807c']]){
  c.fillStyle=color;c.beginPath();c.moveTo(-246,y-19);c.quadraticCurveTo(0,y+19,246,y-19);
  c.lineTo(242,y-19+h);c.quadraticCurveTo(0,y+19+h,-242,y-19+h);c.fill();
 }
 rect(c,'#c3341e',-21,-206,42,48);rect(c,'#ffb950',-14,-203,28,38);
 rect(c,ink,-11,-201,22,34);
 for(const y of [-194,-185,-176])rect(c,cream,-5,y,10,4);
 if(i===0)for(const s of [-1,1]){
  const x=s*209;
  rect(c,ink,x-2,-161,4,37);disc(c,'#fcb446',x,-100,24);disc(c,'#fff0a9',x-4,-103,19);
  for(const y of [-117,-110,-86])rect(c,'#e2722b',x-17,y,34,2);
  for(const y of [-127,-79])rect(c,ink,x-13,y,26,7);
 }
 if(i)rect(c,'rgba(255,188,96,'+i*.016+')',-199,-240,398,389);
 c.restore();
}

function shrine(c){
 const sky=c.createLinearGradient(0,0,0,300);
 sky.addColorStop(0,'#3b7881');sky.addColorStop(.51,'#efab73');sky.addColorStop(1,cream);
 rect(c,sky,0,0,512,640);disc(c,cream,324,86,66);
 for(const [x,y,w]of [[66,46,104],[103,39,101],[277,54,138],[243,61,85]])rect(c,'#fff2c48f',x,y,w,5);
 mountain(c,225,35,'#638278');mountain(c,268,51,'#345d59');
 trees(c,362,155,'#25504e');mountain(c,312,31,'#173e3c');
 c.fillStyle='#f8cd85';c.beginPath();c.moveTo(245,322);c.lineTo(267,322);c.lineTo(421,495);c.lineTo(91,495);c.fill();
 for(const s of [-1,1]){
  for(let j=0;j<8;j++){
   const x=s===1?479-j*4:26+j*4;
   rect(c,ink,x,0,6,478);
   for(let i=0;i<11;i++)disc(c,['#204841','#376047','#819154'][i%3],x+41*Math.sin(i*17+j),20+i*31,21+6*Math.cos(i+j));
  }
 }
 disc(c,cream,256,313,18);
 for(let i=6;i>=0;i--)paintedGate(c,i);
 rect(c,cream,0,473,512,167);rect(c,'#da4624',0,473,512,8);
 type(c,'伏見稲荷大社',25,535,50,red,700,310);
 type(c,'Fushimi Inari Taisha',25,578,35,'#10292e',700,375);
 type(c,'東へ 徒歩約5分  /  5 minutes on foot · east',25,620,24,'#10292e',700);
 disc(c,red,448,542,35);type(c,'稲荷',425,550,22,cream,700);
}

export function visitorPosterMaterial(){
 // The bright exit bay catches a nearly head-on reflection at walking
 // height. Use matte stock and keep only the printed glass gradient so
 // the dark ink stays dark in sunlight. The same map lights the case at night.
 const material=new THREE.MeshLambertMaterial({color:'#e3e3df',emissive:'#fff4da',emissiveIntensity:.07});
 material.name='Keihan passenger information atlas';material.userData={label:'Interpretive passenger information',panels:KEIHAN_POSTER_CONTENT};
 if(!globalThis.document?.createElement)return material;
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=640;
 const c=canvas.getContext('2d');if(!c)return material;
 const paintPanels=c=>{for(const [i,paint]of [lineGuide,platform,shrine].entries()){
  c.save();c.translate(i*512,0);c.beginPath();c.rect(0,0,512,640);c.clip();paint(c);
  if(paint===shrine)rect(c,'rgba(14,22,25,.13)',0,0,512,640);
  // Rolled case lip and a subdued strip of light on the protective glass.
  const glass=c.createLinearGradient(0,0,0,640);
  for(const [at,color]of [[0,'#17212677'],[.025,'#16282f12'],[.12,'#fffced14'],[.32,'#fffced00'],[.96,'#17212600'],[1,'#17212653']])glass.addColorStop(at,color);
  rect(c,glass,0,0,512,640);
  c.strokeStyle='#283c45';c.lineWidth=6;c.strokeRect(3,3,506,634);
  c.strokeStyle='#e4e4d7';c.lineWidth=2;c.strokeRect(7,7,498,626);
  c.restore();
 }};
 paintPanels(c);
 material.map=sharpPrint(new THREE.CanvasTexture(canvas),paintPanels);material.map.colorSpace=THREE.SRGBColorSpace;
 material.map.anisotropy=4;material.emissiveMap=material.map;
 return material;
}

export function drawPlatformExit(c){
 c.save();c.scale(c.canvas.width/1110,c.canvas.height/190);
 const black='#241f19';
 rect(c,'#ffd647',0,0,1110,190);
 rect(c,black,32,24,143,142);rect(c,'#ffd647',62,45,68,99);rect(c,black,69,51,54,93);rect(c,'#ffd647',94,94,52,9);
 c.textAlign='center';c.textBaseline='alphabetic';
 c.fillStyle=black;c.font='750 119px '+font;c.fillText('出口',348,137,275);
 c.font='650 116px '+font;c.fillText('Exit',660,136,266);
 c.lineWidth=24;c.lineCap='square';c.strokeStyle=black;
 c.beginPath();c.moveTo(865,95);c.lineTo(1025,95);
 c.moveTo(984,40);c.lineTo(1039,95);c.lineTo(984,150);c.stroke();c.restore();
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

import * as THREE from 'three';
import {templeMaterial} from './kyoto-honganji-light.mjs';

// A local sheet shared by the three museum buildings, aquarium, tram
// platforms and rolling stock. Regenerate only when this district is used.
const blue='#255793',navy='#193b53',cream='#f7f4e6',teal='#21605b',brown='#673e31';
const signs=[
 ['park','梅小路公園','Umekōji Park',teal,cream],
 ['museum','京都鉄道博物館','Kyoto Railway Museum',cream,blue],
 ['aquarium','京都水族館','KYOTO AQUARIUM',cream,'#165792'],
 ['nijo','二  条  驛','NIJŌ',brown,cream],
 ['station','梅小路京都西','Umekōji-Kyōtonishi',cream,blue],
 ['trams','市電ひろば','Streetcar Plaza',teal,cream],
 ['cafe','市電カフェ','SHIDEN CAFÉ',brown,cream],
 ['shop','市電ショップ','SHIDEN SHOP',teal,cream],
 ['green','緑 の 館','Midori no Yakata','#48623d',cream],
 ['steam','SLスチーム号','Steam Train',navy,cream],
 ['gate','入   口','Entrance',blue,cream],
 ['exit','出   口','Exit',navy,cream],
 ['tickets','チケット','Tickets',blue,cream],
 ['display','プロムナード','Promenade',navy,cream],
 ['shichijo','七条入口広場','Shichijō Plaza',teal,cream],
 ['direction','市電ひろば →','Streetcar Plaza',teal,cream],
 ['roundhouse','扇形車庫','Roundhouse',navy,cream],
 ['toMuseum','← 京都鉄道博物館','Kyoto Railway Museum',navy,cream],
 ['tramStop','すざくゆめ広場','Suzaku Yume Square',teal,cream],
 ['lawn','芝生広場','Lawn Square',teal,cream],
 ['express','特  急','LIMITED EXPRESS','#9c432c',cream],
 ['kyoto','京 都 駅 前','Kyoto Station',cream,'#273936'],
 ['kiosk','総合案内所','Information',teal,cream],
 ['coach','スチーム号','UMEKŌJI','#722d22','#ffe4a6']
];
const tiles=['glass','tile','slat','pane','grit','tie','lamp','wood'];
const uv=(x,y,w,h)=>[(x+4)/1024,1-(y+h-4)/512,(x+w-4)/1024,1-(y+4)/512];
export const parkUV={};
for(const [i,[key]] of signs.entries())parkUV[key]=uv(i%3*256,Math.floor(i/3)*64,256,64);
for(const [i,key] of tiles.entries())parkUV[key]=uv(768+i%2*128,Math.floor(i/2)*128,128,128);
parkUV.paper=uv(790,430,20,20);
parkUV.lamp=uv(842,430,20,20);
for(let i=0;i<10;i++)parkUV['digit'+i]=uv(768+i%5*25,384+Math.floor(i/5)*22,25,22);
parkUV.number=uv(768,451,128,49);
parkUV.room=parkUV.paper;

function prints(){
 const sheet=globalThis.document?.createElement?.('canvas');
 if(!sheet?.getContext)return;
 sheet.width=1024;sheet.height=512;
 const c=sheet.getContext('2d');
 if(!c)return;
 const fill=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 fill(0,0,1024,512,'white');
 c.textAlign='center';c.textBaseline='middle';
 for(const [i,[,name,en,bg,ink]] of signs.entries()){
  const x=i%3*256,y=Math.floor(i/3)*64;
  fill(x,y,256,64,bg);
  c.fillStyle=ink;
  c.font='700 30px sans-serif';c.fillText(name,x+128,y+21,234);
  c.font='600 16px sans-serif';c.fillText(en,x+128,y+48,237);
 }
 let seed=3418;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [i,key] of tiles.entries()){
  if(key==='lamp')continue;
  c.save();c.translate(768+i%2*128,Math.floor(i/2)*128);
  if(key==='glass'||key==='pane'){
   const grad=c.createLinearGradient(0,0,0,128);
   grad.addColorStop(0,'#617e8e');grad.addColorStop(.57,'#2d4750');grad.addColorStop(1,'#162933');
   fill(0,0,128,128,grad);
   for(let j=0;j<12;j++){
    const h=12+rand()*44;
    fill(j*11,105-h,11,h,'#1b313b66');
    if(j%5===0)fill(j*11+1,95-h,8,2,'#f2d6a77a');
   }
   c.beginPath();c.moveTo(7,0);c.lineTo(80,0);c.lineTo(23,128);c.lineTo(-4,128);
   c.closePath();c.fillStyle='rgba(192,220,244,.117)';c.fill();
   for(const x of key==='pane'?[2,42,84,124]:[2,124])fill(x,0,3,128,'#29404b');
   if(key==='pane')for(const y of [24,85,121])fill(0,y,128,3,'#253b45');
   fill(0,0,128,6,'#25343a');fill(0,122,128,6,'#303f47');
  }else if(key==='slat'||key==='tile'){
   fill(0,0,128,128,'#eaecef');
   for(let j=3;j<126;j+=12){
    fill(j,0,2,128,'#989fa4');fill(j+2,0,2,128,'white');
    if(key==='tile'){fill(0,j,128,2,'#858e90');fill(0,j+2,128,1,'white');}
   }
  }else if(key==='wood'){
   fill(0,0,128,128,'#d8ba8f');
   for(let j=0;j<184;j++)fill(rand()*118,rand()*127,8+rand()*36,1,j%2?'#91775a6b':'#e3dac582');
   for(let j=3;j<126;j+=15)fill(0,j,128,2,'#493e35');
  }else{
   fill(0,0,128,128,key==='grit'?'#dedbd6':'#80766d');
   for(let j=0;j<4200;j++)fill(rand()*126,rand()*126,1,1,j%3?'#79736e5d':'#f8f6ef84');
   if(key==='tie')for(let j=6;j<126;j+=24){
    fill(18,j,92,9,'#49423d');fill(18,j+1,92,6,'#b6a797');
   }
   else for(let j=0;j<=120;j+=24){
    fill(j+3,0,1,128,'#a69f9a');fill(0,j+3,128,1,'#aaa39f');
    fill(j+4,0,1,128,'#f6f3ea');fill(0,j+4,128,1,'#f6f3ea');
    for(let u=0;u<120;u+=24)for(let d=0;d<3;d++){
     fill(u+7,j+10+d*4,17,1,'#887b682d');
    }
   }
  }
  c.restore();
 }
 fill(768,384,128,44,navy);
 c.font='bold 15px sans-serif';c.fillStyle='#fbf2d7';
 for(let i=0;i<10;i++)c.fillText(i,780.5+i%5*25,396+Math.floor(i/5)*22,14);
 fill(768,451,128,49,'#291d1a');fill(772,455,120,41,'#dca957');fill(774,457,116,37,'#291d1a');
 c.font='700 29px sans-serif';c.fillStyle='#edce8b';c.fillText('C62 26',832,477,107);
 const map=new THREE.CanvasTexture(sheet);
 map.name='Umekōji · exhibition and wayfinding';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export const parkPaint=()=>templeMaterial(prints);

// Use the existing two-channel bounce and accent material. Lighting
// changes affect only its two uniforms, including on the moving train.
export function bakePark(geometry){
 const {position,uv,normal}=geometry.attributes,light=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i),v=uv.getY(i);
  const lamp=u>.82&&u<.86&&v<.22;
  const sign=u<.75;
  const glass=(v>.75&&u<.875||v>.5&&v<.75&&u>.875);
  const wall=Math.abs(normal.getY(i))<.6;
  light[i*2]=lamp?31600:sign?24000:glass?17200:wall?8790:5900;
  light[i*2+1]=lamp?60600:sign?29800:glass?19400:wall?3610:1570;
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(light,2,true));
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

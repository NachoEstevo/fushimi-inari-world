import * as THREE from 'three';

// Painted for this model from the Inari–JR Fujinomori reference. The cab
// glass sits behind the bright rim. Destination and running number are
// illustrative. The atlas is shared by all four cars and both ends.
// https://blog.livedoor.jp/tc381_124/archives/1084218479.html
const W=1280,H=640;
const regions={
  cab:[0,0,336,320],tail:[0,320,336,320],
  door:[336,0,180,320],bay:[516,0,396,320],crew:[912,0,224,320],headlight:[1144,328,56,96],stoplight:[1210,328,56,96],
  short:[336,320,216,320],bogie:[552,320,472,126],fan:[552,446,472,194],
  paper:[1032,328,96,96],label:[1032,438,240,56],vents:[1032,504,240,128]
};
export const naraUV=Object.fromEntries(Object.entries(regions).map(([k,[x,y,w,h]])=>
 [k,[(x+2)/W,1-(y+h-2)/H,(x+w-2)/W,1-(y+2)/H]]));

// Window openings per printed side, in atlas pixels from the cell's left edge.
// The metal around them keeps the print; the panes themselves are real glass.
export const NARA_WINDOWS={top:60,bottom:193,height:320,
 bay:{width:396,holes:[[19,377]]},short:{width:216,holes:[[19,197]]},
 door:{width:180,holes:[[21,79],[101,159]]},crew:{width:224,holes:[[12,75],[109,185]]}};
for(const [key,cell]of Object.entries(NARA_WINDOWS)){
 if(!cell.holes)continue;
 const [x,y]=regions[key],{top,bottom,height}=NARA_WINDOWS;
 const cut=(name,l,r,t,b)=>{naraUV[key+name]=[(x+l+1)/W,1-(y+b-1)/H,(x+r-1)/W,1-(y+t+1)/H];};
 cut('High',1,cell.width-1,1,top);cut('Low',1,cell.width-1,bottom,height-1);
 const posts=[1,...cell.holes.flat(),cell.width-1];
 for(let i=0;i<posts.length;i+=2)cut('Post'+i/2,posts[i],posts[i+1],top,bottom);
}

function fill(c,t,x,y,w,h,r=0){
 c.fillStyle=t;
 if(!r)c.fillRect(x,y,w,h);
 else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
}
function fade(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y);
 for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);
 return g;
}
function text(c,t,x,y,s,ink='#eee5d1'){
 c.font='600 '+s+'px sans-serif';c.fillStyle=ink;c.textAlign='center';c.fillText(t,x,y);
}
function glass(c,x,y,w,h,r=7){
 fill(c,'#303536',x-3,y-3,w+6,h+6,r+3);
 fill(c,'#151f23',x-1,y-1,w+2,h+2,r+1);
 fill(c,fade(c,x,y,x,y+h,'#526472','#839b9a','#283e40'),x+3,y+3,w-6,h-6,r);
 c.save();c.beginPath();c.roundRect(x+4,y+4,w-8,h-8,r);c.clip();
 fill(c,'#1d262c',x+w*.1,y+h*.2,w*.94,h*.6,3);
 fill(c,fade(c,x,y,x,y+h,'#392f29','#999988','#435954','#8f755c'),x+w*.13,y+h*.23,w*.9,h*.52,3);
 for(let i=1;i<=3;i++)fill(c,'#263333',x+w*(i*.29),y,5,h);
 fill(c,'#f8eede',x+w*.18,y+h*.13,w*.54,3);
 for(let i=1;i<5&&w>130;i++){
  const cx=x+w*(i*.195);
  fill(c,'#c9c5b0',cx-1,y+h*.094,2,21);
  c.strokeStyle='#d3d1bd';c.lineWidth=2;
  c.beginPath();c.arc(cx,y+h*.094+26,5,0,Math.PI*2);c.stroke();
 }
 fill(c,'#213035',x-2,y+h*.76,w+6,h*.33);
 fill(c,fade(c,0,y,0,y+h,'#4068802a','#40626a66','#233b499f'),x,y,w,h);
 c.transform(1,0,-.24,1,.24*y,0);
 fill(c,'#bfe8f82f',x+w*.26,y,w*.19,h);fill(c,'#f2ffff11',x+w*.48,y,3,h);
 c.restore();
}
function body(c,w){
 const steel=fade(c,0,0,0,320,'#514e4a','#99948e','#b3b2ab','#d1ccc2','#bab6ac','#757979');
 fill(c,steel,0,0,w,320);
 for(let y=0;y<320;y+=3)fill(c,y%4?'#e6eff114':'#00000013',0,y,w,1);
 for(const [y,h]of [[17,14],[223,34]]){
  fill(c,'#192939',0,y-2,w,h+5);
  fill(c,fade(c,0,y,0,y+h,'#4bc2ef','#238ec4','#1785b8'),0,y,w,h);
  fill(c,'#d4e9df',0,y,w,1);
 }
 for(const y of [7,38,211,219,265,274,283,292,301,310]){
  fill(c,'#25252965',0,y,w,3);fill(c,'#ddd6cb',0,y,w,1);
 }
 fill(c,'#171d20',0,314,w,6);
}

function doorway(c,w){
 body(c,w);
 fill(c,'#171f23',6,47,w-12,269,8);
 for(const x of [11,91]){
  const g=fade(c,x,0,x+78,0,'#706c69','#b6b1a8','#c3bfb6','#b0aaa1','#918e88');
  fill(c,g,x,51,78,258,5);
  glass(c,x+10,68,58,115,6);
  fill(c,'#414545',x+5,190,69,2);
  fill(c,'#6e716e',x+6,296,67,4);
  fill(c,'#d5dbd8',x+12,163,54,10);
  fill(c,x===11?'#e56540':'#217b61',x+21,166,37,4);
 }
 fill(c,'#ffd34d',12,307,w-24,4);fill(c,'#2e302e',88,48,4,265);
}

function saloon(c,w){
 body(c,w);
 glass(c,19,60,w-38,133,8);
 const steel=fade(c,0,134,0,142,'#eef0e8','#888580','#454644');
 fill(c,steel,20,134,w-40,8);
 fill(c,'#223132',w/2-5,59,10,136);
 fill(c,'#b1b3b0',w/2-3,60,5,133);
 fill(c,'#262a2d',19,194,w-38,2);fill(c,'#e9dccb',19,196,w-38,2);
 fill(c,'#ecdfc990',28,171,45,12,1);fill(c,'#2e5648',31,174,39,5);
}

function drivingEnd(c,front){
 body(c,336);
 fill(c,'#161e23',3,0,330,202,19);
 const glass=fade(c,0,0,0,188,'#0d171e','#29363e','#243339','#19242a');
 fill(c,glass,11,3,217,164,15);fill(c,glass,236,3,87,141,12);
 for(const x of [26,112,207,263]){
  fill(c,'#222a2c',x,60,46,88,5);fill(c,'#3e4f57',x+4,64,38,70,4);
 }
 fill(c,'#62798458',12,59,215,55);
 c.save();c.transform(1,0,-.24,1,39,0);
 fill(c,fade(c,0,15,0,144,'#acceca43','#70a7cb12'),76,12,40,145);
 fill(c,'#bbebed22',122,23,6,116);c.restore();fill(c,'#202729',128,120,79,36,6);
 fill(c,'#0d1316',96,12,122,35,4);text(c,'京 都',157,37,23,'#ffad56');
 for(let x=98;x<216;x+=3)fill(c,'#070d1345',x,12,1,33);
 text(c,'1003',50,172,12,'#dde7e6');
 fill(c,'#b7b6a9',12,196,312,6);fill(c,'#247eac',2,205,332,47);
 fill(c,fade(c,0,207,0,248,'#4bb9f1','#138cca','#0a80b7'),2,207,332,41);
 for(const x of [47,289])for(const y of [228,275]){
  const on=(y===228)===front;
  for(const [r,t]of [[16,'#1c252a'],[14,'#a1a39f'],[11,on?(front?'#fff9d5':'#ec4934'):'#261a1c']]){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=t;c.fill();
  }
 }
 fill(c,'#504d43',131,198,74,5);
 fill(c,'#171a1b',0,301,336,19);
}

function plate(c,k,w,h){
 if(k==='cab'||k==='tail')drivingEnd(c,k==='cab');
 if(k==='headlight'||k==='stoplight')fill(c,'#fff',0,0,w,h);
 if(k==='bay'||k==='short')saloon(c,w);
 if(k==='door')doorway(c,w);
 if(k==='crew'){
  body(c,w);glass(c,12,58,63,135,5);
  fill(c,'#1f292a',87,44,119,267,6);fill(c,'#96938f',90,47,113,260,6);
  fill(c,'#2792c4',90,223,113,34);
  glass(c,109,57,76,135);fill(c,'#cfcac3',94,203,16,4);
  text(c,'乗務員室',142,218,10,'#36352d');
 }
 if(k==='bogie'){
  fill(c,'#1c1f20',0,0,w,h);
  fill(c,fade(c,0,10,0,h,'#353635','#24221f','#131819'),0,18,w,h-41,9);
  for(const a of [105,367]){
   fill(c,'#272728',a-28,16,57,85,7);
   for(let j=0;j<6;j++)fill(c,'#626562',a-23,21+j*10,46,5,2);
  }
  for(let x=25;x<w;x+=42){
   fill(c,'#787a74',x,100,6,6,3);fill(c,'#141617',x+1,104,5,2);
  }
  for(const [r,t]of [[37,'#252829'],[28,'#424140'],[20,'#2c2b29'],[10,'#74736e']]){
   fill(c,t,w/2-r,h/2-r,2*r,2*r,r);
  }
 }
 if(k==='fan'||k==='vents'){
  fill(c,'#606467',0,0,w,h);
  fill(c,'#282d2d',6,7,w-12,h-14);
  for(let j=12;j<h-7;j+=6)fill(c,'#636562',8,j,w-16,3);
  for(let j=43;j<w;j+=51)fill(c,'#8a8b82',j,6,3,h-12);
  if(k==='fan')for(const x of [w*.27,w*.73]){
   const y=h/2;
   for(let r=76;r>=9;r-=6){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle='#93948d';c.lineWidth=2;c.stroke();}
  }
 }
 if(k==='paper')fill(c,'#fff',0,0,w,h);
 if(k==='label'){
  fill(c,'#181f23',0,0,w,h);
  text(c,'普通',45,36,24);text(c,'京 都',146,34,30,'#ffb368');
  text(c,'KYOTO',209,34,11,'#ffb368');
 }
}

// Only lit glazing and lamps emit. In particular the common white UV
// swatch for tires, frames and underbody must remain black in this map.
function saloonLight(src){
 const lamp=document.createElement('canvas');lamp.width=W/2;lamp.height=H/2;
 const c=lamp.getContext('2d');if(!c)return null;
 c.scale(.5,.5);
 fill(c,'#000',0,0,W,H);
 for(const [name,[x,y,w,h]]of Object.entries(regions)){
  c.save();c.translate(x,y);
  const copy=(u,v,a,b,alpha=1)=>{
   c.globalAlpha=alpha;c.drawImage(src,x+u,y+v,a,b,u,v,a,b);
  };
  if(name==='door')for(const left of [24,104])copy(left,72,51,106,.85);
  if(name==='bay'||name==='short')copy(22,63,w-44,127,.87);
  if(name==='cab'||name==='tail')copy(97,12,120,36);
  if(name==='label')copy(0,0,w,h);
  if(name==='headlight'||name==='stoplight')fill(c,name==='headlight'?'#fff9d9':'#ff2d14',0,0,w,h);
  c.restore();
 }
 const map=new THREE.CanvasTexture(lamp);map.colorSpace=THREE.SRGBColorSpace;
 map.name='Nara · electric lamps, destination and saloon';return map;
}

export function naraLocalMaterial(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.19,roughness:.38});
 m.name='Nara local · stainless, sky-blue belt and glazing';
 if(!globalThis.document?.createElement)return m;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');if(!c)return m;
 fill(c,'#5b5c5a',0,0,W,H);
 for(const [k,[x,y,w,h]]of Object.entries(regions)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  plate(c,k,w,h);c.restore();
 }
 m.map=new THREE.CanvasTexture(canvas);m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=4;
 m.map.name='Nara · painted local train atlas';
 m.emissiveMap=saloonLight(canvas);
 if(m.emissiveMap){m.emissive.set('#fff3dc');m.emissiveIntensity=1.31;}
 return m;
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

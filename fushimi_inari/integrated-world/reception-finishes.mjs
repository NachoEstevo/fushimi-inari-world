import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';
import {paintReceptionGraphics,amulets} from './reception-lettering.mjs';

const W=1024,H=640;
export const receptionCells=new Map([
 // Match the padded print to each bay. The 2.35 m reception board
 // gets a longer strip by sharing the cedar swatch's row with charms.
 ['goshuin',[0,0,432,96]],['prayers',[432,0,352,92]],['lots',[784,0,240,80]],
 ['catalogue',[0,96,448,128]],['paperCatalogue',[448,96,288,128]],['corridor',[736,96,288,128]],
 ...amulets.map(([id],i)=>[id,[i*72,224,72,128]]),
 ['ofuda',[432,224,56,128]],['stampArrow',[488,224,64,128]],['stampNotice',[552,224,104,128]],
 ['form',[656,224,96,128]],['ema',[752,224,152,128]],['sealBook',[904,224,120,128]],
 ['roof',[0,352,256,144]],['lattice',[256,352,224,144]],['louvers',[480,352,256,144]],['drawers',[736,352,288,144]],
 ['mirror',[0,496,256,144]],['cedar',[256,496,208,74]],['charms',[256,570,208,70]],['stone',[464,496,176,144]],
 ['paper',[640,496,27,144]],['paperLattice',[667,496,69,144]],['stack',[736,496,144,144]],
 ['crest',[880,496,144,84]],['books',[880,580,144,60]]
]);
const bounds=new Map(Array.from(receptionCells,([id,[x,y,w,h]])=>[id,[(x+4)/W,1-(y+h-4)/H,(x+w-4)/W,1-(y+4)/H]]));
export function receptionBounds(id){return bounds.get(id);}

function surface(c,id,w,h){
 const rect=(x,y,a,b,tone)=>{c.fillStyle=tone;c.fillRect(x,y,a,b);};
 rect(0,0,w,h,'#fff8ee');
 if(id==='lattice'){
  rect(0,0,w,h,'#281c14');
  for(let y=0;y<h;y+=18){
   rect(0,y,w,4,'#774729');rect(0,y+4,w,1,'#995f3a');
   for(let x=0;x<w;x+=17)rect(x,y+7,13,10,'#a6826466');
  }
  for(let x=0;x<w;x+=17){rect(x,0,4,h,'#976445');rect(x+1,0,1,h,'#bd8d67');}
 }else if(id==='paperLattice'){
  rect(0,0,w,h,'#e0d5c8');
  for(let x=0;x<w;x+=10)rect(x,0,4,h,'#653921');
  for(let y=0;y<h;y+=15)rect(0,y,w,5,'#542f20');
 }else if(id==='louvers'){
  rect(0,0,w,h,'#14201c');
  for(let x=1;x<w;x+=10){
   rect(x,0,4,h,'#1e4735');rect(x+4,0,2,h,'#2c6245');
  }
 }else if(id==='roof'){
  rect(0,0,w,h,'#625d57');
  for(let y=0;y<h;y+=3){
   rect(0,y,w,1,y%2?'#efe7bf34':'#21150954');
   for(let x=0;x<w;x+=4)rect(x,y+(x%7)*.1,2,1,(x+y)%3?'#4436292f':'#b6b9b33b');
  }
  for(let y=18;y<h;y+=36)rect(0,y,w,1,'#1e110859');
 }else if(id==='cedar'){
  for(let y=1;y<h;y+=2){
   const k=.08+.065*Math.cos(y*11);
   rect(0,y,w,1,'rgba(103,53,17,'+k+')');
   rect((y*37)%w,y,42,1,'#68401b1c');
  }
 }else if(id==='stone'){
  rect(0,0,w,h,'#e8e5df');
  for(let i=0;i<1800;i++)rect(w*(.5+.5*Math.cos(i*1.15)),h*(.5+.5*Math.sin(i*1.63)),2,2,i%3?'#3a342920':'#ffffff40');
 }else if(id==='mirror'){
  const sky=c.createLinearGradient(0,0,0,h);
  for(const [t,color]of [[0,'#351d17'],[.32,'#41352b'],[.63,'#665654'],[1,'#442f29']])sky.addColorStop(t,color);
  rect(0,0,w,h,sky);
  for(let i=0;i<29;i++)rect(i*9,42+6*Math.sin(i*.52),13,42,'#3747377f');
  rect(0,88,w,22,'#c8c7be25');rect(4,54,57,20,'#aa352230');
  for(const x of [6,61,177])rect(x,55,6,44,'#c2361d35');
  for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(34+i*18,h);c.lineTo(140+i*18,0);c.lineTo(156+i*18,0);c.lineTo(50+i*18,h);
   c.fillStyle=i===1?'#fffce20b':'#fffce214';c.fill();
  }
 }else if(id==='drawers'){
  rect(0,0,w,h,'#35241b');
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   const x=i*48,y=j*29;
   rect(x,y,46,26,(i+j)%3?'#865739':'#a26a42');rect(x,y,46,2,'#d69e6358');
   rect(x+12,y+6,22,7,'#e0ceb0');rect(x+17,y+16,12,3,'#31211c');
  }
 }else if(id==='stack'){
  rect(0,0,w,h,'#60402a');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const x=i*29,y=j*29;
   rect(x,y,24,24,(i+j)%3?'#ffe8bf':'#f7d594');rect(x+8,y,6,24,'#d64c35');
   rect(x,y+13,24,1,'#755c40aa');
  }
 }else if(id==='crest'){
  rect(0,0,w,h,'#c13518');c.save();c.scale(1,h/144);
  for(const s of [-1,1])for(let i=0;i<15;i++){
   const a=i*.17-.1;c.save();c.translate(72+s*39*Math.sin(a),76-48*Math.cos(a));c.rotate(-a*s);
   c.beginPath();c.ellipse(0,0,5,10,s*.5,0,Math.PI*2);c.fillStyle='#edc675';c.fill();c.restore();
  }
  rect(67,50,10,68,'#e6b453');c.restore();
 }
 if(id==='paper'||id==='cedar')return;
 const shade=c.createLinearGradient(0,0,0,h);
 for(const [t,color]of [[0,'#1b0a0688'],[.21,'#2a10050a'],[.83,'#2b150508'],[1,'#1809004d']])shade.addColorStop(t,color);
 rect(0,0,w,h,shade);
}

const finishes=new WeakMap();
export function receptionFinishes(owner){
 if(finishes.has(owner))return finishes.get(owner);
 const canvas=typeof document==='undefined'?null:document.createElement('canvas');
 if(canvas){canvas.width=W;canvas.height=H;}
 const c=canvas?.getContext?.('2d'),ready=c?.createLinearGradient&&c?.ellipse&&c?.clip;
 const paintCells=c=>{for(const [id,[x,y,w,h]]of receptionCells){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  if(!paintReceptionGraphics(c,id,w,h))surface(c,id,w,h);
  c.restore();
 }};
 if(ready)paintCells(c);
 const map=ready?new THREE.CanvasTexture(canvas):new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
 map.name='Juyosho brocade, notices and joinery';map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;
 if(ready)sharpPrint(map,paintCells);
 const stock=new THREE.MeshStandardMaterial({map,roughness:.87,vertexColors:true,side:THREE.DoubleSide});
 const indoor=stock.clone();indoor.emissiveMap=map;indoor.emissive.set('#ffce96');
 const setMode=mode=>{indoor.emissiveIntensity=mode==='night'?.39:mode==='gold'?.21:.086;};
 setMode('day');
 const wood=new THREE.MeshStandardMaterial({color:'#c99357',roughness:.84});
 const paper=new THREE.MeshStandardMaterial({color:'#aad399',roughness:.84});
 const result={stock,indoor,setMode,goods:{wood,paper,cloth:stock}};
 finishes.set(owner,result);return result;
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

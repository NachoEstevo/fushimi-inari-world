import * as THREE from 'three';
import {skewerTilt,yataiPlates} from './keihan-yatai-grill.mjs';

// Reuse the blank strip below the menu cards on the existing merchant
// atlas. Keep a white chip for the unprinted parts of the same batch.
const inset=.076,span=1-2*inset;
const cells={
 raw:[514,956,34,66],beef:[550,890,126,132],
 senbei:[678,890,92,132],wafer:[772,890,97,132],paper:[871,890,61,132],
 iron:[934,890,88,73],tray:[934,965,88,57]
};

function griddle(c,{x,z,width,depth,skewers},random){
 const shine=c.createLinearGradient(0,18,110,97);
 shine.addColorStop(0,'#ffe7c8');shine.addColorStop(.37,'#8d7165');
 shine.addColorStop(.83,'#fae9cd');shine.addColorStop(1,'#ada7a1');
 c.fillStyle=shine;c.fillRect(0,0,128,128);
 for(let i=0;i<64;i++){
  c.fillStyle=i%2?'#4f324330':'#ffedc145';
  c.fillRect(random()*68,random()*127,38+random()*50,.45+random());
 }
 // The displayed skewers stay in the same spots on the platter and
 // griddle. Soften the contact directly into the metal under each row.
 for(const [cx,cz]of skewers){
  c.save();c.translate(64,64);c.scale(128*span/width,128*span/depth);
  c.translate(cx-x,cz-z);c.rotate(skewerTilt);c.scale(.091,.041);
  const shade=c.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#361c1ab5');shade.addColorStop(.56,'#41241d89');shade.addColorStop(1,'#39191700');
  c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
 }
}

function marbling(c,raw,random){
 c.fillStyle=raw?'#ffebdc':'#fff1d7';c.fillRect(0,0,128,128);
 for(let i=0;i<(raw?16:48);i++){
  const y=random()*142;
  c.beginPath();c.moveTo(-5,y);
  c.bezierCurveTo(32,y-23*random(),80,y+12*random(),134,y-19*random());
  c.lineWidth=.55+random()*(raw?4:1.6);c.strokeStyle=i%3?'#6d252026':'#fff8dddd';c.stroke();
 }
 if(raw)return;
 for(let j=-1;j<4;j++){
  const y=j*37+25;
  c.beginPath();c.moveTo(-4,y+12);c.bezierCurveTo(32,y-4,55,y+3,133,y-22);
  c.lineWidth=8;c.strokeStyle='#852f192b';c.stroke();
  c.lineWidth=3;c.strokeStyle='#5b190b50';c.stroke();
 }
}

function wrapper(c){
 c.fillStyle='#b9452d';c.fillRect(0,91,128,5);
 for(let x=0;x<141;x+=32){
  for(let j=0;j<5;j++){
   const a=j*2*Math.PI/5;
   c.beginPath();c.ellipse(x+4*Math.sin(a),61+12*Math.cos(a),2,6,0,0,2*Math.PI);c.fill();
  }
 }
}

export function drawFoodFinish(c){
 let seed=0x2b6ab3;
 const random=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296;};
 c.save();c.fillStyle='#fff';c.fillRect(512,890,512,134);
 for(const [tile,[x,y,w,h]]of Object.entries(cells)){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/128,h/128);
  if(yataiPlates[tile])griddle(c,yataiPlates[tile],random);
  if(tile==='beef'||tile==='raw')marbling(c,tile==='raw',random);
  if(tile==='beef'||tile==='senbei'){
   c.fillStyle=tile==='beef'?'#4710085a':'#9a562858';
   for(let i=0;i<410;i++){
    const r=random()**3*1.37+.35;c.fillRect(random()*128,random()*128,r,r*.83);
   }
  }else if(tile==='wafer'){
   for(const sign of [-1,1])for(let j=-8;j<25;j++){
    c.beginPath();c.moveTo(j*8,-1);c.lineTo(j*8+sign*57,129);
    c.lineWidth=1.15;c.strokeStyle='#9b51304e';c.stroke();
   }
   c.fillStyle='#b6754270';
   for(const y of [15,47,52,84,108])c.fillRect(0,y,128,2);
  }else if(tile==='paper')wrapper(c);
  c.restore();
 }
 c.restore();
}

// UVs are prepared once, before batching. Printed food and plain kitchen
// fittings can then be merged into the same opaque mesh.
export function foodUV(g){
 const {uv,normal}=g.attributes,tile=g.userData.foodFinish;
 for(let i=0;i<uv.count;i++){
  if(!tile||tile==='paper'&&Math.abs(normal.getY(i))>.9){
   uv.setXY(i,530/1024,.10);continue;
  }
  const [x,y,w,h]=cells[tile];
  const u=tile==='paper'&&g.type==='CylinderGeometry'?.1+.8*uv.getX(i):unit(uv.getX(i));
  const v=unit(uv.getY(i));
  uv.setXY(i,(x+w*(inset+span*u))/1024,1-(y+h*(inset+span*(1-v)))/1024);
 }
}
const unit=n=>Math.max(0,Math.min(1,n));

// Rear-access pocket at the edge of the case. The dark front screens
// the prepared portion before the cook lifts it clear of the lip.
export function servingCaddy(batch,owner,site){
 const stock=owner.worldToLocal(new THREE.Vector3(...site.stockPosition));
 const x=stock.x,y=stock.y-.04,z=stock.z,cold=site.kind==='soft-serve'||site.kind==='ina';
 const color=cold?'#6a816d':'#57372d',rise=site.kind==='ina'?.061:0;
 const box=(w,h,d,u,v,t,tint)=>batch.box(w,h,d,x+u,y+v,z-t,'color',tint);
 box(.206,.04,.122,0,.02,.035,color);
 box(.206,.22+rise,.014,0,.14+rise/2,.09,color);
 box(.013,.216+rise,.116,-.097,.14+rise/2,.034,color);
 box(.214,.018,.021,0,.246+rise,.09,cold?'#d4c895':'#93523a');
 box(.146,.062,.004,0,.142,.099,cold?'#c7d59d':'#a63426');
 for(const side of [-1,1])box(.011,.011,.004,side*.06,.141,.103,'#f3cc89');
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

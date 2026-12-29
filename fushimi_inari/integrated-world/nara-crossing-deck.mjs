import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';

// Diamond-plate panels at the two tracks, narrow flangeways and corner
// fixings. The shared print also carries the striped mechanism and signs.
export const crossingUV={
 plate:[.012,.262,.738,.988],half:[.756,.262,.996,.988],
 paper:[.012,.012,.09,.225],warning:[.105,.016,.435,.235],
 stop:[.461,.016,.646,.235],stripe:[.68,.016,.986,.235]
};

function paintPanels(c,x,w){
 c.save();c.translate(x,0);
 c.fillStyle='#484442';c.fillRect(0,0,w,384);
 const g=c.createLinearGradient(0,0,w,384);
 for(const [offset,t]of [[0,'#79746f'],[.13,'#a7a39b'],[.5,'#b3aea7'],[.86,'#a49f9a'],[1,'#75716d']])g.addColorStop(offset,t);
 c.fillStyle=g;c.fillRect(3,4,w-6,376);
 c.fillStyle='#c9c5ba';c.fillRect(5,5,w-10,2);c.fillRect(5,5,2,372);
 c.lineCap='round';
 for(let i=15;i<w-10;i+=17)for(let j=14;j<377;j+=17){
  const s=Math.floor((i+j)/17)%2===0?1:-1;
  for(const [off,t]of [[1,'#7a7976'],[-1,'#d2cec7']]){
   c.strokeStyle=t;c.lineWidth=3;c.beginPath();c.moveTo(i-4,j-4*s+off);c.lineTo(i+4,j+4*s+off);c.stroke();
  }
 }
 for(const a of [24,w-24])for(const y of [25,359]){
  for(const [r,t]of [[9,'#5a534c'],[6,'#c1bdb6'],[3,'#5e5d56']]){
   c.beginPath();c.arc(a,y,r,0,Math.PI*2);c.fillStyle=t;c.fill();
  }
 }
 c.restore();
}

export function crossingMaterial(){
 const material=new THREE.MeshStandardMaterial({name:'Inari · road crossing fittings',vertexColors:true,roughness:.55,metalness:.2});
 if(!globalThis.document?.createElement)return material;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return material;
 c.fillStyle='#fff';c.fillRect(0,0,512,512);
 paintPanels(c,0,384);paintPanels(c,384,128);
 c.textAlign='center';c.fillStyle='#bc2b18';c.fillRect(49,387,177,47);
 c.fillStyle='#fff';c.font='bold 36px sans-serif';c.fillText('踏切注意',138,425);
 c.fillStyle='#252924';c.font='bold 20px sans-serif';
 c.fillText('左右確認',138,462);c.fillText('非常ボタン',138,490);
 c.fillStyle='#a62f24';c.fillRect(231,388,104,120);
 c.fillStyle='#fff';c.fillText('STOP',283,421);
 c.beginPath();c.arc(283,462,28,0,Math.PI*2);c.fill();
 c.fillStyle='#b63322';c.fillRect(262,455,42,12);
 c.save();c.beginPath();c.rect(338,386,174,126);c.clip();
 c.fillStyle='#efa92f';c.fillRect(338,386,174,126);
 c.fillStyle='#191d1b';c.transform(1,0,-.68,1,300,0);
 for(let x=262;x<604;x+=79)c.fillRect(x,379,37,141);
 c.restore();
 material.map=new THREE.CanvasTexture(canvas);material.map.colorSpace=THREE.SRGBColorSpace;material.map.anisotropy=4;
 return material;
}

export function buildCrossingDeck(group,spec,profile,material){
 const p=railParts(crossingUV);
 for(const track of spec.tracks){
  const edge=spec.gauge/2;
  for(let i=0;i<12;i++){
   const a=profile(track,-5+10*i/12),b=profile(track,-5+10*(i+1)/12);
   const panel=(lo,hi,h,tint,print='paper')=>{
    p.quad(b(lo,h),b(hi,h),a(hi,h),a(lo,h),tint,print);
   };
   panel(-edge+.116,edge-.116,-.003,'#efece7','plate');
   for(const s of [-1,1]){
    const strip=(u,v,...args)=>s===1?panel(u,v,...args):panel(-v,-u,...args);
    strip(edge-.116,edge-.033,-.006,'#26251f');
    strip(edge-.033,edge+.033,0,'#cbc8bf');
    strip(edge+.033,edge+.075,-.006,'#393531');
    strip(edge+.075,edge+.402,-.003,'#e0dcd6','half');
    // Short rubber toes close the space under the last panel above the bed.
    if(i<3||i>9){
     const l=s>0?edge+.402:-edge-.402;
     const low=-.28;
     const rim=[a(l,-.003),b(l,-.003),b(l,low),a(l,low)];
     if(s<0)rim.reverse();
     p.quad(...rim,'#675f53');
    }
   }
  }
  for(const end of [-1,1]){
   const at=profile(track,end*5),toe=profile(track,end*5.73);
   const low=-.19;
   p.quad(at(end*.936,-.003),at(-end*.936,-.003),toe(-end*.936,-.118),toe(end*.936,-.118),'#635e55');
   p.quad(toe(-end*.936,low),toe(end*.936,low),toe(end*.936,-.118),toe(-end*.936,-.118),'#3f403b');
  }
 }
 const deck=p.flush(group,material,'Inari · flush flangeways and chequer plates');
 deck.castShadow=false;
 return deck;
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

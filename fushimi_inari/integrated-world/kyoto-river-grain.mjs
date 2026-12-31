// Fit dry granite and river aggregate in the two unused unlit corners
// of the civic signs atlas. The last white texel is also the colour of
// all unprinted geometry, so keep a full mip gutter next to it.
export function riverGrain(c,area){
 let seed=904;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 area('ichimatsu','#adb0b3',()=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.fillStyle=(i+j)%2?'#c8c7c4':'#babec0';
   c.fillRect(2+25*i,2+25*j,24.3,24.3);
  }
  grit(104,104);
 });
 function grit(w,h){
  for(let i=0;i<w*h*.31;i++){
   const r=.25+random()**3*1.65;
   c.fillStyle=i%3?'rgba(88,74,61,.16)':'rgba(255,255,254,.52)';
   c.fillRect(random()*(w-2),random()*(h-2),r,r*.89);
  }
 }
 area('grit','#f4f2ef',grit);
 area('masonry','#878478',(w,h)=>{
  c.beginPath();c.rect(0,0,w,h);c.clip();
  for(let i=0;i<5;i++){
   const z=2+i*(h-4)/5;
   for(let j=-1;j<4;j++){
    const q=2+(j+(i%2)*.5)*(w-4)/4,u=q+(w-4)/4,v=z+(h-4)/5;
    const r=1.3+random()*1.8;
    c.fillStyle=['#dbd5cb','#ccc9bd','#cbc7be','#ddd9cf','#e1ded8'][Math.floor(random()*5)];
    c.beginPath();c.moveTo(q+r,z+.52);c.lineTo(u-.85,z+.93);
    c.lineTo(u-.32,v-r);c.lineTo(u-r,v-.27);c.lineTo(q+.36,v-.78);
    c.lineTo(q+.67,z+r);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,244,.46)';c.fillRect(q+r,z+.88,u-q-2*r,1.27);
    c.fillStyle='rgba(67,58,50,.19)';c.fillRect(q+.4,v-1.88,u-q-2,1.44);
   }
  }
  grit(w,h);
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

// Product illustrations stay on the existing merchant sheet. The two
// flared cup labels wrap a half turn, with their text facing the street.
function cupBand(c,tea){
 const band=tea?'#30583e':'#923b26',light='#fff5d4';
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 rect(0,0,70,54,light);
 for(const y of [4,45])rect(0,y,70,4,band);
 rect(0,10,70,2,'#e2ad44');rect(0,41,70,2,'#e2ad44');
 rect(0,14,70,25,band);
 for(const s of [-1,1]){
  const x=35+s*24;
  c.fillStyle='#f2c75e';c.beginPath();
  c.ellipse(x,26,3.3,6,s*.56,0,Math.PI*2);c.fill();
 }
 c.fillStyle=light;c.font='bold 15px "Hiragino Mincho ProN","Yu Mincho",serif';
 c.fillText(tea?'抹茶':'豆乳',35,27,31);
}

// The pastry folds in toward the tip. The green and white highlights
// alternate along the same rising seam, leaving a darker lower edge.
export function coneArt(c,x,y,scale,tea){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const amber='#a9531e',sugar='#ffcd7d';
 c.save();c.beginPath();c.moveTo(-14,0);c.lineTo(0,32);c.lineTo(14,0);c.clip();
 c.fillStyle='#d58034';c.fillRect(-14,0,28,32);
 for(const s of [-1,1])for(let j=-5;j<=5;j++){
  c.beginPath();c.moveTo(j*6,0);c.lineTo(j*6+29*s,32);
  c.lineWidth=2;c.strokeStyle=amber;c.stroke();
  c.lineWidth=1;c.strokeStyle=sugar;c.stroke();
 }
 c.restore();
 c.fillStyle=amber;c.fillRect(-15,-3,30,8);c.fillStyle=sugar;c.fillRect(-15,-3,30,5);
 const shades=tea?['#3b571c','#819f36','#d5e991']:['#935921','#f5cb85','#fffbdf'];
 for(let i=0;i<4;i++){
  const v=-6-i*8,r=18-i*3.4;
  for(let j=0;j<3;j++){
   c.fillStyle=shades[j];c.beginPath();
   c.ellipse(1-j*.8,v+1-j*1.2,r-j*1.22,7-j*1.5,-.125,0,Math.PI*2);c.fill();
  }
 }
 c.beginPath();c.moveTo(-5,-31);c.bezierCurveTo(-4,-36,2,-36,-2,-43);
 c.bezierCurveTo(3,-41,9,-35,5,-31);c.fillStyle=shades[1];c.fill();
 c.restore();
}

export function dessertPrint(c,id){
 if(id!=='matchaSample')return cupBand(c,id==='teaCup');
 c.fillStyle='#fff6df';c.fillRect(0,0,70,108);
 c.fillStyle='#285639';c.fillRect(0,0,70,24);
 c.fillStyle='#ffefbe';c.font='bold 17px "Hiragino Mincho ProN","Yu Mincho",serif';
 c.fillText('抹茶',35,14,45);
 c.fillStyle='#dcad56';c.fillRect(0,25,70,2);c.fillRect(0,103,70,3);
 c.fillStyle='#d2bf9d';c.beginPath();c.ellipse(35,97,13,2.1,0,0,Math.PI*2);c.fill();
 coneArt(c,35,68,.91,true);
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

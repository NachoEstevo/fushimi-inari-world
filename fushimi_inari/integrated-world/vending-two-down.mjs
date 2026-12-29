import {PlaneGeometry} from 'three';

// The 05:50 street view shows dark bodies, cream lettering and a white
// instruction card. Draw a steam-and-beans seal here in the former blank
// fascia cell, without a second texture or a borrowed mascot.
export function drawTwoDown(c){
 const paper='#fff7df',ink='#322a28',warm='#c98642';
 c.save();c.translate(0,512);c.clearRect(0,0,512,256);
 c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
 function circle(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 function stroke(path,color=ink,w=4){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();
  path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 }
 function name(x,y){
  for(const [i,ch]of [...'TWODOWN'].entries()){
   const u=x+i*26+(i>2?8:0),v=y+Math.sin(i*1.76)*3;
   circle(u,v,18,paper);c.fillStyle=ink;c.font='bold 23px sans-serif';c.fillText(ch,u,v+1);
  }
 }
 function arc(x,y,r,step){
  c.font='bold 16px sans-serif';c.fillStyle=paper;
  for(const [i,ch] of [...'ほっとひと息'].entries()){
   c.save();c.translate(x,y);c.rotate((i-2.5)*step);c.fillText(ch,0,-r);c.restore();
  }
 }
 arc(114,128,103,.255);
 circle(114,118,74,paper);circle(114,118,68,ink);circle(114,118,63,paper);
 for(const x of [25,202]){
  c.save();c.translate(x,132);c.rotate(x<35?-.7:.7);c.fillStyle=paper;
  c.beginPath();c.ellipse(0,0,11,18,0,0,Math.PI*2);c.fill();
  stroke([[3,-13],[-2,-4],[1,6],[-2,14]],ink,2);c.restore();
 }
 circle(148,127,20,ink);circle(148,127,14,paper);
 c.fillStyle=ink;c.beginPath();c.arc(110,117,37,0,Math.PI);c.fill();c.fillRect(73,107,74,11);
 stroke([[70,159],[151,159]],ink,5);
 for(const u of [94,110,126]){
  c.strokeStyle=warm;c.lineWidth=5;c.beginPath();c.moveTo(u,98);
  c.bezierCurveTo(u+12,88,u-11,84,u,71);c.stroke();
 }
 name(31,220);
 name(290,115);arc(370,193,128,.224);
 c.fillStyle='#eee9dc';c.fillRect(234,145,272,106);
 for(const [i,label]of ['入金','選択','取出口'].entries()){
  const x=278+i*91;
  c.fillStyle=ink;c.font='bold 15px sans-serif';c.fillText(label,x,230);
  if(i<2)stroke([[x+40,185],[x+45,190],[x+40,195]],warm,3);
  c.strokeStyle=ink;c.lineWidth=3;
  if(!i){c.strokeRect(x-16,184,32,18);circle(x,176,11,ink);c.fillStyle=paper;c.fillText('¥',x,178);}
  if(i===1){for(const u of [-16,0,16])circle(x+u,181,6,u?ink:warm);stroke([[x,204],[x,193]],ink,7);}
  if(i===2){c.strokeRect(x-21,175,42,26);stroke([[x-11,191],[x+9,191]],ink,10);}
 }
 c.fillStyle='#38312f';c.fillRect(234,3,272,41);
 c.fillStyle=paper;c.font='bold 18px sans-serif';c.fillText('お好きな飲みものを',370,24);
 c.restore();
}

export function twoDownLivery(b,region,spec){
 const front=(size,uv,x,y,z)=>{
  const panel=region(new PlaneGeometry(...size),...uv);
  b.put(panel.translate(x,y,z),'print');
 };
 front([.721,.081],[237,519,266,33],-.075,1.747,.455);
 front([.482,.185],[237,660,266,100],-.03,.632,.392);
 front([.446,.156],[259,561,221,91],-.075,.141,.384);
 const side=spec.id==='hommachi_north'?-1:1;
 const seal=region(new PlaneGeometry(.583,.642),4,516,217,242);
 b.put(seal.rotateY(side*Math.PI/2).translate(.522*side,1.266,.002),'print');
 const id=region(new PlaneGeometry(.131,.06),201,931,133,86);
 b.put(id.rotateY(side*Math.PI/2).translate(.522*side,.364,.16),'print');
 b.box(.055,.19,.013,-.477,1.204,.488,'color',side>0?'#854236':'#315673');
 b.box(.032,.112,.013,-.477,1.204,.496,'color','#f2d794');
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

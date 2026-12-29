import {paintPlatformCases} from './keihan-platform-cases.mjs';
import {paintGateFront} from './keihan-fare-gate-front.mjs';
import {paintBoardingMarks} from './keihan-boarding.mjs';

// White foxes, dark slats and vermilion frames are documented in Keihan's
// 2017 renewal, and in the later photographs of the platform and east exit.
// All drawings here are original. Keep one shared 1536 × 768 station atlas.
const white='#fff3dc',green='#154638',red='#ae2f1f',black='#182327';
const rect=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function fox(c,x,y,scale,mirror=false){
 c.save();c.translate(x,y);c.scale(mirror?-scale:scale,scale);
 c.lineCap='round';c.strokeStyle=black;c.fillStyle=white;c.lineWidth=3;
 c.beginPath();
 c.moveTo(60,129);c.bezierCurveTo(12,148,-5,95,17,54);c.lineTo(29,24);
 c.lineTo(36,57);c.bezierCurveTo(43,81,9,90,45,112);
 c.bezierCurveTo(36,75,72,76,66,37);c.lineTo(62,8);c.lineTo(73,19);c.lineTo(82,5);
 c.lineTo(85,22);c.lineTo(112,38);c.lineTo(87,46);c.lineTo(89,77);c.lineTo(101,130);
 c.lineTo(60,129);c.closePath();c.fill();c.stroke();
 c.beginPath();c.moveTo(59,129);c.quadraticCurveTo(76,125,68,106);c.moveTo(78,91);c.lineTo(92,129);
 c.moveTo(84,29);c.lineTo(90,32);c.moveTo(25,55);c.lineTo(33,59);c.stroke();
 c.fillStyle=red;c.beginPath();c.moveTo(64,52);c.lineTo(88,51);c.lineTo(98,69);c.lineTo(81,74);c.closePath();c.fill();
 c.restore();
}
export function curledFox(c,x,y,scale,sign){
 c.save();c.translate(x,y);c.scale(sign*scale,scale);
 const paper='#f3f2ec',ink='#364058';
 c.fillStyle=paper;c.beginPath();
 c.moveTo(63,30);c.bezierCurveTo(30,-25,-31,29,-10,81);
 c.bezierCurveTo(12,138,82,71,109,105);c.bezierCurveTo(118,59,68,59,35,75);
 c.bezierCurveTo(8,88,7,26,39,46);c.closePath();c.fill();
 c.beginPath();c.moveTo(35,18);c.lineTo(47,32);c.lineTo(59,32);c.lineTo(72,18);
 c.lineTo(69,48);c.quadraticCurveTo(60,51,54,69);c.quadraticCurveTo(49,52,37,48);c.closePath();
 c.fill();c.lineWidth=.9;c.strokeStyle=ink;c.stroke();
 for(const px of [46,60])rect(c,ink,px,43,2.6,4);
 c.restore();
}

// The KH34 enamel plates occupy the end of the ceiling swatch. The narrow
// face is set vertically so the kanji retain square proportions on a post.
export const ceilingPanel=[1180,576,80,192],postPlate=[1262,576,44,192];
function canopyArt(c){
 c.save();c.translate(1180,0);
 const steel=c.createLinearGradient(0,0,80,0);
 for(const [p,tint]of [[0,'#697379'],[.25,'#758086'],[.59,'#5d686e'],[1,'#4b5b61']])steel.addColorStop(p,tint);
 rect(c,steel,0,0,80,192);
 for(let x=2;x<80;x+=8){
  rect(c,'#354449',x,0,1,192);rect(c,'#aebabe',x+1,0,1,192);
 }
 for(let y=0;y<192;y+=24){
  rect(c,'#314044',0,y,80,2);rect(c,'#8f9b9c',0,y+2,80,1);
  rect(c,'#35434644',0,y+3,80,2);
  for(let x=3;x<80;x+=8)rect(c,'#24343a',x,y+4,1,2);
 }
 c.translate(82,0);
 rect(c,green,0,0,44,192);rect(c,'#fffcf0',3,3,38,178);
 c.fillStyle=green;c.beginPath();c.arc(22,23,17,0,Math.PI*2);c.fill();
 c.fillStyle='#fffdee';c.textAlign='center';c.textBaseline='middle';
 c.font='bold 11px sans-serif';c.fillText('KH',22,16);
 c.font='bold 19px sans-serif';c.fillText('34',22,30);
 c.fillStyle=black;c.font='bold 29px "Hiragino Kaku Gothic ProN",sans-serif';
 for(const [i,glyph]of [...'伏見稲荷'].entries())c.fillText(glyph,22,58+32*i,32);
 rect(c,'#df6b31',3,175,38,6);
 for(const x of [8,36])rect(c,'#8b8982',x,171,2,2);
 c.restore();
}

export function paintStationArt(c){
 paintPlatformCases(c,curledFox);
 c.save();c.translate(0,576);
 // Suspended transom, discrete fox motifs, rolled metal ceiling and wall.
 rect(c,green,0,0,816,192);
 for(let x=0;x<816;x+=21){rect(c,'#071f23',x,0,11,192);rect(c,'#417466',x+11,0,2,192);}
 rect(c,red,0,0,816,10);rect(c,red,0,182,816,10);
 rect(c,red,174,30,468,132);rect(c,white,180,38,456,116);
 fox(c,10,15,1.19);fox(c,805,15,1.19,true);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=black;c.font='bold 71px "Hiragino Mincho ProN",serif';
 c.fillText('伏見稲荷',408,96,421);
 rect(c,green,816,0,192,192);fox(c,843,12,1.24);
 rect(c,'#343849',1008,0,172,192);curledFox(c,1036,24,1.24,1);
 canopyArt(c);
 paintBoardingMarks(c);
 paintGateFront(c);
 c.restore();
}

export function drawStationTransom(c){
 const w=c.canvas.width,h=c.canvas.height;
 rect(c,green,0,0,w,h);
 for(let x=12;x<w;x+=32){rect(c,'#071d20',x,0,16,h);rect(c,'#3a6b5c',x+16,0,2,h);}
 rect(c,red,0,0,w,9);rect(c,red,0,h-9,w,9);
 rect(c,red,w*.194,h*.109,w*.612,h*.782);rect(c,white,w*.201,h*.14,w*.598,h*.72);
 fox(c,w*.042,h*.076,h/158);fox(c,w*.958,h*.076,h/158,true);
 c.textBaseline='middle';c.textAlign='center';c.fillStyle=black;
 c.font='bold '+h*.42+'px "Hiragino Mincho ProN",serif';c.fillText('ふしみいなり',w/2,h*.411,w*.54);
 c.fillStyle=green;c.font='bold '+h*.184+'px sans-serif';c.fillText('Fushimi-inari',w/2,h*.738);
}

export function drawStationFascia(c,w=c.canvas.width,h=c.canvas.height,background='#34414d'){
 rect(c,background,0,0,w,h);
 c.save();c.fillStyle='#f3f2e8';c.textAlign='left';c.textBaseline='alphabetic';
 c.shadowColor='#162531';c.shadowBlur=h*.029;c.shadowOffsetY=h*.028;
 c.font='bold '+h*.426+'px sans-serif';c.fillText('京阪電車  伏見稲荷駅',w*.278,h*.506,w*.687);
 c.font=h*.236+'px sans-serif';c.fillText('Keihan Railway  Fushimi-inari Station',w*.282,h*.84,w*.673);
 c.font='bold '+h*.28+'px sans-serif';c.fillText('KEIHAN',w*.066,h*.584,w*.183);
 for(const s of [-1,1]){
  c.fillStyle=s<0?'#ff7135':'#84dcd7';c.beginPath();
  c.moveTo(w*.022,h*(.464+s*.027));c.lineTo(w*.022,h*(.464+s*.238));c.lineTo(w*.055,h*(.464+s*.11));c.fill();
 }
 c.restore();
}

// Closed kiosk at the east entrance, with its own nameplate under the fascia.
export function drawStationShutter(c){
 const w=c.canvas.width,h=c.canvas.height,ink='#493530';
 rect(c,'#956a44',0,0,w,h);rect(c,'#ecdbbd',11,10,w-22,h-20);
 c.fillStyle=ink;c.textAlign='left';c.textBaseline='alphabetic';
 c.font='86px serif';c.fillText('SENBONINARI',w*.054,110,w*.374);
 rect(c,ink,w*.054,124,w*.374,3);
 c.font='23px sans-serif';c.fillText('K  Y  O  T  O',w*.194,155,w*.16);
 c.font='bold 81px serif';c.fillText('千本いなり',w*.635,128,w*.314);
 c.save();c.translate(w*.527,h*.5);c.rotate(-.08);c.strokeStyle=ink;c.lineWidth=7;
 for(const x of [-50,0,50]){
  c.beginPath();c.moveTo(x-31,5);c.lineTo(x-21,-23);c.quadraticCurveTo(x,-36,x+22,-19);
  c.lineTo(x+27,14);c.quadraticCurveTo(x+27,33,x-19,25);c.closePath();c.stroke();
 }
 c.restore();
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

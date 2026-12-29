import * as THREE from 'three';

// Original signs drawn for the props at the Hommachi entrance. White paint
// and black type sit inside the same three-pixel gutter as the solid swatch.
const printWidth=832;
const plates={
 speed:[768,0,64,64],noParking:[768,64,64,64],school:[768,128,64,64],
 slow0:[768,192,64,80],slow1:[768,272,64,80],slow2:[768,352,64,80],slow3:[768,432,64,80],
 visitors:[0,0,152,368],stop:[152,0,128,368],timber:[280,0,168,172],
 glass:[280,172,168,130],paper:[448,48,32,16],park:[448,64,64,96],
 rail:[448,0,64,48],lamp:[480,48,32,16],prohib:[448,160,64,64],metal:[448,224,64,80],roof:[280,304,232,64],
 npc:[512,0,112,240],entry:[512,240,120,176],tariff:[0,368,304,144],
 instructions:[632,148,136,112],keypad:[632,260,136,152],
 cover:[624,0,144,148],grate:[304,368,96,144],ochre:[400,368,112,144],blocks:[512,416,88,68],reflector:[512,484,88,28],
 halt:[600,416,94,96],crosswalk:[694,416,74,66],avenue:[694,482,74,30],
 stop1:[152,245,128,122],stop2:[152,123,128,122],stop3:[152,1,128,122]
};
export const lotUV=Object.fromEntries(Object.entries(plates).map(([id,[x,y,w,h]])=>
 [id,[(x+3)/printWidth,1-(y+h-3)/512,(x+w-3)/printWidth,1-(y+3)/512]]));

// Hommachi roadside typography follows the photographed arrangement. The
// tariff is period scenery. It is not used by the guide or any interaction.
function hommachi(c,fill){
 const black='#281e21',red='#bf2728',paper='#fffdf3',green='#285f4a';
 function words(x,y,size,text,w,ink=black){
  c.font='800 '+size+'px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(text,x,y,w);
 }
 fill(512,0,112,240,'#dee1df');
 fill(520,6,96,219,paper);
 words(568,42,41,'NPC',89);
 fill(520,103,96,62,black);
 for(let j=0;j<7;j++)for(let i=0;i<20;i++){
  const r=.35+j*.298;
  fill(522+i*4.8-r,76+j*4.3-r,r*2,r*2,black);
 }
 words(568,125,38,'24H',88,paper);
 words(568,153,12,'日本パーキング',90,paper);
 fill(536,171,64,56,'#aba69e');fill(539,174,58,50,'#1a1916');
 words(568,201,43,'空',44,'#d46a48');
 for(let i=541;i<596;i+=3)fill(i,174,1,50,'#362f2b');
 for(let i=175;i<223;i+=3)fill(539,i,57,1,'#312725');

 // Enamel pavement sign, with an arrow aimed into this parcel.
 fill(512,240,120,176,'#ffe591');fill(521,251,102,155,paper);
 words(572,277,18,'伏見稲荷大社',91);
 words(572,302,22,'最も近い！',94);
 fill(531,327,50,16,red);
 c.beginPath();c.moveTo(577,314);c.lineTo(612,335);c.lineTo(577,356);c.closePath();c.fill();
 words(557,382,26,'12台',58,red);
 fill(591,366,25,27,'#215490');words(603,381,25,'P',21,paper);

 fill(0,368,304,144,'#a8adae');fill(6,374,292,132,green);fill(9,377,286,126,paper);
 for(const x of [16,156])fill(x,398,132,16,green);
 for(const [x,title,price]of [[82,'月〜金','1,000'],[222,'土・日・祝','2,000']]){
  words(x,389,15,title,102);
  words(x,406,12,'当日最大',120,paper);
  words(x-9,428,27,price,91);
  words(x+43,431,14,'円',16);
 }
 fill(11,442,282,4,red);fill(12,450,32,28,green);
 words(28,465,13,'全日',26,paper);
 words(158,465,24,'200円／15分',178);
 fill(11,482,283,4,green);
 words(154,494,12,'ＮＰＣ２４Ｈ　伏見稲荷大社前パーキング',271,green);

 // Number pad, balance window and the instruction panel of the pay meter.
 fill(632,148,136,112,'#eceae0');
 words(700,165,15,'駐車料金の精算',117,green);fill(642,178,116,2,green);
 for(const [i,text]of ['駐車番号を入力','番号を確認','料金を精算'].entries()){
  fill(646,188+i*22,16,16,black);words(654,197+i*22,12,String(i+1),14,paper);
  words(713,196+i*22,12,text,92);
 }
 fill(632,260,136,152,'#444546');fill(640,267,120,42,'#131e22');
 words(700,281,16,'駐車番号',105,'#a8ee94');words(702,299,14,'― ―',104,'#a8ee94');
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const x=641+i*29,y=315+j*23;
  fill(x,y,26,20,'#d7d5c6');words(x+13,y+10,17,'123456789消0確'[i+j*3],20);
 }
 fill(729,315,29,40,'#d2b541');fill(729,358,29,46,'#c1e2b7');
 words(744,335,12,'精算',27);words(744,382,12,'領収',27);
}

function streetPrint(c,fill){
 // Concentric iron casting. Clip the entire plate to leave asphalt at the corners.
 c.clearRect(624,0,144,148);
 c.save();c.translate(696,74);
 const ring=(r,w,col)=>{
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
 };
 ring(33,66,'#454d4f');
 ring(64,3,'#24282a');ring(60,2,'#72777a');ring(57,3,'#191e21');ring(18,2,'#84847c');
 for(let j=0;j<24;j++){
  c.rotate(Math.PI/12);
  for(const d of [22,35,47]){
   fill(d,-1,8,3,'#898980');fill(d,2,8,2,'#141d21');
  }
  fill(13,-1,2,2,'#b6aea2');
 }
 c.restore();
 fill(304,368,96,144,'#8e9494');
 fill(310,374,84,131,'#353c40');
 for(let j=0;j<15;j++){
  fill(313,378+j*8.5,78,4,'#90908b');
  fill(313,378+j*8.5,78,1.6,'#c0bcb1');
 }
 for(let x=317;x<390;x+=17)fill(x,377,3,126,'#73736f');
 fill(400,368,112,144,'#c0a689');
 let seed=31552;
 for(let k=0;k<7400;k++){
  seed=Math.imul(seed,16807)>>>0;
  const x=400+(seed%110),y=368+((seed>>>9)%142),u=.63+(seed>>>22)/720;
  fill(x,y,u,.896*u,seed&65536?'#93785c':'#e9d7c4');
 }
 fill(512,416,88,68,'#bebbb1');
 for(let j=0;j<11;j++){
  fill(512,416+6*j,88,1,'#605f59');
  fill(512,417+6*j,88,1,'#e6e3db');
  for(let i=0;i<4;i++)fill(514+(j%2)*11+21*i,418+6*j,1,4,'#7e7b73');
 }
 // The inset reflector shares the chamfer plane on all 216 wheel stops.
 fill(512,484,88,28,'#b6b3aa');fill(540,492,32,10,'#645d4c');
 fill(541,492,30,9,'#efd267');fill(541,492,30,2,'#fff3aa');
}

// Reuse the rotated stop lettering at road scale, one glyph per quad.
// The adjacent metal signs share the remaining strip of the original sheet.
function junction(c,fill){
 c.clearRect(600,416,168,96);
 const poly=(color,points)=>{
  c.fillStyle=color;c.beginPath();
  for(const [x,y]of points)c.lineTo(x,y);
  c.closePath();c.fill();
 };
 const paper='#fffff3',blue='#175392',red='#c82331';
 const letters=(x,y,size,width,word,ink=paper)=>{
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font='800 '+size+'px "Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';
  c.fillText(word,x,y,width);
 };
 poly('#aea99d',[[603,423],[691,423],[647,505]]);
 poly(paper,[[605,424],[689,424],[647,502]]);
 poly(red,[[608,426],[686,426],[647,498]]);
 letters(647,442,17,53,'止まれ');letters(647,459,13,37,'STOP');
 poly(blue,[[699,429],[724,420],[738,420],[763,429],[763,478],[699,478]]);
 poly(paper,[[701,430],[725,422],[737,422],[761,430],[761,476],[701,476]]);
 poly(blue,[[703,432],[726,424],[736,424],[759,432],[759,474],[703,474]]);
 poly(paper,[[731,428],[707,471],[755,471]]);
 // Walker in profile and a zebra crossing.
 c.fillStyle=blue;c.beginPath();c.arc(732,443,3.7,0,Math.PI*2);c.fill();
 poly(blue,[[727,447],[733,447],[738,454],[742,455],[741,458],[736,456],[734,454],[736,460],
  [741,465],[736,465],[730,459],[726,465],[722,465],[728,455],[729,451],[723,456],[721,454]]);
 for(const x of [714,721,728,735,742])fill(x,467,6,2,blue);
 fill(694,482,74,30,blue);fill(698,486,66,22,paper);
 letters(731,497,15,57,'本町通',blue);
 const dot=(x,y,r,ink)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();};
 dot(800,32,27,red);dot(800,32,22,paper);letters(800,34,28,36,'30',blue);
 dot(800,96,27,red);dot(800,96,21,blue);
 poly(red,[[782,82],[785,78],[818,111],[814,115]]);
 poly('#302e2c',[[800,133],[827,160],[800,187],[773,160]]);
 poly('#ecb542',[[800,135],[825,160],[800,185],[775,160]]);
 const ink='#32302b';
 dot(793,151,3.65,ink);dot(808,154,3.12,ink);
 poly(ink,[[790,155],[796,155],[801,161],[806,157],[812,157],[815,164],[812,163],[813,171],[808,166],[804,173],
  [802,171],[806,162],[801,164],[796,161],[799,175],[795,175],[792,165],[786,172],[784,170],[790,162],[785,164]]);
 // The paint is read from the station towards the crossing. Wear lives
 // in alpha so the asphalt itself shows through the broken strokes.
 for(const [i,letter]of [...'速度注意'].entries()){
  const y=233+i*80;
  c.save();c.translate(800,y);c.scale(1,1.28);
  letters(0,1,51,53,letter,'#f7f2e6');c.restore();
  for(let j=0;j<94;j++)c.clearRect(774+j*29%51,y-33+j*23%64,.7+j%3,.75);
 }
}

function lotPrint(){
 if(!globalThis.document?.createElementNS)return null;
 const canvas=document.createElement('canvas');
 canvas.width=printWidth;canvas.height=512;
 const c=canvas.getContext('2d');
 const fill=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h);};
 const type=(x,y,size,value,ink)=>{
  c.font='bold '+size+'px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
  c.fillText(value,x,y,size);
 };
 const vertical=(value,x,y,size,step,ink)=>Array.from(value).forEach((v,i)=>type(x,y+i*step,size,v,ink));
 const black='#182a2c',red='#d72a24',paper='#fffaf1';
 fill(0,0,512,368,'#fff');
 c.clearRect(448,0,64,48);
 for(let x=451;x<510;x+=5){
  fill(x,0,1.8,48,'#242722');
  fill(x,0,.6,48,'#57605a');
 }
 for(const y of [4,40])fill(448,y,64,3,'#303633');
 fill(0,0,152,368,'#dedfd9');fill(5,5,142,358,paper);
 fill(43,6,66,356,red);
 vertical('参拝以外の',92,40,23,30,paper);
 vertical('駐車はできません',60,124,24,30,paper);
 vertical('稲荷大社境内駐車場は参拝者専用です',126,28,18,19,black);
 vertical('伏見稲荷大社',25,177,22,30,black);
 c.clearRect(152,0,128,368);
 c.save();c.translate(152,368);c.rotate(-Math.PI/2);
 Array.from('止まれ').forEach((letter,i)=>type(62+i*122,64,104,letter,'#f4f1e4'));
 c.restore();
 fill(448,64,64,96,'#fcf7e6');
 fill(452,68,56,60,'#315790');type(480,99,49,'P','#fafbf6');
 type(480,142,27,'←','#233962');
 c.clearRect(448,160,64,64);
 c.beginPath();c.arc(480,192,28,0,Math.PI*2);
 c.fillStyle=red;c.fill();fill(458,187,44,10,paper);
 const verticalGrain=(x,y,w,h,spacing,opacity)=>{
  for(let u=0;u<w;u+=spacing){
   fill(x+u,y,1,h,'rgba(25,15,12,'+opacity+')');
   fill(x+u+1,y,1,h,'rgba(255,249,240,'+opacity*.69+')');
  }
 };
 fill(280,0,168,172,'#986349');
 verticalGrain(280,0,168,172,24,.78);
 for(let j=1;j<152;j++){
  const u=280+(153*j%167);
  fill(u,0,1,131+Math.sin(11*j)*41,'rgba(46,10,4,'+(.101+.094*Math.sin(j))+')');
 }
 const grad=c.createLinearGradient(280,174,360,296);
 for(const [q,m]of [[0,'#8dada1'],[.51,'#55736f'],[.516,'#2e4643'],[1,'#152522']])grad.addColorStop(q,m);
 fill(280,172,168,130,grad);
 fill(448,224,64,80,'#a1a5a0');
 verticalGrain(448,224,64,80,5,.72);
 fill(280,304,232,64,'#566469');
 verticalGrain(280,304,232,64,14,.48);
 for(let i=0;i<4;i++)fill(280,305+i*17,232,2,'#344648');
 hommachi(c,fill);streetPrint(c,fill);junction(c,fill);
 const map=new THREE.CanvasTexture(canvas);
 map.name='Inari · parking notice, glass and dark cedar';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

// Retain glyphs when the light comes on. Sampling the printed artwork
// through the illuminated regions keeps dark ink and unlit pixels black.
function backlight(image){
 if(!image)return null;
 const c=document.createElement('canvas');
 c.width=printWidth/2;c.height=256;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);
 ctx.scale(.5,.5);
 ctx.fillStyle='#ffdfaf';ctx.fillRect(480,48,32,16);
 const patch=(x,y,w,h,power)=>{
  ctx.globalAlpha=power;
  ctx.drawImage(image,x,y,w,h,x,y,w,h);
 };
 patch(516,4,104,228,.537);
 patch(8,376,288,128,.405);
 patch(640,268,120,40,.773);
 patch(536,172,64,56,1);
 ctx.globalCompositeOperation='lighter';
 patch(536,172,64,56,.72);
 // Light the interior of the guard booth without relighting its woodwork.
 patch(283,175,162,123,.54);
 const light=new THREE.CanvasTexture(c);
 light.name='Inari · illuminated street plates';
 light.colorSpace=THREE.SRGBColorSpace;
 return light;
}

export function lotFinish(){
 const map=lotPrint();
 const material=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.86,alphaTest:.42,
  side:THREE.DoubleSide,emissiveMap:backlight(map?.image),emissive:map?'#fff':'#000',emissiveIntensity:1});
 material.userData.glassCells=[{kind:'glass',box:lotUV.glass}];
 return material;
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

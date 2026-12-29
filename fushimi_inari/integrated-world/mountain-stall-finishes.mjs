import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';
import {paintCounter} from './counter-print.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {shopTypeface} from './trail-shop-signs.mjs';

const width=1024,height=768;
const tiles={
 broth:[375,602,54,52],porcelain:[375,654,54,22],gift:[243,598,43,31],foxFigure:[243,631,43,45],
 paper:[0,0,32,32],brocade:[0,34,34,90],timber:[36,0,220,123],tatami:[0,127,256,129],
 boards:[258,0,236,256],glass:[496,0,264,144],bamboo:[496,146,264,110],
 case:[762,0,262,256],
 arakiStone:[0,258,91,418],memorial:[93,258,25,250],plain:[120,258,28,21],crest:[150,258,84,79],
 fudo:[150,339,40,169],toyokawa:[192,339,42,169],
 matsuo:[120,281,28,55],jizo:[120,338,28,55],fox:[120,395,28,55],princess:[120,452,28,55],
 mitama:[236,258,72,250],tea:[310,258,90,250],mochi:[402,258,64,250],dango:[468,258,64,250],
 ganriki:[534,258,37,151],tamahime:[573,258,37,151],byakko:[612,258,37,151],kuchiire:[651,258,37,151],
 mainichi:[534,411,37,97],copper:[573,411,68,46],ashlar:[573,459,68,49],sideLantern:[643,411,45,97],
 clock:[690,258,162,246],stock:[854,258,170,146],open:[854,405,170,100],
 stripe:[93,510,193,38],lantern:[93,550,193,46],mitamaWide:[93,598,86,78],dedication:[181,598,61,78],
 courtSeal:[376,510,52,90],okumura:[0,678,428,90],torii:[288,510,86,166],
 menu:[431,510,284,258],lattice:[718,510,172,112],kirin:[893,510,62,258],
 cat:[718,624,60,49],tabby:[780,624,60,49],araki:[842,624,48,144],
 guide:[718,675,85,93],votive:[805,675,35,93],
 label:[957,510,67,130],stop:[957,642,67,126],
};

export function mountainDisplay(origin,normal,floor){
 return merchantDisplay(origin,normal,floor,key=>{
  const [x,y,w,h]=tiles[key==='board'?'timber':key];
  return [(x+2)/width,1-(y+h-2)/height,(x+w-2)/width,1-(y+2)/height];
 });
}

function paint(c){
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 const shade=(x,y,u,v,...colors)=>{
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 };
 const oval=(x,y,rx,ry,t)=>{
  c.fillStyle=t;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill();
 };
 const print=(text,x,y,size,t,scale=1,pitch=0)=>{
  c.save();c.translate(x,y);c.scale(scale,1);
  c.fillStyle=t;c.font='bold '+size+'px '+shopTypeface;
  if(pitch)[...text].forEach((glyph,i)=>c.fillText(glyph,0,i*pitch));
  else c.fillText(text,0,0);
  c.restore();
 };
 const vertical=(text,x,y,size,t,scale=1,pitch=size)=>print(text,x,y,size,t,scale,pitch);
 c.textAlign='center';c.textBaseline='middle';
 for(const [key,[x,y,w,h]] of Object.entries(tiles)){
  // Match the ink to the surface in metres, accounting for the two-pixel
  // inset on every edge. One texel is seldom square on these tall strips.
  const fit=aspect=>(w-4)/(h-4)/aspect;
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();rect(0,0,w,h,'#fff');
  if(key==='gift'||key==='porcelain'||key==='broth')paintCounter(c,key,w,h);
  if(key==='timber'||key==='boards'){
   for(let k=0;k<w;k+=2){
    const shade=.095+Math.sin(k*.145)*.04+Math.cos(k*.96)*.05;
    rect(k,0,1.7,h,'rgba(73,40,9,'+shade+')');
   }
   if(key==='boards')for(let i=0;i<=8;i++){
    rect(i*29,0,2,h,'#3d311cb3');rect(i*29+2,0,2,h,'#7d502746');
    for(const v of [12,h-16])oval(i*29+7,v,1.3,1.6,'#33201780');
   }
  }
  if(key==='tatami'||key==='bamboo'){
   for(let j=0;j<h;j+=key==='tatami'?2:4)rect(0,j,w,1,j%3?'#5a411f35':'#6c3b203b');
   if(key==='bamboo')for(let i=0;i<6;i++)rect(i*w/6+21,0,1.6,h,'#8c553752');
   else for(const j of [0,w-8])rect(j,0,8,h,'#424333');
  }
  if(key==='glass'){
   rect(0,0,w,h,shade(0,0,0,h,'#596658','#a7b7ab','#dbcfaa','#654d3c'));
   for(let i=0;i<18;i++)rect(i*16,0,(i%5===0?5:2),h,'#52442e');
   for(let i=0;i<6;i++)rect(0,i*23,w,2,'#755a39');
   for(let i=0;i<57;i++)oval((i*167)%w,12+(i*113)%56,14+i%11,6+i%5,i%2?'#1b392348':'#46383124');
   for(let i=0;i<3;i++)rect(29+i*84,21,5,h,'#281d1842');
   rect(0,0,w,h,shade(0,0,w,h,'#a5cfd557','#ceded822','#fbf7e05f','#ffe3bd12'));
  }
  if(key==='lattice'){
   rect(0,0,w,h,'#35251f');
   for(let j=22;j<h;j+=54)rect(0,j,w,9,'#997956');
   for(let i=3;i<w;i+=12){
    rect(i+2,0,8,h,'#2e221d8c');
    rect(i,0,6,h,shade(i,0,i+6,0,'#e3bc88','#a5805e','#604631'));
   }
  }
  if(key==='foxFigure'){
   rect(0,0,w,h,shade(0,0,0,h,'#f9eedb','#fffef7','#f2d5b2'));
   oval(21.5,11,2.2,5.8,'#bc2d1f');
   oval(21.5,33,4.5,2.5,'#382220');
   for(const s of [-1,1]){
    const u=21.5+s*9;
    oval(u,20,5.1,2.7,'#30232a');oval(u-s,19,1,1,'#fff');
    oval(u+s,14,3.6,1.5,'#bf341f');
    for(let j=0;j<2;j++)oval(u+s*4,25+j*4,4-j,1.2,'#d14c33');
   }
  }
  if(key==='cat'||key==='tabby'){
   const tabby=key==='tabby',fur=tabby?'#b77042':'#22272c';
   rect(4,4,w-8,h-8,tabby?'#aac3ac':'#e5b689');
   for(const x of [15,39])rect(x,9,10,12,fur);
   oval(32,25,20,15,fur);oval(32,41,14,8,'#fff7df');
   oval(32,32,13,7,'#fff7df');oval(32,29,4,3,'#6a4335');
   for(const x of [23,41]){oval(x,22,5,4,'#fae994');oval(x,22,2,4,'#25231d');}
   if(tabby)for(const x of [25,31,37])rect(x,12,3,6,'#70452c');
   for(const s of [-1,1]){
    oval(31+9*s,21,1.1,1.3,'#fff');
    oval(32+12*s,29,3.6,1.9,'#ef927d');
    for(const dy of [30,33])rect(32+15*s-5,dy,10,1,'#86563b');
   }
   rect(17,38,30,4,'#b52118');oval(32,42,4,4,'#ecac26');oval(31,41,1.5,1.5,'#fff8bf');
  }
  if(key==='case'||key==='stock'){
   const rows=key==='case'?3:2,cols=key==='case'?9:5;
   const cell=w/cols,band=h/rows;
   for(let i=0;i<rows;i++){
    const b=band*i;
    rect(0,b,w,band,shade(0,b,0,b+band,'#302519','#73604b','#dcc39a'));
    for(let j=0;j<cols;j++){
     const x=j*cell,r=cell*.41,glass=key==='case'&&(j+i*3)%5!==1;
     const tint=['#c24928','#eda749','#579183','#3e7795','#d8be76','#eeeecc'][(i*3+j+Math.floor(j/2))%6];
     if(glass){
      oval(x+cell/2,b+22,r,10,tint);
      rect(x+cell*.34,b+8,cell*.32,11,tint);rect(x+cell*.29,b+6,cell*.42,5,'#f9e6c6');
     }
     rect(x+cell*.09,b+21,r*2,band-26,shade(x,0,x+cell,0,'#4d3c26',tint,tint,'#382a21'));
     rect(x+cell*.12,b+28,r*1.87,band*.27,'#fff4d5e6');
     oval(x+cell*.5,b+band*.54,r*.46,r*.52,tint);
     rect(x+cell*.24,b+23,2.3,band*.48,'#ffffff8f');
    }
    rect(0,b+band-8,w,8,'#b39571');rect(0,b+band-8,w,2,'#ffebbb');
   }
   rect(0,0,w,h,shade(0,0,w,56,'#abdbef53','#ffffff08','#c6e7ff3c'));
  }
  if(key==='clock'){
   rect(0,0,w,h,'#59412e');rect(9,80,w-18,154,'#bc9056');
   rect(14,96,w-28,133,'#362c27');rect(78,133,5,68,'#ffc869');oval(81,194,22,20,'#ce9f4a');
   for(const [r,col]of [[78,'#49322c'],[72,'#be9252'],[68,'#40322a'],[62,'#ffefd0']])oval(81,81,r,r,col);
   for(let i=1;i<=12;i++){
    const a=i*Math.PI/6;
    print(String(i),81+48*Math.sin(a),81-49*Math.cos(a),16,'#33281e');
   }
   rect(79,82,4,36,'#3c3225');c.translate(81,81);c.rotate(1.23);rect(-2,-28,4,30,'#37271b');
  }
  const flag={ganriki:'眼力大神',tamahime:'玉姫大神',byakko:'白狐大神',kuchiire:'口入大神',
   fudo:'腰神不動神社',toyokawa:'豊川大神'}[key];
  if(flag){
   rect(0,0,w,h,shade(0,0,w,0,'#952126','#bd3437','#b51d22','#e84537'));
   for(let i=0;i<5;i++)oval(w*.5+6*Math.cos(i*1.257),17+6*Math.sin(i*1.257),3.6,3.6,'#f4e6d2');
   vertical(flag,w*.5,45,flag.length>4?21:27,'#fffbec',fit(.348/1.487));
  }
  const plaque={matsuo:['久丸大神','松尾大神'],jizo:['玉剱大神','玉五郎大神'],fox:['白狐大神','口入大神'],
   princess:['玉姫大神'],mainichi:['毎日稲荷大神'],araki:['荒木神社']}[key];
  if(plaque){
   rect(0,0,w,h,'#493221');rect(1,1,w-2,h-2,'#dcb573');rect(3,3,w-6,h-6,'#48302a');
   const step=(w-6)/plaque.length;
   for(const [i,label]of plaque.entries()){
    const scale=fit(.236/.478),size=Math.min((h-9)/label.length,step/scale);
    vertical(label,3+step*(i+.5),(h-(label.length-1)*size)*.5,size,'#f1c267',scale);
   }
  }
  if(key==='copper'){
   rect(0,0,w,h,'#ebeddf');
   for(let i=0;i<5;i++)rect(i*w/5,0,2,h,'#849d96');
   for(let j=0;j<7;j++)rect(0,j*h/7,w,1.2,'#81988c');
  }
  if(key==='ashlar'){
   rect(0,0,w,h,'#7d7565');
   for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
    const left=i*21.7+(j%2)*10.85;
    rect(left,j*12,20.8,11.15,(i+j*2)%3?'#ccc7b9':'#e2dfd7');
    rect(left,j*12,20.8,1.14,'#f4f2e477');
    for(let k=0;k<18;k++)rect(left+((k*13+j*8)%19),j*12+(k*3+i)%11,1.4,1,'#30291f2d');
   }
  }
  if(key==='lantern'||key==='sideLantern'){
   // The print wraps half a cylinder, across four facets or three.
   const side=key==='sideLantern';
   for(let j=1;j<h;j+=side?5:3)rect(0,j,w,side?2:1,'#42231d59');
   vertical('奉納',w*.5,h*.31,side?32:17,'#362621',fit(side?.372/.427:8*Math.sin(Math.PI/8)/1.44),h*.38);
  }
  if(key==='courtSeal'){
   rect(0,0,w,h,'#f7f2e7');
   oval(26,45,21,21,'#4e493a');oval(26,45,17,17,'#f7f2e7');
   for(let i=0;i<6;i++)oval(26+10*Math.cos(i*1.047),45+10*Math.sin(i*1.047),4,4,'#595341');
   oval(26,45,5,5,'#595341');
  }
  if(key==='open'){
   rect(0,0,w,h,'#ffb540');rect(4,4,w-8,h-8,'#ffe4a0');
   print('営業中',85,34,40,'#5a2f1e',fit(.48/.25));print('(OPEN)',85,73,25,'#5a2f1e',fit(.48/.25));
  }
  if(key==='stripe'){
   const step=(w-4)/9;
   rect(0,0,w,h,'#f1ddb1');
   for(let i=1;i<9;i+=2)rect(2+i*step,0,step,h,'#4a7361');
   [...'奥村亭'].forEach((glyph,i)=>print(glyph,2+(2.5+2*i)*step,h/2,21,'#31201b',fit(9*.254/.35)));
  }
  if(key==='okumura'){
   rect(0,0,w,h,'#8b3b2c');
   // Keep the name clear of the three cuts between the four cloth leaves.
   const step=(w-4)/4,scale=fit(4*.817/.546);
   print('権太夫',2+.43*step,62,22,'#fbe2ae',scale);
   [...'奥村亭'].forEach((glyph,i)=>print(glyph,2+(1.5+i)*step,41,58,'#ffe2af',scale));
   for(let j=0;j<w;j+=4)rect(j,h-11,2.4,11,j%8?'#592418':'#dba561');
  }
  if(key==='brocade'){
   rect(0,0,w,h,'#fff2d5');
   for(let j=0;j<6;j++)for(let i=0;i<3;i++){
    const x=i*13+(j%2)*6,y=j*16+3;
    for(const k of [0,1,2,3,4])oval(x+4*Math.sin(k*1.256),y+4*Math.cos(k*1.256),2.5,2.5,'#b17b538f');
    oval(x,y,1.8,1.8,'#ffdaa0');
   }
   rect(0,33,w,24,'#fff4d3');print('守',17,45,21,'#514135',fit(.8));
  }
  if(['mitama','mitamaWide','plain','crest','tea','mochi','dango'].includes(key)){
   if(key==='tea'){
    const scale=fit(.472/.698);
    rect(0,0,w,h,'#708536');vertical('抹茶',w*.60,78,89,'#fff9de',scale,96);
    vertical('御菓子付',15,112,25,'#fff2cf',scale,27);
   }
   if(key==='mochi'||key==='dango'){
    rect(0,0,w,h,key==='mochi'?'#c93428':'#922e31');
    if(key==='mochi')vertical('わらび餅',w/2,41,54,'#fff6d6',fit(.36/.92),56);
    else vertical('だんご',w/2,53,67,'#fff6d6',fit(.39/.91),72);
   }
   if(key==='mitama'||key==='mitamaWide'||key==='crest')rect(0,0,w,h,'#814236');
   if(key==='mitama')vertical('三玉亭',w/2,50,56,'#ffebc8',fit(.25/.94),75);
   if(key==='mitamaWide')vertical('三玉亭',w/2,18,21,'#ffebc8',fit(.568/.51),21);
   if(key==='crest')for(let i=0;i<3;i++)oval(w*.5+Math.sin(i*2.1)*20,41-Math.cos(i*2.1)*20,15,16,'#ffe4bc');
  }
  if(key==='torii'){
   rect(0,0,w,h,'#fdf5e8');
   for(let j=0;j<5;j++){
    const a=5+j*11,b=37+j*7;
    rect(a,b,28,3,'#c4482d');rect(a+3,b+6,22,2,'#b85241');
    for(const k of [6,20])rect(a+k,b+1,2,31,'#af352a');
   }
   for(let i=0;i<4;i++)oval(44,122,33-i*7,15-i*3,i%2?'#fdf5e8':'#a5acb3');
  }
  if(key==='menu'){
   rect(0,0,w,h,'#f4d499');
   const dishes=['きつねうどん','おでん','にしんうどん','天ぷらうどん','いなりすし','わらび餅'];
   dishes.forEach((text,i)=>{
    const x=w-25-i*46;
    rect(x-20,0,1,h,'#85644477');
    vertical(text,x,35,33,i===3?'#842718':'#352622');
   });
  }
  if(key==='kirin'){
   c.translate(w/2,h/2);c.rotate(Math.PI/2);
   c.scale(1,fit(.85/1.44));c.font='bold 66px Georgia,serif';c.fillStyle='#bc241c';c.fillText('KIRIN',0,1,h-20);
  }
  if(key==='label')vertical('奉納',w/2,40,46,'#40291c',fit(.104/.187),50);
  // The lower edge of the counter card sits behind the boxed offerings.
  if(key==='dedication')vertical('奉納',w/2,18,24,'#40291c',fit(.75),25);
  if(key==='memorial')vertical('奉納',w/2,73,25,'#40291c',fit(.13),42);
  if(key==='arakiStone')vertical('荒木神社',w/2,59,76,'#272420',fit(.327/1.561),100);
  if(key==='guide'){
   rect(0,0,w,h,'#fffdf4');
   vertical('えん結びの神',62,13,13,'#8e302a',fit(.466/.928),13.5);
   vertical('口入稲荷本宮',23,12,14,'#2a251e',fit(.466/.928),14);
  }
  if(key==='votive'){
   rect(0,0,w,h,'#663224');
   vertical('奉納',w*.5,30,30,'#fff0d7',fit(.226/.412),33);
  }
  if(key==='stop'){
   rect(0,0,w,h,'#fff1c5');oval(w/2,40,25,25,'#431b29');
   print('13',w/2,40,28,'#fff6df');print('三劔家',w/2,90,19,'#332321');
  }
  if(['mitama','mitamaWide','plain','crest','okumura','stripe','tea','mochi','dango','torii'].includes(key)){
   for(let k=0;k<w;k++)rect(k,0,1,h,'rgba(38,26,21,'+(.097+.07*Math.cos(k*.11)+.035*Math.sin(k*.27))+')');
   if(key!=='plain')for(const j of [6,h-8])rect(0,j,w,1,'#fcdfaf52');
  }
  c.restore();
 }
}

const finishes=new WeakMap();
export function mountainStallFinish(root){
 if(finishes.has(root))return finishes.get(root);
 const canvas=globalThis.document?.createElement?.('canvas');
 if(canvas){canvas.width=width;canvas.height=height;}
 const c=canvas?.getContext?.('2d');
 const ready=c?.ellipse&&c?.clip&&c?.fillText&&c?.createLinearGradient;
 if(ready)paint(c);
 const map=ready?new THREE.CanvasTexture(canvas):new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
 map.name='Mountain shops and Osanba return · fittings and stock';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
 if(ready)sharpPrint(map,paint);
 const finish=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.83,side:THREE.DoubleSide});
 finish.name='Mountain stop · joinery, textiles and stock';
 finishes.set(root,finish);return finish;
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

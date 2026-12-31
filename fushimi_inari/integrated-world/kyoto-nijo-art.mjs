import {templeMaterial} from './kyoto-honganji-light.mjs';
import {zenPrints,zenUV} from './kyoto-kenninji-finish.mjs';

export const castleUV={...zenUV,crest:zenUV.drape,ashlar:zenUV.square,grille:zenUV.lattice,cranes:zenUV.seal};
function prints(){
 const map=zenPrints();
 if(!map)return;
 map.name='Kyoto · Nijō-jō, stone courses and gold leaf';
 const c=map.image.getContext('2d'),dark='#211d18',gold='#ecbf5b',pearl='#fff3d0';
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
 function oval(x,y,a,b,t,ink){
  c.beginPath();c.ellipse(x,y,a,b,t,0,Math.PI*2);c.fillStyle=ink;c.fill();
 }
 function text(t,x,y,w,h,k){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;
  c.font='bold '+h+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';c.fillText(t,x,y,w);
 }
 function cell(key,bg,paint){
  const [a,b,u,v]=castleUV[key],w=(u-a)*512,h=(v-b)*512;
  c.save();c.translate(a*512,(1-v)*512);rect(-1,-1,w+2,h+2,bg);
  c.beginPath();c.rect(0,0,w,h);c.clip();paint(w,h);c.restore();
 }
 for(const [cellId,jp,en]of [['gate','元離宮 二条城','NIJO CASTLE'],['hall','二の丸御殿','Ninomaru Palace'],
  ['amida','本 丸 御 殿','Honmaru Palace'],['lantern','東 大 手 門','East Gate'],['frieze','清 流 園','Seiryu-en']]){
  cell(cellId,dark,(w,h)=>{
   rect(1,1,w-2,h-2,gold);rect(2,2,w-4,h-4,dark);
   text(jp,w*.5,h*.359,w-11,h*.42,pearl);text(en,w*.5,h*.766,w-16,h*.257,gold);
  });
 }
 cell('stele','#c4c1ad',(w,h)=>{
  Array.from('元離宮二条城').forEach((k,i)=>text(k,w*.5,h*(i+.761)/6.44,w-9,h/7,dark));
 });
 cell('grille','#2e2a25',(w,h)=>{
  rect(2,2,w-4,h-4,'#b6ab91');rect(4,4,w-8,h-8,'#252524');
  for(let i=1;i<10;i++){
   const x=w*i/10;
   rect(x-2,4,4,h-8,'#775f42');rect(x-2,5,1.25,h-8,'#b59972');
  }
  rect(2,h*.51,w-5,3,'#594535');
 });
 cell('crest',dark,(w,h)=>{
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8;
   oval(w*.5+18*Math.sin(a),h*.5+18*Math.cos(a),4.2,17.1,-a,gold);
   oval(w*.5+17*Math.sin(a),h*.5+17*Math.cos(a),1.2,12,-a,'#fff1a6');
  }
  oval(w*.5,h*.5,8,8,0,dark);oval(w*.5,h*.5,6.3,6.3,0,gold);
 });
 // The polychrome frieze carries the cranes and pine sprays of the
 // Karamon. This is a small original drawing on the shared atlas.
 cell('cranes',dark,(w,h)=>{
  rect(1,1,w-2,h-2,'#b04b1d');rect(2,2,w-4,h-4,gold);rect(4,4,w-8,h-8,'#16403e');
  for(let i=0;i<31;i++){
   const x=5+i*7.8,y=h*(.551+.24*Math.sin(i*.801));
   oval(x,y,8.76,3.224,i,'#217353');oval(x+2,y-3,7,1.7,i-.47,gold);
   oval(x+1,h-14,2.83,4.19,i,'#91371b');
  }
  for(const sign of [-1,1]){
   c.save();c.translate(w*.5+sign*56,h*.526);c.scale(-sign,1);
   oval(0,7,24,9,.232,pearl);oval(-11,-1,24,7,.641,'#e2e7dc');
   for(let i=0;i<6;i++)oval(-17-i*3,-8+i*2.381,14.6,2.651,.887-i*.124,i%2?pearl:'#999d83');
   oval(19,-3,2.531,12,.194,pearl);oval(24,-14,6,3,0,pearl);
   oval(24,-17,3.24,1.76,0,'#d83c24');oval(34,-14,7,.875,0,'#eeb743');
   oval(29,-14,1.12,1.2,0,dark);c.restore();
  }
 });
 let seed=34044;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 cell('ashlar','#474742',(w,h)=>{
  const courses=['#b5b3a3','#959891','#c3bba8','#a19e93','#979582','#adaba3'];
  for(let j=0;j<5;j++){
   let x=-rand()*19;
   while(x<w){
    const y=j*h/5,a=13+rand()*18,b=h/5,r=2+rand()*3;
    c.beginPath();c.moveTo(x+r,y+.44);c.lineTo(x+a-1,y+.66);c.lineTo(x+a,y+b*.477);
    c.lineTo(x+a-r*.51,y+b-.45);c.lineTo(x+1,y+b-.74);c.lineTo(x,y+b*.371);
    c.closePath();c.fillStyle=courses[Math.floor(rand()*courses.length)];c.fill();
    rect(x+r,y+.56,a-r-1,.88,'#fff1c17b');
    for(let k=0;k<74;k++)rect(x+rand()*a,y+rand()*b,rand()*2.72,.41+rand(),k%2?'#30312e31':'#f3eac636');
    x+=a;
   }
  }
 });
 map.needsUpdate=true;return map;
}
export const castleFinish=()=>templeMaterial(prints);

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

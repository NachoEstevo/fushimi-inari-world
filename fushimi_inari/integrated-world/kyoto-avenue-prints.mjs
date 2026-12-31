import {westPrints,westLettering} from './kyoto-shop-west-prints.mjs';
import * as THREE from 'three/webgpu';
import {attribute,texture,uv,uniform} from 'three/tsl';
import {karasumaPrints,seasons} from './kyoto-shop-karasuma-prints.mjs';
import {paintWares} from './kyoto-shop-prints.mjs';

export const shopSigns=[
 ['tea','宇治茶','UJI TEA','#36523a'],
 ['ramen','らーめん','RAMEN','#ac3621'],
 ['store','くらしの店','DAILY MARKET','#186462'],
 ['fruit','青 果','FRESH PRODUCE','#a75727'],
 ['cafe','珈 琲 店','KISSA COFFEE','#503327'],
 ['noodle','手打ちそば','SOBA','#22334b'],
 ['grill','炭火焼','YAKITORI','#772c20'],
 ['hotel','旅 館','RYOKAN','#473734'],
 ['book','古 本','BOOKS','#313f4d'],
 ['sake','地 酒','SAKE','#703134'],
 ['bread','パン工房','BAKERY','#8d522a'],
 ['wagashi','京菓子','WAGASHI','#6a3952']
];

// Twelve fascias and all the finer prints use the original single 1K sheet.
// Keep a white strip for vertex paint with three lighting levels.
// Rows touch, but each print samples two pixels inside its clipped
// rectangle. This leaves another band for Shiokōji without shrinking
// any lettering or changing the 1K atlas and its lighting zones.
const tiles={
 ...westPrints,
 yodobashi:[341,320,337,76],karasuma:[682,320,168,76],daiwa:[854,320,166,76],
 camera:[640,396,188,76],directions:[832,396,104,76],shichijo:[940,396,80,76],
 south:[0,472,232,96],ibis:[236,472,232,96],grande:[472,472,232,96],avanti:[708,472,232,96],
 takase:[944,472,76,96],
 banner:[0,600,74,309],banner2:[78,600,74,309],
 miyako:[156,600,50,158],shizuya:[156,762,50,95],asty:[0,913,156,50],mk:[0,967,156,53],
 g1:[156,861,50,48],g2:[160,913,46,50],g3:[160,967,46,53],
 lattice:[210,600,132,208],glass:[346,600,132,208],wood:[210,812,132,144],window:[346,812,132,208],
 guide:[210,960,132,18],foliage:[210,982,60,38],tactile:[274,982,32,38],cycle:[310,982,32,38],
 rows:[482,600,198,102],bakes:[482,706,198,102],produce:[482,812,198,102],trays:[482,918,198,102],
 teaMenu:[684,600,166,240],menu:[854,600,166,240],
 cooler:[684,844,76,76],round:[764,844,76,76],books:[844,844,119,78],tin:[967,844,52,78],
 broth:[684,926,94,94],map:[782,926,77,53],open:[863,926,39,94],wash:[905,926,36,35],
 leaf:[981,926,39,71],paving:[782,984,77,36]
};
seasons.forEach((id,i)=>{tiles[id]=[i*160,396,156,76];});
shopSigns.forEach(([id],i)=>{
 tiles[id]=i<2?[i*512,0,508,96]:
  i===11?[0,320,337,76]:[((i-2)%3)*284,96+Math.floor((i-2)/3)*64,280,64];
});
export const streetUV={paper:[.984,.012,.984,.012],lamp:[.928,.012,.928,.012],room:[.954,.012,.954,.012]};
for(const [id,[x,y,w,h]]of Object.entries(tiles)){
 streetUV[id]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
}
export const signAspect=id=>(tiles[id][2]-4)/(tiles[id][3]-4);

// Place names in our own typography. Use the location under each name,
// as the two Keihan hotels on Hachijō face different station exits.
function paintDistrict({area,text,rect,disk}){
 for(const [key,bg,ja,title,sub,fg] of [
  ['south','#302c28','ホテル京阪　京都駅南','HOTEL KEIHAN','KYOTO EKIMINAMI','#f6d6a0'],
  ['ibis','#314240','イビススタイルズ京都ステーション','ibis Styles','KYOTO STATION','#f7f6e8'],
  ['grande','#472524','ホテル京阪　京都グランデ','HOTEL KEIHAN','KYOTO GRANDE','#f7deab'],
  ['avanti','#e8e6db','京都アバンティ','AVANTI','K Y O T O','#a22f27']
 ]){
  area(key,bg,w=>{
   if(key==='ibis'){
    rect(4,5,6,86,'#a1ca4b');rect(w-10,5,6,86,'#a1ca4b');
   }else for(const y of [6,89])rect(8,y,w-16,1.5,fg);
   const serif=key==='grande'||key==='south';
   text(title,w/2,27,serif?25:31,fg,w-31,serif);
   text(sub,w/2,52,16,fg,w-31);
   text(ja,w/2,75,17,fg,w-28,true);
  });
 }
 // The two sides of the station have different shopping arcades.
 // Lettering is original, on the same sheet as the smaller banners.
 area('asty','#623d35',(w,h)=>{
  rect(6,6,w-12,1.2,'#d9ae89');
  text('ASTY ROAD',w*.5,22,26,'#fff5d6',w-22,true);
  text('ア ス テ ィ 京 都',w*.5,h-10,12,'#ffcf99',w-20);
 });
 area('mk','#fffef4',(w,h)=>{
  rect(6,6,42,h-12,'#be2823');
  text('MK',27,h*.51,24,'#fff8ef',38);
  text('タクシーのりば',101,18,16,'#262c2d',98);
  text('TAXI   STAND',101,38,14,'#ac2822',98);
 });
 for(const key of ['g1','g2','g3']){
  area(key,'#1e584e',(w,h)=>{
   rect(0,h-7,w,7,'#ebbc49');
   text(key.toUpperCase(),w/2,h*.475,26,'#fef9ec',w-9);
  });
 }
 for(const [key,label,ink]of [['miyako','みやこみち','#693432'],['shizuya','志津屋','#5a3b24']]){
  area(key,ink,(w,h)=>{
   const l=(h-13)/label.length;
   [...label].forEach((s,i)=>text(s,w/2,7+(i+.52)*l,25,'#fff2d3',w-12,true));
   for(const x of [5,w-6])rect(x,6,1,h-12,'#deb581');
  });
 }
 area('takase','#9e9786',(w,h)=>{
  rect(3,3,w-6,h-6,'#47433c');rect(4,4,w-8,h-8,'#bab5a5');
  [...'史蹟'].forEach((s,i)=>text(s,53,19+i*17,14,'#43382c',18,true));
  [...'高瀬川'].forEach((s,i)=>text(s,25,19+i*22,20,'#262726',23,true));
  disk(53,63,6,'#844333');text('TAKASE',w/2,83,11,'#28251f',w-17);
 });
}


function paintSigns(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');if(!c)return;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,6.284);c.fill();};
 const area=(name,bg,draw)=>{
  const [x,y,w,h]=tiles[name];
  c.save();c.translate(x,y);
  c.beginPath();c.rect(0,0,w,h);c.clip();rect(0,0,w,h,bg);draw(w,h);c.restore();
 };
 const text=(s,x,y,size,color,max,serif=false)=>{
  const family=serif?'"Hiragino Mincho ProN","Noto Serif CJK JP",serif':'"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
  c.font='700 '+size+'px '+family;
  const width=c.measureText(s).width;
  if(width>max)c.font='700 '+Math.floor(size*max/width)+'px '+family;
  c.fillStyle=color;c.fillText(s,x,y);
 };
 const white='#fff6d9',gold='#f5ca86';
 rect(0,0,1024,1024,'white');
 c.textAlign='center';c.textBaseline='middle';
 for(const [id,ja,en,ink] of shopSigns){
  const light=['fruit','bread','book','wagashi'].includes(id);
  const serif=['tea','noodle','hotel','cafe','wagashi','book'].includes(id);
  const paper=light?'#fff0ca':ink,color=light?ink:white;
  area(id,paper,(w,h)=>{
   if(w===280){c.scale(w/337,h/76);w=337;h=76;}
   if(id==='store'||id==='fruit'){
    for(const y of [4,h-13]){
     rect(0,y,w,7,id==='store'?'#e4a856':'#518042');
     rect(0,y+8,w,2,color);
    }
   }else if(id==='ramen'){
    for(let j=0;j<32;j++)for(const y of [3,83])rect(16*j,y+5*(j%2),16,5,white);
   }else if(id!=='tea'&&id!=='cafe'&&id!=='grill'){
    for(const y of [5,h-7])rect(10,y,w-20,2,light?ink:gold);
   }
   c.translate(0,h*.5-48);
   if(id==='cafe'||id==='bread'){
    disk(55,48,33,color);disk(55,48,30,paper);
    if(id==='cafe'){
     disk(70,50,8,color);disk(70,50,5,paper);rect(39,42,28,19,color);
     rect(35,64,39,3,color);for(const x of [45,52,59])rect(x,28,3,9,gold);
    }else for(let j=-1;j<=1;j++){disk(55+j*9,42,10,ink);rect(46+j*9,43,18,20,ink);}
   }else if(id==='tea'){
    disk(56,48,32,gold);disk(56,48,29,paper);
    for(const sign of [-1,1]){
     c.save();c.translate(56+sign*10,48);c.rotate(sign*.68);
     c.beginPath();c.ellipse(0,0,7,17,0,0,6.284);c.fillStyle=white;c.fill();c.restore();
    }
    rect(55,49,2,19,white);
   }else{
    disk(55,48,31,color);disk(55,48,28,paper);
    text(ja[0],55,48,35,light?ink:gold,42,true);
   }
   if(w<400){
    text(ja,172,48,41,color,145,serif);
    const lines=en.split(' ');
    lines.forEach((line,i)=>text(line,287,49+(i-(lines.length-1)/2)*18,16,color,78,serif));
    return;
   }
   text(ja,206,48,id==='tea'?58:51,color,219,serif);
   if(serif)rect(322,25,1.5,45,light?ink:gold);
   text(en,408,49,22,color,156,serif);
  });
 }
 for(const [key,ink,title]of [['banner','#8c3624','京の味'],['banner2','#24564a','宇治茶']]){
  area(key,ink,(w,h)=>{
   c.scale(w/101,h/420);
   rect(8,9,85,402,white);rect(11,12,79,396,ink);
   [...title].forEach((s,i)=>text(s,51,143+i*74,59,white,71,true));
   disk(51,62,27,gold);disk(51,62,24,ink);text('京',51,62,30,white,39);
   for(let j=0;j<9;j++){
    disk(j*25-51,383,22,gold);disk(j*25-51,383,20,ink);
   }
  });
 }
 westLettering({rect,text,area,disk});
 paintWares({c,rect,disk,area,text});
 paintDistrict({area,text,rect,disk});
 karasumaPrints({c,area,disk,rect,text});
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function avenuePaint(){
 const map=paintSigns(),lit=uniform(.16),bounce=uniform(.14);
 const material=new THREE.MeshLambertNodeMaterial({map,vertexColors:true,side:THREE.DoubleSide});
 if(map){
  const swatch=uv().x.greaterThan(.914).and(uv().y.lessThan(.024));
  const lamp=swatch.and(uv().x.lessThan(.94));
  const pavement=uv().x.greaterThan(.76).and(uv().x.lessThan(.84));
  const verge=uv().x.greaterThan(.2).and(uv().x.lessThan(.336));
  const stone=pavement.and(uv().y.lessThan(.04)).or(verge.and(uv().y.lessThan(.063)));
  const outside=swatch.and(uv().x.greaterThan(.971)).or(stone);
  const light=lamp.or(uv().y.greaterThan(.416)).select(lit,outside.select(0,bounce));
  material.emissiveNode=texture(map).rgb.mul(attribute('color','vec3')).mul(light);
 }
 return {material,setLight(value){lit.value=.14+value*.88;bounce.value=.14+value*.29;},
  dispose(){map?.dispose();material.dispose();}};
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

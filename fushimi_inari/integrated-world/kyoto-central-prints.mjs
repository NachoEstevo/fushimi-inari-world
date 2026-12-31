import * as THREE from 'three/webgpu';
import {attribute,uniform,texture,uv} from 'three/tsl';
import {riverGrain} from './kyoto-river-grain.mjs';
import {stationDirectory} from './kyoto-station-directory.mjs';

// Print size and panel dimensions use the same aspect ratio. Separate the
// lit signs from the last, unlit strip so the entire block draws in one pass.
const prints={
 station:[0,0,704,152],entrance:[716,0,608,152],shichijo:[1336,0,592,152],
 tower:[0,164,760,152],bus:[772,164,468,152],kamo:[1252,164,436,152],
 clock:[1700,164,152,152],reader:[1864,164,86,152],
 coach:[1964,0,51,152],itami:[1964,164,51,152],
 jr:[0,328,416,116],porta:[428,328,410,116],kh:[850,328,116,116],
 taxi:[978,328,236,116],lamp:[1226,328,32,32],ticket:[1270,328,352,116],
 transit:[1634,328,390,116],kyoto:[0,456,540,128],river:[552,456,460,128],
 tea:[1024,456,312,128],cafe:[1348,456,312,128],noodle:[1672,456,312,128],
 directory:[0,596,290,412],timetable:[302,596,270,412],stone:[584,596,466,144],
 name:[1062,596,446,144],departures:[1520,596,512,64],shutter:[1520,828,181,181],ichimatsu:[1713,905,104,104],vent:[584,752,226,226],
 window:[822,752,432,226],tactile:[1266,752,226,226],
 masonry:[1844,898,90,94],grit:[1944,898,86,94],
 sujin:[1844,672,196,56],chochin:[1844,740,91,146],crest:[1944,740,93,93]
};
// Reserve a second white texel for the tower's floodlit cladding. It
// shares the material and the geometry batch with the rest of the square.
export const cityUV={paper:[.996,.012,.996,.012],beacon:[.998,.504,.998,.504]};
for(const [id,[x,y,w,h]]of Object.entries(prints)){
 cityUV[id]=[(x+2)/2048,1-(y+h-2)/1024,(x+w-2)/2048,1-(y+2)/1024];
}

function paint(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=2048;canvas.height=1024;
 const c=canvas.getContext('2d');
 if(!c)return null;
 const white='#fffef3',blue='#135e90',teal='#106454',dark='#182e38',gold='#efbd39';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 rect(0,0,2048,1024,'white');
 const label=(text,x,y,h,color,limit,weight=650)=>{
  const font=size=>weight+' '+size+'px system-ui, "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", sans-serif';
  c.font=font(h);
  const width=c.measureText(text).width;
  if(width>limit)c.font=font(Math.floor(h*limit/width));
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;c.fillText(text,x,y);
 };
 function area(id,color,fn){
  const [x,y,w,h]=prints[id];
  c.save();c.translate(x,y);rect(0,0,w,h,color);fn(w,h);c.restore();
 }
 area('station','#213e4b',()=>{
  label('JR',100,75,108,white,158,850);
  label('京 都 駅',322,75,79,white,249);
  label('KYOTO',567,79,56,white,210);
 });
 area('entrance',dark,()=>{
  rect(0,0,112,152,gold);label('↑',56,66,75,dark,96);
  label('中央口',245,51,51,white,209);
  label('Central Gate',245,108,30,white,223);
  label('JR 線',480,54,45,white,155);
  label('JR Lines',480,108,30,white,177);
 });
 area('shichijo',white,()=>{
  rect(0,136,592,16,teal);rect(0,0,118,152,teal);
  label('京阪',59,51,39,white,96);label('KEIHAN',59,102,22,white,100);
  label('七 条 駅',293,48,58,dark,264);label('Shichijo Station',293,106,32,dark,294);
  c.strokeStyle=teal;c.lineWidth=8;c.beginPath();c.arc(516,68,53,0,Math.PI*2);c.stroke();
  label('KH',516,49,24,teal,76);label('37',516,85,37,teal,71);
 });
 area('tower','#fcf1de',()=>{
  label('京都タワー',380,53,67,'#b73221',622);label('K Y O T O   T O W E R',380,114,31,'#843c2b',710);
 });
 area('bus','#124e44',()=>{
  label('市バス',234,45,46,white,324);label('Kyoto City Bus',234,106,32,white,418);
  rect(0,139,468,13,gold);
 });
 // Rotated into the narrow lit margin beside the ticket reader.
 for(const [id,ja,en]of [['coach','高速バス','Highway Bus'],['itami','大阪空港','Itami Airport']]){
  area(id,id==='coach'?'#124e44':'#224a67',(w,h)=>{
   c.translate(w,0);c.rotate(Math.PI/2);
   label(ja,h*.5,14,21,white,h-16);
   label(en,h*.5,34,14,white,h-16);
   rect(0,w-6,h,6,gold);
  });
 }
 area('kamo','#246598',()=>{
  label('七条大橋',218,47,52,white,383);label('Shichijo Bridge',218,107,32,white,404);
 });
 area('clock',dark,()=>{
  c.translate(76,76);c.beginPath();c.arc(0,0,70,0,7);c.fillStyle=white;c.fill();
  for(let h=0;h<60;h++){
   rect(h%5?-1:-2,52,h%5?2:4,h%5?5:12,dark);c.rotate(Math.PI/30);
  }
  c.rotate(-.97);rect(-4,-38,8,42,dark);c.rotate(2.14);rect(-2,-54,4,60,dark);
 });
 area('reader',dark,()=>{
  label('↑',43,52,58,'#5cdf96',73);label('IC',43,112,23,white,66);
 });
 for(const [id,bg,title,sub]of [
  ['jr',blue,'JR 京都駅','Kyoto Station'],['porta','#542e36','京都ポルタ','KYOTO PORTA'],
  ['ticket','#27523e','きっぷ','Tickets'],['transit',dark,'新幹線  →','Shinkansen'],
  ['kyoto','#205e5b','←  京都駅','Kyoto Station'],['river',blue,'鴨 川','Kamo River'],
  ['tea','#405940','茶 房','TEA'],['cafe','#603524','珈 琲','COFFEE'],['noodle','#aa422d','そば','SOBA']
 ]){
  area(id,bg,(w,h)=>{
   label(title,w/2,h*.33,h*.39,white,w*.92);
   label(sub,w/2,h*.734,h*.25,white,w*.91,510);
  });
 }
 area('kh',teal,()=>{label('KH',58,32,36,white,98);label('37',58,83,54,white,84);});
 area('taxi','#1f352b',()=>label('TAXI',118,57,66,white,205));
 area('lamp','#fff0c0',()=>{});
 for(const id of ['stone','name'])area(id,id==='stone'?'#534b40':'#6d5745',(w,h)=>{
  label(id==='stone'?'七 条 大 橋':'しちじょうおおはし',w/2,h/2,61,'#f0d9a9',w*.87,580);
 });
 area('timetable',white,(w,h)=>{
  rect(0,0,w,57,teal);label('のりば  Bus Stop',w/2,27,23,white,w-20);
  for(let i=0;i<13;i++){
   const y=72+i*25;
   rect(10,y,w-20,22,i%2?'#d6e4da':'#e5eae6');
   for(let j=0;j<6;j++)rect(19+j*39,y+6,24,7,j===0?teal:'#596261');
  }
 });
 stationDirectory(c,area,label);
 area('departures','#11202a',()=>{
  for(const [x,ink,line,dest] of [[0,'#1388b5','JR京都線','大阪  Osaka'],[172,'#b07e28','奈良線','奈良  Nara'],[342,'#865aa4','嵯峨野線','嵯峨嵐山  Saga-Arashiyama']]){
   rect(x+2,4,166,5,ink);rect(x+5,14,43,45,ink);
   label('↑',x+27,34,29,white,33);
   label(line,x+106,24,16,white,110);
   label(dest,x+106,47,14,'#f5c35a',110);
  }
 });
 area('shutter','#aaa9a3',(w,h)=>{for(let y=4;y<h;y+=12){rect(0,y,w,2,'#666862');rect(0,y+2,w,2,'#e1dfd8');}});
 area('vent','#515651',(w,h)=>{for(let y=7;y<h;y+=11)rect(4,y,w-8,5,'#9da3a2');});
 area('window','#263839',(w,h)=>{
  for(let j=0;j<6;j++){rect(13+68*j,9,63,h-16,j%3?'#5a7880':'#4c6165');rect(16+68*j,12,54,10,'#819798');}
  rect(0,h*.64,w,6,'#313f43');
 });
 area('sujin','#392315',(w,h)=>{
  label('崇 仁 船 鉾',w/2,h/2,36,'#ffe193',w-20);
 });
 for(const id of ['crest','chochin'])area(id,id==='crest'?'#303255':'#fff1c8',(w,h)=>{
  if(id==='chochin'){
   rect(0,0,w,16,'#201e17');rect(0,h-16,w,16,'#201e17');
   for(let y=20;y<h-16;y+=7)rect(0,y,w,2,'#eac38d');
  }
  c.strokeStyle=id==='crest'?gold:'#bf3821';c.lineWidth=6;
  c.beginPath();c.arc(w/2,h/2,32,0,7);c.stroke();
  label('船',w/2,h/2,39,c.strokeStyle,62);
 });
 area('tactile','#d7a33f',(w,h)=>{
  for(let x=25;x<w;x+=45)for(let y=25;y<h;y+=45){
   c.fillStyle='#fbd057';c.beginPath();c.arc(x,y,12,0,7);c.fill();
  }
 });
 riverGrain(c,area);
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function cityPaint(){
 const map=paint(),lamps=uniform(0),flood=uniform(0);
 const material=new THREE.MeshLambertNodeMaterial({map,side:THREE.DoubleSide,vertexColors:true});
 if(map){
  const tower=uv().x.greaterThan(.996).and(uv().y.greaterThan(.5));
  const signs=texture(map).rgb.mul(uv().y.greaterThan(.425).select(lamps,0));
  material.emissiveNode=tower.select(attribute('color','vec3').mul(flood),signs);
 }
 const interior=new THREE.MeshLambertNodeMaterial({map,side:THREE.DoubleSide,vertexColors:true});
 // In the long covered concourse a small baked bounce term lights the
 // steel and stone. Only the graphic strip and the board are self-lit.
 const bounce=uniform(.2);
 if(map){
  const board=uv().x.greaterThan(.741).and(uv().y.greaterThan(.357)).and(uv().y.lessThan(.42));
  const signs=uv().y.greaterThan(.425).or(board);
  const reflected=attribute('color','vec3').mul(bounce);
  interior.emissiveNode=texture(map).rgb.mul(signs.select(lamps.mul(.52).add(.57),reflected));
 }
 return {material,interior,setLight(value){
   lamps.value=value;bounce.value=.274-value*.146;
   flood.value=value>.8?.84:value>.3?.16:0;
  },
  dispose(){map?.dispose();material.dispose();interior.dispose();}};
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

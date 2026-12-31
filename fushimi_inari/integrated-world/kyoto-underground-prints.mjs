import * as THREE from 'three';
import {paintExhibition,prints} from './kyoto-underground-art.mjs';

const tiles={
 floor:[0,388,180,124],wall:[184,388,148,124],ceiling:[336,388,140,124],
 doorway:[480,388,160,124],kiosk:[644,388,170,124],plan:[818,388,113,124],
 running:[935,388,73,86],guide:[935,478,74,26]
};
prints.forEach(([id],i)=>{tiles[id]=[(i%5)*205,112*Math.floor(i/5),201,108];});
const businesses=[
 ['tower','京都タワー','KYOTO TOWER','#972d2b'],['hotel','ダイワロイネットホテル','DAIWA ROYNET HOTEL','#4c3a27'],
 ['camera','ヨドバシカメラ','YODOBASHI KYOTO','#9b3028'],['fire','火の用心','下京消防署','#8c261d']
];
const boards=[
 ['north','烏丸七条・東本願寺','Karasuma-Shichijo · Higashi Hongan-ji'],
 ['south','京都駅・ポルタ','Kyoto Station · Porta'],
 ['name','烏丸公共地下道','Karasuma Underground Passage'],
 ['gallery','烏丸ストリートギャラリー','Karasuma Street Gallery']
];
for(const [i,[id]]of businesses.entries())tiles[id]=[256*i,224,252,92];
for(const [i,[id]]of boards.entries())tiles[id]=[256*i,320,252,64];

const white=[.994,.012,.994,.012];
export const galleryUV={paper:white,lamp:white,room:white};
for(const [id,[x,y,w,h]]of Object.entries(tiles)){
 galleryUV[id]=[(x+2)/1024,1-(y+h-2)/512,(x+w-2)/1024,1-(y+2)/512];
}
export const aspect=id=>(tiles[id][2]-4)/(tiles[id][3]-4);

// The artwork and illuminated poster cases are on one temporary sheet.
// No font request, texture download or off-screen pass is needed to enter.
function paint(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');
 if(!c)return null;
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 const disk=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const line=(x,y,a,b,w,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke();};
 const poly=(pts,col)=>{
  c.beginPath();for(const [x,y]of pts)c.lineTo(x,y);
  c.closePath();c.fillStyle=col;c.fill();
 };
 const text=(s,x,y,h,tint,w,serif=false)=>{
  c.font='700 '+h+'px '+(serif?'"Hiragino Mincho ProN","Noto Serif CJK JP",serif':'"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif');
  c.fillStyle=tint;c.fillText(s,x,y,w);
 };
 const area=(id,col,draw)=>{
  const [x,y,w,h]=tiles[id];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();rect(0,0,w,h,col);
  draw(w,h);c.restore();
 };
 const ink='#243336',cream='#fff8e4',gold='#efbf6b';
 c.textAlign='center';c.textBaseline='middle';
 rect(0,0,1024,512,'#fff');
 paintExhibition({c,area,rect,disk,line,poly,text});
 for(const [id,title,sub,color]of businesses)area(id,cream,(w,h)=>{
  const timbre=id==='hotel'?gold:cream;
  rect(3,3,w-6,h-6,color);rect(5,6,w-10,2,timbre);
  rect(5,h-9,w-10,2,timbre);
  text(title,w/2,35,30,timbre,w-32,true);
  text(sub,w/2,66,17,timbre,w-27);
 });
 for(const [id,ja,en]of boards)area(id,id==='gallery'?'#653e29':ink,(w,h)=>{
  const warm=id==='name'||id==='gallery';
  rect(0,h-7,w,5,warm?gold:'#69ab88');
  text(ja,w/2,20,23,warm?gold:cream,w-19,warm);text(en,w/2,44,13,cream,w-15);
 });
 area('floor','#938779',(w,h)=>{
  for(let i=0;i<10;i++)for(let j=0;j<7;j++){
   const a=4+i*17.3,b=2+j*17;
   rect(a,b,16.73,16.45,['#d3c9b6','#c9c0ad','#cdc3b3','#d0c7b5'][(i+3*j)%4]);
   for(let r=0;r<4;r++)rect(a+(r*9+i)%16,b+(r*7+j)%16,1,.875,'#6d665931');
  }
  for(let x=3;x<w;x+=35)rect(x,0,.89,h,'#814b3f86');
  const glow=c.createLinearGradient(0,0,0,h);
  glow.addColorStop(0,'#78613c27');glow.addColorStop(.43,'#fff4c83b');glow.addColorStop(.58,'#fffdf1a0');
  glow.addColorStop(.76,'#fdebc65e');glow.addColorStop(1,'#86381b00');
  rect(0,0,w,h,glow);
 });
 area('ceiling','#8d908a',(w,h)=>{
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   const a=2+i*22.66,b=2+j*30;
   rect(a,b,21.9,29.18,(i+j)%2?'#c3c3b9':'#c6c7bd');
  }
  for(let j=0;j<5;j++)rect(27,48+j*4,20,2,'#7d8079');
  disk(109,91,2.9,'#838073');
 });
 area('wall','#a59880',()=>{
  for(let i=0;i<12;i++)for(let j=0;j<10;j++){
   rect(2+i*12,2+j*12,11.46,11.67,['#efeadd','#e9e6d7','#eee5d4'][(i+2*j)%3]);
  }
  rect(0,101,148,4,'#987157');
 });
 area('doorway',ink,(w,h)=>{
  for(const x of [5,81]){
   rect(x,6,73,h-9,'#819593');rect(x+3,9,67,h-15,'#34565e');
   rect(x,51,73,8,'#a79c84');rect(x,77,73,3,'#bec4bd');
   rect(x,102,73,19,'#303532');rect(x+22,23,29,22,'#d3ccb9');
   for(let u=0;u<4;u++)rect(x+25,26+u*4,23,1.8,ink);
   line(x+49,8,x+21,101,6,'#faf7e421');
  }
 });
 area('kiosk','#47352d',(w,h)=>{
  for(let i=0;i<4;i++){
   for(let k=0;k<8;k++){
    const x=8+k*20,y=5+i*29;
    rect(x,y,15,23,['#bd6241','#e4ce9e','#527472','#864837'][(k+i)%4]);
    rect(x+3,y+5,9,8,'#f8e4b6');rect(x+3,y+15,9,1,ink);
   }
   rect(0,28+i*29,w,2,'#d59a5a');
  }
  line(80,0,43,h,17,'#fff7d816');line(127,0,91,h,6,'#fff7d825');
 });
 area('plan',cream,(w,h)=>{
  rect(0,0,w,25,ink);text('烏丸七条',w/2,14,15,cream,w-14);
  for(let i=0;i<5;i++)rect(12+20*i,30,4,84,'#dbcda7');
  for(let j=0;j<6;j++)rect(8,33+14*j,94,3,'#dbcda7');
  rect(10,36,32,22,'#9bb46c');rect(50,30,9,77,'#3b7568');
  rect(8,68,96,8,'#527590');disk(54,72,7,'#cf4c29');
  text('京都駅',79,108,12,ink,42);
 });
 area('running','#22664b',(w,h)=>{
  rect(5,5,w-10,h-10,cream);rect(8,8,w-16,h-16,'#22664b');
  disk(41,24,6,cream);line(39,32,32,50,9,cream);line(29,49,19,63,5,cream);
  line(32,51,47,56,5,cream);line(47,55,42,67,5,cream);
  line(21,41,34,31,4,cream);line(38,36,54,44,4,cream);
 });
 area('guide','#c78a24',(w,h)=>{
  for(let y=3;y<h-2;y+=4){rect(0,y,w,3,'#ffd466');rect(0,y+3,w,.65,'#996311');}
  for(let x=2;x<w;x+=10)rect(x,0,.9,h,'#ab7721');
 });
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 return texture;
}

export function galleryFinish(){
 const map=paint();
 const material=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,vertexColors:true});
 return {material,dispose(){map?.dispose();material.dispose();}};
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

import * as THREE from 'three';

// One locally painted sheet for the dye, cedar grain and the figurines.
// Cast shadows and the grey roof ornaments belong to the street material.
const cells={
 curtain:[0,0,184,256],tablet:[208,0,68,256],valance:[184,0,24,58],
 lady:[276,0,76,80],cat:[352,0,80,80],smile:[432,0,80,80],
 fan:[276,80,118,92],plum:[394,80,118,92],bib:[276,172,94,84],
 elder:[370,172,76,84],fox:[446,172,66,84]
};
export function tankaUV(id){
 const [key,a=0,b=1]=Array.isArray(id)?id:[id];
 const [x,y,w,h]=cells[key],v=1-(y+h-2)/256;
 return [(x+2)/512,v+a*(h-4)/256,(x+w-2)/512,v+b*(h-4)/256];
}

function paint(c,id,w,h){
 const soot='#211818',red='#a91f1f',gold='#f9cc69',shell='#ffe7c3';
 const rect=(x,y,a,b,t)=>{c.fillStyle=t;c.fillRect(x,y,a,b);};
 const ellipse=(x,y,a,b,t,r=0)=>{
  c.fillStyle=t;c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fill();
 };
 const line=(x,y,u,v,s,t)=>{
  c.beginPath();c.lineWidth=s;c.strokeStyle=t;c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 };
 const label=(a,b,j,v,ink)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
  c.font='900 '+j+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  c.fillText(v,a,b,w-8);
 };
 let state=1314;
 const next=()=>((state=Math.imul(state,16807)>>>0)/4294967296);
 if(id==='curtain'||id==='valance'){
  const main=id==='curtain';
  rect(0,0,w,h,main?'#da3c31':'#a32c20');
  for(let i=0;i<w;i+=1.5)rect(i,0,.7,h,i%2?'#47110937':'#ffac6f40');
  for(let y=1;y<h;y+=2)rect(0,y,w,.7,'#ffe29525');
  // The folded curtain spans 1.397 x 1.45 m, but its ink occupies only
  // 180 x 252 texels. Correct the lettering independently of the weave.
  c.save();c.translate(w/2,0);c.scale(main?.75:.7,1);
  for(const [j,s]of [...'丹嘉'].entries()){
   const y=main?70+j*108:17+j*21;
   label(0,y,main?104:19,s,soot);
  }
  c.restore();
  rect(0,h-8,w,1,'#4915036b');
  if(main)for(let i=0;i<2600;i++)rect(w*next(),h*next(),next()+.4,next()*2+.2,'#f9dab122');
  return;
 }
 if(id==='tablet'){
  const g=c.createLinearGradient(0,0,0,h);
  for(const [y,t]of [[0,'#482315'],[.49,'#965030'],[.84,'#d69559'],[1,'#fbdc9f']])g.addColorStop(y,t);
  rect(0,0,w,h,g);
  for(let i=0;i<175;i++)rect(next()*w,next()*h-60,next()*1.2,50+next()*114,i%2?'#390e063f':'#ffd79b54');
  for(const a of [3,63]){
   rect(a,0,2,h,'#331d17ab');ellipse(a+1,h-12,1.3,1.4,'#332622');
  }
  for(const [j,s]of [...'伏見人形'].entries()){
   label(35,48+j*50,46,s,soot);label(33,46+j*50,46,s,'#b1c498');
  }
  return;
 }
 const x=w/2;
 if(id==='fan'||id==='plum'||id==='bib'){
  const rose=id==='plum',bib=id==='bib';
  rect(0,0,w,h,bib?'#fff5df':rose?'#b32321':'#235865');
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
   const u=i*33+j%2*16,v=8+j*19;
   for(let k=0;k<5;k++){
    const a=k*1.2566;
    ellipse(u+Math.sin(a)*4,v+Math.cos(a)*4,2,3.3,bib?'#e5c791':rose?'#ffe5af':'#dc794a',-a);
   }
   ellipse(u,v,2,2,gold);
  }
  for(const s of [-1,1]){
   line(x+s*34,0,x,39,bib?14:17,'#3a2120');
   line(x+s*34,0,x,39,bib?10:13,bib?red:s>0?'#ffb745':'#fbf1cb');
  }
  if(bib){
   ellipse(x,42,13,14,'#99552a');ellipse(x,40,11,11,gold);rect(x-9,37,18,3,soot);
  }else{
   rect(0,42,w,18,'#551d17');rect(0,44,w,13,rose?'#eca54f':'#bf3027');rect(0,47,w,2,gold);
   ellipse(x,50,7,6,shell);
  }
  return;
 }
 const cat=id==='cat',fox=id==='fox',lady=id==='lady',fur=cat||fox;
 rect(0,0,w,h,fur?'#fff8e6':lady?'#fff2de':id==='elder'?'#f7c083':'#ef9c5b');
 if(lady||id==='smile'){
  rect(0,0,w,16,soot);
  for(const s of [-1,1])ellipse(x+s*28,12,18,24,soot,-s*.5);
  if(lady)for(const i of [-1,0,1])ellipse(x+28+i*4,16+i*i*4,3.4,5.6,i?red:gold);
 }
 if(cat)ellipse(x+5,2,15,16,'#cb772a');
 for(const s of [-1,1]){
  const u=x+s*14;
  if(fox)ellipse(u,30,9,3,red,-s*.74);
  else ellipse(u,31,6,1.8,soot,s*.12);
  ellipse(u,40,6.6,cat?5.4:2.6,soot,-s*(fox?.52:.12));
  if(cat)ellipse(u+1,39,1.7,1.7,'white');
  ellipse(x+18*s,53,6,3.8,fur?'#f28866':'#d3614d88');
  if(fur){
   for(const m of [-1,0,1])line(x+s*20,50+m*3,x+s*33,50+m*7,1.2,soot);
   ellipse(x+4*s,55,5,2,soot,-s*.43);
  }else if(!lady)ellipse(x+s*8,57,10,3,'#421d13',s*.46);
 }
 ellipse(x,fur?49:50,fur?4:2,3,fur?red:'#c77849');
 if(!fur)ellipse(x,61,6,3,'#9f211d');
}

export function tankaPigments(){
 const canvas=globalThis.document?.createElement('canvas');
 if(canvas){canvas.width=512;canvas.height=256;}
 const c=canvas?.getContext?.('2d');
 if(c?.ellipse&&c?.fillText&&c?.clip&&c?.createLinearGradient)for(const [key,[x,y,w,h]]of Object.entries(cells)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();paint(c,key,w,h);c.restore();
 }
 const map=c?new THREE.CanvasTexture(canvas):new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
 const m=new THREE.MeshStandardMaterial({map,roughness:.92,vertexColors:true,side:THREE.DoubleSide,
  emissiveMap:map,emissive:'#ffca93',emissiveIntensity:.114});
 m.name='Tanka · clay figures, lettering and dyed cloth';
 return m;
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

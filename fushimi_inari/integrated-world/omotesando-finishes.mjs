import * as THREE from 'three';

// Ground and wall modules follow the existing world-scale UVs. These are
// local, deterministic pigment samples. The darker lower edges and sheltered
// zones stay on their surfaces when the sun, camera and quality preset change.
const cache=new Map();
function pigment(name,w,h,paint){
 if(cache.has(name))return cache.get(name);
 const bytes=new Uint8ClampedArray(w*h*4);
 let seed=281297;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const i=(w*y+x)*4;
  bytes[i+3]=255;paint(bytes,i,x,y,seed/4294967296);
 }
 const map=new THREE.DataTexture(new Uint8Array(bytes.buffer),w,h,THREE.RGBAFormat);
 map.name='Omotesando '+name;
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 cache.set(name,map);
 return map;
}

// The long joints, small mineral specks and hammered edges are visible in
// iqK2tg-TxbY 00:27 and pzqrZKD0eR8 12:37. Nine stones span the 4.8m ribbon.
export function avenueSlabs(){
 const shades=[178,183,174,172,178,184,177,181,174];
 return pigment('jointed granite',288,576,(d,i,x,y,n)=>{
  const column=Math.floor(x/96),j=(y+[0,92,148][column])%576,row=Math.floor(j/192);
  const u=x%96,v=j%192,edge=Math.min(u,96-u,v,192-v);
  const cloud=3.1*Math.sin(x*.1091+Math.sin(y*.02182))*Math.cos(y*.07636+x*.04363);
  const grit=(n-.5)*21+(n<.053?-20:n>.96?19:0);
  const chip=edge<1?64:edge===1?21+(n<.18?28:0):edge<3?-10:0;
  const tone=shades[column+row*3]+grit+cloud-chip;
  d[i]=tone+2;d[i+1]=tone+1;d[i+2]=tone-1;
 });
}

export function avenueCobbles(){
 return pigment('granite setts',256,256,(d,i,x,y,n)=>{
  const row=Math.floor(y/16),q=(x+(row%2)*9)%256,col=Math.floor(q/16);
  const u=Math.abs(q%16-8),v=Math.abs(y%16-8);
  const radius=Math.max(u,v,(u+v)*.59)+(n-.5)*1.7;
  const shade=132+(row*187+col*47+col*row*7)%43;
  const relief=radius>7.3?88-shade:radius>6?((y%16+x%16)%16-8)*2:0;
  const tone=shade+relief+35*(n-.50);
  d[i]=tone+4;d[i+1]=tone+3;d[i+2]=tone-1;
 });
}

// One tile per sheared panel. A thin drip shadow follows the coping, and
// branch-dependent grime is baked into the aged lower margin.
export function limePlaster(){
 return pigment('lime wash',192,192,(d,i,x,y,n)=>{
  const e=(191-y)/191,b=y/191;
  const tint=250-47*(1-e)**19-16*(1-b)**9;
  const drips=(.55+.28*Math.sin(x*.425)+.17*Math.cos(x*1.047));
  const value=tint+11*(n-.52)+2*Math.sin(x*.196)*Math.cos(y*.073)-drips*27*(1-e)**6;
  d[i]=value;d[i+1]=value;d[i+2]=value-1;
 });
}

export function plinthStone(){
 return pigment('scored granite plinth',144,112,(d,i,x,y,n)=>{
  const row=Math.floor(y/56),dx=(x+row*72)%144,dy=y%56;
  const seam=dx<1||dy<1?63:dx===1||dy===1?-20:0;
  const tone=220+39*(n-.5)-seam-39*(1-y/112)**5-(n<.082?28:0);
  d[i]=tone+2;d[i+1]=tone;d[i+2]=tone-4;
 });
}

export function cedarBoards(){
 return pigment('weathered cedar',160,128,(d,i,x,y,n)=>{
  const grain=Math.sin(y*.13+Math.sin(x*.09))+Math.sin(x*.13+Math.sin(y*.05));
  const line=y%32;
  const value=234+4*grain+19*(n-.5)-49*(1-y/128)**3-(line<2?70:line===2?-18:0);
  d[i]=value;d[i+1]=value-8;d[i+2]=value-16;
 });
}

export function streetBark(){
 return pigment('young trunk',128,128,(d,i,x,y,n)=>{
  const groove=Math.sin(x*.638+1.5*Math.sin(y*.049+Math.cos(x*.245)))+Math.cos(x*1.08+y*.098);
  const value=219+groove*12+(n-.5)*34-47*(1-y/128)**6;
  d[i]=value+6;d[i+1]=value;d[i+2]=value-2;
 });
}

export function treeGrating(){
 return pigment('radial tree grate',128,128,(d,i,x,y,n)=>{
  const dx=x-63.5,dy=y-63.5,r=Math.hypot(dx,dy);
  const band=(r-22)%7.55,spoke=Math.abs(Math.sin(Math.atan2(dy,dx)*8));
  const metal=band<2.18||spoke<.19||r>61,shadow=Math.min(1,r/37);
  const value=(r<22?76:metal?(band<1?116:94):45)*shadow+24*(n-.5);
  d[i]=value+7;d[i+1]=value+3;d[i+2]=value-1;
 });
}

export function clippedHedge(){
 return pigment('clipped hedge',96,64,(d,i,x,y,n)=>{
  const bud=8*Math.cos(x*.22+y*.31)+11*Math.sin(x*.34-y*.24);
  const value=196+bud+45*(n-.5)+34*(y/64)-58*(1-y/64)**5;
  d[i]=value-1;d[i+1]=value+5;d[i+2]=value-9;
 });
}

// Separate UV islands keep foliar specks off the stone. The outer leaves
// share the same material with their opaque core, rails and rocks.
export function gardenPigments(){
 const key='garden leaves and rock';
 if(cache.has(key))return cache.get(key);
 const size=192,width=size*3;
 const map=pigment(key,width,size,(d,i,x,y,n)=>{
  if(x<192){
   const blot=Math.sin(x*.132+Math.cos(y*.279))*.6+Math.cos(y*.117+x*.21);
   const vein=Math.sin(x*.056+y*.132+.36*blot);
   const tone=207+blot*13+78*(n-.5)-(n<.07?56:0)-(vein>.94?21:0);
   d[i]=tone+2;d[i+1]=tone;d[i+2]=tone-1;return;
  }
  const tone=x>=size*2?182:104+40*n;
  if(x>=size*2)d[i+3]=0;
  d[i]=tone;d[i+1]=tone+5;d[i+2]=tone-5;
 });
 const bytes=new Uint8ClampedArray(map.image.data.buffer);
 // Overlap broad leaves instead of repeating a grid. In the cutout island
 // only, leave gaps and feather the outer contour around the growing tips.
 for(const cutout of [false,true]){
  const r=cutout?16:5,count=cutout?46:1200;
  for(let k=0;k<count;k++){
   const a=k*2.4,q=Math.sqrt((k+.5)/count);
   const x=cutout?96+q*70*Math.cos(a):Math.floor(96+96*Math.sin(k*.45621));
   const y=cutout?94+q*69*Math.sin(a):k*71%size;
   const angle=a+Math.sin(k*4.005),dx=Math.cos(angle),dy=Math.sin(angle);
   const s=r*(.87+.19*Math.sin(k*3.72)),hue=183+28*Math.sin(k*7.37);
   for(let i=Math.floor(x-r*1.09);i<=x+r*1.09;i++)for(let j=Math.floor(y-r*1.09);j<=y+r*1.09;j++){
    const u=((i-x)*dx+(j-y)*dy)/s,v=((j-y)*dx-(i-x)*dy)/s;
    if(u*u+v*v*3+Math.abs(v*.18)>1)continue;
    const p=((j+size)%size*width+(i+size)%size+size*(cutout?2:1))*4;
    const value=hue+(v>.03?24:2)+u*31-Math.abs(v)*53+(Math.abs(v)<.056?22:0);
    bytes[p]=value;bytes[p+1]=value+4;bytes[p+2]=value-14;bytes[p+3]=255;
   }
  }
 }
 return map;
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

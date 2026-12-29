// Small painted elevations for anonymous background buildings. Metres are
// mapped by kyoto-wall-layout. All windows, slats and cast shadows are drawn
// here. No raster maps, signs or photographs are part of the texture.
import {execFileSync} from 'node:child_process';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const N=1024,size=240,pad=8;
const pixels=Buffer.alloc(N*N*4);
const clip=x=>Math.round(Math.min(255,Math.max(0,x)));
const area=new Uint8ClampedArray(size*size*4);
let seed=231121;
const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
const tint=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3]];
// Alpha contains the inverse lamp strength in the upper half of its range.
// Keep the closed window reflections and lit curtains on separate panes.
function box(x,y,w,h,c,b=c,alpha=1){
 const x1=Math.max(0,Math.round(x)),x2=Math.min(size,Math.round(x+w));
 for(let j=Math.max(0,Math.round(y));j<Math.min(size,Math.round(y+h));j++){
  const z=(j-y)/Math.max(1,h),a=j*size*4;
  for(let i=x1;i<x2;i++)for(let k=0;k<4;k++){
   const v=(c[k]??255)*(1-z)+(b[k]??255)*z,idx=a+i*4+k;
   area[idx]+=alpha*(v-area[idx]);
  }
 }
}
const ink=[41,37,34],teak=[92,66,49],tin=[150,145,132],ivory=[233,228,211];
const shade=(x,y,w,h,k=.48)=>box(x,y,w,h,[8,7,9],[34,29,28],k);
function lip(x,y,w,h=5,c=teak,d=6){
 shade(x+2,y+h,w,d,.35);
 box(x,y,w,h,c,tint(c,.54));box(x,y,w,1,tint(c,1.55));
 box(x,y+h-1,w,1,ink);
}
function sash(x,y,w,h,n=2,wood=ink,lit=0,blind=false){
 shade(x+2,y+3,w,h);
 box(x,y,w,h,wood,tint(wood,1.23));
 const pitch=(w-5)/n;
 for(let i=0;i<n;i++){
  const a=Math.round(x+3+i*pitch),b=Math.round(x+2+(i+1)*pitch),g=b-a;
  const lamp=255-(lit&(1<<i)?112:0);
  const v=1+noise()*.35;
  const sky=tint([71,89,100,lamp],v);
  const dark=tint([23,32,33,lamp+8],v);
  box(a,y+3,g,h-7,dark,sky);
  box(a,y+5,g-1,h*.37,ink,sky,.32);
  if(blind||lamp!==255){
   const c=[132,122,103,lamp];
   box(a+1,y+5,g-2,h-11,c,tint(c,.47),.58);
   for(let p=y+6;p<y+h-8;p+=3)box(a+1,p,g-2,1,tint(c,1.18),c,.31);
  }else{
   for(let j=1;j<g-2;j+=6)if(noise()>.08)box(a+j,y+4,2,h-10,ivory,sky,.09);
   box(a+3,y+5,1,h-11,ivory,sky,.28);
  }
  box(a-1,y+3,1,h-6,tint(wood,2.12));
  box(a,y+3,g,5,[8,8,12],[38,41,47],.43);
 }
 lip(x-2,y+h-2,w+4,3,tint(wood,1.31),3);
}
function rail(x,y,w,h,wood=ink,step=6){
 shade(x,y+6,w,h,.13);
 for(let i=x+1;i<x+w;i+=step){
  box(i,y,2,h,wood,tint(wood,.65));box(i,y,1,h,tint(wood,1.61));
 }
 lip(x-1,y,w+2,3,wood,1);
 lip(x-2,y+h-3,w+4,6,wood,8);
}
function shutter(x,y,w,h){
 box(x-3,y-4,w+6,h+5,ink);box(x,y,w,h,tint(tin,.68),ivory);
 for(let j=y+3;j<y+h-2;j+=3){
  box(x,j,w,1,[90,80,78],tin,.64);
  box(x,j+1,w,1,ivory,ivory,.43);
 }
 for(let i=1;i<4;i++)box(x+w*.25*i,y+h-14,5,2,[67,60,55]);
 shade(x,y,w,8,.4);shade(x,y,4,h,.3);lip(x,y+h-2,w,3,tin);
}
function pipe(x,y,h,r=4){
 shade(x+3,y,r+3,h,.36);box(x,y,r,h,tin,tint(tin,.72));
 box(x,y,1,h,ivory);box(x+r,y,1,h,ink);
 for(let j=y+17;j<y+h;j+=57)lip(x-1,j,r+3,2,ink,2);
}
function vent(x,y,w,h){
 box(x,y,w,h,[96,90,82]);box(x+1,y+2,w-2,h-4,ink);lip(x-2,y-1,w+4,3,tin,2);
 for(let k=y+4;k<y+h-3;k+=3)box(x+1,k,w-2,1,tin);
}
function meter(x,y){
 pipe(x+6,y+4,36,2);
 shade(x+3,y+3,15,23);box(x,y,15,23,ivory,tin);
 box(x+4,y+5,7,6,[47,52,53]);box(x+5,y+6,6,2,[90,108,112]);
 box(x+8,y+16,4,1,[149,51,44]);
}
function post(x,y,h,c=teak){
 shade(x+3,y,6,h,.4);box(x,y,6,h,c,tint(c,.58));
 box(x,y,1,h,tint(c,1.8));
}
function wall(style){
 const wood=style===1||style===3||style===9;
 const base=wood?[164,144,115]:[214,210,201];
 box(0,0,240,240,tint(base,.73),tint(base,1.08));
 for(let i=0;i<240;i++){
  const c=tint(base,1.1+noise()*.19);
  box(i,0,1,240,c,tint(c,.67),.34);
  if(!wood&&noise()>.38)box(i,0,1,27+noise()*52,ink,base,.10);
 }
 if(wood){
  box(0,124,240,103,[92,70,56],teak);
  for(let x=0;x<240;x+=6){
   box(x,124,2,103,ink);box(x+2,124,4,103,tint(teak,1.34+noise()*.43),teak);
  }
  for(const x of [2,117,232])post(x,3,223);
 }else if([2,4,6,10].includes(style)){
  for(let y=8;y<224;y+=6)box(0,y,240,1,tint(base,.68),base,.65);
 }else{
  for(let x=23;x<240;x+=52)box(x,0,1,231,tint(base,.78),base,.75);
  for(let y=28;y<229;y+=43)box(0,y,240,1,tint(base,.54),base,.6);
 }
 box(0,223,240,17,[107,103,98],[62,59,54]);lip(0,221,240,2,tin,3);
 lip(0,0,240,8,wood?teak:[73,67,62],11);
 if(style<6)lip(0,113,240,9,wood?teak:tin,14);
}
function front(id){
 if(id===0){
  sash(21,36,83,59,2,ink,2);sash(139,40,73,56,2,ink,0,true);
  rail(19,70,89,31);pipe(124,6,220);
  shutter(13,136,119,89);sash(153,136,65,88,2,teak,3);meter(217,164);
 }else if(id===1){
  sash(15,32,210,62,6,teak,3,true);rail(11,64,218,37,ink,5);
  sash(18,147,87,62,4,ink,0,true);sash(123,136,92,91,4,teak,3);
  for(let x=23;x<103;x+=5)box(x,147,2,64,teak);
  lip(6,117,228,9,[47,50,54],18);pipe(226,6,216);
 }else if(id===2){
  sash(24,25,191,78,4,ink,12);rail(19,60,204,44,tint(ink,1.76));
  sash(21,152,97,56,3,ink,7,true);sash(153,135,52,89,1,ink);
  lip(132,128,86,6,tin,10);meter(125,157);pipe(10,5,217);
 }else if(id===3){
  sash(27,36,67,56,2,teak);sash(149,36,67,56,2,teak,3,true);
  rail(16,71,208,28,teak,5);
  sash(15,143,69,84,2,teak);shutter(105,135,111,92);meter(87,143);
 }else if(id===4){
  for(const y of [28,139]){
   sash(17,y,91,65,2,ink,y===28?3:0,true);
   sash(137,y,86,65,2,ink,y===28?0:1);
  }
  lip(4,102,231,8,tin);pipe(125,8,217);
 }else if(id===5){
  for(const y of [24,137]){
   sash(14,y,211,82,6,ink,y===24?3:48);
   rail(11,y+46,218,39,ink,8);
  }
  pipe(232,7,217);
 }
}
function flank(id){
 if(id===6){
  for(const y of [45,157]){
   sash(29,y,54,39,2,ink,y===45?0:1,true);
   sash(145,y+1,56,39,2,ink);vent(104,y+2,11,11);
  }
  pipe(118,6,219);
 }else if(id===7){
  sash(52,33,96,56,3,teak,1);sash(162,151,46,33,2,ink,0,true);
  pipe(23,6,218);vent(180,41,17,10);meter(64,163);
 }else if(id===8){
  pipe(39,6,219);for(const y of [45,151])vent(60,y,19,13);
  meter(155,142);sash(130,59,62,29,2,ink);
 }else if(id===9){
  sash(26,46,80,45,2,teak,1);sash(139,53,74,38,3,teak,0,true);pipe(224,7,219);
  sash(121,142,87,44,4,ink);rail(118,143,94,45,teak);
 }else if(id===10){
  for(const y of [59,149]){
   lip(14,y-7,212,4,tin);
   sash(24,y,79,40,3,ink,0,true);sash(140,y,77,40,3,ink);
  }
 }else if(id===11){
  pipe(104,6,216);meter(126,154);
 }else if(id===12||id===13){
  for(const y of [0,120]){
   box(0,y,240,120,[173,169,159],ivory);
   sash(15,y+20,96,79,2,ink,y===0?3:0);
   sash(132,y+20,90,79,2,ink,y===0?0:3,true);
   if(id===12)rail(8,y+65,224,49,teak,7);else lip(0,y+108,240,9,tin);
  }
 }else{
  const tile=id===14;
  box(0,0,240,240,tile?[67,69,73]:[112,111,104]);
  for(let y=0;y<240;y+=tile?10:60)for(let x=0;x<240;x+=tile?8:20){
   const c=tint(tile?[68,71,76]:[121,118,112],1+noise()*.17);
   box(x,y,tile?8:20,tile?10:60,c,tint(c,.62));
   box(x,y,tile?8:20,1,tint(c,.53));box(x+1,y+1,1,tile?9:59,tint(c,1.42));
  }
 }
}
for(let id=0;id<16;id++){
 wall(id);if(id<6)front(id);else flank(id);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const a=(Math.min(239,Math.max(0,y-pad))*240+Math.min(239,Math.max(0,x-pad)))*4;
  const b=4*(N*((id>>2)*256+y)+(id%4)*256+x);
  const grit=noise()*9;
  for(let k=0;k<3;k++)pixels[b+k]=clip(area[a+k]+grit);
  pixels[b+3]=area[a+3];
 }
}
const dir=await mkdtemp(join(tmpdir(),'kyoto-walls-'));
try{
 const target=fileURLToPath(new URL('../fushimi_inari/assets/textures/streets/',import.meta.url));
 const source=join(dir,'walls.pam');
 await mkdir(target,{recursive:true});
 const header='P7\nWIDTH '+N+'\nHEIGHT '+N+'\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n';
 await writeFile(source,Buffer.concat([Buffer.from(header),pixels]));
 execFileSync('cwebp',['-quiet','-m','6','-q','86','-alpha_q','95',source,'-o',join(target,'facades-v1.webp')]);
}finally{await rm(dir,{recursive:true,force:true});}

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

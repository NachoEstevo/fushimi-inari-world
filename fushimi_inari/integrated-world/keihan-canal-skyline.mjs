import * as THREE from 'three';
import {canalBankX} from './keihan-canal.mjs';
import {canalGroves,bankShrubs} from './keihan-canal-banks.mjs';
import {canalSurvey} from './keihan-canal-survey.mjs';
import {lowerBankPines} from './keihan-bridge-bank.mjs';

// Compress the long reaches toward the two ends. Each half of the sheet
// represents one vertical bank, in metres above water. Sky texels carry
// only alpha, so the reflected sky can change colour with the time of day.
export const skyline={width:1024,height:64,rise:16,reach:120,scale:.6375};
const {width,height,rise,reach,scale}=skyline;
const column=d=>Math.floor(width*(.5+scale*d/(reach+Math.abs(d))));
const sideOffset=side=>side===1?width:0;

function houses(features,center){
 const lots=Array(width*2).fill(null);
 for(const b of features.buildings??[]){
  const first=b.points?.[0];
  if(!first||first[0]< -290||first[0]> -164)continue;
  const side=first[0]<canalBankX(-1,first[2])?-1:1;
  let a=Infinity,c=-Infinity,gap=Infinity;
  for(const [x,,z]of b.points){
   a=Math.min(a,z);c=Math.max(c,z);
   gap=Math.min(gap,side*(x-canalBankX(side,z)));
  }
  if(gap< -1||gap>18||!Number.isFinite(gap)||c-a<1.1)continue;
  const survey=canalSurvey.get(b.id);
  const levels=Number.parseInt(b.tags?.['building:levels'])||survey?.floors||2;
  const h=Math.min(11.8,survey?.measured||levels*3.18);
  const lot={a,c,gap,h};
  for(let i=Math.max(column(a-center),0);i<=Math.min(column(c-center),width-1);i++){
   const k=i+sideOffset(side);
   if(!lots[k]||lots[k].gap>gap)lots[k]=lot;
  }
 }
 return lots;
}

// Coarse elevations are only used in reflection. Windows, eaves and foliage
// break up long vertical streaks without a second scene or camera capture.
export function canalSkyline(features,ground,waterY,center){
 const map=new Uint8Array(width*height*2*4);
 const lots=houses(features,center);
 const paint=(x,side,lo,hi,c)=>{
  const start=Math.max(0,Math.round(lo*height/rise)),end=Math.min(height-1,Math.round(hi*height/rise));
  for(let j=start;j<end;j++){
   const i=(x+(j+(side===1?height:0))*width)*4;
   map[i]=c>>16;map[i+1]=c>>8;map[i+2]=c;map[i+3]=0;
  }
 };
 for(let i=3;i<map.length;i+=4)map[i]=255;
 const groundAt=(side,z)=>Math.min(5,Math.max(.55,ground(canalBankX(side,z),z)-waterY));
 for(let i=0;i<width;i++){
  const t=((i+.5)/width-.5)/scale;
  const z=center+reach*t/(1-Math.abs(t));
  for(const side of [-1,1]){
   const base=groundAt(side,z),lot=lots[i+sideOffset(side)];
   const line=(lo,hi,color)=>paint(i,side,lo,hi,color);
   line(0,.57,0x383833);
   line(.57,base,0x606860);
   line(base-.31,base,side>0?0x666454:0x7b8278);
   if(lot){
    const {a,c,h}=lot,top=base+h;
    const edge=Math.min(c-z,z-a);
    line(base,top,edge<.59?0x77776e:a%4< -2?0xc0bba8:0xa9a698);
    for(let j=base+.53;j<top-.72;j+=3.07){
     if(edge>.8&&(z-a)%2.21<1.56)line(j,j+1.69,0x424950);
     line(j+1.57,j+1.88,0x57554e);
    }
    line(top-.48,top+.11,0x494e50);
   }
   if(side<0){
    line(base+.69,base+.92,0x709590);
    if(Math.abs(z)%2.62<.24)line(base,base+.92,0x495960);
   }
  }
 }
 const trees=canalGroves.concat(lowerBankPines.map(([,z,h])=>[z,h]),bankShrubs);
 for(const [z,h]of trees){
  const shrub=h<3;
  const base=groundAt(1,z)-(shrub?.37:0),r=shrub?1.67:h*.354;
  const lo=Math.max(0,column(z-r-center)),hi=Math.min(width-1,column(z+r-center));
  if(hi<=lo)continue;
  for(let x=lo;x<=hi;x++){
   const pct=Math.abs(2*(x-lo)/(hi-lo)-1),shape=Math.sqrt(1-pct*pct);
   if(pct<.139)paint(x,1,base,base+h*.56,0x464135);
   const rough=Math.sin(x*5.26)*.034+Math.cos(x*1.78)*.059;
   const top=base+h*(.61+.39*shape+rough);
   paint(x,1,base+h*(shrub?-.11:.52-.27*shape-rough),top,x%3?0x283e29:0x314833);
   paint(x,1,top-h*.18,top,x%5?0x465c34:0x3d4f2d);
  }
 }
 const atlas=new THREE.DataTexture(map,width,2*height);
 atlas.name='Kamo Canal · bank elevations';
 atlas.colorSpace=THREE.SRGBColorSpace;
 atlas.generateMipmaps=true;atlas.magFilter=THREE.LinearFilter;atlas.minFilter=THREE.LinearMipmapLinearFilter;
 atlas.needsUpdate=true;
 return atlas;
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

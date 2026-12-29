import {shopLightVolume} from './shop-light-volume.mjs';

// Daylight and lamp light inside a typical open shop, path traced once offline
// (scripts/shop-light.cpp). Builders read it per vertex while they assemble a
// front, so bounced light, dark corners and the shade under each board cost
// nothing per frame. One canonical front stands for them all: 4.6 m wide with
// a counter and four boards. It is interpretive, not a survey of any shop.
const [NX,NY,NZ]=shopLightVolume.size;
let volume=null;
function decode(){
 const text=globalThis.atob(shopLightVolume.data),out=new Float32Array(text.length);
 for(let i=0;i<text.length;i++){
  const b=text.charCodeAt(i),c=i%6,j=i%12<6?0:1;
  out[i]=c<3?(b/255)**2*shopLightVolume.peak[j]:b/63.75-2;
 }
 return out;
}
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const cell=new Float64Array(12);

// `wall` is the distance to the nearer side wall, y the height above the shop
// floor and z the depth behind the street edge (negative inside). Writes lamp
// RGB and daylight luminance: the share of light a white surface would return.
export function sampleShopLight(wall,y,z,nx,ny,nz,out=[0,0,0,0]){
 volume??=decode();
 const u=clamp((wall-.06)/.36,0,NX-1),v=clamp((y-.02)/(2.34/(NY-1)),0,NY-1),w=clamp((z+.93)/.135,0,NZ-1);
 const i=Math.min(NX-2,Math.floor(u)),j=Math.min(NY-2,Math.floor(v)),k=Math.min(NZ-2,Math.floor(w));
 cell.fill(0);
 for(let n=0;n<8;n++){
  const a=n&1,b=n>>1&1,c=n>>2,f=(a?u-i:1-u+i)*(b?v-j:1-v+j)*(c?w-k:1-w+k),o=(i+a+NX*(j+b+NY*(k+c)))*12;
  if(f)for(let q=0;q<12;q++)cell[q]+=volume[o+q]*f;
 }
 const lamp=Math.max(.12,1+cell[9]*nx+cell[10]*ny+cell[11]*nz),day=Math.max(.12,1+cell[3]*nx+cell[4]*ny+cell[5]*nz);
 out[0]=cell[6]*lamp;out[1]=cell[7]*lamp;out[2]=cell[8]*lamp;
 out[3]=(cell[0]*.2126+cell[1]*.7152+cell[2]*.0722)*day;
 return out;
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

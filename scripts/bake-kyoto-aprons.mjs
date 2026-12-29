// Regenerate after moving buildings or public streets. The broad field
// stops before the authored station streets and the forecourt of Rōmon.
import {readFile,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {isWalkable,pathWidth} from '../fushimi_inari/geography/geo-core.mjs';
import {apronGrid} from '../fushimi_inari/integrated-world/kyoto-aprons.mjs';

const root=new URL('../fushimi_inari/',import.meta.url);
const {paths,buildings}=JSON.parse(await readFile(new URL('geography/features.json',root)));
const {width:w,depth:h,x:x0,z:z0}=apronGrid;
const wall=new Float32Array(w*h).fill(20),lane=new Float32Array(w*h).fill(20);

function mark(chain,field,gutter,reach){
 for(let k=1;k<chain.length;k++){
  const [ax,,az]=chain[k-1],[bx,,bz]=chain[k],dx=bx-ax,dz=bz-az;
  const den=dx*dx+dz*dz;
  if(!den)continue;
  const margin=gutter+reach;
  const left=Math.max(x0+1,Math.floor(Math.min(ax,bx)-margin));
  const right=Math.min(x0+w-2,Math.ceil(Math.max(ax,bx)+margin));
  const bottom=Math.max(z0+1,Math.floor(Math.min(az,bz)-margin));
  const top=Math.min(z0+h-2,Math.ceil(Math.max(az,bz)+margin));
  for(let z=bottom;z<=top;z++)for(let x=left;x<=right;x++){
   const u=x-ax+.5,v=z-az+.5,t=Math.max(0,Math.min(1,(u*dx+v*dz)/den));
   const a=u-t*dx,b=v-t*dz,dist=Math.sqrt(a*a+b*b)-gutter;
   const i=(z-z0)*w+(x-x0);
   if(dist<field[i])field[i]=dist;
  }
 }
}

const paved=new Set(['unclassified','service','tertiary','secondary','residential','living_street']);
for(const p of paths){
 const t=p.tags;
 if(!paved.has(t.highway)||!isWalkable(t)||['earth','dirt','grass','gravel','unpaved'].includes(t.surface))continue;
 mark(p.points,lane,pathWidth(t)*.5,13);
}
for(const house of buildings){
 const t=house.tags;
 if(t.religion||t.amenity==='place_of_worship'||['temple','shrine','roof'].includes(t.building))continue;
 mark(house.points,wall,0,16);
}

function fade(d,near,far){
 const t=Math.min(1,Math.max(0,(d-near)/(far-near)));
 return 1-t*t*(3-2*t);
}
const output=Buffer.alloc(w*h);
let n=0;
for(let i=0;i<w*h;i++){
 if(lane[i]>12||wall[i]>15)continue;
 const x=x0+(i%w)+.5,z=z0+Math.floor(i/w)+.5;
 // Give precedence to the quarter-metre field in the core and keep
 // the sacred approaches, timbered slopes and water margins separate.
 const outer=Math.max(-365-x,x+48,-251-z,z-166);
 const core=1-fade(outer,0,11);
 const west=Math.max(fade(x,-61,-24),1-fade(Math.abs(z),207,284));
 const built=Math.max(fade(lane[i],3.2,7)*fade(wall[i],8,15),
   fade(lane[i],7,12)*fade(wall[i],3,7));
 const mask=built*core*west;
 if(!mask)continue;
 const contact=fade(wall[i],0,2.4);
 const weight=mask*(128+112*contact);
 output[i]=4*Math.round(weight/4);
 if(output[i])n++;
}
const data=gzipSync(output,{level:9});
await writeFile(new URL('integrated-world/kyoto-aprons-v1.gz',root),data);
console.log(n,'occupied cells,',data.length,'compressed bytes');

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

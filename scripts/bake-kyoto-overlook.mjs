// A reduced western view for the eastern ridge from Kiyomizu-dera to Chion-in.
// Only the measured outlines in the shipped PLATEAU cells are sampled.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {heightAt} from '../fushimi_inari/geography/geo-core.mjs';

const output=new URL('../fushimi_inari/integrated-world/kyoto-overlook-data.mjs',import.meta.url);
const blocks=new Map();
let count=0;
for(const district of ['west','central','gojo','higashiyama','nijo','sanjo','gyoen','okazaki']){
 const dir=new URL('../fushimi_inari/geography/kyoto/'+district+'/',import.meta.url);
 const {terrain}=JSON.parse(readFileSync(new URL('survey.json',dir)));
 for(const name of readdirSync(dir).filter(n=>/^bldg-.*json$/.test(n)).sort()){
  for(const {x,z,p,h,r} of JSON.parse(readFileSync(new URL(name,dir)))){
   if(x>940||x< -2850||h<2.65)continue;
   if(Math.hypot(x-600.14,z+3497.27)<18)continue; // Yasaka Pagoda
   if(Math.abs(x+1216)<42&&Math.abs(z+2272)<34)continue; // Kyoto Tower
   const north=z< -3630;
   const dx=1112-x,dz=z+(north?4245:3075);
   const rad=Math.hypot(dx,dz),size=Math.max(11,Math.round(rad*.035));
   // Quantise the annulus before its azimuth. Keep one silhouette per
   // angular bin, prioritising prominent measured rooflines.
   const key=(north?1e6:0)+Math.floor(Math.log(rad)*13)*4096+Math.floor(Math.atan2(dz,dx)*31);
   const widths=p.map(v=>v[0]),depths=p.map(v=>v[1]);
   const w=Math.max(...widths)-Math.min(...widths),d=Math.max(...depths)-Math.min(...depths);
   const y=heightAt(terrain,x,z);
   let top=h;
   for(let i=1;r&&i<r.length;i+=3)top=Math.max(top,r[i]);
   if(w<3||d<3||top>89||y>100)continue;
   const score=top+Math.min(size,Math.sqrt(w*d))*.56;
   count++;
   if(blocks.get(key)?.score>=score)continue;
   blocks.set(key,{x,z,y,w,d,top,score,size});
  }
 }
}

const bytes=Buffer.alloc(blocks.size*8);
let i=0;
for(const [,{x,z,y,w,d,top,size}]of [...blocks.entries()].sort(([a],[b])=>a-b)){
 bytes.writeInt16LE(Math.round(x),i);bytes.writeInt16LE(Math.round(z),i+2);
 bytes[i+4]=Math.round(y*2);
 bytes[i+5]=Math.min(255,Math.round(top*2));
 bytes[i+6]=Math.min(128,Math.round(Math.max(w,size*.83)));
 bytes[i+7]=Math.min(128,Math.round(Math.max(d,size*.83)));
 i+=8;
}
const license=readFileSync(new URL('./kyoto-central.mjs',import.meta.url),'utf8').split('/* SPDX-')[1];
const result='// PLATEAU and GSI. Regenerate with node scripts/bake-kyoto-overlook.mjs\n'+
 'export const rooflines=\n'+bytes.toString('base64').match(/.{1,116}/g).map(line=>" '"+line+"'").join('+\n')+';\n\n/* SPDX-'+license;
if(process.argv.includes('--check')){
 if(readFileSync(output,'utf8')!==result)throw Error('Rebuild the Kiyomizu skyline from the current city cells');
}else writeFileSync(output,result);
console.log({candidates:count,buildings:blocks.size,bytes:bytes.length});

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

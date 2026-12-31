import {streetCrossing} from './kyoto-passage.mjs';

// Sections are surveyed ways, or [way, first, end) for a part of a way.
// A negative sign walks a section in reverse. At a district boundary
// the two halves of the same way have a shared, interpolated endpoint.
export function wayLine(paths,sections){
 const out=[];
 for(const section of sections){
  const [id,start=0,end]=Array.isArray(section)?section:[section];
  const way=paths.find(p=>p.id==='way/'+Math.abs(id));
  if(!way)throw new Error('Missing Kyoto route segment '+Math.abs(id));
  const points=way.points.slice(start,end);
  if(id<0)points.reverse();
  for(const [x,,z]of points){
   const last=out.at(-1);
   if(!last||Math.abs(x-last[0])+Math.abs(z-last[1])>.05)out.push([x,z]);
  }
 }
 return out;
}

// Hachijō exit, past the hotel and between Sakura and Kaede. Cross
// Aburanokōji at grade to reach the north pavement of Tōji-michi.
export function pastMall(central,west){
 return [streetCrossing.slice(),...wayLine(central,[-1313606918,-290890998,-1313606917,-1351592037,-1351592038,
  -1351585056,-1351585057,1351585054,1351585055,476023723,1453797803,1453797804,[1453797789,0,2],-1351689937]),
  ...wayLine(west,[-1351689937,[1120094089,10,14]]).slice(1)];
}

export function aeonWalk(central,west){
 return [...pastMall(central,west),...wayLine(west,[1282807547,1282807551,1282807552,1282807553,
  1282807554,1282807548,-1282807549,[-1282807534,1]]).slice(1)];
}

// OSM has sidewalk=both here but only the east end is surveyed separately.
// Continue along the north side to the zebra crossing at Ōmiya.
export function tojiPavement(paths,south=false){
 if(south)return [...wayLine(paths,[[-1282807547,2,3]]),
  ...wayLine(paths,[[284813221,2,24]]).map(([x,z])=>[x,z+3.95]),wayLine(paths,[[466074113,11,12]])[0]];
 const start=wayLine(paths,[[1120094089,16,17]])[0];
 const bend=wayLine(paths,[[466074113,8,9]])[0];
 return [start,...wayLine(paths,[[284813221,6,24]]).map(([x,z])=>[x,z-4.04]),bend];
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

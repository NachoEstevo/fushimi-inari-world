export const seasons=['spring','autumn'];
export const validSeason=value=>seasons.includes(value)?value:'spring';
const hash=(x,z)=>{const n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n);};
function noise(x,z){
  const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz;
  const u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const a=hash(ix,iz)*(1-u)+hash(ix+1,iz)*u,b=hash(ix,iz+1)*(1-u)+hash(ix+1,iz+1)*u;
  return a*(1-v)+b*v;
}
export function woodlandPatch(x,z){return .55*noise(x/110,z/110)+.30*noise(x/43,z/43)+.15*hash(x,z);}
// Majority evergreen; only deciduous groups change to warm autumn hues.
export function canopyPalette(season,a,b,c,flowering=false){
  const deciduous=a>.64;
  if(season==='spring'&&flowering)return [.94,.24,.40+b*.13];
  if(season==='autumn'&&deciduous)return [.025+b*.105,.64+c*.20,.12+b*.07];
  return [.23+c*.065,.32+a*.15,(season==='spring'?.065:.045)+b*.04];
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

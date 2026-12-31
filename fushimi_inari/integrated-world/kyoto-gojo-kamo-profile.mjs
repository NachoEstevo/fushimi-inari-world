import {heightAt} from '../geography/geo-core.mjs';

// Grid elevations in the geospatial survey span both banks but do not
// describe the cut beneath the bridges. Preserve the streets' original
// DEM and lower only the background paving in the river corridor.
export const mouth=-2830,north=-4622;

export const points=(ways,id)=>ways.find(w=>w.id==='way/'+id).points.map(([x,,z])=>[x,z]);
export const clamp=t=>Math.max(0,Math.min(1,t));
// Elevation of the riverside paths. Keep the Sanjō seam on the same
// datum as Ponto-chō. The ground samples at a bridge describe its road.
const elevations=[[-4622,29.4376-(north-mouth)*.00318],[-4880,35.72],[-5128,36.28],[-5405,37.9],
 [-5613,39.53],[-5902,41.31],[-6088,42.67],[-6310,44.18],[-6510,45.69],
 [-6712,47.19],[-6861,48.14],[-6940,48.71],[-7060,49.53],[-7300,51.34],[-7438,52.32]];
const blend=(a,b,t)=>a+(b-a)*t;
export function waterY(z){
 if(z>=north)return 29.4376-(z-mouth)*.00318;
 for(let i=1;i<elevations.length;i++){
  const [next,high]=elevations[i];
  if(z<next)continue;
  const [prev,low]=elevations[i-1];
  return blend(low,high,clamp((prev-z)/(prev-next)));
 }
 return elevations.at(-1)[1];
}

function along(line,z){
 let a=0,b=line.length-1;
 while(a+1<b){
  const m=(a+b)>>1;
  if(line[m][1]<z)a=m;else b=m;
 }
 const [x,u]=line[a],[v,w]=line[b];
 return blend(x,v,clamp((z-u)/(w-u)));
}
function edges(water,z){
 const k=Math.min(mouth-.0001,Math.max(north+.0001,z));
 let l=Infinity,r=-Infinity;
 for(let i=1;i<water.length;i++){
  const [x,a]=water[i-1],[u,b]=water[i];
  if((a<k)===(b<k))continue;
  const p=blend(x,u,(k-a)/(b-a));
  l=Math.min(l,p);r=Math.max(r,p);
 }
 return {l,r};
}

// X coordinates on either side vary considerably at the Matsubara bend.
// Interpolate the two surveyed promenade axes separately from the water.
function banks({paths,water}){
 const ring=points(water,27793848);
 const east=points(paths,553116851).concat(points(paths,161443060)).reverse();
 const west=points(paths,112551699).concat([points(paths,1080465998)[1]]);
 const canal=points(water,532008130).sort((a,b)=>a[1]-b[1]);
 const rows=[];
 for(let z=mouth;z>=north;z-=2){
  const {l,r}=edges(ring,z),e=along(east,z);
  const channel=along(canal,z);
  const w=z<=-3221.709?along(west,z):l-2.28;
  const t=clamp((-z-3196)/25.709);
  const path=blend(l-2.28,w,t);
  // The west approach to Gojō has no public lower towpath.
  const westRim=blend(l-4.76,Math.min(channel-1.73,path-3.55),t);
  rows.push({z,l,r,w:path,e,channel,westRim,eastRim:e+2.63});
 }
 return {east,west,rows};
}
export function section(rows,z,out={}){
 const t=clamp((rows[0].z-z)/(rows[0].z-rows.at(-1).z))*(rows.length-1);
 const i=Math.min(rows.length-2,Math.floor(t)),a=rows[i],b=rows[i+1],k=t-i;
 out.z=z;
 out.l=blend(a.l,b.l,k);out.r=blend(a.r,b.r,k);
 out.w=blend(a.w,b.w,k);out.e=blend(a.e,b.e,k);
 if(a.left!==undefined){out.left=blend(a.left,b.left,k);out.right=blend(a.right,b.right,k);}
 out.channel=blend(a.channel,b.channel,k);
 out.westRim=blend(a.westRim,b.westRim,k);out.eastRim=blend(a.eastRim,b.eastRim,k);
 return out;
}
const bankCache=new WeakMap();
export function bankData(source){
 if(!bankCache.has(source))bankCache.set(source,banks(source));
 return bankCache.get(source);
}

// At z = −2830 the existing Shichijō block has already lowered the grid
// samples under the OSM water polygon. Reproduce that exact cross-section.
function seam(x,raw){
 const k=Math.floor(x/10)*10;
 const at=u=>{
  const d=Math.max(-513.71212829-u,u+461.808065017);
  return blend(raw(u,mouth),waterY(mouth)-.75,clamp((6-d)/7));
 };
 return blend(at(k),at(k+10),(x-k)*.1);
}
export function lowLevel(z,east){
 const y=waterY(z)+.786;
 return east?blend(y,31.701327326,clamp((z-mouth+38)/38)):y;
}
export function kamoGrade(source,ground){
 const {rows}=bankData(source),row={};
 return (x,z)=>{
  if(x< -561||x> -4||z>mouth||z<north)return ground(x,z);
  if(z===mouth)return seam(x,ground);
  section(rows,z,row);
  const outside=Math.max(row.westRim-x,x-row.eastRim);
  if(outside>=17)return ground(x,z);
  const t=clamp((17-outside)/8);
  return blend(ground(x,z),waterY(z)-.76,t);
 };
}
// The last ten-metre grid interval at Shichijō slopes sideways across
// the lower path. Ease it out gradually so the full walking width joins.
export function eastWalk(x,row,source){
 const {e,z}=row;
 if(z<=mouth-38)return lowLevel(z,true);
 const slope=mouthLevel(x-e-457.524,source)-mouthLevel(-457.524,source);
 return lowLevel(z,true)+slope*(z-mouth+38)/38;
}
export function mouthLevel(x,source){
 return seam(x,(a,b)=>heightAt(source.terrain,a,b))+.09;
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

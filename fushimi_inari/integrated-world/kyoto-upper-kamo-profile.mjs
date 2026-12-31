import {clamp,points,waterY,section} from './kyoto-gojo-kamo-profile.mjs';

export {waterY as riverY,section as upperSection} from './kyoto-gojo-kamo-profile.mjs';
const blend=(a,b,t)=>a+(b-a)*t;
export const trailY=z=>waterY(z)+.786;

export const eastLower=[161443060,553116854,553116853,105051325,105051310,105051315];
export const lowerWays=[112551699,...eastLower];
function series(data,ids){
 const list=[];
 for(const id of ids)if(data.some(w=>w.id==='way/'+id))list.push(...points(data,id));
 list.sort((a,b)=>b[1]-a[1]);
 return z=>{
  for(let i=1;i<list.length;i++){
   const [x,t]=list[i-1],[u,v]=list[i];
   if(t===v||z<v)continue;
   return blend(x,u,clamp((t-z)/(t-v)));
  }
  return list.at(-1)[0];
 };
}
function bounds(ring,z){
 let lo=Infinity,hi=-Infinity;
 for(let i=1;i<ring.length;i++){
  const [x,t]=ring[i-1],[u,v]=ring[i];
  if((v<z)===(t<z))continue;
  const k=blend(x,u,(z-t)/(v-t));
  lo=Math.min(lo,k);hi=Math.max(hi,k);
 }
 return [lo,hi];
}

// The river splits at the confluence. Use the member ways of the water
// relations too. Some of these banks have no tags on their own.
function channelBanks(main,forks,z,west,east){
 const k=z===-5902&&forks.length?z-.0001:z+.0001;
 let [l,r]=bounds(main,k),left=0,right=0;
 if(k< -6309&&forks.length){
  const [weir,kamo,takano,upWest,upEast]=forks;
  const [s,t]=bounds(weir,k);
  // Both arms have a slanted cut across the river at the cadastral
  // boundary. Join the two halves at the same z, not at one mean z.
  const [aa,bb]=bounds(kamo,k),[cc,dd]=bounds(upWest,k);
  const [uu,vv]=bounds(takano,k),[ww,yy]=bounds(upEast,k);
  const a=k< -7406?west+8.1:Math.min(aa,cc),b=k< -7421?-304+(k+7422)*.49:Math.max(bb,dd);
  const u=Math.min(uu,ww),v=Math.max(vv,yy);
  l=Math.min(l,s,a,u);r=Math.max(r,t,b,v);
  if(z<=-6940){
   left=Math.min(-88.6,b);
   right=Math.max(-81.26,u);
  }
 }
 if(!Number.isFinite(l))l=west+5;
 if(!Number.isFinite(r))r=east-5;
 return {l:Math.max(l,west+2.29),r:Math.min(r,east-2.17),left,right};
}
export function upperRows({paths,water,riverbeds}){
 const west=series(paths,[112551699]),east=series(paths,eastLower);
 const upper=water.some(w=>w.id==='way/205301501');
 const south=upper?-5902:-4622,north=upper?-7438:-5902;
 const main=points(water,27793848);
 const forks=upper?[...riverbeds.map(w=>w.points.map(([x,,z])=>[x,z])),
  ...[205301501,205301509,205301513].map(id=>points(water,id))]:[];
 const misosogi=series(water,[532008130,312601583,312601585]);
 const rows=[];
 for(let z=south;z>=north;z-=2){
  const w=west(z),e=east(z);
  const {l,r,left,right}=channelBanks(main,forks,z,w,e);
  const t=clamp((-z-4622)/69);
  const cw=clamp((z+6514)/9)*1.28,channel=cw?Math.min(misosogi(z),w-4.26):w-4.26;
  const westRim=Math.min(w-3.86,channel-cw-.45);
  const eastRim=e+2.63+t*2.05;
  rows.push({z,l,r,w,e,cw,channel,westRim,eastRim,left,right});
 }
 return rows;
}

const cache=new WeakMap();
export function riverRows(source){
 if(!cache.has(source))cache.set(source,upperRows(source));
 return cache.get(source);
}
export function upperGrade(source,ground){
 const rows=riverRows(source),row={};
 return (x,z)=>{
  if(x< -420||x>240)return ground(x,z);
  section(rows,z,row);
  const island=z< -7010?Math.min(x-row.left-4,row.right-4-x,-7010-z):-1;
  const edge=Math.max(row.westRim-x,x-row.eastRim,island);
  return edge>=17?ground(x,z):blend(ground(x,z),waterY(z)-.76,clamp((17-edge)/8));
 };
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

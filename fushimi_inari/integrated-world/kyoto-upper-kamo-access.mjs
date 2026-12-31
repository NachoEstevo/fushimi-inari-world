import {wayLine} from './kyoto-aeon-walk.mjs';
import {points,clamp} from './kyoto-gojo-kamo-profile.mjs';
import {roadHeight} from './kyoto-gojo-kamo-crossings.mjs';
import {bankFlight,stairHeight} from './kyoto-river-steps.mjs';
import {riverRows,upperSection,trailY,lowerWays} from './kyoto-upper-kamo-profile.mjs';
import {upperBridges} from './kyoto-upper-kamo-crossings.mjs';

export const upperPlots=new Set([27793848,579610084,205301501,205301509,205301513,278411068,280727153].map(k=>'way/'+k));
// Toe to landing, with the level sections along each bank included.
const sanjo=[
 [true,[-268683774,-268683772],1],[true,[450686623],1],
 [false,[-318351171,-318351172],1],
 [false,[-1078850832,-318351183,-318351182,-1078850831],1],
 [false,[1078839539,318351174,1078839538]],[true,[464674320],0,true],
 [true,[464674321]],[true,[105051331],0,true],[true,[105051329],0,true],
 [false,[-591409364],0,true],[true,[-273961155],0,true]
];
const gyoen=[
 [true,[-273961159],0,true],[false,[318351206,318351207],1],
 [true,[464674322]],[true,[-464674328]],[true,[464674329],0,true],
 [true,[-273961157],0,true],[true,[1189866982]],[true,[-406120197]],
 [false,[-278316616]],[true,[-317926649],0,true],[false,[-278316615],0,true],
 [true,[464674331],0,true],[true,[-464674332]],[true,[464674334],0,true]
];
// The two Demachi arms meet at the very tip of the island. Kōjin
// and Nijō each have a flight down from the bicycle paths to the ford.
const fords=[
 [[-318351163,-318351166,-318351164,-318351165,-105051322],318351164,'boats'],
 [[318351200,318351201,318351202,1106236354,1106236353,318351204,318351203],1106236354,'turtles'],
 [[112550550,297202403,[297202402,0,2]],297202403,'plovers'],
 [[[297202402,1],297202401,297202404],297202401,'delta']
];
const island=[112550551,350273989,350273988,350273990,278316617,278316619,278316618];
const lower=new Set([...lowerWays,...island,...[...sanjo,...gyoen].flatMap(s=>s[1]),
 ...fords.flatMap(f=>f[0]),318351175,318351177,318351178,579610079,579610080,1367268123,
 1078850826,1078850829,1078850828,1078850827,1078850825,464674322,464674325,318351205,
 1078225577,1078839544,1078839545,1078839546,1078681992,1078681986,1078681989,1078681990,
 1078225573,1078225574,1078225575,1148627347,1148627348,1148627349,1148627350,1148627353,
 1148627355,1148627358,317926694,317926708,278316623,350273995
].map(id=>'way/'+Math.abs(Array.isArray(id)?id[0]:id)));
export const upperSegment=id=>lower.has(id);
export function fordPath(paths,n){return wayLine(paths,fords[n][0]);}

function crossing(paths,n){
 const [ids,id,kind]=fords[n];
 const line=wayLine(paths,ids),main=points(paths,id);
 const [x,z]=line[0],[u,v]=line.at(-1),distance=Math.hypot(u-x,v-z);
 const dx=(u-x)/distance,dz=(v-z)/distance;
 const extent=main.map(([a,b])=>(a-x)*dx+(b-z)*dz);
 // Let the two island landings reach the gravel before descending.
 // The mapped end nodes sit just inside the water polygon.
 const first=kind==='delta'?4.46:.68,last=kind==='plovers'?5.92:.69;
 const start=Math.max(Math.min(...extent),first+2.34);
 const end=Math.min(Math.max(...extent),distance-last-2.34);
 const step=(end-start)/Math.round((end-start)/1.31);
 const at=(a,b=0)=>[x+dx*a-dz*b,z+dx*b+dz*a];
 const height=s=>{
  const y=z+dz*s;
  const amount=clamp(Math.min((s-first)/(start-first),(distance-last-s)/(distance-end-last)));
  return trailY(y)-.508*amount;
 };
 return {id,kind,x,z,u,v,dx,dz,distance,start,end,step,at,height};
}
export function islandFloor(z,ground,x){
 const k=clamp((-z-6997.098)/16.531);
 const y=trailY(z);
 return y+(ground(x,z)+.09-y)*k;
}
const cache=new WeakMap();
export function upperPlan(source){
 if(cache.has(source))return cache.get(source);
 const rows=riverRows(source),north=rows[0].z===-5902;
 const {paths}=source;
 const stairs=(north?gyoen:sanjo).map(([east,ids,lo=0,ramp=false])=>{
  const line=wayLine(paths,ids);
  // A short flat flare separates long, shallow ramps from the towpath.
  // Keep their retaining kerbs out of the through lane at ankle height.
  if(ramp){
   const [[x,z],[u,v]]=line,d=Math.hypot(u-x,v-z);
   if(d>15){
    const s=east?1:-1,run=Math.min(6,d*.22);
    const a=x+run*(u-x)/d;
    line.splice(1,0,[x+s*Math.max(s*(a-x),2.77),z+run*(v-z)/d]);
   }
  }
  return bankFlight(line,{east,lo,r:ramp?1.37:1.19,ramp,low:trailY,landing:ramp?1.57:ids[0]===464674321?2.15:undefined});
 });
 const bridges=upperBridges(paths,north);
 const crossings=(north?[1,2,3]:[0]).map(n=>crossing(paths,n));
 const plan={rows,stairs,bridges,crossings,row:{},local:{}};
 cache.set(source,plan);
 return plan;
}

export function upperLevel(x,z,ground,source,previous){
 if(x< -410||x>230||z> -4622||z< -7438)return;
 const plan=upperPlan(source),row=upperSection(plan.rows,z,plan.row);
 if(x<row.westRim-33||x>row.eastRim+31)return;
 const path=Math.min(Math.abs(row.w-x),Math.abs(row.e-x)),low=trailY(z);
 for(const b of plan.bridges){
  if(z<Math.min(b.z,b.v)+b.lo-2||z>Math.max(b.z,b.v)+b.hi+2)continue;
  const {s,t}=b.axes(x,z,plan.local);
  if(s<-.24||s>b.d+.24||t<b.lo-.22||t>b.hi+.22)continue;
  if(Math.abs(previous-low)<1.43){
   if(path<1.76)return low;
   if(z< -7013&&x>=row.left+1&&x<=row.right-1)return ground(x,z)+.09;
   return null;
  }
  if(t<b.lo+.26||t>b.hi-.26)return null;
  return b.height(x,z,s,ground)+roadHeight(b,t);
 }
 for(const c of plan.crossings){
  if(z<Math.min(c.z,c.v)-2||z>Math.max(c.z,c.v)+2)continue;
  const s=(x-c.x)*c.dx+(z-c.z)*c.dz,t=(z-c.z)*c.dx-(x-c.x)*c.dz;
  if(s>=-.38&&s<=c.distance+.38&&Math.abs(t)<.69)return c.height(s);
 }
 if(z< -6939.62&&x>row.left+.38&&x<row.right-.38){
  if(z< -7070&&x>row.left+5.6&&x<row.right-5.6)return;
  return islandFloor(z,ground,x);
 }
 if(path<=.71&&Math.abs(previous-low)<.177)return low;
 for(const step of plan.stairs){
  if(x<step.x0||x>step.x1||z<step.z0||z>step.z1)continue;
  const y=stairHeight(step,x,z,ground);
  if(y!==undefined&&(!Number.isFinite(previous)||Math.abs(previous-y)<.42||path>1.28))return y;
 }
 if(path<1.5)return Number.isFinite(previous)&&Math.abs(previous-low)>1.16?null:low;
 if(x>row.westRim&&x<row.eastRim||x>row.l&&x<row.r)return null;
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

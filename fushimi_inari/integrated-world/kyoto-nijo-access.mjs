import {insideRing,segmentDistance} from './forest-floor.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';

const causeway=[-1414650794,-1414715170,379428636,818018397,818018396];
const karam=[...causeway,[818403688,0,4],-818018388,-818018389,[-1415361474,1]];
const ramp=[187143762,379096861,379096858];
const ninomaru=[[-1415361474,0,2],[-99404097,16],99404103,[-99404071,0,20],[-179287337,1,3],
 179287335,187143900,818729551,187143899,179287333,179287331,[-179287340,0,5],...ramp];
const west=[-379096858,-379096861,-187143762,179287340,-369615138,-187143902,-187143901,-99192091,
 1263528046,1263528045,[99192092,0,8],397246624,[-369449413,20],369449429];
const tea=[-369449429,[-369449413,15,21],[-369449412,17],369449414,[99192092,14],
 [-818403688,0,2],-818018396,-818018397,-379428636,1414715170,1414650794];

export const nijoView=[-2341.627,-5164.378];
const terrace=[[-2347.11,-5164.619],nijoView];
const lookout=[[-2342.078,-5153.677],[-2352.366,-5154.046],[-2352.081,-5164.811],terrace[0]];
function course(points){
 const result=[points[0]];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],L=Math.hypot(u-x,v-z);
  if(L<.03)continue;
  const n=Math.ceil(L/48);
  for(let j=1;j<n;j++)result.push([x+(u-x)*j/n,z+(v-z)*j/n]);
  result.push(points[i]);
 }
 return result;
}
export const nijoRoute=paths=>course(wayLine(paths,karam));
export const nijoKeep=paths=>course([...wayLine(paths,ninomaru),...terrace]);
export const nijoGarden=paths=>course([nijoView,...lookout,...wayLine(paths,west)]);
export const nijoReturn=paths=>course(wayLine(paths,tea));
export const nijoExit=paths=>course([...nijoKeep(paths),...nijoGarden(paths),...nijoReturn(paths)]);
export const nijoLoop=paths=>course([...nijoRoute(paths),...nijoExit(paths)]);

// Only the named buildings being reconstructed replace city geometry.
// Small service buildings beyond the palaces and adjoining homes stay.
const replaced=new Map([
 [-2455.66,-5065.44],[-2279.21,-5098.92],[-2396.07,-5139.38],[-2445.17,-5293.47],
 [-2269.42,-5339.67],[-2244.37,-5349.63],[-2256.9,-5203.19],[-2404.65,-5248.39],
 [-2261.59,-5264.94],[-2417.87,-5243.76],[-2380.4,-5306.95],[-2277.04,-5241.75],
 [-2065.86,-5105.68],[-2179.88,-5120.72],[-2095.05,-5032.05],[-1987.69,-5081.95],
 [-1985.68,-5132.9],[-1980.48,-5022.43],[-1987.61,-5101.41],[-2043.22,-5113.83],
 [-2177.11,-5376.52],[-2169.88,-5279.91],[-2077.79,-5176.76],[-2160.81,-5306.72],
 [-2202.22,-5207.23],[-2048.31,-5388.08],[-2024.21,-5264.69],[-2047.45,-5211.88],
 [-2007.12,-5218.26],[-1984.51,-5177.61],[-1970.97,-5091.14],[-1979.68,-5237.18]
]);
export const replacesNijoShell=(x,z)=>z!==undefined&&replaced.get(x)===z;

export const keepY=47.034,landingY=43.544;
export const keepLocal=(x,z)=>[(x+2347.208)*.999407+(z+5167.629)*.03443,
 (z+5167.629)*.999407-(x+2347.208)*.03443];
const plans=new WeakMap();
function basin(id,y,outline,holes){
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const [x,z] of outline){
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
 }
 return {id,y,outline,holes,left,right,top,bottom};
}
export function nijoPlan(source){
 if(plans.has(source))return plans.get(source);
 const plots=new Map();
 for(const {id,points} of source.castle){
  const outline=points.map(([x,,z])=>[x,z]);
  if(outline[0][0]===outline.at(-1)[0]&&outline[0][1]===outline.at(-1)[1])outline.pop();
  const {left,right,top,bottom}=basin(id,0,outline,[]);
  plots.set(+id.slice(4),{x:(left+right)*.5,z:(top+bottom)*.5,w:right-left,d:bottom-top,outline,points});
 }
 const ring=id=>plots.get(id).outline;
 // OSM splits the outer water body at the two intact bridges. Stitch
 // these collinear ends before triangulation to avoid visible seams.
 const w=ring(108448799),e=ring(817810859);
 const outer=[...w.slice(0,15),...e.slice(3)],inner=[...w.slice(15),...e.slice(0,3)];
 const water=[
  basin('outer',36.383,outer,[inner]),
  basin('inner',36.886,ring(99019169),[ring(99019156)]),
  basin('ninomaru',39.845,ring(687790460),[99404083,369784217,784083622].map(ring)),
  basin('seiryu',40.952,ring(369449409),[369449410,369449408].map(ring))
 ];
 const bridges=[];
 for(const [id,r]of [[379428636,6.77],[378095015,5.421],[187143900,2.341],[187143901,2.883],
  [397246621,.999],[397246623,.979],[99404080,.913],[381457977,.927],[784083624,.884],[784083625,.891]]){
  const [a,...rest]=wayLine(source.paths,[id]),b=rest.at(-1);
  bridges.push({id,r,a,b,len:Math.hypot(b[0]-a[0],b[1]-a[1])});
 }
 const climb=wayLine(source.paths,ramp);
 // Mitred stair edges share one cross-section at each turn. The same
 // coordinates drive both the treads and the player's continuous ramp.
 const stairs=climb.slice(1).map(([u,v],i)=>{
  const [x,z]=climb[i],len=Math.hypot(u-x,v-z);
  return {x,z,len,dx:(u-x)/len,dz:(v-z)/len,start:0,end:0};
 });
 for(let i=1;i<stairs.length;i++){
  const a=stairs[i-1],b=stairs[i];
  b.start=(a.dx*b.dz-a.dz*b.dx)/(1+a.dx*b.dx+a.dz*b.dz);a.end=-b.start;
 }
 const plan={plots,water,bridges,climb,stairs};plans.set(source,plan);return plan;
}

export function inBasin({left,right,top,bottom,outline,holes},x,z){
 return x>=left&&x<=right&&z>=top&&z<=bottom&&insideRing(x,z,outline)&&!holes.some(p=>insideRing(x,z,p));
}
function fortLevel(x,z,plan,ground){
 const [u,v]=keepLocal(x,z);
 if(Math.abs(u)<=8.147&&v>=0&&v<=16.329)return keepY;
 for(let i=0;i<plan.stairs.length;i++){
  const a=plan.stairs[i],u=x-a.x,v=z-a.z,w=v*a.dx-u*a.dz;
  if(Math.abs(w)>=1.764)continue;
  const t=(u*a.dx+v*a.dz-a.start*w)/(a.len+(a.end-a.start)*w);
  if(t< -1e-6||t>1.000001)continue;
  return i===1?landingY:i===2?landingY+(keepY-landingY)*t:
   landingY*t+(ground(a.x,a.z)+.09)*(1-t);
 }
 if(Math.abs(u)<10.45&&v> -2.461&&v<19.448)return null;
}

export function nijoLevel(x,z,ground,source){
 if(x< -2490||x> -1935||z< -5420||z> -4992)return;
 const plan=nijoPlan(source);
 if(x< -2335&&x> -2360&&z>=-5189&&z<=-5145){
  const h=fortLevel(x,z,plan,ground);
  if(h!==undefined)return h;
 }
 for(const {a,b,r} of plan.bridges){
  if(x<Math.min(a[0],b[0])-r||x>Math.max(a[0],b[0])+r)continue;
  if(segmentDistance(x,z,a,b)<r)return ground(x,z)+.09;
 }
 if(plan.water.some(p=>inBasin(p,x,z)))return null;
}

export function nijoBounds(block,cover,source,ground){
 const {plots}=nijoPlan(source);
 for(const id of [99019131,99019133,99019157,99019161,99019168,99019171,99019173,99019176,
  99404069,99404072,99404104,368703891,368703894,368703897,368703898,368703900,368703908,
  368703911,368703912,369615121,370314425,370314428,370314430,370314431,370314432,370314436,
  370314437,373569636,378324106,783557445]){
  const {x,z,w,d}=plots.get(id);
  block(x,z,w*.782,d*.787);
 }
 for(const [id,h]of [[99019130,4.831],[99019140,4.103],[99019151,4.163],[99019175,3.193],
  [99404079,3.812],[99404109,3.491],[369615119,3.412],[369615130,3.074]]){
  const {x,z,points}=plots.get(id),floor=ground(x,z)+.09;
  cover.push({id:'nijo-'+id,points,floor,roofY:floor+h});
 }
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

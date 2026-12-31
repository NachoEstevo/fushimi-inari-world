import {insideRing,segmentDistance} from './forest-floor.mjs';
import {index,key} from './kyoto-north-ground.mjs';

// Rebuild the PLATEAU roofs within the surveyed enclosure, including
// the footprint shared by several of the reception halls.
const shells=new Map([
 [-973.13,-2721.14],[-974.1,-2666.32],[-972.95,-2673.54],[-971.55,-2682.27],
 [-935.28,-2723.13],[-905.55,-2728.09],[-811.83,-2672.83],[-815.42,-2678.59],
 [-806.25,-2695.02],[-912.29,-2598.78],[-873.25,-2707.9],[-919.49,-2673.11],
 [-901.66,-2618.12],[-861.55,-2611.16],[-865.55,-2760.69]
]);
export const replacesShoseiShell=(x,z)=>z!==undefined&&shells.get(x)===z;

// The DEM slopes through the water by ~0.7 m. Use one level for the
// garden's inner terrace and ease down to the surveyed west entrance.
// Leave the terrain and both adjoining streets untouched.
export const pondLevel=32.16;
export function gardenGrade(x,z,ground){
 const t=Math.min(1,Math.max(0,(x+961)/56));
 const entrance=Math.max(0,Math.min(1,(x+980.51)/2.37));
 const y=ground(x,z)+.108+.051*entrance;
 return y+Math.max(0,32.32-y)*t*t*(3-2*t);
}

export const arch='way/569473757',corridor='way/569473755';
const entries=new Set(['way/1107973047','way/1107973046','way/1119299067']);
const plans=new WeakMap();
const inBlock=(x,z)=>x>=-981&&x<=-782&&z>=-2795&&z<=-2594;
function halfWidth(id,tags){
 if(entries.has(id))return id==='way/1107973047'?2.13:1.4;
 if(id===arch)return .88;
 if(id===corridor)return 1.18;
 if(id==='way/569473764')return 1.32;
 if(id==='way/1119293039')return .58;
 if(tags.bridge||tags.highway==='steps')return .73;
 return tags.highway==='path'?.81:.96;
}

export function shoseiPlan(source){
 if(plans.has(source))return plans.get(source);
 const {garden,pond,items,trees}=source.shosei;
 const paths=[],cells=new Map(),bridges=[];
 for(const {id,tags,points} of source.paths){
  const [x,,z]=points[0];
  if(!entries.has(id)&&(!inBlock(x,z)||!['path','footway','steps'].includes(tags.highway)
   ||!insideRing(x,z,garden)||tags.access==='private'||tags.access==='no'))continue;
  const line=points.map(([a,,b])=>[a,b]),r=halfWidth(id,tags),spans=[];
  // This minor spur ends in the water polygon. There is no bridge or
  // public pier here. Finish it on dry ground beside the island rope.
  if(id==='way/1214290075'){
   const [[x,z],[u,v]]=line;
   const island=pond.inner.find(p=>insideRing(x,z,p));
   let a=0,b=1;
   for(let i=0;i<12;i++){
    const t=(a+b)*.5;
    if(insideRing(x+(u-x)*t,z+(v-z)*t,island))a=t;else b=t;
   }
   line[1]=[x+(u-x)*(a-.16),z+(v-z)*(a-.16)];
  }
  for(let j=1;j<line.length;j++){
   const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   if(length<.015)continue;
   const edge={a,b,r,id,length,dx:dx/length,dz:dz/length,bridge:!!tags.bridge};
   const pad=r+3;
   index(cells,Math.min(a[0],b[0])-pad,Math.min(a[1],b[1])-pad,
    Math.max(a[0],b[0])+pad,Math.max(a[1],b[1])+pad,edge);
   spans.push(edge);
  }
  const route={id,line,r,spans,tags};
  paths.push(route);if(tags.bridge)bridges.push(route);
 }
 const pools=source.water.filter(w=>w.id==='way/1107969849'||w.id==='way/1119298769')
  .map(w=>w.points.map(([x,,z])=>[x,z]));
 const stream=source.water.find(w=>w.id==='way/1107973048').points.map(([x,,z])=>[x,z]);
 const plan={garden,pond,items,trees,pools,stream,paths,bridges,cells,
  buildings:items.filter(w=>w.tags.building),fences:items.filter(w=>w.tags.barrier)};
 plans.set(source,plan);
 return plan;
}

export function inWater({pond,pools},x,z){
 if(x< -875)return pools.some(p=>insideRing(x,z,p));
 return insideRing(x,z,pond.outer)&&!pond.inner.some(h=>insideRing(x,z,h));
}

export function nearPath(plan,x,z,pad){
 const edges=plan.cells.get(key(x,z));
 if(edges)for(const {a,b,r} of edges)if(segmentDistance(x,z,a,b)<=r+pad)return true;
 return false;
}

// Centreline rise for the bowed wooden bridge, the covered walkway
// and the five short stone crossings. Endpoints meet their paths exactly.
export function bridgeRise(id,t){
 const h=id===arch?.716:id===corridor?.158:.067;
 return 4*t*(1-t)*h;
}
export function shoseiLevel(x,z,ground,source){
 if(!inBlock(x,z)||!source.shosei)return;
 const plan=shoseiPlan(source);
 if(!insideRing(x,z,plan.garden))return;
 let path=false,end=false;
 const edges=plan.cells.get(key(x,z));
 if(edges)for(const e of edges){
  const {a,b,r,id}=e;
  if(segmentDistance(x,z,a,b)>r-.194)continue;
  if(e.bridge){
   const t=((x-a[0])*e.dx+(z-a[1])*e.dz)/e.length;
   // Adjacent spans share an end cap. Give the deck beneath the feet
   // precedence over the extension of the previous segment.
   if(t<0||t>1){end=true;continue;}
   return gardenGrade(x,z,ground)+bridgeRise(id,t);
  }
  path=true;
 }
 if(!end&&(!path||inWater(plan,x,z)))return null;
 return gardenGrade(x,z,ground);
}

// Start at the lotus plaza and take the marked crossing on the north
// side. Keep the OSM approach through the west gate and public courtyard.
// https://www.higashihonganji.or.jp/about/guide/shoseien/midokoro/
export function shoseiRoute(paths){
 const route=[[-1176,-2656],[-1171.3,-2668.55]];
 const append=(id,a=0,b,reverse=false)=>{
  const points=paths.find(p=>p.id==='way/'+id).points.slice(a,b);
  if(reverse)points.reverse();
  for(const [x,,z] of points){
   const last=route.at(-1);
   if(last[0]!==x||last[1]!==z)route.push([x,z]);
  }
 };
 const back=id=>append(id,0,undefined,true);
 append(963825089);
 append(370684041,1,3,true);
 append(27652876,0,5,true);
 back(1107973047);back(1107973046);
 append(569473764);append(569473763);
 append(569473772,0,2);append(1213309436,3);
 for(const id of [569473767,1119491551,1119491552,569473757,569473758])back(id);
 append(569473770,0,10,true);
 for(const id of [1214290077,1214290078,1119491555,569473755,569473756,1119409477,1119409478])back(id);
 return route;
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

// Deterministic dressing for public sidewalks. All proximity checks against
// PLATEAU and the street network run here, outside the viewer.
import {centralGrid as grid,sectorAt} from '../fushimi_inari/integrated-world/kyoto-sector-stream.mjs';
import {centralRoadWidth,levelRoad} from '../fushimi_inari/integrated-world/kyoto-central-ground.mjs';
import {filterSectorBuildings} from '../fushimi_inari/integrated-world/kyoto-sector-buildings.mjs';
import {insideRing,segmentDistance} from '../fushimi_inari/integrated-world/forest-floor.mjs';

const cm=x=>Math.round(x*100)/100;
const roadTypes=new Set(['primary','secondary','tertiary','trunk','residential','busway','service','living_street','unclassified']);
const commercial=new Set(['401','402','403','404','413','414']);
function segments(points){
 return points.slice(1).map(([u,,v],j)=>{
  const [x,,z]=points[j],l=Math.hypot(u-x,v-z);
  return {a:[x,z],b:[u,v],dx:(u-x)/l,dz:(v-z)/l,l};
 }).filter(s=>s.l>.01);
}
function range({a,b},x,z,r){
 return Math.min(a[0],b[0])-r<x&&x<Math.max(a[0],b[0])+r&&
  Math.min(a[1],b[1])-r<z&&z<Math.max(a[1],b[1])+r;
}
function near(x,z,segments,r){
 return segments.some(s=>range(s,x,z,r)&&segmentDistance(x,z,s.a,s.b)<r);
}
function special(x,z){
 return x< -1190&&z> -2312||x< -414&&x> -558&&z< -2420&&z> -2513||
  x> -904&&x< -894&&z< -2252&&z> -2267;
}
function wallHit({p,x0,x1,z0,z1},x,z,r){
 if(x<x0-r||x>x1+r||z<z0-r||z>z1+r)return false;
 return insideRing(x,z,p)||p.some((a,i)=>segmentDistance(x,z,a,p[(i+1)%p.length])<r);
}
function facade(row,walk,buildings,random,add){
 const {p,u,h,x,z}=row;
 if(h<2.8||u==='461'||!near(x,z,walk,42))return;
 const business=commercial.has(u);
 let best;
 for(let i=0;i<p.length;i++){
  const [l,t]=p[i],[r,b]=p[(i+1)%p.length],w=Math.hypot(r-l,b-t);
  if(w<3.48)continue;
  const a=(l+r)*.5,c=(t+b)*.5;
  if(special(a,c))continue;
  let nx=(b-t)/w,nz=(l-r)/w;
  if(insideRing(a+.03*nx,c+.03*nz,p)){nx*=-1;nz*=-1;}
  for(const s of walk){
   if(!range(s,a,c,21))continue;
   const dist=segmentDistance(a,c,s.a,s.b);
   if(dist>20||dist<1.15||dist>8.95&&!business)continue;
   const f=Math.min(s.l,Math.max(0,(a-s.a[0])*s.dx+(c-s.a[1])*s.dz));
   const normal=(s.a[0]+s.dx*f-a)*nx+(s.a[1]+s.dz*f-c)*nz;
   if(normal<.65*dist||normal<1.06)continue;
   const score=normal*Math.min(w,7)/(dist*dist+1);
   if(!best||score>best.score)best={a,c,nx,nz,w,score};
  }
 }
 if(!best)return;
 const {a,c,nx,nz,w}=best;
 const count=Math.min(4,Math.max(1,Math.round(w/6.4)));
 for(let i=0;i<count;i++){
  const off=((i+.5)/count-.5)*w,px=a+nz*off,pz=c-nx*off;
  if(buildings.some(r=>r!==row&&wallHit(r,px+nx*.67,pz+nz*.67,.68)))continue;
  const clearance=[-1,0,1].every(t=>!near(px+t*nz*w*.43/count,pz-t*nx*w*.43/count,walk,2.2));
  const style=business?['tea','ramen','store','fruit','cafe','noodle','grill'][Math.floor(random()*7)]:
   u==='422'?'hotel':h>13?'lobby':random()<.53?'door':'shade';
  add('fronts',px,pz,{w:cm(Math.min(7.44,w/count-.26)),a:+Math.atan2(nx,nz).toFixed(5),style,clearance});
 }
}

export function dressAvenues(survey,records){
 const paths=survey.paths.filter(levelRoad),walk=segments(survey.walk);
 const roads=paths.flatMap(({points,tags})=>{
  const drive=roadTypes.has(tags.highway);
  const r=centralRoadWidth(tags)*.5;
  return segments(points).map(s=>({...s,r,drive}));
 });
 const buildings=filterSectorBuildings(records,paths).map(b=>{
  const xs=b.p.map(a=>a[0]),zs=b.p.map(a=>a[1]);
  return {...b,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
 });
 const result={},sites=[];
 let seed=3617;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function add(key,x,z,fields){
  const k=sectorAt(x,z,grid);
  if(k<0)return;
  const cell=result[k]??={};
  (cell[key]??=[]).push({x:cm(x),z:cm(z),...fields});
 }
 for(const row of buildings)facade(row,walk,buildings,random,add);
 function clear(x,z,r){
  if(special(x,z)||near(x,z,walk,1.07+r))return false;
  if(buildings.some(row=>wallHit(row,x,z,r+.35)))return false;
  if(sites.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r+.72))return false;
  return !roads.some(s=>range(s,x,z,s.r+1.6)&&segmentDistance(x,z,s.a,s.b)<(s.drive?s.r+.09:.77)+r);
 }
 // Detailed walks, then a quieter secondary row facing the avenue. Keep
 // more than one metre clear on each side of the survey route itself.
 let metres=0,next=10;
 for(const {a,l,dx,dz}of walk){
  for(;next<metres+l;next+=5.6+random()*2.2){
   const px=a[0]+dx*(next-metres),pz=a[1]+dz*(next-metres);
   if(pz> -2064||special(px,pz)||px< -1187)continue;
   for(const sign of [-1,1]){
    const u=random(),avenue=px< -395;
    let kind=u<.25?'lamp':u<.58?'tree':u<.76?'shrub':'pot';
    if(!avenue&&kind==='tree')kind='pot';
    if(kind==='lamp'&&!avenue)continue;
    const r=kind==='tree'?.89:kind==='lamp'?.22:kind==='pot'?.264:.56;
    for(const d of [1.64,2.1,2.66,3.28,4.15,5.22,6.22,9.65,12.76,15.48,18.13,20.53]){
     if(d>6.25&&(kind==='pot'||!avenue))break;
     const x=px-dz*sign*d,z=pz+dx*sign*d;
     if(!clear(x,z,r)||x< -448&&x> -545)continue;
     if(kind==='tree'&&buildings.some(row=>wallHit(row,x,z,2.26)))continue;
     if(kind==='lamp'&&sites.some(p=>p.kind==='lamp'&&Math.hypot(p.x-x,p.z-z)<15))continue;
     const size=cm(kind==='tree'?2.22+random()*.78:kind==='shrub'?.73+random()*.18:.28+random()*.23);
     sites.push({x,z,r,kind});
     if(kind==='lamp')add('lamps',x,z,{a:+Math.atan2(dz*sign,-dx*sign).toFixed(4)});
     else add('gardens',x,z,{kind,r:size,s:seed});
     break;
    }
   }
  }
  metres+=l;
 }
 return result;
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

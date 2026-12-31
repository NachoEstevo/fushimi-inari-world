import {insideRing} from './forest-floor.mjs';
import {centralGrid,sectorAt} from './kyoto-sector-stream.mjs';
export {openWells} from './kyoto-underground-cut.mjs';

// OSM gives the portal alignments and B1 connections, not survey-grade
// indoor elevations. Two flights at Shichijō determine the intermediate
// landing. Keep the upper walk and the passage physically independent.
export const passageFloor=24.769,turnFloor=27.574;
const plans=new WeakMap();
const length=([x,z],[u,v])=>Math.hypot(u-x,v-z);
const lerp=(a,b,t)=>a+(b-a)*t;

function axis(paths){
 const way=id=>{
  const key='way/'+id;
  return paths.find(row=>row.id===key)?.points.map(([x,,z])=>[x,z])??[];
 };
 const stitch=(...parts)=>parts.flat().filter((p,i,a)=>!i||length(p,a[i-1])>.005);
 const spine=stitch(
  way(891757329),way(891757358),way(891757327).slice(0,2),way(891757326).reverse(),
  way(891757299).reverse(),way(891757294).slice(3,5),way(891757260).reverse(),
  way(1583096173).reverse(),way(1583096172).reverse(),way(891757259).reverse()
 );
 const route=stitch([[-1226.41,-2211.17],[-1208.684,-2211.362]],way(891757328),spine,
  way(891757289).slice(1),way(891757267).slice(0,3).reverse());
 return {spine,route};
}

function unit([x,z],[u,v]){
 const l=Math.hypot(u-x,v-z);
 return [(u-x)/l,(v-z)/l];
}

function well(id,a,b,r,ground){
 const [x,z]=a,L=length(a,b),[dx,dz]=unit(a,b);
 const point=(s,t=0)=>[x+dx*s-dz*t,z+dz*s+dx*t];
 const local=([u,v])=>[(u-x)*dx+(v-z)*dz,(x-u)*dz+(v-z)*dx];
 const start=.139,end=L-.19;
 const ring=[point(start,-r),point(end,-r),point(end,r),point(start,r)];
 const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);
 const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
 return {id,x,z,L,r,start,end,point,local,ring,bounds,cell:sectorAt(x,z,centralGrid),level:ground(x,z)+.09};
}

// Miter adjacent wall panels. Keep the end normals of stair flights
// perpendicular to the run so every tread edge agrees with its support.
function miters(path){
 const edges=path.slice(1).map((b,i)=>unit(path[i],b));
 const normals=path.map((p,i)=>{
  const [x,z]=edges[Math.max(0,i-1)],[u,v]=edges[Math.min(i,edges.length-1)];
  const k=1+x*u+z*v;
  return [-(z+v)/k,(x+u)/k];
 });
 for(const i of [0,18,22]){
  const [x,z]=edges[i];
  normals[i]=normals[i+1]=[-z,x];
 }
 return normals;
}

function steps(i,L,floor,end,wells){
 const count=i===0?32:i===18||i===22?17:0;
 if(!count)return {treads:[],height:()=>floor};
 const start=i===0?wells[0].start:i===22?L-wells[1].end:.203;
 const finish=i===0?wells[0].end:i===22?L-wells[1].start:L-.172;
 const rest=i===0?1.036:0,run=(finish-start-rest)/count;
 const treads=[[0,start,floor]];
 for(let j=0;j<count;j++){
  const t=start+run*j+(rest&&j>=16?rest:0);
  treads.push([t,t+run,lerp(floor,end,(j+.5)/count)]);
  if(rest&&j===15)treads.push([t+run,t+run+rest,lerp(floor,end,.5)]);
 }
 treads.push([finish,L,end]);
 // Put the horizontal tread halfway up each increment. The walking
 // support follows the pitch line continuously, including the rest.
 function height(s){
  const a=Math.max(0,Math.min(finish-start,s-start)),half=run*count*.5;
  return lerp(floor,end,(Math.min(a,half)+Math.max(0,a-half-rest))/(run*count));
 }
 return {treads,height};
}

const widths=[1.27,1.27,2.22,2.31,3.11,3.11,3.11,3.11,3.11,3.11,3.11,3.11,
 3.11,1.83,1.67,1.57,1.56,1.4,1.086,1.086,1.086,1.12,1.12,1.12];

function section(path,i,normals,wells){
 const a=path[i],b=path[i+1],L=length(a,b),[dx,dz]=unit(a,b);
 const w=widths[i],v=widths[i+1];
 function point(s,t=0){
  const f=s/L;
  return [a[0]+dx*s+lerp(normals[i][0],normals[i+1][0],f)*t,
   a[1]+dz*s+lerp(normals[i][1],normals[i+1][1],f)*t];
 }
 const at=(s,u,h)=>{const [x,z]=point(s,u);return [x,h,z];};
 const ring=r=>[point(0,-w+r),point(L,-v+r),point(L,v-r),point(0,w-r)];
 const floor=i===0?wells[0].level:i<19?passageFloor:turnFloor;
 const end=i<18?passageFloor:i===22?wells[1].level:turnFloor;
 const {treads,height}=steps(i,L,floor,end,wells);
 const level=(x,z)=>height((x-a[0])*dx+(z-a[1])*dz);
 const columns=[];
 if(i>=4&&i<=11){
  const n=Math.max(1,Math.floor(L/10.5));
  for(let j=0;j<n;j++)columns.push(point((j+.5)*L/n,-1.412));
 }
 return {i,a,b,L,w,v,at,columns,ring:ring(.28),physical:ring(0),point,treads,level,floor,end,
  width:s=>lerp(w,v,s/L),mouth:i===0||i===22};
}

function access(sections,ground){
 const key=(x,z)=>Math.floor(x/16)*65536+Math.floor(z/16),index=new Map();
 for(const s of sections){
  const x=s.physical.map(q=>q[0]),z=s.physical.map(q=>q[1]);
  for(let i=Math.floor(Math.min(...x)/16);i<=Math.floor(Math.max(...x)/16);i++){
   for(let j=Math.floor(Math.min(...z)/16);j<=Math.floor(Math.max(...z)/16);j++){
    const k=i*65536+j;
    if(!index.has(k))index.set(k,[]);
    index.get(k).push(s);
   }
  }
 }
 // Undefined defers to the outdoor street. Null prevents a lateral fall
 // into an open well, or walking out of a tunnel through its side walls.
 return (x,z,previous)=>{
  if(x< -1210||x> -1168||z< -2490||z> -2208)return;
  const bucket=index.get(key(x,z)),known=Number.isFinite(previous);
  let blocked=false;
  if(bucket)for(const s of bucket){
   if(!insideRing(x,z,s.physical))continue;
   if(s.mouth)blocked=true;
   if(!insideRing(x,z,s.ring))continue;
   const y=s.level(x,z);
   if(known&&Math.abs(previous-y)<.428){
    for(const [u,v]of s.columns)if(Math.abs(x-u)<.544&&Math.abs(z-v)<.584)return null;
   }
   if(known?Math.abs(previous-y)<.428:s.mouth&&Math.abs(y-ground(x,z))<.21)return y;
  }
  if(blocked||known&&previous<ground(x,z)-.373)return null;
 };
}

export function undergroundPlan(source,ground){
 if(plans.has(source))return plans.get(source);
 const {spine,route}=axis(source.paths);
 // A partial survey must never cut the street without matching stairs.
 if(spine.length!==widths.length)return {wells:[],sections:[],route:[],level(){}};
 const wells=[well('4',spine[0],spine[1],widths[0],ground),
  well('northwest',spine[23],spine[22],widths[23],ground)];
 const normals=miters(spine);
 const sections=spine.slice(1).map((_,i)=>section(spine,i,normals,wells));
 const plan={wells,sections,route,level:access(sections,ground)};
 plans.set(source,plan);
 return plan;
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

import {insideRing} from './forest-floor.mjs';

// Elevated OSM footways 159160605 and 507684853. The middle landings
// split on the northeast and southwest corners of the junction.
const plans=new WeakMap(),deck=35.023;
const clamp=q=>Math.min(1,Math.max(0,q));
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

function span(a,b,h0,h1,r,steps,cut0,cut1){
 const d=length(a,b),dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d;
 const at=(s,t,y)=>[a[0]+s*dx-t*dz,y,a[1]+s*dz+t*dx];
 const rest=steps===38?.812:0,run=d-cut0-cut1-rest;
 const h=s=>{
  if(!steps)return h0;
  const l=s-cut0;
  const q=l<run*.5?l:Math.max(run*.5,l-rest);
  return h0+(h1-h0)*clamp(q/run);
 };
 const treads=[];
 if(steps){
  if(cut0)treads.push([0,cut0,h0]);
  for(let j=0;j<steps;j++){
   const s=cut0+j*run/steps+(rest&&j>=19?rest:0),end=s+run/steps;
   treads.push([s,end,h((s+end)*.5)]);
   if(rest&&j===18)treads.push([end,end+rest,(h0+h1)*.5]);
  }
  if(cut1)treads.push([d-cut1,d,h1]);
 }
 return {a,b,d,dx,dz,at,h,h0,h1,r,steps,treads,cut0,cut1};
}

function ramp(list,path,start,end,steps,width,cut0,cut1){
 const d=path.slice(1).map((b,j)=>length(path[j],b));
 // A tread centred on each bend prevents two sloping flights from
 // exposing their risers on the inside of the turn.
 const rest=path.map((pt,j)=>{
  if(!j)return cut0;
  if(j===d.length)return cut1;
  const [x,z]=pt,[a,b]=path[j-1],[u,v]=path[j+1];
  return .331*Math.abs((x-a)*(v-z)-(z-b)*(u-x))/(d[j-1]*d[j]);
 });
 const total=d.reduce((sum,n,j)=>sum+n-rest[j]-rest[j+1],0);
 let walked=0,used=0;
 for(let i=0;i<d.length;i++){
  const a=rest[i],b=rest[i+1];
  const next=walked+d[i]-a-b;
  const count=Math.round(next*steps/total);
  list.push(span(path[i],path[i+1],start+(end-start)*walked/total,
   start+(end-start)*next/total,width,count-used,a,b));
  walked=next;used=count;
 }
}

export function horikawaPlan(source,ground){
 const paths=Array.isArray(source)?source:source?.paths;
 if(!paths)return;
 if(plans.has(paths))return plans.get(paths);
 const points=id=>paths.find(w=>w.id==='way/'+id)?.points.map(([x,,z])=>[x,z]);
 const beam=points(159160605);
 if(beam?.length!==5)return undefined;
 const landing=corner=>ground(...corner)+.09;
 const se=points(159160414),ne=points(159160326),neSide=points(159160387);
 const sw=points(159160444),swTop=points(159160599)?.reverse(),side=points(159160631)?.reverse();
 const nw=points(159160364),nwTop=points(159160429)?.reverse();
 const landings=[159160411,159160373,159160578,159160358,159160342].map(points);
 if([se,ne,neSide,sw,swTop,side,nw,nwTop,...landings].some(p=>!p?.length))return;
 const deckLine=[...beam,nwTop.at(-1)],sections=[];
 const flat=(path,y,r)=>{
  for(let j=1;j<path.length;j++)sections.push(span(path[j-1],path[j],y,y,r,0,0,0));
 };
 flat(deckLine,deck,1.26);
 const middle=31.908;
 flat(landings[0],middle,.944);
 flat(landings[1],middle,.799);
 flat(landings[2],middle,.959);
 flat(landings[3],middle,.864);
 ramp(sections,se,landing(se[0]),deck,38,.973,1.675,1.516);
 ramp(sections,nw,landing(nw[0]),middle,18,.879,.212,.519);
 ramp(sections,nwTop,middle,deck,18,.889,.481,.438);
 ramp(sections,ne,landing(ne[0]),middle,18,.811,.241,.388);
 ramp(sections,neSide,landing(neSide[0]),middle,18,.8,.188,.398);
 ramp(sections,landings[4],middle,deck,19,.926,.445,1.731);
 ramp(sections,sw,landing(sw[0]),middle,19,.871,.309,.379);
 ramp(sections,swTop,middle,deck,18,.823,.204,1.26);
 ramp(sections,side,middle,deck,18,.766,.211,.774);
 // The western steps end just short of the north-south pavement.
 flat([nw[0],[-1800.394,-2277.468]],landing(nw[0]),.937);
 const south=[...se,beam[1],...swTop.slice().reverse(),...sw.slice().reverse()];
 const north=[...ne,beam[3],beam[4],...nwTop.slice().reverse(),...nw.slice().reverse(),[-1800.394,-2277.468]];
 const full=[...se,beam[3],...north.slice(3)];
 const posts=[0,2,3,4].map(j=>[deckLine[j],deck]);
 for(const s of sections)if(s.steps&&s.h1===middle)posts.push([s.b,middle]);
 const plan={sections,deckLine,south,north,full,neSide,swTop,posts,side:[landings[3].at(-1),...side],deck};
 plans.set(paths,plan);
 return plan;
}

// The pedestrian area joins both of the surveyed gateway paths.
const courts=new WeakMap();
export function awashimaCourt(paths){
 if(!paths)return [];
 if(!courts.has(paths)){
  const way=paths.find(w=>w.id==='way/529136041');
  courts.set(paths,way?.points.map(([x,,z])=>[x,z])??[]);
 }
 return courts.get(paths);
}

export function horikawaLevel(x,z,ground,source,previous){
 if(x> -1949&&x< -1936&&z> -2217&&z< -2188&&insideRing(x,z,awashimaCourt(source.paths)))return ground(x,z)+.09;
 if(x< -1813||x> -1752||z< -2283||z> -2168)return;
 const plan=horikawaPlan(source,ground);
 if(!plan)return;
 const base=ground(x,z)+.09;
 const prior=Number.isFinite(previous)?previous:base;
 if(prior<base+.39)for(const [[u,v]]of plan.posts)if((x-u)**2+(z-v)**2<.493**2)return null;
 let best,dist=Infinity,solid=false;
 for(const s of plan.sections){
  const lx=x-s.a[0],lz=z-s.a[1];
  const t=lx*s.dx+lz*s.dz;
  if(t< -s.r||t>s.d+s.r)continue;
  const u=Math.max(0,Math.min(s.d,t));
  const side=lx*s.dz-lz*s.dx;
  const d2=side*side+(u-t)*(u-t);
  if(d2>(s.r+.035)**2)continue;
  const h=s.h(u);
  if(h-base<2.41&&h-base>.15)solid=true;
  const delta=Math.abs(h-prior);
  if(d2>(s.r-.141)**2||delta>.429)continue;
  const score=d2+delta*delta;
  if(score<dist){best=h;dist=score;}
 }
 if(best!==undefined)return best;
 if(solid||prior>base+.398)return null;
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

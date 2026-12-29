import {pathFrame} from './path-frame.mjs';

// Retain the street's actual two triangle planes, including changes of camber
// at the bounded mitres. Clip in 3D so the narrow rail heads stay flush.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const up=([x,y,z],h)=>[x,y+h,z];
function clipped(polygon,distance){
 const kept=[];
 let a=polygon.at(-1),u=distance(a);
 for(const b of polygon){
  const v=distance(b);
  if((u<0)!==(v<0))kept.push(mix(a,b,u/(u-v)));
  if(v>=0)kept.push(b);
  u=v;a=b;
 }
 return kept;
}
function strip(out,p,axis,left,right,h,color){
 const section=clipped(p,v=>axis(v)-left);
 if(section.length<3)return;
 const poly=clipped(section,v=>right-axis(v)).map(v=>up(v,h));
 for(let i=2;i<poly.length;i++){
  const [a,b,c]=[poly[0],poly[i],poly[i-1]];
  if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))>1e-8)out.tri(a,b,c,color);
 }
}
const blend=x=>Math.min(1,Math.max(0,(-307.7-x)/1.45),Math.max(0,(x+319.55)/1.6));
function section(p,y,n,width,main){
 const k=main?blend(p[0]):0;
 // Inari-shinmichi has a 5m roadway with 1.5m and 2m pedestrian strips.
 // Taper the excess beyond the 6m network back into the existing frontage.
 const at=d=>[p[0]+n[0]*d,y,p[2]+n[1]*d];
 const south=at(-width/2-1.5*k),north=at(width/2+k);
 return {at,south,north,left:at(-width/2),right:at(width/2),k,line:2.745-.245*k};
}

export function crossingRoad(segments,id){
 const main=id==='way/946510942';
 const road=segments.filter(s=>s.id===id&&s.a[0]<-304&&s.a[0]>-329);
 if(!road.length||road.some(s=>s.width!==(main?6:4.5)||s.stair||s.accessJunctionTriangles))return null;
 const seams=road.map((s,i)=>section(s.a,s.ya,pathFrame(road,i).startNormal,s.width,main));
 const last=road.at(-1);
 seams.push(section(last.b,last.yb,pathFrame(road,road.length-1).endNormal,last.width,main));
 // Use the same boundary for the marker poles, sleepers and running rails.
 function edge(side,xAt){
  for(let i=1;i<seams.length;i++){
   const a=seams[i-1][side],b=seams[i][side],u=a[0]-xAt(a[2]),v=b[0]-xAt(b[2]);
   if(u>=0&&v<=0)return mix(a,b,u/(u-v));
  }
  throw Error('Keihan crossing outside mapped street');
 }
 return {main,seams,edge};
}

export function layCrossing(out,shoulders,road,tracks,gauge){
 const {main,seams}=road;
 function plate(a,b,c){
  // Split each original triangle at the actual OSM change of heading.
  // Linear interpolation in the half planes now preserves both gauge and Y.
  for(const track of tracks){
   const kink=track.crossingZ[main?0:1];
   const d=p=>p[0]-track.xAt(p[2]);
   if([a,b,c].every(v=>d(v)>1.45)||[a,b,c].every(v=>d(v)<-1.45))continue;
   for(const sign of [-1,1]){
    const p=clipped([a,b,c],v=>(v[2]-kink)*sign);
    if(p.length<3)continue;
    strip(out,p,d,-1.41,1.41,.004,'#86847e');
    for(const side of [-1,1]){
     const s=side*gauge/2;
     strip(out,p,d,s-.105,s+.105,.011,'#292930');
     strip(out,p,d,s-.0325,s+.0325,.015,'#bcb7ab');
     strip(out,p,d,side*1.36-.008,side*1.36+.008,.009,'#565358');
    }
   }
  }
 }
 function ribbon(a,b,c,d){plate(a,b,c);plate(a,c,d);}
 function shoulder(a,b,c,d,outerA,outerB){
  const outside=p=>up(p,-.28);
  if(Math.hypot(a[0]-d[0],a[2]-d[2])>.001)shoulders.tri(a,d,c,'#706f6d');
  if(Math.hypot(b[0]-c[0],b[2]-c[2])>.001)shoulders.tri(a,c,b,'#706f6d');
  out.quad(outside(outerA),outside(outerB),outerB,outerA,'#77726d','paper',.44,.91);
  ribbon(a,b,c,d);
 }
 for(let i=1;i<seams.length;i++){
  const a=seams[i-1],b=seams[i];
  ribbon(a.left,b.left,b.right,a.right);
  if(!main)continue;
  if(a.k+b.k>0){
   shoulder(a.south,b.south,b.left,a.left,a.south,b.south);
   shoulder(a.right,b.right,b.north,a.north,a.north,b.north);
  }
  for(const side of [-1,1]){
   const point=(s,d)=>up(s.at(side*s.line+d),.007);
   out.quad(point(a,-.05),point(a,.05),point(b,.05),point(b,-.05),'#e9e7d5');
  }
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

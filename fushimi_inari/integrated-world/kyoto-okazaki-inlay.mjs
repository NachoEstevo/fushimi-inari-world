import {ShapeUtils,Vector2} from 'three';
import {okazakiPlan,incline} from './kyoto-okazaki-profile.mjs';

// OSM splits the water at bridge decks and at the head of the Shirakawa.
// Cancel the oppositely directed edges to obtain a single shoreline.
export function shoreline(plan){
 if(plan.shore)return plan.shore;
 const boundary=new Map();
 for(const {ring}of plan.pools){
  const area=ring.reduce((sum,[x,z],i)=>{
   const [a,b]=ring[(i+1)%ring.length];
   return sum+x*b-z*a;
  },0);
  const pts=area>0?ring:ring.slice().reverse();
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length];
   if(!boundary.delete(b+':'+a))boundary.set(a+':'+b,[a,b]);
  }
 }
 const next=new Map();
 for(const [a,b]of boundary.values())next.set(String(a),b);
 const shore=[],first=plan.pools[0].ring.find(([x,z])=>x===324&&z< -5400);
 let p=first;
 while(next.has(String(p))){
  shore.push(p);
  const key=String(p);
  p=next.get(key);next.delete(key);
 }
 if(next.size||!shore.length||String(p)!==String(first))throw new Error('Okazaki canal outline is open');
 plan.shore=shore;
 return shore;
}

export const railEdge=5.716;
function south(t){return incline.at(incline.d-t*incline.dx/incline.dz,t);}
function dryFaces(plan){
 const shore=shoreline(plan);
 const mouth=shore.findIndex(([x,z])=>x>1400&&z> -4940);
 const stop=shore.findIndex(([x,z])=>x<810&&z===-4622);
 const rail=incline.at;
 const wet=[
  [...shore.slice(0,mouth+1),rail(-5.011,-railEdge),south(-railEdge),
   [1640,-4622],[1640,-4790],[1490,-5100],[746,-5100],[746,-5454],[429,-5454],[429,-5510],[324,-5510]],
  [south(railEdge),rail(-5.011,railEdge),...shore.slice(mouth+3,stop+1),
   [928,-4622],[928,-4901],[1288,-4901],[1288,-4830],[1392,-4830],[1510,-4622]],
  [...shore.slice(stop+1),[324,-5340],[613,-5340],[613,-4916],[630,-4819],[642,-4622]]
 ];
 return wet.flatMap(pts=>ShapeUtils.triangulateShape(pts.map(([x,z])=>new Vector2(x,z)),[])
  .map(ids=>ids.map(i=>pts[i])));
}

function clip(poly,k,limit,dir){
 if(!poly.length)return poly;
 const result=[];
 let a=poly.at(-1),s=(a[k]-limit)*dir;
 for(const b of poly){
  const t=(b[k]-limit)*dir;
  if(s*t<0){
   const u=s/(s-t);
   result.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);
  }
  if(t>=0)result.push(b);
  a=b;s=t;
 }
 return result;
}

// Re-tessellate only the dry margins. They live in the ordinary street
// material and inherit the same 10 m DEM split. No extra draw per block.
export function okazakiInlay(source){
 let triangles;
 return (paint,{left,right,top,bottom})=>{
  if(left>=1640||bottom< -5510)return;
  triangles??=dryFaces(okazakiPlan(source));
  for(let tri of triangles){
   if(tri.every(p=>p[0]<=left)||tri.every(p=>p[0]>=right)||
    tri.every(p=>p[1]<=top)||tri.every(p=>p[1]>=bottom))continue;
   tri=clip(clip(tri,0,left,1),0,right,-1);
   tri=clip(clip(tri,1,top,1),1,bottom,-1);
   if(tri.length>=3)paint(tri,-.027,0xbab6a8);
  }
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

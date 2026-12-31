import * as THREE from 'three';
import {nijoPlan} from './kyoto-nijo-access.mjs';

const cache=new WeakMap();
const rect=(x,z,u,v)=>[[x,z],[x,v],[u,v],[u,z]];
const trim=(poly,i,a,sign)=>{
 const out=[];
 let p=poly.at(-1),d=(p[i]-a)*sign;
 for(const q of poly){
  const e=(q[i]-a)*sign;
  if(d*e<0){
   const t=d/(d-e);
   out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
  }
  if(e>=0)out.push(q);
  p=q;d=e;
 }
 return out;
};

export function faces(outline,holes=[]){
 const vectors=ring=>ring.map(([x,z])=>new THREE.Vector2(x,z));
 const tris=THREE.ShapeUtils.triangulateShape(vectors(outline),holes.map(vectors));
 const points=[...outline,...holes.flat()];
 return tris.map(row=>row.map(i=>points[i]));
}

function dryLand(source){
 const [outer,inner,garden,tea]=nijoPlan(source).water;
 const list=[];
 function patch(outline,holes,shade){
  for(const points of faces(outline,holes)){
   const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
   list.push({points,shade,l:Math.min(...x),r:Math.max(...x),t:Math.min(...z),b:Math.max(...z)});
  }
 }
 // Give the detailed pond outlines small local bounding rings. This
 // avoids dozens of very long, thin triangles extending to the moat.
 const envelopes=[garden,tea].map(p=>rect(p.left-.207,p.top-.214,p.right+.234,p.bottom+.257));
 patch(rect(-2510,-5440,-1920,-4980),[outer.outline],0xbab6a8);
 patch(outer.holes[0],[inner.outline,...envelopes],0x83934f);
 patch(inner.holes[0],[],0x90a04e);
 for(const [i,p]of [garden,tea].entries()){
  patch(envelopes[i],[p.outline],0x82944e);
  for(const island of p.holes)patch(island,[],0x718246);
 }
 return list;
}

// Lower only the district's background fill, leaving streets, trees
// and the collision surface on the GSI terrain. Each streamed sector
// restores dry ground at the exact same DEM diagonals and clips at its
// own four edges. No overlay is loaded while walking in another district.
export function nijoPaving(source,ground){
 let prior=cache.get(ground);
 if(prior)return prior;
 let land;
 const grade=(x,z)=>x>=-2500&&x<=-1930&&z>=-5430&&z<=-4990?34.613:ground(x,z);
 function inlay(paint,{left,right,top,bottom}){
  if(right<=-2510||left>=-1920||bottom<=-5440||top>=-4980)return;
  if(!land)land=dryLand(source);
  for(const {points,shade,l,r,t,b}of land){
   if(r<=left||l>=right||b<=top||t>=bottom)continue;
   let poly=points;
   if(l<left)poly=trim(poly,0,left,1);
   if(poly.length>=3&&r>right)poly=trim(poly,0,right,-1);
   if(poly.length>=3&&t<top)poly=trim(poly,1,top,1);
   if(poly.length>=3&&b>bottom)poly=trim(poly,1,bottom,-1);
   if(poly.length>=3)paint(poly,-.028,shade,true,ground);
  }
 }
 prior={grade,inlay};cache.set(ground,prior);return prior;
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

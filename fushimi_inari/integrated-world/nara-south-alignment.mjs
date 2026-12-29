import {projectedHeight} from './street-projection.mjs';

// South of the registered platform door, projected OSM centre-lines
// 24590279 → 284869317 and 837464094. The first node of each set is
// the level crossing at the Jizo chapel. The road cuts across at an angle.
const SOUTH=[
 [[-147.089888,146.385130],[-138.222897,166.333583],[-123.608781,196.968707],
  [-114.039363,216.115659],[-103.858743,234.249604],[-82.001427,269.515619]],
 [[-145.219792,141.208774],[-122.121827,190.912927],[-108.429075,218.286389],
  [-92.337128,245.114387],[-62.753122,291.824045]]
];
// The 10 m DEM misses the trough below the crossing entirely. Ask the
// existing adaptive ground for 1 m cells around its downhill shoulder.
export const jizoShoulder=[-149,-134,142,165];
const RAMP=49;
const clamp=t=>Math.min(1,Math.max(0,t));

function southCurve(station,i){
 const {origin,east,direction,trackSpacing,local}=station.track;
 const base=i?0:-trackSpacing;
 const nodes=SOUTH[i].map(([x,z])=>{
  const a=x-origin[0],b=z-origin[1];
  return [a*east[0]+b*east[1],a*direction[0]+b*direction[1]];
 });
 const [u0,cross]=nodes[0];
 const slopes=nodes.map(([u,v],j)=>{
  if(!j)return 2*(u-base)/(v-RAMP);
  const [l,a]=nodes[j-1],[r,b]=nodes[j+1]??nodes[j];
  return (r-l)/(b-a);
 });
 function lateral(v){
  if(v<=RAMP)return base;
  if(v<=cross)return base+(u0-base)*((v-RAMP)/(cross-RAMP))**2;
  let j=1;while(j<nodes.length-1&&v>nodes[j][1])j++;
  const [a,p]=nodes[j-1],[b,q]=nodes[j],t=(v-p)/(q-p),s=1-t;
  return a+(b-a)*t*t*(3-2*t)+(q-p)*t*s*(s*slopes[j-1]-t*slopes[j]);
 }
 const xz=v=>local(lateral(v),v);
 return {cross,xz,lateral};
}

export function southRailSpec(station,surfaces){
 const ground=(x,z)=>surfaces.terrainHeight?.(x,z)??surfaces.height(x,z);
 const roads=surfaces.segments.filter(s=>s.id==='way/944841272'||s.id==='way/58060491');
 const tracks=[0,1].map(i=>{
  const {cross,xz,lateral}=southCurve(station,i);
  const railTop=station.railTop;
  const crossingTop=projectedHeight(roads,...xz(cross));
  // Fit both rails to the road crossfall over the flangeways. The chords
  // meet the level platform at v=0 and return to the DEM past the crossing.
  function at(v){
   const [x,z]=xz(v);
   const [a,b]=xz(v-.05),[c,d]=xz(v+.05),len=Math.hypot(c-a,d-b);
   const direction=[(c-a)/len,(d-b)/len];
   const center=v<cross?railTop+clamp((v-64)/(cross-64))*((crossingTop??railTop)+.092-railTop):ground(x,z)+.235;
   return {position:[x,center,z],direction};
  }
  return {index:i,at,lateral,cross};
 });
 function section(track,v){
  const {position:[x,y,z],direction:[dx,dz]}=track.at(v);
  return (u,h=0)=>{
   const X=x+dz*u,Z=z-dx*u;
   const d=v-track.cross+u*1.08,run=Math.abs(d);
   if(run>=19)return [X,y+h,Z];
   let top;
   if(run<=4.95){
    top=(projectedHeight(roads,X,Z)??y)+.016;
   }else{
    // The DEM has a 22 cm pavement cut at the edge of the lane. Reference
    // the last road ordinate on the skew, not the next terrain sample.
    const edge=track.at(track.cross+Math.sign(d)*4.95-u*1.08);
    const [a,,b]=edge.position,[ex,ez]=edge.direction;
    const start=(projectedHeight(roads,a+u*ez,b-u*ex)??y)+.016;
    const last=track.at(track.cross+Math.sign(d)*19-u*1.08).position[1];
    const t=(run-4.95)/(19-4.95);
    top=start+(last-start)*t*(2-t);
   }
   return [X,top+h,Z];
  };
 }
 // Skew the leading row of stone to meet the end of each crossing panel,
 // returning gradually to square courses further along the tracks.
 const bed=(track,v)=>{
  const skew=clamp((13-Math.abs(v-track.cross))/8);
  if(!skew)return section(track,v);
  return (u,h)=>section(track,v-u*1.08*skew)(u,h);
 };
 return {tracks,section,bed,ground,gauge:station.track.gauge,segments:surfaces.segments,floor:(x,z)=>surfaces.height(x,z)};
}

// Cut only the rendered earth above the new stone. Keep the public lane
// and both rail crowns at their surveyed plan coordinates. The approach
// may fall back to the old shell, so run this only after both owners commit.
export function cutJizoShoulder(positions,south){
 const [x0,x1,z0,z1]=jizoShoulder;
 const {tracks:[left,right]}=south;
 const a=left.at(left.cross),b=right.at(right.cross);
 const [dx,dz]=a.direction;
 const span=(b.position[0]-a.position[0])*dz-(b.position[2]-a.position[2])*dx;
 for(let i=0;i<positions.length;i+=3){
  const x=positions[i],z=positions[i+2];
  if(x<x0||x>x1||z<z0||z>z1)continue;
  const X=x-a.position[0],Z=z-a.position[2],u=X*dz-Z*dx;
  const d=X*dx+Z*dz+1.08*u;
  const amount=clamp((d-3.78)/1.44)*clamp((17.8-d)/5)
   *clamp((u+2.04)/.65)*clamp((span+2.26-u)/.65);
  if(amount>0)positions[i+1]-=.185*amount;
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

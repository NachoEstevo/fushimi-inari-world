import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {subtractConvex} from './entrance-area-surfaces-layout.mjs';
import {platformUV,platformMaterial} from './inari-platform-prints.mjs';
import {platformBridges} from './inari-platform-bridges.mjs';
import {platformShelters} from './inari-platform-shelters.mjs';

// Work in the same longitudinal frame as the selected train. Both edges
// change direction, and the Kyoto platform widens around the lift.
function strip(points,side){
 const sorted=points.map(p=>p[1]).sort((a,b)=>a-b);
 // Stop at the first full-width section on each chamfered platform tip.
 const joints=sorted.slice(1,-1);
 function section(v){
  let a=Infinity,b=-Infinity;
  for(let i=0;i<points.length;i++){
   const [x,z]=points[i],[u,w]=points[(i+1)%points.length];
   if((w>v)===(z>v))continue;
   const t=x+(u-x)*(v-z)/(w-z);
   a=Math.min(a,t);b=Math.max(b,t);
  }
  return side===1?{edge:a,back:b}:{edge:b,back:a};
 }
 return {side,section,joints};
}

function deck(p,{side,section,joints},opening){
 const east=side===1;
 const asphalt=1.107;
 function pave(a,b){
  const s=section(a),t=section(b);
  // The narrow concrete margin keeps all paint outside the rail envelope.
  const from=(d,h)=>[s.edge+side*d,h,a],to=(d,h)=>[t.edge+side*d,h,b];
  const lane=(x,y,h,paint,print)=>p.quad(from(x,h),to(x,h),to(y,h),from(y,h),paint,print,1);
  const start=from(.133,asphalt),end=to(.133,asphalt);
  const plate=[start,end,[t.back,asphalt,b],[s.back,asphalt,a]];
  if(east&&b>4.5&&a<8.42){
   const faces=subtractConvex(plate.map(([x,,z])=>[x,z]),opening);
   for(const polygon of faces){
    const verts=polygon.map(([u,v])=>[u,asphalt,v]);
    const bounds={x:Math.min(start[0],end[0]),z:a,size:Math.abs(s.back-start[0])+.11,depth:b-a};
    for(let i=2;i<verts.length;i++)p.tri(verts[0],verts[i-1],verts[i],'#fff','tarmac',bounds);
   }
  }else p.quad(...plate,'#fff','tarmac',1);
  lane(.133,.263,1.114,'#c64849');
  if(a>-30&&b<38)lane(.263,.736,1.115,'#fff','warning');
  lane(.736,1.034,1.118,'#fffcf6','tactile');
  // A thin facing below the mapped rim, clear of the boarding plane.
  // Only the wider part of the Kyoto side can take projecting steelwork.
  const skin=-.0115;
  p.quad(from(skin,-.295),to(skin,-.295),to(skin,1.058),from(skin,1.058),
   east?'#f5ece0':'#fff',east?'masonry':'trestle',.46,1);
  if(!east&&a>=-3.4&&b<=46){
   p.beam(from(-.037,-.11),from(-.037,.976),.081,'#989993');
   p.quad(from(-.027,.08),to(-.027,.81),to(-.027,.94),from(-.027,.21),'#797c78');
   p.quad(from(-.042,.89),to(-.042,.89),to(-.042,1.024),from(-.042,1.024),'#99978b');
  }
 }
 for(let i=1;i<joints.length;i++){
  const a=joints[i-1],b=joints[i],count=Math.max(1,Math.round((b-a)/1.2));
  for(let j=0;j<count;j++)pave(a+(b-a)*j/count,a+(b-a)*(j+1)/count);
 }
 // Repeated waiting marks instead of invented service numbers or times.
 for(let v=-38;v<=67;v+=9.75){
  const x=section(v).edge;
  p.quad([x+side*.27,1.123,v-.19],[x+side*.27,1.123,v+.19],
   [x+side*.72,1.123,v+.19],[x+side*.72,1.123,v-.19],'#fff','marker',1);
 }
 for(const v of east?[-20,6.6,26.6]:[-22,-3.2,16.8]){
  const x=section(v).edge+side*1.263;
  p.quad([x+side*.154,1.119,v-side*.221],[x+side*.154,1.119,v+side*.221],
   [x-side*.154,1.119,v+side*.221],[x-side*.154,1.119,v-side*.221],'#fff','line',1);
 }
 for(const v of east?[-20,-1,54]:[3.1,23.8,43]){
  const color='#edd54c',x=section(v).edge-side*.053;
  for(const z of [-.294,.294])p.box(x,.467,v+z,.065,1.073,.082,color);
  for(const y of [.134,.48,.819])p.quad([x-side*.04,y,v-.29],[x-side*.04,y,v+.29],
   [x-side*.04,y+.067,v+.29],[x-side*.04,y+.067,v-.29],color);
 }
}

function guideLanes(p,{side,section}){
 // The short bands lead to the two lifts and P2's descending stair.
 const lanes=side<0?[[1.79,-10.78],[-6.16,-8.44]]:[[9.99,5.208],[-6.16,4.876]];
 for(const [v,x]of lanes){
  const edge=section(v).edge+side*1.031;
  p.quad([edge,1.122,v-.153],[x,1.122,v-.153],[x,1.122,v+.153],[edge,1.122,v+.153],'#fff','guide',1);
 }
 if(side>0){
  p.quad([2.697,1.121,5.13],[4.487,1.121,5.635],[4.404,1.121,5.932],[2.674,1.121,5.44],'#fff','guide',1);
  const near=t=>[4.573-.669*t,1.123,4.513+2.381*t];
  const far=t=>[4.862-.676*t,1.123,4.591+2.383*t];
  for(const t of [0,.5])p.quad(near(t),near(t+.5),far(t+.5),far(t),'#fff','tactile',1);
 }
}

function fence(p,{section,side,joints}){
 const ranges=side<0?[[-49.8,-21.6],[-6.87,81.37]]:[[-61.42,-21.6],[-6.82,3.17],[11.6,75.44]];
 const at=(v,y)=>[section(v).back-side*.056,y,v];
 for(const [lo,hi]of ranges){
  const corners=[lo,...joints.filter(v=>v>lo&&v<hi),hi];
  p.beam(at(lo,1.1),at(lo,2.6),.039,'#32383a');
  for(let i=1;i<corners.length;i++){
   const a=corners[i-1],b=corners[i];
   const count=Math.ceil(Math.hypot(b-a,section(a).back-section(b).back)/2.72);
   for(let j=0;j<count;j++){
    const v=a+(b-a)*j/count,w=a+(b-a)*(j+1)/count;
    p.beam(at(w,1.1),at(w,2.6),.039,'#32383a');
    p.beam(at(v,2.59),at(w,2.59),.032,'#373e3d');
    for(const h of [1.219,1.923])p.quad(at(v,h),at(w,h),at(w,h+.047),at(v,h+.047),'#393b39');
   }
  }
 }
}

export function buildInariPlatforms(group,r,palette,spec,surfaces,stairOpening){
 const {origin,east,direction}=spec.track;
 const local=([x,z])=>{
  const a=x-origin[0],b=z-origin[1];
  return [a*east[0]+b*east[1],a*direction[0]+b*direction[1]];
 };
 const p=railParts(platformUV),signs=railParts(platformUV),opening=stairOpening.map(local),lamps=[];
 p.backlit=signs.panel;
 for(const [side,platform]of [[-1,spec.platform1],[1,spec.platform2]]){
  const layout=strip(platform.points.map(local),side);
  deck(p,layout,opening);guideLanes(p,layout);fence(p,layout);
  platformShelters(p,layout,lamps);
 }
 platformBridges(p,spec,surfaces);
 r.sheet(lamps,palette.light);
 const material=platformMaterial();
 const deckMesh=p.flush(group,material,'JR Inari · platforms, stair and lift crossings');
 // Only the lit faces bypass the ambient light. Opaque ink stays dark,
 // and both draw calls reference the exact same atlas.
 const signMaterial=new THREE.MeshBasicMaterial({map:material.map,color:'#e9e8df',vertexColors:true});
 const signMesh=signs.flush(group,signMaterial,'JR Inari · illuminated boards');
 signMesh.castShadow=signMesh.receiveShadow=false;
 const a=deckMesh.geometry,b=signMesh.geometry;
 return {batches:2,triangles:(a.index.count+b.index.count)/3,vertices:a.attributes.position.count+b.attributes.position.count};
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

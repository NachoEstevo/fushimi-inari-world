import * as THREE from 'three';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

// The retaining walls run approximately NE/SW in the viewer's X/Z frame.
// Local u follows each wall to the right. Positive v points up the stair.
export function suehiroPoint(u,y,v){
 return [263.337+(u+v)*Math.SQRT1_2,y,-250.202+(u-v)*Math.SQRT1_2];
}

const sources=[
 ['way/1273586505',263.337,-250.202,264.404,-251.237,7,1.38],
 ['way/1273586504',266.21,-253.107,267.561,-254.51,7,1.56],
 ['way/1273586503',266.584,-258.796,268.017,-260.109,6,1.56]
];

// The October highway extract includes three isolated flights. The full
// OSM record also shows three masonry retaining walls 1273582794..96 and
// six fence runs 1273586488..93, split at their respective openings.
// The last ascent turns left on the second terrace. This is a shrine
// approach ending at the stone offerings, with no route through to Araki.
// https://www.digistyle-kyoto.com/manager/wp-content/uploads/2022/12/image2-700x465.jpg
export function registerSuehiroApproach(network){
 if(network.suehiroSite)return network.suehiroSite;
 const flights=sources.map(([id])=>network.segments.filter(s=>s.id===id));
 for(const [i,steps]of flights.entries()){
  const [,x,z,u,v,count]=sources[i];
  if(steps.length!==count||steps.some(s=>!s.stair||!s.handrail||s.kind!=='stone'||!Number.isFinite(s.ya+s.yb)))return null;
  const a=steps[0].a,b=steps.at(-1).b;
  if(!(Math.hypot(a[0]-x,a[2]-z,b[0]-u,b[2]-v)<.012))return null;
 }
 const toe=flights[0][0],base=toe.ya-toe.rise;
 const approach=network.segments.find(s=>s.id==='way/1273586500'&&s.kind==='stone'&&
  Math.hypot(s.b[0]-toe.a[0],s.b[2]-toe.a[2],s.yb-base)<.02);
 if(!approach)return null;

 // The DEM gives just 3–5 cm per step. Fit the surveyed counts
 // below the mapped 1.5 m masonry, allowing for the buried feet.
 // Exact riser heights are inferred.
 const rise=.166,levels=[base];
 for(const [i,steps]of flights.entries()){
  const low=levels[i];
  for(const [index,s]of steps.entries()){
   s.ya=s.yb=low+(index+1)*rise;s.rise=rise;s.riserAt='a';
   s.width=sources[i][6];s.squareEnds=true;s.suehiroStep=true;
  }
  levels.push(steps.at(-1).yb);
 }
 const vertices=[],uv=[],slabs=[];
 function slab(level,l,r,v,w){
  // Recess the paving by the same 25 mm added by the walking probe.
  const y=levels[level]-.025;
  slabs.push({l,r,v,w,y});
  const p=(x,z)=>suehiroPoint(x,y,z);
  for(const [x,y,z]of [p(l,v),p(r,v),p(r,w),p(l,v),p(r,w),p(l,w)]){
   vertices.push(x,y,z);uv.push((x+z)*.354,(x-z)*.354);
  }
 }
 // The narrow thresholds go through the actual fence openings. Keep
 // public walking confined to the continuous strip between the treads.
 slab(1,-.726,.739,1.437,2.393);
 slab(1,-1.193,1.241,2.393,4.138);
 slab(2,-.977,.885,5.971,7.026);
 slab(2,-4.836,1.148,7.026,8.411);
 slab(3,-4.617,-2.712,10.211,11.29);
 slab(3,-5.081,-2.311,11.29,12.604);
 const positions=new Float32Array(vertices);
 const support=makeShoulderTriangleHeight(positions),prior=network.height;
 const height=(x,z)=>x>=263&&x<=271&&z>=-264&&z<=-250?support(x,z):null;
 network.height=(x,z)=>{
  const y=height(x,z);
  return y===null?prior(x,z):Math.max(y,prior(x,z));
 };
 // Keep stone footsteps across the gaps. The native rail profile wins
 // wherever the tread and landing overlap.
 const sample=network.sample;
 network.sample=(x,z)=>{
  const old=sample(x,z);
  if(old)return old;
  const y=height(x,z);
  return y===null?null:{height:y,segment:approach,distance:0};
 };
 const omit=network.omitEarthShoulder;
 network.omitEarthShoulder=(s,side)=>s.suehiroStep||Boolean(omit?.(s,side));
 // Match the pair of native handrails along each straight flight.
 const rails=[];
 for(const flight of flights){
  const first=flight[0],last=flight.at(-1),{a}=first,{b}=last;
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  for(const side of [-1,1]){
   const k=side*(first.width/2+.13)/length;
   rails.push([(a[0]+b[0])/2-dz*k,(a[2]+b[2])/2+dx*k,length/2,.025,
    Math.atan2(-dz,dx),first.ya-.051,last.yb+.86,'suehiro_rail']);
  }
 }
 network.suehiroSite={levels,positions,uv,height,slabs,rails};
 return network.suehiroSite;
}

export function buildSuehiroLandings(group,site,material){
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(site.positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(site.uv,2));
 geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Suehiro Ōkami · traversable landings';
 mesh.userData.publicWalkSupport=true;
 mesh.receiveShadow=true;
 group.add(mesh);
 return mesh;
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

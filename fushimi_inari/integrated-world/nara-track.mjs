import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {projectedHeight} from './street-projection.mjs';
import {suspendNaraWires} from './nara-wires.mjs';

const clamp=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;

// Continue the road gradient up to the embedded rail ends. Over the next
// two metres ease the small crossfall back to the common rail ordinate.
export function crossingProfile(surfaces,spec){
 const segments=surfaces.segments.filter(s=>s.id===spec.source.street);
 const grade=(x,z)=>projectedHeight(segments,x,z);
 return (track,s)=>{
  const q=track.at(s),[x,y,z]=q.position;
  const [dx,dz]=Math.abs(s)<=5.00001?[.079,.99687]:q.direction;
  const t=clamp((Math.abs(s)-5)/2);
  return (u,h=0)=>{
   const X=x+u*dz,Z=z-u*dx;
   const top=t===1?y:lerp(grade(X,Z)+.015,y,t*t*(3-2*t));
   return [X,top+h,Z];
  };
 };
}

export function rolledRail(p,a,b,u){
 // A polished crown, narrow oxidised web and broader foot. The longitudinal
 // strips meet from segment to segment, so individual caps are unnecessary.
 const sweep=(v,h,w,k,tint)=>p.quad(a(u+v,h),b(u+v,h),b(u+w,k),a(u+w,k),tint);
 sweep(-.033,0,.033,0,'#d6d5cb');
 for(const side of [-1,1]){
  const edge=side*.033,web=side*.014;
  const face=(v,h,w,k,tint)=>side===1?sweep(v,h,w,k,tint):sweep(w,k,v,h,tint);
  face(edge,0,edge,-.033,'#716256');
  face(edge,-.033,web,-.043,'#553a2d');
  face(web,-.043,web,-.095,'#734737');
  face(web,-.095,side*.071,-.109,'#8b6653');
 }
}

export function sleeper(p,section,yaw,gauge,i){
 const [x,y,z]=section(0);
 const tint=['#797167','#67635e','#8b8072','#70675b','#797067','#807367'][i%6];
 p.box(x,y-.175,z,2.13,.13,.219,tint,yaw);
 for(const side of [-1,1]){
  const center=side*gauge/2;
  // Keep the exposed cap and two end faces of each fixing. The underside
  // and long faces run inside the sleeper and the continuous rail foot.
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  const corner=(i,j,h)=>{
   const [X,Y,Z]=section(center+i*.119,h);
   return [X+j*.114*dx,Y,Z+j*.114*dz];
  };
  const a=corner(-1,-1,-.094),b=corner(-1,1,-.094),c=corner(1,1,-.094),d=corner(1,-1,-.094);
  p.quad(a,b,c,d,'#58493e');
  p.quad(b,corner(-1,1,-.113),corner(1,1,-.113),c,'#352922');
  p.quad(d,corner(1,-1,-.113),corner(-1,-1,-.113),a,'#352922');
 }
}

// A joined bed under both tracks. Blend each inner shoulder to a shared
// centre seam. The outer shoulders run down to the DEM and never stop
// in mid-air on the approach embankment.
export function railBed(spec,profile,ground,get,ranges){
 const row=(range,t)=>spec.tracks.map((track,i)=>{
  const s=lerp(...range[i],t),at=profile(track,s);
  const sign=i?1:-1;
  const r=at(sign*1.31,-.134),raw=ground(r[0],r[2]);
  const depth=Math.max(.18,r[1]-raw+.11),toe=at(sign*(1.83+Math.min(.86,depth*.61)),-.35);
  toe[1]=Math.min(ground(toe[0],toe[2])-.07,r[1]-.24);
  return [toe,r,at(sign*.67,-.132),at(0,-.156),at(-sign*.67,-.132),at(-sign*1.28,-.134)];
 });
 for(const range of ranges){
  const count=Math.ceil((range[0][1]-range[0][0])/1.78);
  const line=t=>{
   const [a,b]=row(range,t);
   const middle=a.at(-1).map((v,i)=>(v+b.at(-1)[i])/2);
   middle[1]-=.078;
   return [...a,middle,...b.reverse()];
  };
  let a=line(0);
  const shade=[.39,1,.59,.84,.58,1,.64,1,.58,.84,.59,1,.39];
  for(let j=1;j<=count;j++){
   const b=line(j/count),p=get(a[0][2]).stone;
   for(let k=1;k<a.length;k++){
    p.quad(a[k-1],b[k-1],b[k],a[k],'#fff','paper',shade[k-1],shade[k]);
   }
   a=b;
  }
 }
}

function stoneMaterial(maps){
 return new THREE.MeshStandardMaterial({
  name:'Inari · crushed stone shoulders',vertexColors:true,
  map:maps?.ballast??null,normalMap:maps?.relief??null,normalScale:new THREE.Vector2(.8,.8),
  color:maps?.ballast?'#e5e3e2':'#776d61',roughness:.94
 });
}

export function railChunks(group,detailGroups,label){
 const buckets=new Map();
 function get(z){
  const key=Math.floor((z+7)/50);
  if(!buckets.has(key)){
   const chunk=new THREE.Group();chunk.name=label+' '+key;
   group.add(chunk);detailGroups.push(chunk);
   buckets.set(key,{chunk,metal:railParts(),stone:railParts()});
  }
  return buckets.get(key);
 }
 return {get,buckets};
}

export function buildNaraTrack(group,spec,surfaces,maps,detailGroups){
 const profile=crossingProfile(surfaces,spec);
 const ground=(x,z)=>surfaces.terrainHeight?.(x,z)??surfaces.height(x,z);
 const {get,buckets}=railChunks(group,detailGroups,'JR track detail chunk');
 const stats={batches:0,triangles:0,sleepers:0};
 railBed(spec,profile,ground,get,[
  spec.tracks.map(t=>[-t.crossingDistance,-5.7]),
  spec.tracks.map(t=>[5.7,t.length-t.crossingDistance])
 ]);
 for(const track of spec.tracks){
  for(const [lo,hi]of [[-track.crossingDistance,-5],[5,track.length-track.crossingDistance]]){
   for(let s=lo;s<hi;s+=1.8){
    const next=Math.min(s+1.8,hi),a=profile(track,s),b=profile(track,next);
    const p=get(a(0)[2]).metal;
    for(const side of [-1,1])rolledRail(p,a,b,side*spec.gauge/2);
   }
   const start=lo<0?lo+.35:5.94;
   for(let s=start;s<=hi-.18;s+=.68){
    if(Math.abs(s)<5.86)continue;
    const q=track.at(s),p=get(q.position[2]).metal;
    sleeper(p,profile(track,s),Math.atan2(...q.direction),spec.gauge,stats.sleepers++);
   }
  }
 }
 suspendNaraWires(spec,ground,z=>get(z).metal);
 flushRailChunks(buckets,maps,stats);
 return {stats,profile};
}

export function flushRailChunks(buckets,maps,stats){
 const stone=stoneMaterial(maps);
 const steel=new THREE.MeshStandardMaterial({name:'Inari · rails and overhead line',vertexColors:true,roughness:.62,metalness:.17});
 for(const {chunk,metal,stone:bed}of buckets.values()){
  const hard=metal.flush(chunk,steel,'JR · track and catenary');
  const soft=bed.flush(chunk,stone,'JR · ballast');
  if(hard)hard.geometry.deleteAttribute('uv');
  if(soft){
   const {position,uv}=soft.geometry.attributes;
   for(let j=0;j<position.count;j++){
    uv.setXY(j,(position.getX(j)+.25*position.getY(j))/.81,position.getZ(j)/.81);
   }
  }
  for(const mesh of chunk.children){
   mesh.castShadow=false;stats.triangles+=mesh.geometry.index.count/3;stats.batches++;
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

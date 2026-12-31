import * as THREE from 'three/webgpu';
import {texture,positionWorld} from 'three/tsl';
import {insideRing,segmentDistance} from './forest-floor.mjs';
import {paving,index,key} from './kyoto-north-ground.mjs';
import {faces} from './kyoto-shosei-terrain.mjs';
import {plantGroup} from './kyoto-shosei-grove.mjs';
import {onParkWalk,walkGrade,nijoCourt} from './kyoto-umekoji-access.mjs';

export function parkTrees(plan,source){
 const {park,main,lawn,tram}=plan;
 const occupied=new Map(),trees=[],shrubs=[];
 let seed=9478;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function reserve(line,r){
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],m=r+2;
   index(occupied,Math.min(a[0],b[0])-m,Math.min(a[1],b[1])-m,
    Math.max(a[0],b[0])+m,Math.max(a[1],b[1])+m,{a,b,r});
  }
 }
 for(const {points,tags} of source.paths){
  if(tags.highway!=='footway'&&tags.highway!=='pedestrian')continue;
  if(points.some(([x,,z])=>x> -2701&&x< -2144&&z> -2444&&z< -2069))reserve(points.map(([x,,z])=>[x,z]),1.55);
 }
 reserve(tram,2.86);reserve(plan.steam,3.28);
 for(const {id,points} of plan.rail){
  if([290375275,290375266,27426461,290375274,290375251,290375273].includes(+id.slice(4))){
   reserve(points.map(([x,,z])=>[x,z]),3.94);
  }
 }
 for(const w of source.umekoji)reserve(w.points.map(([x,,z])=>[x,z]),2.37);
 function available(x,z,r){
  // Keep the public signs and the visitor's sightlines open. This is
  // also the unplanted, paved apron in front of the aquarium doors.
  if(z< -2239&&x> -2272&&x< -2193||z> -2234&&z< -2225&&x> -2582&&x< -2554)return false;
  if(!insideRing(x,z,park)||insideRing(x,z,lawn)||onParkWalk(plan,x,z,r))return false;
  if(plan.pools.some(loop=>insideRing(x,z,loop)))return false;
  const row=occupied.get(key(x,z));
  if(row)for(const edge of row)if(segmentDistance(x,z,edge.a,edge.b)<edge.r+r)return false;
  return true;
 }
 function tree(x,z,r,known=false){
  if(!available(x,z,known?.11:.71))return;
  if(trees.some(t=>(t.x-x)**2+(t.z-z)**2<((t.r+r)*.47)**2))return;
  const hues=[0x6a9651,0x829d52,0x56804f,0x759d58,0x688a4a,0xa5b965];
  trees.push({x,z,r,h:Math.max(6.3,r*(1.82+random()*.42)),hue:hues[Math.floor(random()*6)],yaw:random()*6.28});
 }
 for(const [x,z] of source.trees??[])tree(x,z,3.53+random(),true);
 // The promenade has a planted edge above the lawn, with a denser,
 // woodland perimeter on the approach to the garden and clear lawns.
 for(let i=1;i<=26;i++){
  const [x,z]=main[i-1],[u,v]=main[i],n=Math.ceil((x-u)/10.48);
  for(let j=0;j<n;j++)for(const s of [-1,1]){
   const f=(j+.5)/n;
   tree(x+(u-x)*f,z+(v-z)*f+s*(5.9+random()*1.33),3.3+random()*1.47);
  }
 }
 for(let i=0;i<730;i++){
  const x=-2656+random()*503,z=-2264+random()*188;
  if(z< -2232&&x< -2480||x< -2525&&z< -2202)continue;
  const forest=x< -2380;
  if(!forest&&random()<.28)continue;
  tree(x,z,(forest?3.81:3)+random()*2.05);
 }
 for(const {x,z,r} of trees){
  if(random()>.72)continue;
  const a=random()*6.28,u=x+Math.cos(a)*r*.57,v=z+Math.sin(a)*r*.57,w=.83+random()*.99;
  if(available(u,v,w))shrubs.push({x:u,z:v,r:w,h:w*.63,yaw:a,hue:random()>.5?0x6f9643:0x788c41});
 }
 for(const s of [-1,1]){
  for(let i=-2;i<=2;i++){
   const [x,z]=nijoCourt(s*7.87+i*.873,10.411);
   shrubs.push({x,z,h:1.46,r:.849,yaw:random()*6.28,hue:random()>.45?0x6c923a:0x759547});
  }
  for(const [u,v] of [[21.86,14.449],[12.106,11.627]]){
   const [x,z]=nijoCourt(s*u,v);
   if(onParkWalk(plan,x,z,.98)||plan.squares.some(r=>insideRing(x,z,r)))continue;
   trees.push({x,z,r:3.18,h:7.88,yaw:random()*6.28,hue:s>0?0x71984f:0x7e9e56});
  }
 }
 return {trees,shrubs};
}

export function canopy(root,trees,grade,green,low=false){
 const batch=plantGroup(root,low?'azaleas':'maple',trees,grade,green);
 batch.name=low?'Umekōji · azaleas':'Umekōji · park trees';
 return batch;
}

// Bake near-ground shade on a single-channel map shared by all lawn
// triangles. No foliage enters a shadow pass or requires per-frame work.
export function turf(root,plan,green,ground){
 const base=paving(ground),width=544,height=384,pixels=new Uint8Array(width*height);
 let seed=1618;
 for(let i=0;i<pixels.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  pixels[i]=216+(seed>>>27);
 }
 function shade(x,z,r,strength){
  const u=x+2680,v=z+2448,scale=1/(r*r);
  for(let i=Math.max(0,Math.floor(v-r));i<=Math.min(v+r,height-1);i++){
   for(let j=Math.max(0,Math.floor(u-r));j<=Math.min(u+r,width-1);j++){
    const f=1-((i-v)**2+(j-u)**2)*scale;
    if(f>0)pixels[i*width+j]=Math.max(43,pixels[i*width+j]*(1-strength*f*f));
   }
  }
 }
 for(const {x,z,r} of green.trees){shade(x-r*.23,z+r*.28,r*1.61,.53);shade(x,z,1.59,.67);}
 for(const {x,z,r} of green.shrubs)shade(x,z,1.6*r,.61);
 const map=new THREE.DataTexture(pixels,width,height,THREE.RedFormat);
 map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
 // A second, tiny repeat holds short, irregular cut blades. Keep its
 // mipmaps independent of the large-scale tree shadows.
 const grain=new Uint8Array(128*128);
 for(let i=0;i<grain.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  grain[i]=Math.min(255,101+(seed>>>24)*.71);
 }
 const detail=new THREE.DataTexture(grain,128,128,THREE.RedFormat);
 detail.wrapS=detail.wrapT=THREE.RepeatWrapping;
 detail.minFilter=THREE.LinearMipmapLinearFilter;detail.generateMipmaps=true;detail.needsUpdate=true;
 const material=new THREE.MeshLambertNodeMaterial({vertexColors:true});
 const blades=texture(detail,positionWorld.xz.mul(.263)).r;
 material.colorNode=texture(map).rrr.mul(blades.mul(.93).add(.312));
 const lawn=face=>base.paint(face,.007,0x88a854);
 faces(plan.park,[],lawn);
 const mesh=base.mesh(material,'Umekōji · lawns'),{uv,color,normal,position}=mesh.geometry.attributes;
 const light=new THREE.Color('#aebc6b'),dark=new THREE.Color('#55774a'),tint=new THREE.Color();
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),k=.51+.17*Math.sin(x*.37-z*.135)+.15*Math.sin(z*.76-x*.18);
  tint.copy(dark).lerp(light,k);
  if(x< -2370&&z> -2221)tint.multiplyScalar(.77);
  uv.setXY(i,(x+2680.5)/width,(z+2448.5)/height);
  normal.setXYZ(i,0,1,0);
  color.setXYZ(i,tint.r,tint.g,tint.b);
 }
 mesh.receiveShadow=false;
 root.add(mesh);
 return {mesh,dispose(){material.dispose();map.dispose();detail.dispose();}};
}

export function pools(root,plan,ground,water){
 const base=paving(ground);
 // The second ring is a tank under the aquarium roof. Leave it covered.
 for(const id of [0,2])faces(plan.pools[id],[],face=>base.paint(face,.051,0x50777b));
 const mesh=base.mesh(water,'Umekōji · garden water');mesh.receiveShadow=false;
 root.add(mesh);
 return mesh;
}

export function walks(p,plan,ground,west){
 const grade=(x,z)=>walkGrade(x,z,ground);
 for(const {spans,r,kind} of plan.streets){
  const wide=kind==='walk',platform=kind==='gallery';
  for(const [i,e] of spans.entries()){
   const {a:[x,z],dx,dz,length}=e;
   if((x< -2470)!==west)continue;
   const n=Math.ceil(length/3.1);
   const joint=other=>{
    if(!other)return 0;
    const bend=(dx*other.dz-dz*other.dx)/Math.max(.01,1+dx*other.dx+dz*other.dz);
    return Math.max(-.96,Math.min(.96,bend));
   };
   const prev=joint(spans[i-1]),next=joint(spans[i+1]);
   function at(j,d,h=0){
    const f=j/n,s=f*length-d*(prev+(next-prev)*f);
    const u=x+dx*s-dz*d,v=z+dz*s+dx*d;
    return [u,grade(u,v)+h+(wide?.006:platform?.026:-.016),v];
   }
   for(let j=0;j<n;j++){
    const surface=(l,t,h,ink,tile='paper')=>p.quad(at(j,l,h),at(j,t,h),at(j+1,t,h),at(j+1,l,h),ink,tile);
    const tint=platform?'#c9c8bd':wide?'#ded3b9':'#ccc5b5';
    surface(-r,r,0,tint,'grit');
    if(wide||platform)for(const s of [-1,1]){
     surface(r*s,(r-.17)*s,.01,wide?'#8f8676':'#a1a098');
     if(wide)surface((r-.21)*s,(r-.39)*s,.012,'#d0b075');
    }
   }
  }
 }
 if(!west)return;
 for(const ring of plan.squares){
  faces(ring,[],points=>{
   const v=points.map(([x,z])=>[x,grade(x,z)-.035,z]);
   p.tri(v[0],v[1],v[2],'#bcb9b1');
  });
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

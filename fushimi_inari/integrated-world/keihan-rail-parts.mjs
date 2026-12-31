import * as THREE from 'three';
import {railUV} from './keihan-rail-prints.mjs';

// Flat folds, opaque graphics and shaded posts all share the same indexed
// mesh. Duplicate a corner only across a crease, material or UV seam.
export function railParts(prints=railUV){
 const pos=[],color=[],uv=[],idx=[],palette=new Map();
 function ink(tint){
  let c=palette.get(tint);
  if(!c){c=new THREE.Color(tint);palette.set(tint,c);}
  return c;
 }
 function vertex(p,c,k,u,v){
  pos.push(...p);uv.push(u,v);color.push(c.r*k,c.g*k,c.b*k);
 }
 function quad(a,b,c,d,tint='#ffffff',print='paper',bottom=.93,top=1){
  const n=pos.length/3,paint=ink(tint),[u,v,s,t]=prints[print];
  vertex(a,paint,bottom,u,v);vertex(b,paint,bottom,s,v);
  vertex(c,paint,top,s,t);vertex(d,paint,top,u,t);
  idx.push(n,n+1,n+2,n,n+2,n+3);
 }
 function tri(a,b,c,tint,print='paper',tile){
  const n=pos.length/3,paint=ink(tint),[u,v,s,t]=prints[print];
  for(const p of [a,b,c]){
   if(tile)vertex(p,paint,1,u+(p[0]-tile.x)*(s-u)/tile.size,v+(p[2]-tile.z)*(t-v)/(tile.depth??tile.size));
   else vertex(p,paint,1,u,v);
  }
  idx.push(n,n+1,n+2);
 }
 function panel(x,y,z,w,h,print,tint='#fff',yaw=0){
  const dx=w*.5*Math.cos(yaw),dz=-w*.5*Math.sin(yaw),a=y-h*.5,b=y+h*.5;
  quad([x-dx,a,z-dz],[x+dx,a,z+dz],[x+dx,b,z+dz],[x-dx,b,z-dz],tint,print,1);
 }
 function box(x,y,z,w,h,d,tint,yaw=0){
  const u=Math.cos(yaw),v=Math.sin(yaw);
  const p=(s,j,k)=>[x+(s*w*u+k*d*v)/2,y+j*h/2,z+(k*d*u-s*w*v)/2];
  const a=p(-1,-1,1),b=p(1,-1,1),c=p(1,-1,-1),e=p(-1,-1,-1);
  const f=p(-1,1,1),g=p(1,1,1),k=p(1,1,-1),m=p(-1,1,-1);
  quad(a,b,g,f,tint,'paper',.76);quad(b,c,k,g,tint,'paper',.69,.87);
  quad(c,e,m,k,tint,'paper',.76);quad(e,a,f,m,tint,'paper',.69,.87);
  quad(f,g,k,m,tint);quad(e,c,b,a,tint,'paper',.56,.56);
 }
 function beam(a,b,r,tint,sides,cap){
  streetBeam(quad,tri,a,b,r,tint,sides,cap);
 }
 function lens(x,y,z,r){
  const at=i=>[x+r*Math.cos(i*Math.PI/4),y,z+r*Math.sin(i*Math.PI/4)];
  for(let i=1;i<7;i++)tri(at(0),at(i),at(i+1),'#fff','lamp');
 }
 function flush(group,material,name,walk=false){
  if(!idx.length)return;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,material);
  mesh.receiveShadow=true;mesh.castShadow=!walk;mesh.name=name;
  if(walk)mesh.userData.publicWalkSupport=true;
  group.add(mesh);
  return mesh;
 }
 return {quad,tri,panel,box,beam,lens,flush,get vertexCount(){return pos.length/3;}};
}

// The rail crossing and the adjoining street displays supply their own
// polygon writers, so the same open tubes can stay in each existing batch.
export function streetBeam(quad,tri,a,b,r,tint,sides=4,cap=false){
 const axis=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)).normalize();
 const u=Math.abs(axis.y)>.98?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
 const v=new THREE.Vector3().crossVectors(axis,u).normalize();
 u.crossVectors(v,axis).multiplyScalar(r);v.multiplyScalar(r);
 const rim=i=>{
  const t=(i+.5)*2*Math.PI/sides,k=Math.cos(t),j=Math.sin(t);
  const point=p=>[p[0]+u.x*k+v.x*j,p[1]+u.y*k+v.y*j,p[2]+u.z*k+v.z*j];
  return [point(a),point(b)];
 };
 let [c,d]=rim(0);
 for(let i=1;i<=sides;i++){
  const [e,f]=rim(i);quad(c,e,f,d,tint,'paper',.81,.96);
  if(cap){tri(a,e,c,tint);tri(b,d,f,tint);}
  c=e;d=f;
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

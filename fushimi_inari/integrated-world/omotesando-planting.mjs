import * as THREE from 'three';
import {gardenPigments} from './omotesando-finishes.mjs';

// Permanent planting on the avenue and in the small garden by the gate.
// The canopy cutouts are separate. All stones, clipped foliage, stems and
// bamboo edging in a bed share one opaque geometry with baked contact shade.
export function plantingMesh(name){
 const values=[],colors=[],uv=[],pigments=new Map();
 let seed=68688;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function vertex(p,hex,light){
  if(!pigments.has(hex))pigments.set(hex,new THREE.Color(hex));
  const c=pigments.get(hex);values.push(...p);colors.push(c.r*light,c.g*light,c.b*light);
  uv.push(.15+.085*Math.sin(p[0]+p[2]),p[1]);
 }
 // Orthographic mapping on each dominant face prevents the texture at the
 // ends of a clipped bush from turning into stretched horizontal streaks.
 function coordinates(start,x,y,z,rx,h,rz,cell){
  for(let i=start;i<values.length;i+=9){
   const ax=values[i+3]-values[i],ay=values[i+4]-values[i+1],az=values[i+5]-values[i+2];
   const bx=values[i+6]-values[i],by=values[i+7]-values[i+1],bz=values[i+8]-values[i+2];
   const nx=Math.abs(ay*bz-az*by),ny=Math.abs(az*bx-ax*bz),nz=Math.abs(ax*by-ay*bx);
   for(let j=i;j<i+9;j+=3){
    const u=(values[j]-x)/rx,v=(values[j+1]-y)/h,w=(values[j+2]-z)/rz;
    uv[j/3*2]=(cell+Math.min(.227,Math.max(-.227,(nx>nz&&nx>ny?w:u)*.195)))*2/3;
    uv[j/3*2+1]=ny>nx&&ny>nz?.5+w*.40:v*.82+.075;
   }
  }
 }
 function face(a,b,c,hex,low=1,high=low){
  vertex(a,hex,low);vertex(b,hex,(low+high)*.5);vertex(c,hex,high);
 }
 function strip(a,b,c,d,hex,low,high){
  vertex(a,hex,low);vertex(b,hex,low);vertex(c,hex,high);
  vertex(c,hex,high);vertex(d,hex,high);vertex(a,hex,low);
 }
 function stem(a,b,radius,tip,color,sides=5){
  const start=values.length;
  const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
  const axis=new THREE.Vector3(Math.abs(v.y)>.9?1:0,Math.abs(v.y)>.9?0:1,0);
  const p=axis.cross(v).normalize(),q=new THREE.Vector3().crossVectors(v,p);
  const point=(root,r,i)=>{
   const t=i/sides*Math.PI*2,dx=r*Math.cos(t),dz=r*Math.sin(t);
   return [root[0]+dx*p.x+dz*q.x,root[1]+dx*p.y+dz*q.y,root[2]+dx*p.z+dz*q.z];
  };
  for(let i=0;i<sides;i++)strip(point(a,radius,i),point(a,radius,i+1),point(b,tip,i+1),point(b,tip,i),color,.54,.96);
  if(radius>.3&&b[1]>a[1])coordinates(start,...a,radius,b[1]-a[1],radius,.25);
 }
 function rock(x,y,z,rx,h,rz,color,lean=0,sides=6){
  const start=values.length;
  const offset=random()*.75;
  const foot=[],shoulder=[],top=[];
  for(let j=0;j<sides;j++){
   const t=(j/sides)*Math.PI*2+offset,dx=rx*Math.cos(t),dz=rz*Math.sin(t);
   const a=.80+random()*.17,b=.57+random()*.32;
   foot.push([x+dx*a,y-h*.14,z+dz*a]);
   shoulder.push([x+dx+lean*.31,y+h*(.24+random()*.28),z+dz]);
   top.push([x+dx*b+lean,y+h*(.73+random()*.21),z+dz*b]);
  }
  for(let j=0;j<sides;j++){
   const k=(j+1)%sides;
   strip(foot[k],foot[j],shoulder[j],shoulder[k],color,.26,.71);
   strip(shoulder[k],shoulder[j],top[j],top[k],color,.73,.86+random()*.20);
   face(top[k],top[j],[x+lean,y+h,z],color,.95,1.16);
  }
  coordinates(start,x,y,z,rx,h,rz,.25);
 }
 function leafCluster(point,tint,shade,highlight){
  strip(point(-1,-1),point(1,-1),point(1,1),point(-1,1),tint,shade,highlight);
  uv.splice(-12,12,.673,.02,.994,.02,.994,.98,.994,.98,.673,.98,.673,.02);
 }
 function hedge(x,y,z,h){
  for(let j=0;j<27;j++){
   const dx=(random()-.5)*.35,v=.08+random()*.89,dy=v*h,dz=.204+(random()-.5)*.127;
   const w=.123+random()*.08;
   const point=(u,t)=>[x+dx+u*w,y+dy+w*t,z+dz-w*t*(v-.26)];
   leafCluster(point,j%3?'#668442':'#5f7945',.31+.32*v,.83+.69*v);
  }
 }
 function shrub(x,y,z,rx,h,rz,tint,count=12){
  const start=values.length;
  const edge=[],mid=[],top=[],peak=[x,y+h,z];
  const n=count>24?9:6;
  const phase=random()*1.07;
  for(let j=0;j<n;j++){
   const t=phase+j/n*Math.PI*2,dx=rx*Math.cos(t),dz=rz*Math.sin(t);
   const s=.78+random()*.15;
   edge.push([x+dx*.78,y-.05,z+dz*.78]);
   mid.push([x+dx,y+h*.45,z+dz]);
   top.push([x+dx*.67,y+h*s,z+dz*.67]);
  }
  for(let j=0;j<n;j++){
   const k=(j+1)%n;
   strip(edge[k],edge[j],mid[j],mid[k],tint,.18,.66);
   strip(mid[k],mid[j],top[j],top[k],tint,.66,1);
   face(top[k],top[j],peak,tint,1,1.16);
  }
  coordinates(start,x,y,z,rx,h,rz,.75);
  for(let j=0;j<count;j++){
   const t=phase+2.4*j,v=.25+.74*random(),a=Math.cos(t),b=Math.sin(t);
   const radial=.99*Math.sqrt(1-Math.pow((v-.43)*1.70,2));
   const px=x+a*radial*rx,py=y+v*h,pz=z+b*radial*rz;
   const size=Math.min(.29,.38*rx)*(.71+.53*random()),tilt=.66+.58*random()-v*1.23;
   const point=(u,k)=>[px+size*(u*b+k*a*tilt),py+size*k*(1-.34*v),pz+size*(-u*a+k*b*tilt)];
   leafCluster(point,tint,.35+.47*v,1.03+.77*v);
  }
 }
 function finish(){
  if(!values.length)return null;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(values,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:gardenPigments(),vertexColors:true,roughness:1,alphaTest:.39,side:THREE.DoubleSide}));
  mesh.name=name;mesh.receiveShadow=true;return mesh;
 }
 return {rock,shrub,hedge,stem,strip,finish};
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

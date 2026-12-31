import * as THREE from 'three';
import {insideRing,segmentDistance} from './forest-floor.mjs';
import {kyotoWalls} from './kyoto-wall-layout.mjs';
import {frontage} from './kyoto-sector-buildings-front.mjs';

// PLATEAU and OSM have independent capture dates. Keep a walkable corridor
// around each centerline even when a building spans a long road segment or
// an entire OSM link sits inside its footprint.
const clearance=.74;
// Tōfukuji platform covers have their own open supports in kyoto-north-rail.
// Treating these surveyed canopies as houses would seal off the platforms.
const platformCovers=new Map([
 [-264.01,-1613.15],[-251.77,-1585.47],[-239.76,-1585.24],[-272.07,-1600.05],[-260.13,-1561.93]
]);
const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
function blocks(p,a,b){
 if(insideRing(a[0],a[1],p))return true;
 for(let i=0;i<p.length;i++){
  const c=p[i],d=p[(i+1)%p.length];
  if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return true;
  if(segmentDistance(c[0],c[1],a,b)<clearance||
    segmentDistance(a[0],a[1],c,d)<clearance||segmentDistance(b[0],b[1],c,d)<clearance)return true;
 }
 return false;
}

// Survives a sector eviction but not the immutable survey it indexes.
const roadGrids=new WeakMap();
const bin=x=>Math.floor(x/32);
function roadGrid(paths){
 if(roadGrids.has(paths))return roadGrids.get(paths);
 const grid=new Map();
 for(const {tags,points} of paths){
  if(!tags?.highway||tags.highway==='proposed'||tags.bridge==='yes'||tags.tunnel==='yes'||tags.area==='yes')continue;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i];
   const r={a:[x,z],b:[u,v],x0:Math.min(x,u)-clearance,x1:Math.max(x,u)+clearance,
    z0:Math.min(z,v)-clearance,z1:Math.max(z,v)+clearance};
   for(let j=bin(r.x0);j<=bin(r.x1);j++)for(let k=bin(r.z0);k<=bin(r.z1);k++){
    const key=j*65536+k;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push(r);
   }
  }
 }
 roadGrids.set(paths,grid);
 return grid;
}
export function filterSectorBuildings(records,paths=[]){
 const grid=roadGrid(paths);
 return records.filter(({x,z,p,h})=>{
  if(platformCovers.has(x)&&platformCovers.get(x)===z)return false;
  if(!Array.isArray(p)||p.length<3||!Number.isFinite(h)||h<=0||!Number.isFinite(x)||!Number.isFinite(z))return false;
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const [x,z] of p){
   if(!Number.isFinite(x)||!Number.isFinite(z))return false;
   x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
  }
  for(let i=bin(x0);i<=bin(x1);i++)for(let j=bin(z0);j<=bin(z1);j++){
   const roads=grid.get(i*65536+j);
   if(!roads)continue;
   for(const r of roads){
    if(r.x0>x1||r.x1<x0||r.z0>z1||r.z1<z0)continue;
    if(blocks(p,r.a,r.b))return false;
   }
  }
  return true;
 });
}

// Resolve centimetre rounding between the LOD1 footprint and LOD2 eaves.
// Seat the bottom of a fascia on the wall, leaving surveyed vertices intact.
// Edges of upper terraces inside the footprint stay at their true XZ.
function seat(p,ring){
 const x=p[0],z=p[2];
 let best=.08*.08,foot=p,corner=null,gap=.025*.025;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[2]-a[2];
  const u=x-a[0],v=z-a[2];
  if(u===0&&v===0)return a;
  if(u*u+v*v<gap){gap=u*u+v*v;corner=a;}
  const t=(u*dx+v*dz)/(dx*dx+dz*dz);
  if(!(t>0&&t<1))continue;
  const d=(u-t*dx)**2+(v-t*dz)**2;
  if(d<best){best=d;foot=[a[0]+dx*t,0,a[2]+dz*t];}
 }
 return corner??foot;
}

const fascia=[40,38,37];
const finishes=[[167,184,204],[237,233,217],[124,133,148],[202,186,160],[163,176,178]];
function roofMesh({vertex,ring,area,datum,roof,tint,seed,key,profile,upper}){
 const r=profile.roof,vertices=[],edges=new Set();
 const color=finishes[(seed>>>10)%finishes.length];
 // Most pitched detached houses read as charcoal kawara. Keep metal seams
 // on modern flat roofs, warehouses and some of the narrower residences.
 if(profile.house&&seed%5!==0&&r.some((v,i)=>i%3===1&&datum+v>roof+.6))key=14;
 // Tile rows follow the longest wall instead of a north-up decal.
 let longest=0,cos=1,sin=0;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[2]-a[2];
  const d=dx*dx+dz*dz;
  if(d>longest){longest=d;cos=dx/Math.sqrt(d);sin=dz/Math.sqrt(d);}
 }
 // Deduplicate within one roof (typically six triangles). Compare all three
 // coordinates: coincident XZ at different heights needs a terrace wall.
 function index(i){
  const x=r[i],y=r[i+1],z=r[i+2];
  for(let k=0;k<vertices.length;k++){
   const p=vertices[k];
   if(p[0]===x&&p[1]===y&&p[2]===z)return k;
  }
  vertices.push([x,y,z]);
  return vertices.length-1;
 }
 function edge(a,b){
  if(!edges.delete(b*r.length+a))edges.add(a*r.length+b);
 }
 function surface(i){
  const p=vertices[i],x=p[0]-profile.x,z=p[2]-profile.z;
  vertex(p,datum+p[1],16+(x*cos+z*sin)/6.4,16+(z*cos-x*sin)/6.4,color,key);
 }
 for(let i=0;i<r.length;i+=9){
  const a=index(i),b=index(i+3),c=index(i+6);
  surface(a);surface(b);surface(c);
  edge(a,b);edge(b,c);edge(c,a);
 }
 const feet=vertices.map(p=>seat(p,ring));
 let coverage=0;
 for(const pair of edges){
  const i=Math.floor(pair/r.length),j=pair%r.length;
  const a=vertices[i],b=vertices[j],ya=datum+a[1],yb=datum+b[1];
  const high=Math.max(ya,yb)-roof,low=Math.min(ya,yb)-roof;
  const width=Math.hypot(b[0]-a[0],b[2]-a[2]);
  if(width<.001)continue;
  coverage+=feet[i][0]*feet[j][2]-feet[i][2]*feet[j][0];
  const windows=low>2.15&&high-low<.45&&width>=3;
  const panel=windows?(upper>=16?upper+32:upper):11,c=high<.19?fascia:tint;
  const u=windows?Math.min(31,Math.max(1,Math.round(width/6.9))):.295;
  const v=windows?Math.max(1,Math.round(high/3))*.5:.75;
  if(feet[i]!==feet[j]){
   vertex(feet[i],roof,.04,v,c,panel);
   vertex(feet[j],roof,u,v,c,panel);
   vertex(b,yb,u,windows?0:.22,c,panel);
  }
  vertex(feet[i],roof,.04,v,c,panel);
  vertex(b,yb,u,windows?0:.22,c,panel);
  vertex(a,ya,.04,windows?0:.22,c,panel);
 }
 // Signed XZ area cancels the interior edges of terraces. Keep a backing
 // plate under the survey if the skirts fail to span the footprint.
 return Math.abs(Math.abs(coverage*.5)-Math.abs(area))<.02&&ring.every(p=>feet.includes(p));
}

// A streamed cell can emit 90k vertices mid-walk. Write the packed WebGPU
// attributes directly, avoiding growable JS number arrays and a packing pass.
function sectorBuffers(size){
 let count=0,positions=new Float32Array(3*size),uv=new Uint16Array(2*size),finish=new Uint8Array(4*size);
 function grow(array){
  const next=new array.constructor(array.length*2);
  next.set(array);
  return next;
 }
 function vertex(p,y,u,v,c,key){
  if(count===size){
   size*=2;
   positions=grow(positions);uv=grow(uv);finish=grow(finish);
  }
  const i=count++;
  positions[i*3]=p[0];positions[i*3+1]=y;positions[i*3+2]=p[2];
  uv[i*2]=Math.round(u*65535/32);uv[i*2+1]=Math.round(v*65535/32);
  finish[i*4]=c[0];finish[i*4+1]=c[1];finish[i*4+2]=c[2];finish[i*4+3]=key;
 }
 function geometry(){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(positions.slice(0,count*3),3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv.slice(0,count*2),2,true));
  g.setAttribute('wallFinish',new THREE.BufferAttribute(finish.slice(0,count*4),4,true));
  return g;
 }
 return {vertex,geometry};
}

// PLATEAU Building_usage codes. The finishes are inferred, not surveyed.
const modern=new Set(['401','402','403','404','412','414','421','422','431','441','452']);
const shops=new Set(['402','404','413','414']);
export function buildSectorBuildings(records,{ground,paths=[],clearancePaths=paths,wallMaterial}){
 const accepted=filterSectorBuildings(records,clearancePaths);
 const buffers=sectorBuffers(accepted.length*240);
 const walls=kyotoWalls(paths,{roofMesh,frontage,buffers});
 let roofs=0;
 for(const {x,z,p,n,h,r,u} of accepted){
  const ring=p.map(([a,b])=>[a,ground(a,b),b]);
  const roof=r?.length&&r.length%9===0&&r.every(Number.isFinite)?r:null;
  if(roof)roofs++;
  const profile={x,z,levels:n,roof,foundation:.32,use:u,modern:modern.has(u),shop:shops.has(u),
   house:u==='411'||u==='413'||u==='415'};
  walls.append('plateau/'+x+'/'+z,ring,{},ring.map(pt=>pt[1]),h-(roof?.085:0),false,profile);
 }
 const group=new THREE.Group(),geometry=walls.geometry();
 const triangles=geometry.attributes.position.count/3;
 if(triangles){
  const mesh=new THREE.Mesh(geometry,wallMaterial);
  mesh.name='Kyoto · PLATEAU';
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
 }
 const stats={...walls.stats,roofs,omitted:records.length-accepted.length,triangles};
 return {group,stats,records:accepted,dispose(){group.clear();geometry.dispose();}};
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

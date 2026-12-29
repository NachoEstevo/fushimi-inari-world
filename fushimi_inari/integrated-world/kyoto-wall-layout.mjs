import * as THREE from 'three';

// Inferred finishes for the remaining map extrusions only. One material,
// one tile per face, original footprints and triangles. The verified shops,
// shrines and other detailed owners are filtered out by the caller.
const paint=[
 [255,246,227],[223,207,185],[248,249,244],[197,190,179],
 [185,165,149],[245,216,183],[247,230,221],[190,196,195],
 [226,229,222],[188,185,170],[219,200,177],[225,192,155]
];
const exempt=new Set(['roof','shrine','temple','church','cathedral','mosque','canopy','gatehouse']);
const driving=new Set(['unclassified','residential','tertiary','secondary','service','living_street','pedestrian']);
const tileSize=32;
function streets(paths){
 const cells=new Map();
 for(const p of paths){
  if(!driving.has(p.tags?.highway)||p.tags.bridge==='yes'||p.tags.tunnel==='yes')continue;
  for(let i=1;i<p.points.length;i++){
   const [x,,z]=p.points[i-1],[bx,,bz]=p.points[i],dx=bx-x,dz=bz-z;
   const den=dx*dx+dz*dz;if(!den)continue;
   const road={x,z,dx,dz,den};
   for(let u=Math.floor((Math.min(x,bx)-14)/tileSize);u<=Math.floor((Math.max(x,bx)+14)/tileSize);u++){
    for(let v=Math.floor((Math.min(z,bz)-14)/tileSize);v<=Math.floor((Math.max(z,bz)+14)/tileSize);v++){
     const k=u*65536+v;
     if(!cells.has(k))cells.set(k,[]);
     cells.get(k).push(road);
    }
   }
  }
 }
 return cells;
}

// Prefer long, parallel walls facing the nearest street. Score only the
// outward side of the ring, including the reverse winding in the source.
function streetEdge(p,area,grid){
 let edge=-1,score=0;
 for(let i=0;i<p.length;i++){
  const [x,,z]=p[i],[b,,c]=p[(i+1)%p.length],mx=(b+x)*.5,mz=(c+z)*.5;
  const nearby=grid.get(Math.floor(mx/tileSize)*65536+Math.floor(mz/tileSize));
  if(!nearby)continue;
  const dx=b-x,dz=c-z,w=Math.sqrt(dx*dx+dz*dz);
  if(w<3.24)continue;
  for(const r of nearby){
   const t=Math.min(1,Math.max(0,((mx-r.x)*r.dx+(mz-r.z)*r.dz)/r.den));
   const u=r.x+t*r.dx-mx,v=r.z+t*r.dz-mz,d2=u*u+v*v;
   const out=Math.sign(area)*(dz*u-dx*v);
   if(d2>196||out<=0||out*out<.55*d2*w*w)continue;
   const s=out/w/(d2+1)*Math.min(w,7);
   if(s>score){score=s;edge=i;}
  }
 }
 return edge;
}

function seedOf(id){
 let s=67;
 for(let i=0;i<id.length;i++)s=Math.imul(s^id.charCodeAt(i),16777619);
 return (s^s>>>16)>>>0;
}
const lightRoof=[238,232,221],blueRoof=[176,190,221];
const order=[0,1,2,0,2,3];
const plainWall=[178,157,133];

export function kyotoWalls(paths){
 const grid=streets(paths),positions=[],uv=[],finish=[];
 const stats={buildings:0,fronts:0,bare:0};
 function vertex(p,y,u,v,c,key){
  positions.push(p[0],y,p[2]);uv.push(u/32,v/32);
  finish.push(c[0],c[1],c[2],key);
 }
 function append(id,ring,tags,heights,h,sacred){
  if(ring.length<3)return;
  const base=Math.min(...heights),roof=Math.max(...heights)+h;
  const contour=ring.map(([x,,z])=>new THREE.Vector2(x,z));
  const area=THREE.ShapeUtils.area(contour),seed=seedOf(id);
  const blank=sacred||tags.religion||tags.amenity==='place_of_worship'||
   exempt.has(tags.building)||Math.abs(area)<11||h<2.25;
  const edge=blank?-1:streetEdge(ring,area,grid);
  const storeys=Math.max(1,Math.min(48,Math.round(h/3)));
  const rows=storeys>2?storeys/2:1;
  const timber=seed%6===0||tags['building:material']==='wood';
  const tint=blank?plainWall:paint[(seed>>>4)%paint.length];
  stats.buildings++;if(edge>=0)stats.fronts++;if(blank)stats.bare++;
  for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length,a=ring[i],b=ring[j],width=Math.hypot(b[0]-a[0],b[2]-a[2]);
   const side=(seed+i*107)>>>0,front=edge===i;
   const plain=blank||width<2.83;
   const tall=storeys>2;
   const panel=plain?11:tall?front?12:13:
    front?timber?side%2*2+1:width<8?side%2*2:4+side%2:
    timber?9:6+[0,1,2,4,5][side%5];
   const repeat=Math.min(31,Math.max(1,Math.round(width/(front?6.36:6.92))));
   const key=panel+(!plain&&(seed>>>8)%5<2?16:0);
   // Read the lower half of a pair of floors on single-storey sheds.
   const top=storeys===1?.5:0;
   const rise=roof-Math.min(roof-1,(heights[i]+heights[j])*.5);
   const bottom=Math.min(31,top+(rows-top)*(roof-base)/rise);
   for(const k of order){
    const end=k===1||k===2;
    const u=plain?(end?.297:.04):end?repeat:0;
    vertex(end?b:a,k>=2?roof:base,u,k>=2?top:bottom,tint,key);
   }
  }
  const faces=THREE.ShapeUtils.triangulateShape(contour,[]);
  const tile=timber||sacred||seed%4===0;
  const x0=Math.min(...ring.map(p=>p[0])),z0=Math.min(...ring.map(p=>p[2]));
  for(const face of faces)for(const k of face){
   const p=ring[k],u=Math.min(31,(p[0]-x0)/6.4),v=Math.min(31,(p[2]-z0)/6.4);
   vertex(p,roof,u,v,seed%3?lightRoof:blueRoof,tile?14:15);
  }
 }
 function geometry(){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('wallFinish',new THREE.Uint8BufferAttribute(finish,4,true));
  positions.length=uv.length=finish.length=0;
  return g;
 }
 return {append,geometry,stats};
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

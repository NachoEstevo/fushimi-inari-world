import * as THREE from 'three';
import {shadeWaterMargin} from './water-margin.mjs';
import {installGardenReflections} from './yashimaga-reflections.mjs';
import {buildMappedPondSurfaces} from './office-pond-surfaces.mjs?v=86';
import {buildYashimagaBuildings} from './yashimaga-buildings.mjs';
import {plantYashimagaGarden} from './yashimaga-garden.mjs';
import {forestFloor,insideRing,segmentDistance} from './forest-floor.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';

const name='Yashimaga pond and planted shore';

// Bake dimmer margins into a small horizontal mesh. Each split preserves
// the exact contour, including concave corners. No new camera or per-frame
// lookup is required to suggest foliage and shallow mineral colour.
function tintPond(water,ring){
 const p=water.geometry.attributes.position,positions=[],colors=[],uv=[];
 function triangle(a,b,c,depth){
  if(depth){
   const midpoint=(u,v)=>[(u[0]+v[0])*.5,u[1],(u[2]+v[2])*.5];
   const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);
   triangle(a,ab,ca,depth-1);triangle(b,bc,ab,depth-1);
   triangle(c,ca,bc,depth-1);triangle(ab,bc,ca,depth-1);
   return;
  }
  for(const [x,y,z]of [a,b,c]){
   let distance=8;
   for(let i=0;i<ring.length;i++)distance=Math.min(distance,segmentDistance(x,z,ring[i],ring[(i+1)%ring.length]));
   const shade=(.34+.72*THREE.MathUtils.smoothstep(distance,.2,5.3))*(.91+.22*Math.cos(x*.97+z*.53));
   positions.push(x,y,z);uv.push(x,z);colors.push(shade*1.64,shade*.81,shade*.46);
  }
 }
 const point=i=>[p.getX(i),p.getY(i),p.getZ(i)];
 for(let i=0;i<p.count;i+=3)triangle(point(i),point(i+1),point(i+2),2);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();water.geometry.dispose();water.geometry=g;
 water.material.vertexColors=true;
}

// Ochre water, reeds and a wooded bank with an exposed stone face to the
// west. The terrace garden includes irregular low boulders and small trees.
// https://ameblo.jp/shouta09/entry-12601469860.html
// https://inari.jp/sp/map/spot_19/
function finishYashimagaShore({record,shoreline,water,basin},ground,materials){
 const {ring,waterLevel:level}=record.ponds[0],sign=Math.sign(polygonArea(ring));
 const crests=shoreline.flatMap(e=>[e.a,e.b]);
 const profile=ring.map((a,i)=>{
  const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  // A clipped terrain polygon can retain a long edge across the end of
  // a mapped segment. Recover that corner and keep *all* the intervening
  // measured heights in order, including the final seam at the bridge.
  const bounds=crests.filter(p=>segmentDistance(p[0],p[2],a,b)<.00001);
  for(const [x,z]of [a,b]){
   if(!bounds.some(p=>Math.hypot(p[0]-x,p[2]-z)<.00001)){
    const y=ground(x,z);
    if(Number.isFinite(y))bounds.push([x,y,z]);
   }
  }
  bounds.sort((p,q)=>(p[0]-q[0])*dx+(p[2]-q[2])*dz);
  return {bounds,nx:-sign*dz/length,nz:sign*dx/length};
 });
 tintPond(water,ring);
 // Both panels meeting a corner must use the very same submerged toe.
 const toe=(p,edge)=>{
  let {nx,nz}=profile[edge];
  const [x,y,z]=p;
  const corner=ring.findIndex(([u,v])=>Math.hypot(x-u,z-v)<.00001);
  if(corner>=0){
   const previous=profile[(corner+ring.length-1)%ring.length],next=profile[corner];
   const width=Math.hypot(previous.nx+next.nx,previous.nz+next.nz)||1;
   nx=(previous.nx+next.nx)/width;nz=(previous.nz+next.nz)/width;
  }
  const apron=x<115?.43:z> -82?.57:1.27;
  let r=Math.min(1.98,Math.max(.18,(y-level)*apron));
  while(r>.03&&!insideRing(x+nx*r,z+nz*r,ring))r*=.5;
  return [x+nx*r,level-.12,z+nz*r];
 };
 // One continuous wall behind the irregular planted slope. The water is
 // opaque so the original submerged backing only needs to reach its toe.
 const positions=[],uv=[],colors=[];
 const rock=new THREE.IcosahedronGeometry(1),p=rock.attributes.position;
 const stats={stones:0,tufts:0,slopes:0,perimeter:0};
 function vertex(x,y,z,r,g,b){
  positions.push(x,y,z);uv.push((x-z)*.63,y*.7+z*.23);colors.push(r,g,b);
 }
 for(const [edge,{bounds,nx,nz}]of profile.entries())for(let index=1;index<bounds.length;index++){
  const a=bounds[index-1],b=bounds[index],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  if(length<.00001)continue;
  stats.perimeter+=length;
  const mx=a[0]+dx*.5,mz=a[2]+dz*.5,west=mx<115;
  const loA=[a[0],level-.35,a[2]],loB=[b[0],level-.35,b[2]];
  for(const [x,y,z]of [a,b,loA,loA,b,loB]){
   const shade=y<level?.088:.29;
   vertex(x,y,z,shade,shade*.91,shade*.71);
  }
  const c=toe(a,edge),d=toe(b,edge);
  for(const [x,y,z]of [a,b,c,c,b,d]){
   const wet=y<level,light=(wet?.18:.56)+.13*Math.sin(x*1.41+z*.51);
   vertex(x,y,z,light*(west?.89:.73),light*(west?.81:.97),light*(west?.72:.46));
  }
  stats.slopes++;
  if(length<.26)continue;
  const pieces=Math.ceil(length/(west?.86:1.58));
  for(let j=0;j<pieces;j++){
   const t=(j+.5)/pieces;
   const x0=a[0]+dx*t,z0=a[2]+dz*t;
   const x=x0+.92*(c[0]+(d[0]-c[0])*t-x0),z=z0+.92*(c[2]+(d[2]-c[2])*t-z0);
   const seed=x*19.5-z*26.7,sine=Math.sin(seed),cosine=Math.cos(seed);
   const w=Math.min(1.08,length/pieces*.76)*(.97+.33*sine);
   const h=.34+.22*cosine+(west?.34:.12);
   if(west||sine<.48){
    const y=level+.036+.071*sine;
    for(let i=0;i<p.count;i++){
     const u=p.getX(i)*w,v=p.getZ(i)*w*.74,ty=p.getY(i);
     const shade=.31+.10*cosine+.19*ty;
     vertex(x+dx/length*u+nx*v,y+(ty+.12*p.getX(i))*h,z+dz/length*u+nz*v,
      shade*.93,shade*(ty>.52?1.18:1),shade*(ty>.52?.53:.94));
    }
    stats.stones++;
   }
   // Root reed clumps at the submerged edge of the slope, concentrated in
   // the shallow inlet. Never cross the mapped ring or the public bridge.
   if(mz> -80||Math.sin(x*.92+z*.71)<(mz> -115?-.17:.63))continue;
   for(let k=0;k<3;k++){
    const offset=.27+k*.43+.18*Math.sin(seed),sx=x+nx*offset,sz=z+nz*offset;
    if(!insideRing(sx,sz,ring))continue;
    const height=.65+.27*Math.sin(seed+k*2.48);
    for(let i=0;i<8;i++){
     const angle=seed+2.399*i,tx=Math.sin(angle),tz=Math.cos(angle),size=.18+.13*Math.cos(i*4.2);
     const bx=sx+size*tx,bz=sz+size*tz;
     vertex(bx-.045*tz,level-.30,bz+.045*tx,.083,.192,.045);
     vertex(bx+.045*tz,level-.30,bz-.045*tx,.083,.192,.045);
     const light=.84+.41*Math.sin(angle*2);
     vertex(bx+size*tx,level+height*(1.26-size*1.71),bz+size*tz,.38*light,.81*light,.104*light);
    }
    stats.tufts++;
   }
  }
 }
 rock.dispose();
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 basin.geometry.dispose();basin.geometry=geo;
 shadeWaterMargin(water.material,positions,level);
 const mat=basin.material;
 mat.vertexColors=true;mat.color.set(0xffffff);mat.map=materials.gravelMat?.map??null;
 mat.normalMap=mat.bumpMap=mat.roughnessMap=null;mat.roughness=1;
 record.linerFinish='Continuous planted edge backed by the measured rim. Gravel albedo and baked vertex colours.';
 record.shore={...stats,triangles:positions.length/9};
}

export function buildYashimagaPond(root,features,surfaces,materials={},terrainPositions){
 const existing=root.getObjectByName(name);
 if(existing)return existing.userData;
 const ground=forestFloor(terrainPositions,surfaces.terrainHeight);
 const pond=buildMappedPondSurfaces(root,features,surfaces,materials,{
  name,ids:['way/301527735'],caption:'Yashimaga',onShoreline:data=>{
   finishYashimagaShore(data,ground,materials);
   installGardenReflections(root,data.record,data.water.material);
  }
 });
 pond.provenance='Mapped Yashimaga shoreline at Teichoan. Water elevation inferred conservatively from actual ground triangles.';
 pond.buildings={builtIds:[]};
 if(!pond.ponds.length)return pond;
 pond.garden=plantYashimagaGarden(root,pond.ponds[0].ring,features,surfaces,ground,materials);
 pond.buildings=buildYashimagaBuildings(root,features,surfaces.terrainHeight,materials);
 return pond;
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

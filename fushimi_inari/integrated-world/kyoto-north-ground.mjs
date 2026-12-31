import * as THREE from 'three';
import {isRestricted,isWalkable,pathWidth} from '../geography/geo-core.mjs';
import {insideRing,segmentDistance} from './forest-floor.mjs';
import {shrineGround} from './kyoto-imakumano-access.mjs';
import {cutRailTile,railCrossing} from './kyoto-imakumano-cut.mjs';
import {northGrid} from './kyoto-sector-stream.mjs';

const {west,south,size,cols,rows}=northGrid,east=west+cols*size,north=south-rows*size;
export const key=(x,z)=>Math.floor(x/16)*65536+Math.floor(z/16);
export function index(cells,x0,z0,x1,z1,item,visited){
 for(let x=Math.floor(x0/16);x<=Math.floor(x1/16);x++){
  for(let z=Math.floor(z0/16);z<=Math.floor(z1/16);z++){
   const k=x*65536+z;
   if(!cells.has(k))cells.set(k,new Set());
   cells.get(k).add(item);visited?.add(k);
  }
 }
}

// A sector owns only the polygons it contributed. On eviction revisit
// the affected buckets, including those shared with neighboring sectors.
export function addWalls(walls,records){
 const owned=new Set(),keys=new Set();
 for(const {p} of records){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const [x,z] of p){
   x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
  }
  index(walls,x0-.3,z0-.3,x1+.3,z1+.3,p,keys);owned.add(p);
 }
 return ()=>{
  for(const k of keys){
   const list=walls.get(k);
   if(!list)continue;
   for(const p of list)if(owned.has(p))list.delete(p);
   if(!list.size)walls.delete(k);
  }
 };
}

export function clearsWalls(solids,x,z,margin){
 if(solids)for(const p of solids){
  if(insideRing(x,z,p))return false;
  for(let j=0;j<p.length;j++)if(segmentDistance(x,z,p[j],p[(j+1)%p.length])<margin)return false;
 }
 return true;
}

// Each road is projected onto the same two planes per 10 m square as
// heightAt(). Cutting at x, z and x+z avoids floating stripes on steep slopes.
function split(points,axis,line){
 const left=[],right=[];
 let a=points.at(-1),d=axis(a)-line;
 for(const b of points){
  const e=axis(b)-line;
  if(d*e<0){
   const f=d/(d-e),p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
   left.push(p);right.push(p);
  }
  if(e<=0)left.push(b);
  if(e>=0)right.push(b);
  d=e;a=b;
 }
 return [left,right];
}
const axes=[p=>p[0],p=>p[1],p=>p[0]+p[1]];
function tessellate(poly,emit,i=0){
 if(poly.length<3)return;
 if(i===3)return emit(poly);
 const axis=axes[i];
 let lo=Infinity,hi=-Infinity;
 for(const p of poly){const v=axis(p);lo=Math.min(lo,v);hi=Math.max(hi,v);}
 for(let line=10*(Math.floor(lo/10)+1);line<hi-1e-6;line+=10){
  const [left,right]=split(poly,axis,line);
  tessellate(left,emit,i+1);poly=right;
 }
 tessellate(poly,emit,i+1);
}

export function paving(ground){
 const positions=[],uv=[],colors=[],indices=[],palette=new Map();
 function paint(poly,y,hex,cut=true,grade=ground){
  if(!palette.has(hex))palette.set(hex,new THREE.Color(hex));
  const c=palette.get(hex);
  function emit(ring){
   const base=positions.length/3;
   for(const [x,z] of ring){
    positions.push(x,grade(x,z)+y,z);uv.push(x/4,z/4);colors.push(c.r,c.g,c.b);
   }
   const [x,z]=ring[0];
   for(let i=2;i<ring.length;i++){
    const a=ring[i-1],b=ring[i];
    const area=(a[0]-x)*(b[1]-z)-(a[1]-z)*(b[0]-x);
    if(area>1e-7)indices.push(base,base+i,base+i-1);
    if(area< -1e-7)indices.push(base,base+i-1,base+i);
   }
  }
  if(cut)tessellate(poly,emit);else emit(poly);
 }
 function mesh(material,name){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new THREE.Mesh(geo,material);
  mesh.name=name;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;
  return mesh;
 }
 return {mesh,paint};
}

export async function buildNorthGround({source,ground,aggregate,yieldFrame}){
 const soil=paving(ground),street=paving(ground),roads=new Map(),walls=new Map();
 const tr=source.terrain;
 const plots=[0xbebca9,0xc2bdac,0xc7c5b6,0xb6b8a5,0xbab8a6];
 for(let z=tr.zmin;z<south;z+=tr.step){
  for(let x=west;x<east;x+=tr.step){
   const x1=Math.min(east,x+10),z0=Math.max(north,z);
   const color=plots[Math.abs((x/10*37)^z/10)%plots.length];
   if(x>=-120&&z0< -2048&&cutRailTile(soil,ground,x,z0,x1,z+10,-.06,color))continue;
   const a=[x,z0],b=[x1,z0],c=[x,z+10],d=[x1,z+10];
   if(z0!==z||x1!==x+10)soil.paint([a,b,d,c],-.06,color);
   else{soil.paint([a,b,c],-.06,color,false);soil.paint([b,d,c],-.06,color,false);}
  }
 }
 await yieldFrame();
 for(const {points,tags} of source.water){
  if(tags.natural!=='water')continue;
  const ring=points.slice(0,-1).map(([x,,z])=>new THREE.Vector2(x,z));
  for(const tri of THREE.ShapeUtils.triangulateShape(ring,[])){
   soil.paint(tri.map(i=>[ring[i].x,ring[i].y]),.012,0x669493);
  }
 }
 let count=0;
 for(const {points,tags,id} of source.paths){
  const bridge=id==='way/223403504';
  if(!bridge&&(tags.tunnel==='yes'||tags.bridge==='yes'||tags.area==='yes'||tags.highway==='proposed'))continue;
  const walkable=bridge||isWalkable(tags);
  const r=pathWidth(tags)*.5,major=r>=2.7&&!isRestricted(tags);
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i],l=Math.hypot(u-x,v-z);
   if(l<.02)continue;
   const dx=(u-x)/l,dz=(v-z)/l;
   function pt(s,t){return [x+dx*s-dz*t,z+dz*s+dx*t];}
   function strip(a,b,y,color,start=-.12,end=l+.12){
    if(start<end)street.paint([pt(start,a),pt(start,b),pt(end,b),pt(end,a)],y,color);
   }
   const extra=Math.min(.45,r*.22);
   strip(-r,r,major?.09:.071,r<1.2?0xd1cabe:0xa0a9ad,-extra,l+extra);
   if(r>=1.75){
    for(const sign of [-1,1]){
     strip(sign*(r-.19),sign*r,major?.098:.078,0xcccfc9);
     if(major)strip(sign*(r-.72),sign*(r-.60),.106,0xffffff);
    }
   }
   if(walkable){
    const a=[x,z],b=[u,v];
    index(roads,Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,{a,b,r:r-.18});
   }
   if(++count%210===0)await yieldFrame();
  }
 }
 const material=new THREE.MeshStandardMaterial({vertexColors:true,map:aggregate??null,roughness:.95});
 const terrain=soil.mesh(material,'Higashiyama · ground and riverbanks');
 await yieldFrame();
 const paths=street.mesh(material,'Hommachi · streets and shoulders');
 function contains(x,z){
  if(x<west||x>east-.4||z<north)return false;
  const cell=key(x,z),near=roads.get(cell);
  const crossing=railCrossing(x,z)??shrineGround(x,z);
  if(crossing!==undefined)return crossing&&clearsWalls(walls.get(cell),x,z,.28);
  if(!near)return false;
  let found=false;
  for(const {a,b,r} of near)if(segmentDistance(x,z,a,b)<=r){found=true;break;}
  if(!found)return false;
  return clearsWalls(walls.get(cell),x,z,.28);
 }
 function dispose(){
  material.dispose();paths.geometry.dispose();terrain.geometry.dispose();roads.clear();walls.clear();
 }
 return {terrain,paths,contains,addWalls:records=>addWalls(walls,records),dispose};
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

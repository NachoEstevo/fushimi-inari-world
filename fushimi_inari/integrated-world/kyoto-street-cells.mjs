import * as THREE from 'three';
import {isWalkable,pathWidth} from '../geography/geo-core.mjs';
import {centralGrid,sectorAt} from './kyoto-sector-stream.mjs';
import {index} from './kyoto-north-ground.mjs';

export const levelRoad=({tags:t})=>!t.tunnel&&!t.bridge&&t.area!=='yes'&&t.indoor!=='yes'&&
 !['proposed','construction','corridor'].includes(t.highway)&&!(Number(t.layer)<0)&&(!t.level||t.level==='0');

export function cellBounds(k,grid=centralGrid){
 const {west,south,size,cols}=grid;
 const x=west+k%cols*size,z=south-Math.floor(k/cols)*size;
 return {left:x,right:x+size,top:z-size,bottom:z};
}

// The original survey leaves the span of some large crosswalks unset.
// Use the same usable width for the stripes and for walking.
const broadCrossings=new Set([
 465069438,465069408,465069409,1206025705,465069407,1206025706, // Kawaramachi
 228073870,228073871,228073872,228073873,228073874,228073884,465066435 // Gion
].map(id=>'way/'+id));

export function centralRoadWidth(t,id){
 if(t.width)return pathWidth(t);
 if(t.footway==='crossing')return broadCrossings.has(id)?6.37:3.6;
 if(t.footway==='sidewalk')return 2.55;
 if(t.highway==='busway')return 4.2;
 if(['tertiary','secondary','primary','trunk'].includes(t.highway)){
  return Math.max(5.8,Math.min(20,(+t.lanes||2)*3.1));
 }
 return pathWidth(t);
}

// Split the line, not the whole street, at cell edges. Neighbors use the
// same original direction, strip width and 10 m ground diagonals.
function partition(path,cells,roads,grid,skip,rail=false){
 const {west,south,size}=grid;
 const {tags,points}=path,r=rail?1.6:centralRoadWidth(tags,path.id)*.5;
 const access=tags.foot??tags.access;
 const walk=!rail&&isWalkable(tags)&&tags.highway!=='busway'&&
  (!access||['yes','designated','permissive','official'].includes(access));
 for(let i=1;i<points.length;i++){
  const [x,,z]=points[i-1],[u,,v]=points[i],dx=u-x,dz=v-z;
  if(Math.hypot(dx,dz)<.015)continue;
  if(walk&&!skip?.(path.id,z,v)){
   index(roads,Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,
    {a:[x,z],b:[u,v],r:Math.max(.25,r-.18)});
  }
  const cuts=[0,1];
  for(const [a,b,start] of [[x,u,west],[z,v,south]]){
   for(let j=Math.floor((Math.min(a,b)-start)/size)+1;start+j*size<Math.max(a,b);j++){
    cuts.push((start+j*size-a)/(b-a));
   }
  }
  cuts.sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
   const f=cuts[j-1],g=cuts[j],t=(f+g)*.5,c=cells[sectorAt(x+t*dx,z+t*dz,grid)];
   if(!c||g-f<.00001)continue;
   c[rail?'tracks':'segments'].push({x:x+f*dx,z:z+f*dz,u:x+g*dx,v:z+g*dz,r,tags,id:path.id});
   if(!rail)c.paths.add(path);
  }
 }
}

export function streetCells(source,grid,{atGrade=levelRoad,skipSegment,omitPlots}={}){
 const roads=new Map(),paths=source.paths.filter(atGrade);
 const cells=Array.from({length:grid.cols*grid.rows},()=>({segments:[],tracks:[],paths:new Set(),plots:[]}));
 for(const p of paths)partition(p,cells,roads,grid,skipSegment);
 for(const p of source.rail)if(p.tags.railway==='rail'&&!p.tags.tunnel)partition(p,cells,roads,grid,skipSegment,true);
 for(const p of [...source.plots,...source.water]){
  if(omitPlots?.has(p.id)||(!p.tags.leisure&&!p.tags.amenity&&!p.tags.landuse&&p.tags.natural!=='water'))continue;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [x,,z]of p.points){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);}
  const k=sectorAt((left+right)*.5,(top+bottom)*.5,grid);
  if(k>=0)cells[k].plots.push(p);
 }
 return {cells,paths,roads};
}

export function paintStreet({x,z,u,v,r,tags},paint){
 const l=Math.hypot(u-x,v-z);
 if(l<.01)return;
 const dx=(u-x)/l,dz=(v-z)/l;
 function at(s,t){return [x+dx*s-dz*t,z+dz*s+dx*t];}
 function strip(a,b,y,color,start=-.075,end=l+.075){
  paint([at(start,a),at(start,b),at(end,b),at(end,a)],y,color);
 }
 const cross=tags.footway==='crossing',lane=r>2.7,side=tags.footway==='sidewalk';
 const walk=side||['pedestrian','footway','path','steps'].includes(tags.highway);
 const h=cross?.112:side?.092:walk?.074:lane?.058:.05;
 const toe=Math.min(.65,r*.37);
 if(!cross)strip(-r,r,h,walk?(side?0xccc2b1:0xc3bdae):lane?0x7c8589:0x969d9f,-toe,l+toe);
 if(cross||tags.highway==='steps'){
  const pitch=cross?.9:.35,n=Math.max(1,Math.round(l/pitch));
  for(let j=0;j<n;j++)strip(-r+.12,r-.12,h+.013,cross?0xfbf8ec:0x989589,l*(j+.14)/n,l*(j+.62)/n);
 }else if(lane||side||r>1.86){
  for(const s of [-1,1]){
   strip(s*(r-.15),s*r,h+.009,walk?0xe0dcd0:0xb8b7ae);
   if(lane)strip(s*(r-.43),s*(r-.32),h+.017,0xf4f1de);
  }
  if(lane&&+tags.lanes>=2)for(let j=1;j<l;j+=6)strip(-.07,.07,h+.017,0xf7f3e6,j,Math.min(l,j+2.85));
 }
}

export function paintPlots(base,cell){
 for(const {points,tags} of cell.plots){
  const ring=points.slice(0,-1).map(([x,,z])=>new THREE.Vector2(x,z));
  const water=tags.natural==='water';
  for(const face of THREE.ShapeUtils.triangulateShape(ring,[])){
   base.paint(face.map(i=>[ring[i].x,ring[i].y]),water?.016:-.012,water?0x668f92:tags.amenity?0x959792:0x8a9d62);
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

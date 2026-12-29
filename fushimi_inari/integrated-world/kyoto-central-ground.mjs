import {junctionPaving} from './kyoto-kawabata.mjs';
import {forecourtPaving,onForecourt} from './kyoto-karasuma.mjs';
import * as THREE from 'three';
import {heightAt,isWalkable,pathWidth} from '../geography/geo-core.mjs';
import {segmentDistance} from './forest-floor.mjs';
import {paving,index,key,addWalls,clearsWalls} from './kyoto-north-ground.mjs';
import {centralGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {stairHeight} from './kyoto-station-stairs.mjs';
import {bridgeZ,deckElevation,inCentral} from './kyoto-central.mjs';

const {west,south,cols,size}=grid;
const sidewalks=new Set(['way/361226624','way/112550265']);
export const riverIds=new Set(['way/27793848','way/28595454','way/28522155']);
export const levelRoad=({tags:t})=>!t.tunnel&&!t.bridge&&t.area!=='yes'&&t.indoor!=='yes'&&
 !['proposed','construction','corridor'].includes(t.highway)&&!(Number(t.layer)<0)&&(!t.level||t.level==='0');

export function cellBounds(k){
 const x=west+k%cols*size,z=south-Math.floor(k/cols)*size;
 return {left:x,right:x+size,top:z-size,bottom:z};
}

export function centralRoadWidth(t){
 if(t.width)return pathWidth(t);
 if(t.footway==='crossing')return 3.6;
 if(t.footway==='sidewalk')return 2.55;
 if(t.highway==='busway')return 4.2;
 if(['tertiary','secondary','primary','trunk'].includes(t.highway)){
  return Math.max(5.8,Math.min(20,(+t.lanes||2)*3.1));
 }
 return pathWidth(t);
}

// Split the line, not the whole street, at cell edges. Neighbors use the
// same original direction, strip width and 10 m ground diagonals.
function partition(path,cells,roads,rail=false){
 const {tags,points}=path,r=rail?1.6:centralRoadWidth(tags)*.5;
 const access=tags.foot??tags.access;
 const walk=!rail&&isWalkable(tags)&&tags.highway!=='busway'&&
  (!access||['yes','designated','permissive','official'].includes(access));
 for(let i=1;i<points.length;i++){
  const [x,,z]=points[i-1],[u,,v]=points[i],dx=u-x,dz=v-z;
  if(Math.hypot(dx,dz)<.015)continue;
  if(walk){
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

// Preserve both embankments. The GSI samples across the river describe a
// nearly flat lid, so lower only the bed and fade back into Tōfukuji.
export function riverProfile({terrain,water}){
 const {xmin,zmin,step,cols,heights}=terrain;
 const channel=water.filter(w=>riverIds.has(w.id)),rows=[];
 const shaped={...terrain,heights:heights.slice()};
 for(let z=zmin;z<=-2060;z+=step){
  const row=(z-zmin)/step,probe=Math.min(-2062.001,z+.001),xs=[];
  for(const {points} of channel){
   for(let i=1;i<points.length;i++){
    const [a,,b]=points[i-1],[u,,v]=points[i];
    if((b<probe)!==(v<probe))xs.push(a+(u-a)*(probe-b)/(v-b));
   }
  }
  if(xs.length<2)continue;
  const l=Math.min(...xs),r=Math.max(...xs),fade=Math.min(1,Math.max(0,(-2060-z)/80));
  const y=28.2-(z+2466)*.0034;
  rows.push({l,r,z,y,fade});
  for(let j=0;j<cols;j++){
   const x=xmin+j*step,d=Math.max(l-x,x-r);
   if(d>6)continue;
   // Keep the four GSI lattice rows under the abutments at street level.
   if(Math.abs(z+2466)<24&&(x>=-460||x<=-540))continue;
   const t=fade*Math.min(1,(6-d)/7),k=row*cols+j;
   shaped.heights[k]=heights[k]+(y-.75-heights[k])*t;
  }
 }
 return {rows,shaped};
}

export function centralSurface(source){
 const {rows,shaped}=riverProfile(source);
 const ground=(x,z)=>heightAt(shaped,x,z);
 const roads=new Map(),walls=new Map(),paths=source.paths.filter(levelRoad);
 const cells=Array.from({length:cols*grid.rows},()=>({segments:[],tracks:[],paths:new Set(),plots:[]}));
 for(const p of paths)partition(p,cells,roads);
 for(const p of source.rail)if(p.tags.railway==='rail'&&!p.tags.tunnel)partition(p,cells,roads,true);
 for(const p of [...source.plots,...source.water]){
  if(riverIds.has(p.id)||(!p.tags.leisure&&!p.tags.amenity&&!p.tags.landuse&&p.tags.natural!=='water'))continue;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [x,,z]of p.points){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);}
  const k=sectorAt((left+right)*.5,(top+bottom)*.5,grid);
  if(k>=0)cells[k].plots.push(p);
 }
 for(const {id,points} of source.paths)if(sidewalks.has(id)){
  const [x,,z]=points[0],[u,,v]=points.at(-1);
  index(roads,Math.min(x,u)-1,z-2,Math.max(x,u)+1,z+2,{a:[x,z],b:[u,v],r:1.07});
 }

 function contains(x,z){
  if(!inCentral(x,z)||x<west+.35||x>323.65||z< -2829.65)return false;
  const k=key(x,z),deck=deckElevation(x,z)!==undefined;
  if(deck&&Math.abs(z-bridgeZ(x))>8.28)return false;
  const plaza=x> -1296&&x< -1209&&z> -2140&&z< -2114;
  const hall=x>=-1279&&x< -1221&&z>=-2114&&z< -2085;
  if(stairHeight(x,z)!==undefined)return true;
  if(x> -1536&&x< -1059&&z> -2139&&z< -2048&&!plaza&&!hall)return false;
  let ok=hall||plaza||onForecourt(x,z);
  const ways=roads.get(k);
  if(!ok&&ways)for(const {a,b,r} of ways)if(segmentDistance(x,z,a,b)<=r){ok=true;break;}
  if(!ok)return false;
  return clearsWalls(walls.get(k),x,z,.27);
 }
 function height(x,z){
  if(x< -1208&&x> -1400&&z> -2142&&z< -2084){
   if(x< -1279&&z> -2105&&z< -2087){
    const stair=stairHeight(x,z);
    if(stair!==undefined)return stair;
   }
   if(x>=-1295&&x< -1210&&z>=-2141)return z< -2114?30.145:30.11;
  }
  if(onForecourt(x,z))return ground(x,z)+.115;
  return (deckElevation(x,z)??ground(x,z))+.09;
 }
 return {cells,paths,ground,rows,contains,addWalls:records=>addWalls(walls,records),height};
}

function paintStreet({x,z,u,v,r,tags},paint){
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

export function centralPaving(k,cell,ground,material){
 const base=paving(ground),{left,top,right,bottom}=cellBounds(k);
 for(let z=top;z<bottom;z=Math.floor(z/10)*10+10){
  for(let x=left;x<right;x=Math.floor(x/10)*10+10){
   const a=Math.min(right,Math.floor(x/10)*10+10),b=Math.min(bottom,Math.floor(z/10)*10+10);
   const color=x> -551&&x< -430&&z< -2062?0x8d9e70:0xbab6a8;
   base.paint([[x,z],[a,z],[a,b],[x,b]],-.048,color);
  }
 }
 for(const {points,tags} of cell.plots){
  const ring=points.slice(0,-1).map(([x,,z])=>new THREE.Vector2(x,z));
  const water=tags.natural==='water';
  for(const face of THREE.ShapeUtils.triangulateShape(ring,[])){
   base.paint(face.map(i=>[ring[i].x,ring[i].y]),water?.016:-.012,water?0x668f92:tags.amenity?0x959792:0x8a9d62);
  }
 }
 if(k===sectorAt(-450,-2459,grid))junctionPaving(base.paint);
 if(k===sectorAt(-1226,-2181,grid))forecourtPaving(base.paint);
 for(const segment of cell.segments)paintStreet(segment,base.paint);
 return base.mesh(material,'Kyoto · paving '+k);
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

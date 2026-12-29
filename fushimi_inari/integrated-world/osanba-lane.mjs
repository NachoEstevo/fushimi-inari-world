import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mountainDisplay,mountainStallFinish} from './mountain-stall-finishes.mjs';
import {hayashiTei,hillsideHome,kajiTei,lowerCanopy,lowerHouses,lowerReturn} from './osanba-houses.mjs';
import {hirotake,koshigami,toyokawa,westAltar} from './osanba-bend.mjs';
import {matsuoEntrance,waysideShrine} from './osanba-shrines.mjs';
import {arakiApproach,arakiBuilding,arakiEntries} from './araki-court.mjs';

// Mapped edges are ordered left to right facing the building. Keep the
// known entrance on each outline. Omit an individual replacement if its
// source moves or the entrance edge no longer fits.
const entries=[
 // OSM way, treatment, corner count, front edge, first mapped vertex.
 [626342314,'hut',4,1,0,520.315,-349.532],
 [626313777,'wing',4,1,0,482.238,-332.044],
 [626313778,'home',9,1,0,466.530,-332.979],
 [626313783,'jizo',4,1,0,457.161,-334.393],
 [626313780,'inner',4,1,0,452.782,-329.049],
 [626313786,'princess',4,1,0,452.144,-333.970],
 [626313787,'fox',4,3,2,450.584,-332.990],
 [626313788,'kaji',12,1,0,440.458,-336.452],
 [626313789,'inner',4,0,3,434.738,-328.125],
 [626313790,'shelter',4,3,2,433.078,-331.509],
 [626313792,'mainichi',5,1,0,431.408,-336.708],
 [626313794,'return',6,0,5,420.972,-325.431],
 [1273577296,'koshigami',4,2,3,397.601,-314.800],
 [626313798,'hirotake',6,3,2,393.933,-311.349],
 [626313801,'annex',4,1,0,365.316,-301.631],
 [626313802,'toyokawa',4,1,0,355.035,-303.201],
 [626313817,'hayashi',10,0,9,341.999,-301.887],
 ...arakiEntries,
 [718056020,'lowerHouses',4,1,0,231.281,-279.256],
 [1273586509,'lowerCanopy',4,2,3,259.150,-253.931],
 [1273586499,'lowerWing',4,3,0,265.636,-246.907],
];

function footprint(feature,entry,surfaces){
 const [,kind,n,i,j,cx,cz]=entry;
 if(feature?.points?.length!==n+1)return null;
 const ring=feature.points.slice(0,-1);
 if(ring.some(p=>p.length!==3||!p.every(Number.isFinite)))return null;
 if(Math.hypot(ring[0][0]-cx,ring[0][2]-cz)>.06)return null;
 const [u,,v]=ring[i],[s,,t]=ring[j],x=(u+s)/2,z=(v+t)/2;
 const width=Math.hypot(u-s,v-t);
 const minWidth=kind==='roadsideCase'?.65:kind==='southernShelter'?1.43:2;
 if(width<minWidth||width>(kind==='lowerHouses'?27.54:16))return null;
 const nx=(v-t)/width,nz=(s-u)/width;
 const plan=ring.map(([a,,b])=>[(a-x)*nz-(b-z)*nx,(a-x)*nx+(b-z)*nz]);
 const depth=Math.max(...plan.map(p=>-p[1]));
 const reverse=kind==='roadsideCase'||kind==='arakiReception'||kind==='lowerCanopy';
 if(nz>.01&&!reverse||depth<(kind==='roadsideCase'?.39:2)||depth>19.3||plan.some(p=>p[1]>.06))return null;
 const terrain=(a,b)=>surfaces.renderedFloor?.(a,b)??surfaces.terrainHeight(a,b);
 const toe=Math.min(...ring.map(([a,,b])=>terrain(a,b)),terrain(x,z));
 const ground=surfaces.terrainHeight(x,z),high=Math.max(terrain(u,v),terrain(s,t));
 const floor=Math.max(ground+.167,Math.min(ground+.438,high+.092));
 if(![toe,floor].every(Number.isFinite))return null;
 return {kind,plan,width,depth,x,z,nx,nz,floor,low:Math.min(-.44,toe-floor-.421)};
}

function guards(parcel,colliders){
 const {kind,width,depth,x,z,nx,nz,floor,low}=parcel;
 const yaw=Math.atan2(nx,nz);
 const barrier=(u,v,hw,hz)=>{
  colliders.push({type:'box',args:[x+u*nz+v*nx,z-u*nx+v*nz,hw,hz,yaw,floor+low,floor+2.41,'osanba_'+kind]});
 };
 if(['princess','mainichi','jizo','fox'].includes(kind)){
  // Keep the portal and offering step clear of the gate feet.
  const half=kind==='fox'?1.161:.947;
  for(const side of [-1,1])barrier(side*half,-.181,.13,.13);
  barrier(0,-1.085,.779,.184);
 }else if(kind==='kaji'){
  barrier(.047,-1.287,1.962,.196);
  barrier(width/2-.724,-.503,.458,.426);
 }else if(kind==='koshigami')barrier(-.26,-4.075,2.394,3.386);
 else if(kind==='hirotake')barrier(-2.92,-2.649,4.663,2.919);
 else if(kind==='toyokawa')barrier(0,-.126,2.883,2.779);
 else if(kind==='hayashi')barrier(0,-2.042,width*.494,.734);
 else if(kind==='arakiReception')barrier(.231,-1.261,2.956,.982);
 else if(kind==='arakiHouse')barrier(0,-3.287,width*.495,2.772);
 else if(kind==='kaguraden')barrier(0,-4.568,width*.467,4.313);
 else if(kind==='lowerCanopy'){
  for(const side of [-1,1])for(const z of [-.226,-depth+.226])barrier(side*(width/2-.214),z,.127,.127);
 }else if(kind==='lowerHouses'){
  barrier(-5.808,-depth/2,7.65,depth/2);
  barrier(8.977,-depth/2,3.15,depth/2);
 }
 else{
  barrier(0,-depth*.374,width*.495,depth*.37);
 }
}

export function buildOsanbaLane(root,features,surfaces,colliders,interactables){
 const name='Osanba descent · timber houses and stone courts',existing=root.getObjectByName(name);
 if(existing)return existing.userData;
 const houses=[],courts=[],bend=[],araki=[],lower=[],pending=[],builtIds=[];
 for(const entry of entries){
  const id='way/'+entry[0],building=features.buildings?.find(b=>b.id===id);
  const p=footprint(building,entry,surfaces);
  if(!p)continue;
  const d=mountainDisplay([p.x,p.z],[p.nx,p.nz],p.floor);
  const home=['hut','home','wing'].includes(p.kind);
  const precinct=arakiEntries.includes(entry);
  if(precinct)arakiBuilding(d,p);
  else if(home||p.kind==='annex'||p.kind==='lowerWing')hillsideHome(d,p);
  else if(p.kind==='lowerCanopy')lowerCanopy(d,p);
  else if(p.kind==='lowerHouses')lowerHouses(d,p);
  else if(p.kind==='kaji')kajiTei(d,p);
  else if(p.kind==='return')lowerReturn(d,p);
  else if(p.kind==='koshigami')koshigami(d,p);
  else if(p.kind==='hirotake')hirotake(d,p);
  else if(p.kind==='toyokawa')toyokawa(d,p);
  else if(p.kind==='hayashi')hayashiTei(d,p);
  else waysideShrine(d,p);
  const geometry=d.finish();
  if(!geometry)continue;
  const parts=precinct?araki:p.x<275?lower:p.x<410?bend:home?houses:courts;
  parts.push(geometry);
  guards(p,pending);builtIds.push(id);
 }
 const marker=features.pois?.find(f=>f.id==='node/11826789626');
 if(marker?.tags?.name==='眼力大神'&&builtIds.includes('way/626313783')){
  const [x,,z]=marker.point;
  const floor=surfaces.terrainHeight(x,z)+.162;
  if(Math.hypot(x-463.492,z+331.432)<.04&&Number.isFinite(floor)){
   const d=mountainDisplay([x,z],[0,-1],floor);
   matsuoEntrance(d);
   courts.push(d.finish());
   for(const side of [-1,1])pending.push({type:'box',args:[x+side*.807,z-1.126,.126,.126,0,floor-.15,floor+2.444,'osanba_matsuo']});
  }
 }
 if(builtIds.includes('way/626313802')){
  for(const [id,name,u,v]of [[11826807367,'脳天大神',348.002,-299.561],[11826807368,'小松大神',351.788,-300.173]]){
   const altar=features.pois?.find(p=>p.id==='node/'+id);
   if(altar?.tags?.name!==name)continue;
   const [x,,z]=altar.point;
   const y=surfaces.terrainHeight(x,z)+.227;
   if(Math.hypot(x-u,z-v)>.04||!Number.isFinite(y))continue;
   const normal=[-.28,-.96],d=mountainDisplay([x,z],normal,y);
   westAltar(d,id===11826807367);
   bend.push(d.finish());
   pending.push({type:'box',args:[x,z,1.591,1.234,Math.atan2(...normal),y-.66,y+2.665,'osanba_altar']});
  }
 }
 const group=new THREE.Group();group.name=name;
 arakiApproach(features,surfaces,builtIds,araki,pending,group,interactables);
 let triangles=0,batches=0;
 for(const [parts,title]of [[houses,'private houses'],[courts,'wayside shrines and 梶亭'],
                            [bend,'Toyokawa and 林亭'],[araki,'Araki-jinja'],[lower,'lower fork']]){
  if(!parts.length)continue;
  const geometry=mergeGeometries(parts);
  for(const g of parts)g.dispose();
  if(!geometry.attributes.position.array.every(Number.isFinite))throw Error('Nonfinite Osanba return geometry');
  triangles+=geometry.attributes.position.count/3;
  const mesh=new THREE.Mesh(geometry,mountainStallFinish(root));
  mesh.name='Osanba descent · '+title;
  mesh.receiveShadow=true;group.add(mesh);batches++;
 }
 group.userData={builtIds,triangles,batches,colliders:pending.length,readings:group.children.length-batches,
  source:'OSM, PLATEAU 52353661–62 and photographed downhill sequence from Mitsutsuji.',
  limits:'Individual roof heights, altar positions, rear wings and the isolated unlabelled shed are inferred.'};
 if(builtIds.length){colliders.push(...pending);root.add(group);}
 return group.userData;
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

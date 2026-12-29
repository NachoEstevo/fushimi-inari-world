import * as THREE from 'three';
import {spatialMeshes} from './spatial-mesh.mjs';
import {createArchitecturalSurfaceLibrary} from './architectural-surface-library.mjs';
import {appendTrailShop,isTrailShop,trailShopFront} from './trail-shop-frontages.mjs';
import {appendIseya,iseyaId} from './iseya-frontage.mjs';
import {appendUpperCafeFront,isReferencedUpperCafe,upperCafeInferredHeight,upperCafeFront} from './upper-cafe-fronts.mjs';
import {appendKeihanRailBackground} from './keihan-rail-background.mjs';
import {appendInariBackground} from './inari-background.mjs';
import {appendSuehiroBackground} from './suehiro-background.mjs';

const pointDistance=(p,a,b)=>{const dx=b[0]-a[0],dz=b[2]-a[2],t=THREE.MathUtils.clamp(((p[0]-a[0])*dx+(p[2]-a[2])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(p[0]-a[0]-dx*t,p[2]-a[2]-dz*t);};
function edgeDistance(a,b,c,d){
 const cross=(p,q,r)=>(q[0]-p[0])*(r[2]-p[2])-(q[2]-p[2])*(r[0]-p[0]);
 const ab1=cross(a,b,c),ab2=cross(a,b,d),cd1=cross(c,d,a),cd2=cross(c,d,b);
 if(ab1*ab2<0&&cd1*cd2<0)return 0;
 return Math.min(pointDistance(a,c,d),pointDistance(b,c,d),pointDistance(c,a,b),pointDistance(d,a,b));
}
function pathIndex(segments){
 const grid=new Map(),size=64;
 for(const segment of segments){
  if(!segment.a||!segment.b||segment.kind==='restricted')continue;
  const {a,b}=segment;
  for(let x=Math.floor(Math.min(a[0],b[0])/size);x<=Math.floor(Math.max(a[0],b[0])/size);x++)for(let z=Math.floor(Math.min(a[2],b[2])/size);z<=Math.floor(Math.max(a[2],b[2])/size);z++){
   const key=x+','+z;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(segment);
  }
 }
 return {grid,size};
}
function selectBuildings(options){
 const {buildings,segments,maxDistance,maxBuildings,maxPerCell,focusPoints,focusRadius,excludesBuilding,omitBuilding}=options;
 const {grid,size}=pathIndex(segments),cells=new Map();
 for(const building of buildings){
  const tags=building.tags??{};
  if(excludesBuilding(building)||omitBuilding(building)||tags.religion||tags.amenity==='place_of_worship'||['roof','shrine','temple','church','cathedral','mosque','canopy'].includes(tags.building))continue;
  const ring=building.points.slice(0,-1);if(ring.length<3)continue;
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[2]),bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  const center=[(bounds[0]+bounds[2])/2,0,(bounds[1]+bounds[3])/2];
  if(focusPoints?.length&&!focusPoints.some(p=>Math.hypot(center[0]-p[0],center[2]-p[1])<=focusRadius))continue;
  const x0=Math.floor((bounds[0]-maxDistance)/size),x1=Math.floor((bounds[2]+maxDistance)/size),z0=Math.floor((bounds[1]-maxDistance)/size),z1=Math.floor((bounds[3]+maxDistance)/size);
  if((x1-x0+1)*(z1-z0+1)>256)continue;
  const near=new Set();for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(const s of grid.get(x+','+z)??[])near.add(s);
  let distance=Infinity;
  for(const s of near)for(let i=0;i<ring.length;i++)distance=Math.min(distance,edgeDistance(ring[i],ring[(i+1)%ring.length],s.a,s.b));
  if(distance>maxDistance)continue;
  const key=Math.floor(center[0]/256)+','+Math.floor(center[2]/256);
  let approach;
  const front=trailShopFront(building);
  if(front){
   const x=(front.a[0]+front.b[0])/2,z=(front.a[1]+front.b[1])/2;
   let nearest=Infinity;
   for(const {a,b} of near){
    const dx=b[0]-a[0],dz=b[2]-a[2],t=THREE.MathUtils.clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1),0,1);
    const px=a[0]+t*dx,pz=a[2]+t*dz,d=Math.hypot(x-px,z-pz);
    if(d<nearest&&d<4){nearest=d;approach=[px,pz];}
   }
  }
  if(!cells.has(key))cells.set(key,[]);cells.get(key).push({building,ring,bounds,distance,approach});
 }
 const referenced=b=>isReferencedUpperCafe(b)||b.id===iseyaId||isTrailShop(b);
 const rank=(a,b)=>Number(referenced(b.building))-Number(referenced(a.building))||a.distance-b.distance||a.building.id.localeCompare(b.building.id);
 const queues=[...cells.values()].map(list=>list.sort(rank).slice(0,maxPerCell));
 queues.sort((a,b)=>rank(a[0],b[0]));
 const selected=queues.flatMap(queue=>queue.filter(entry=>referenced(entry.building))).sort(rank).slice(0,maxBuildings);
 const ordinary=queues.map(queue=>queue.filter(entry=>!referenced(entry.building)));
 for(let index=0;selected.length<maxBuildings;index++){
  let added=false;for(const queue of ordinary)if(queue[index]&&selected.length<maxBuildings){selected.push(queue[index]);added=true;}
  if(!added)break;
 }
 return selected;
}

// The caller omits returned IDs from its cheap distant extrusion pass. Public
// collision/surfaces stay untouched; only sourced cafe fronts open.
export function createMappedBuildingFinishes({buildings,segments,ground,walkHeight=ground,excludesBuilding=()=>false,omitBuilding=()=>false,maxDistance=24,maxBuildings=64,maxPerCell=8,focusPoints,focusRadius=80,surfaceLibrary}){
 const started=performance.now(),selected=selectBuildings({buildings,segments,maxDistance,maxBuildings,maxPerCell,focusPoints,focusRadius,excludesBuilding,omitBuilding});
 const group=new THREE.Group();group.name='Bounded mapped building facade finishes';
 const surfaces=surfaceLibrary??createArchitecturalSurfaceLibrary(),ownsSurfaces=!surfaceLibrary;
 const detailedIds=new Set(),records=[],buckets=new Map(),materials=new Map(),maps=new Set(),geometries=[];
 const bucket=kind=>{if(!buckets.has(kind))buckets.set(kind,{vertices:[],uv:[]});return buckets.get(kind);};
 const append=(kind,p,uv,tint)=>{
  const isSign=kind==='iseya-sign',batch=bucket(isSign||kind==='shop-print'?'cloth':kind);
  if(tint&&!batch.colors)batch.colors=new Array(batch.vertices.length).fill(255);
  if(batch.colors)batch.colors.push(...(tint??[255,255,255]));
  batch.vertices.push(...p);
  if(kind==='cloth')batch.uv.push(uv[0]*.245,uv[1]);
  else if(isSign)batch.uv.push((uv[0]+1)*.5,uv[1]);
  else batch.uv.push(...uv);
 };
 for(const {building,ring,bounds,distance,approach}of selected){
  const tags=building.tags??{},heightValue=Number.parseFloat(tags.height),levels=Number.parseFloat(tags['building:levels']);
  const shop=building.id===iseyaId?appendIseya({building,buildings,ring,ground,append}):appendTrailShop({building,ring,ground,append,approachHeight:approach&&walkHeight(...approach)});
  if(shop){
   detailedIds.add(building.id);records.push({id:building.id,distance,height:shop.height,heightSource:Number.isFinite(heightValue)?'height':Number.isFinite(levels)?'levels':'inferred',base:shop.base,roof:shop.roof,bounds,material:shop.material??'timber',windowFaces:shop.windowFaces,inferredFacade:true,opaqueOnly:true,upperCafe:shop});continue;
  }
  const height=Number.isFinite(heightValue)?heightValue:Number.isFinite(levels)?levels*3:upperCafeInferredHeight(building)??6;
  const terrain=ring.map(p=>ground(p[0],p[2]));if(!terrain.every(Number.isFinite))continue;
  const base=Math.min(...terrain),front=upperCafeFront({building,buildings,ring});
  const grades=front?Array.from({length:5},(_,i)=>ground(front.a[0]+front.dx*i/4,front.a[2]+front.dz*i/4)):[];
  const frontFloor=grades.length&&grades.every(Number.isFinite)?Math.max(...grades):null;
  // The toe retains the inherited terrain coverage. For an inferred shop
  // envelope, measure eaves from its public-facing grade rather than the toe.
  const roof=frontFloor!==null&&!Number.isFinite(heightValue)&&!Number.isFinite(levels)?Math.max(frontFloor+height,Math.max(...terrain)+.1):Math.max(...terrain)+height;
  const kind=/wood|timber/i.test(tags['building:material']??'')?'timber':/stone|brick|concrete/i.test(tags['building:material']??'')?'mineral':'plaster';
  const upperCafe=frontFloor===null?null:appendUpperCafeFront({building,buildings,ring,base:frontFloor,roof,append,front});
  if(upperCafe)upperCafe.frontFloor=frontFloor;
  const windowFaces=upperCafe?.windowFaces??0;
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],length=Math.hypot(b[0]-a[0],b[2]-a[2]);
   // Only a successfully built referenced frontage opens the facing wall.
   // Its terrain support stays below the high grade; all other walls remain.
   const wallTop=upperCafe?.edge===i?frontFloor:roof;if(wallTop-base<1e-6)continue;
   const wallKind=upperCafe?.route&&upperCafe.edge===i?'mineral':kind;
   const tile=surfaces.tileMetres(wallKind),u0=0,u1=length/tile,vertical=(wallTop-base)/tile;
   const corners=[[a[0],base,a[2]],[b[0],base,b[2]],[b[0],wallTop,b[2]],[a[0],wallTop,a[2]]],uv=[[u0,0],[u1,0],[u1,vertical],[u0,vertical]];
   for(const j of [0,1,2,0,2,3])append(wallKind,corners[j],uv[j]);
  }
  for(const tri of THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(p[0],p[2])),[]))for(const j of tri)append('roof',[ring[j][0],roof,ring[j][2]],[ring[j][0]/3,ring[j][2]/3]);
  detailedIds.add(building.id);records.push({id:building.id,distance,height,heightSource:Number.isFinite(heightValue)?'height':Number.isFinite(levels)?'levels':'inferred',base,roof,bounds,material:kind,windowFaces,inferredFacade:!!upperCafe,opaqueOnly:true,...(upperCafe?{upperCafe}:{})});
 }
 // Distant details stay with the existing mapped-building display switch.
 // The source prisms remain intact. Never take a second owner's face.
 const omitted=b=>detailedIds.has(b.id)||excludesBuilding(b)||omitBuilding(b);
 const station=maxBuildings>0&&segments.some(({a})=>a&&Math.hypot(a[0]+310,a[2]+125)<28);
 const railFaces=station?appendKeihanRailBackground(buildings,ground,append,omitted):0;
 const inariFaces=station?appendInariBackground(buildings,ground,append,omitted):0;
 const suehiroFaces=maxBuildings>0&&segments.length>0&&buildings.some(b=>b.id==='way/1273586509')?appendSuehiroBackground(buildings,ground,append,omitted):0;
 for(const [kind,{vertices,uv,colors}]of buckets){
  const textures=surfaces.getMaps(kind);for(const t of Object.values(textures))maps.add(t);
  const material=surfaces.get(kind);materials.set(kind,material);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
  if(colors)geometry.setAttribute('color',new THREE.Uint8BufferAttribute(colors,3,true));
  const chunks=spatialMeshes(geometry,material,256);geometry.dispose();for(const mesh of chunks.children){mesh.receiveShadow=false;geometries.push(mesh.geometry);}group.add(chunks);
 }
 const stats={buildings:detailedIds.size,records,maxBuildings,maxPerCell,maxDistance,materials:materials.size,textures:maps.size,textureBytes:[...maps].reduce((n,t)=>n+(t.image.data?.byteLength??t.image.width*t.image.height*4),0),batches:geometries.length,triangles:geometries.reduce((n,g)=>n+g.attributes.position.count/3,0),extraLights:0,perFrameWork:false,buildMs:performance.now()-started,provenance:'OSM footprint and existing extrusion heights; photographed upper cafes have inferred architectural details; all other context remains opaque; no added collisions'};
 if(railFaces)stats.railFaces=railFaces;
 if(inariFaces)stats.inariFaces=inariFaces;
 if(suehiroFaces)stats.suehiroFaces=suehiroFaces;
 let disposed=false;return {group,detailedIds,stats,dispose(){if(disposed)return;disposed=true;group.removeFromParent();for(const g of geometries)g.dispose();if(ownsSurfaces)surfaces.dispose();}};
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

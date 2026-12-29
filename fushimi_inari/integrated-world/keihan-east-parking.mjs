import * as THREE from 'three';
import {buildYatai,marketExtent,marketTables,yataiGrill} from './keihan-yatai.mjs';
import {clipMitsuTerrain} from './mitsu-frontage-aprons.mjs';
import {pathWidth} from '../geography/geo-core.mjs';

// The former parking lot keeps its confirmed boundaries and street access.
// July 2019 visitor panorama, camera 34.96828,135.76932 => [-305.601,-126.904].
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICU_I3zQQ
// Inspected reference: .tmp/keihan-exit-parking-reference.png.
// This is the EAST-of-tracks lot. Its extent is inferred inside the source
// shop542 / apartment768 / rail boundaries; it has no mapped parking-way ID.
export const KEIHAN_EAST_PARKING_RING=[[-309.4,-128],[-297.6,-119],[-297.6,-88.2],[-309.4,-88.2]];
const anchors={'way/305213542':[-294.661,-106.383],'way/768795455':[-300.773,-77.211]};

export function buildKeihanEastParking(root,features,surfaces,materials={},colliders=[],merchantEmitters=[]){
 const name='Keihan east · Fushimi Inari Yataimura',existing=root.getObjectByName(name);
 if(existing)return {group:existing,...existing.userData};
 if(typeof surfaces?.terrainHeight!=='function')return {built:false,reason:'terrain support unavailable'};
 for(const [id,center]of Object.entries(anchors)){
  const points=features?.buildings?.find(b=>b.id===id)?.points?.slice(0,-1);
  if(!points?.length)return {built:false,reason:'source boundary unavailable'};
  const mean=[0,2].map(axis=>points.reduce((n,p)=>n+p[axis],0)/points.length);
  if(Math.hypot(mean[0]-center[0],mean[1]-center[1])>.1)return {built:false,reason:'source boundary changed'};
 }
 const ring=KEIHAN_EAST_PARKING_RING.map(p=>[...p]),nearby=(surfaces.segments??[]).filter(s=>Math.max(s.a[0],s.b[0])>-315&&Math.min(s.a[0],s.b[0])<-292&&Math.max(s.a[2],s.b[2])>-135&&Math.min(s.a[2],s.b[2])<-85);
 if(!nearby.some(s=>s.id==='way/946510942'))return {built:false,reason:'street access boundary unavailable'};
 // The street admits 8 cm of side clearance. Leave the 2 cm joint inside
 // that band, including the rounded ends of the surveyed sidewalk.
 const joint=.02;
 const height=(x,z)=>{
  let y=surfaces.terrainHeight(x,z)+.025,best=null;
  for(const s of nearby){const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],length2=dx*dx+dz*dz;if(length2<1e-8)continue;
   const t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/length2)),distance=Math.hypot(x-s.a[0]-dx*t,z-s.a[2]-dz*t),edge=distance-s.width/2-joint;
   if(edge<3&&(!best||edge<best.edge))best={edge,y:s.ya+(s.yb-s.ya)*t+(s.curbLip??.025)+.003};
  }
  if(best){const weight=1-Math.max(0,best.edge)/3;y=y*(1-weight)+best.y*weight;}return y;
 };
 const cuts=[];
 for(const b of features.buildings??[]){
  if(!b.points.some(p=>p[0]>-315&&p[0]<-292&&p[2]>-135&&p[2]<-85))continue;
  const p=b.points.slice(0,-1).map(v=>new THREE.Vector2(v[0],v[2]));
  for(const triangle of THREE.ShapeUtils.triangulateShape(p,[]))cuts.push(triangle.map(i=>p[i].toArray()));
 }
 for(const s of nearby){const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz);if(len<1e-8)continue;const radius=s.width/2+joint,nx=-dz/len*radius,nz=dx/len*radius;cuts.push([[s.a[0]+nx,s.a[2]+nz],[s.b[0]+nx,s.b[2]+nz],[s.b[0]-nx,s.b[2]-nz],[s.a[0]-nx,s.a[2]-nz]]);}
 // Preserve both emitted ribbons and the original mapped corridor at bends.
 for(const path of features.paths??[])for(let i=1;i<path.points.length;i++){
  const a=path.points[i-1],b=path.points[i];if(Math.max(a[0],b[0])<-315||Math.min(a[0],b[0])>-292||Math.max(a[2],b[2])<-135||Math.min(a[2],b[2])>-85)continue;
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);if(len<1e-8)continue;const radius=pathWidth(path.tags??{})/2+joint,nx=-dz/len*radius,nz=dx/len*radius;
  cuts.push([[a[0]+nx,a[2]+nz],[b[0]+nx,b[2]+nz],[b[0]-nx,b[2]-nz],[a[0]-nx,a[2]-nz]]);
  for(const p of [a,b])if(p[0]>-315&&p[0]<-292&&p[2]>-135&&p[2]<-85){const r=radius/Math.cos(Math.PI/32);cuts.push(Array.from({length:32},(_,j)=>[p[0]+Math.cos(j*Math.PI/16)*r,p[2]+Math.sin(j*Math.PI/16)*r]));}
 }
 if(!ring.every(p=>Number.isFinite(height(...p))))return {built:false,reason:'nonfinite terrain support'};
 const {west,east,rear,front}=marketExtent;
 const {x,y,z}=yataiGrill;
 if(Math.abs(height(x,z)-y)>.16)return {built:false,reason:'changed market grade'};
 const group=new THREE.Group(),pending=[];group.name=name;
 const map=materials.gravelMat?.map??null;
 const asphalt=new THREE.MeshStandardMaterial({map,color:map?'#fff2d6':'#565453',roughness:.98,vertexColors:true});
 // Shared vertices at the stall fronts and along the aisle edges keep the
 // private and public triangles disjoint, even on the fitted street grade.
 const xs=[ring[0][0],-309.2,-307.55,-306.63,west,west+.44,-303.91,-303.56,-303.3,-303.07,-302.855,-302.59,-302.32,east-.44,east,-299.92,-298.87,-297.74,ring[1][0]];
 const offsets=[-.81,-.386,-.16,.154,.387,.81],bands=marketTables.flatMap(t=>offsets.map(dz=>t.z+dz));
 const apron=[-120.02,-119.23,-117.41,z,-115,-113.6,front],zs=[...apron,...bands,rear,-90.3,ring[2][1]];
 const paving=[[],[]];
 const point=(x,j)=>{
  const edge=ring[0][1]+(ring[1][1]-ring[0][1])*(x-ring[0][0])/(ring[1][0]-ring[0][0]);
  // Collapse the extra contact-shadow rows under the booths. The shared
  // edge at each counter retains every public-floor vertex.
  const row=j-apron.length;
  if((x<west||x>east)&&row>=0&&row<bands.length)j-=row%offsets.length;
  return [x,0,Math.max(edge,j<0?edge+(zs[0]-edge)*(1+j/5):zs[j])];
 };
 for(let i=1;i<xs.length;i++)for(let j=-4;j<zs.length;j++){
  const a=point(xs[i-1],j-1),b=point(xs[i],j-1),c=point(xs[i],j),d=point(xs[i-1],j);
  const u=(a[0]+b[0])/2,v=(a[2]+d[2])/2;
  const stand=u< -307.55&&v>=-120.02&&v<=-119.23;
  const publicSpace=!stand&&u>-309.2&&u<-297.74&&v<rear&&(u>west||v<z)&&(u<east||v<front);
  const target=paving[publicSpace?1:0];
  if(c[2]>b[2])target.push(...a,...c,...b);
  if(d[2]>a[2])target.push(...a,...d,...c);
 }
 for(const [index,grid]of paving.entries()){
  const clipped=clipMitsuTerrain(grid,cuts),tint=[],uv=[];
  if(!clipped.length)return {built:false,reason:'market no longer bounded'};
  for(let i=0;i<clipped.length;i+=3){
   const u=clipped[i],v=clipped[i+2];clipped[i+1]=height(u,v);
   const edge=Math.min(Math.hypot(Math.max(0,u-west),Math.max(0,z-v)),Math.hypot(Math.max(0,east-u),Math.max(0,front-v)));
   let k=.32+.68*Math.min(1,edge/.72);
   for(const t of marketTables){
    if(Math.abs(t.z-v)>.89)continue;
    const r=((u-t.x)**2+(v-t.z)**2);
    k*=1-.874*Math.exp(-5.4*r);
   }
   uv.push(u/1.37,v/1.37);
   tint.push(k,k,k);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(clipped,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
  g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,asphalt);mesh.receiveShadow=true;
  mesh.name=index?'Yataimura · entrance and central aisle':'Yataimura · plinths and rear service strip';
  if(index)mesh.userData.publicWalkSupport=true;
  group.add(mesh);
 }
 const stalls=buildYatai(root,group,height,pending,merchantEmitters);
 const report={built:true,builtIds:[],ring,stalls,grill:yataiGrill,drawBatches:group.children.length,
  triangles:group.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),
  collidersAdded:pending.length,sourceDate:'June 2025',sourceCamera:{lat:34.96828,lon:135.76932,x:-305.601,z:-126.904},
  sourcePano:'CIHM0ogKEICAgICU_I3zQQ',
  provenance:'Former east parking from July 2019. No OSM parking polygon. Kyotanba opening photographs, June 2025, and March 2026 street footage show eleven food stalls and a terrace. See docs/keihan-merchants.md.',
  inferred:'Lot inset, booth dimensions, dish order, terrace fittings and rear fence are estimates, not surveyed. Walk support limited to the at-grade entry and central aisle.'};
 group.userData=report;root.add(group);colliders.push(...pending);return {group,...report};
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

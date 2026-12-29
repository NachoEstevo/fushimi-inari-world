import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {pathWidth} from '../geography/geo-core.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';

const NAME='Mapped lateral route landmarks';
export const lateralConnections=Object.freeze([
 {id:'kiyotaki',destination:'清瀧',pathIds:['way/60272187','way/1269260660','way/626313700'],source:'https://inari.jp/en/map/spot_16/'},
 {id:'kandakara',destination:'伏見神宝神社',pathIds:['way/105449704','way/127324643','way/1268326291'],source:'https://kandakara.jp/top/introduction/'},
 {id:'kojingamine',destination:'荒神峰',pathIds:['way/1268937963','way/1268937962','way/60272186'],source:'https://inari.jp/en/map/spot_17/'}
]);
const landmarks=[
 {id:'node/11789242337',path:'way/1269260660',radius:.29,kind:'stele'},
 {id:'node/11780081678',path:'way/1268326291',radius:.29,kind:'stele'},
 {id:'node/9673171295',path:'way/1052553392',radius:.85,kind:'map'},
 {id:'node/11803952618',path:'way/1372826373',radius:.23,kind:'distance',atlas:0},
 {id:'node/11803953649',path:'way/1372826374',radius:.23,kind:'distance',atlas:1}
];
// Location, material and inscription: OSM node/11789242337. The official
// shrine describes the Gozendani–Kiyotaki connection at /en/map/spot_16/.
// Section, height and face orientation are inferred; no path is relocated.
export function buildLateralWaymarkers(root,features,surfaces,materials,colliders){
 const old=root.getObjectByName(NAME);if(old)return old.userData;
 const group=new THREE.Group();group.name=NAME;
 const result={markers:[],connections:lateralConnections.map(c=>({...c,pathIds:[...c.pathIds]})),provenance:'OSM position/material/inscription; inferred dimensions and face orientation'};
 group.userData=result;root.add(group);
 let distanceInk;
 for(const spec of landmarks){
 const marker=features.pois.find(p=>p.id===spec.id);
 const route=features.paths.find(p=>p.id===spec.path);
 const stone=materials.entryStoneMat??materials.stoneMat;
 if(!marker||!route||!stone)continue;
 const [x,,z]=marker.point;
 let closest=null,clearance=Infinity;
 for(const path of [route,...features.paths.filter(p=>p!==route)]){
  const half=pathWidth(path.tags)/2+spec.radius;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];
   // Point-to-AABB lower bound rejects distant segments without a projection.
   // Visit the owner first to bound clearance with an actual nearby segment.
   const margin=clearance+half;
   if((path!==route||closest)&&(x<Math.min(a[0],b[0])-margin||x>Math.max(a[0],b[0])+margin||
      z<Math.min(a[2],b[2])-margin||z>Math.max(a[2],b[2])+margin))continue;
   const dx=b[0]-a[0],dz=b[2]-a[2];
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1)));
   const q=[a[0]+t*dx,a[2]+t*dz],distance=Math.hypot(x-q[0],z-q[1]);
   clearance=Math.min(clearance,distance-half);
   if(path===route&&(!closest||distance<closest.distance))closest={point:q,distance};
  }
 }
 if(!closest||clearance<.6)continue;
 const y=surfaces.height(x,z),height=1.42;
 const yaw=Math.atan2(closest.point[0]-x,closest.point[1]-z);
 if(spec.kind==='distance'){
  if(!marker.tags.inscription||marker.tags.material!=='stone')continue;
  distanceInk??=distanceStoneInk(landmarks.filter(s=>s.kind==='distance').map(s=>features.pois.find(p=>p.id===s.id)));
  const detail=appendDistanceStone(group,marker,surfaces,stone,yaw,colliders,distanceInk,spec.atlas);
  if(detail)result.markers.push({...detail,pathId:route.id,clearance,kind:'distance'});
  continue;
 }
 if(spec.kind==='map'){
  addJunctionMap(group,marker,features,surfaces,stone,yaw,colliders);
  result.markers.push({id:marker.id,pathId:route.id,point:[x,y,z],clearance,kind:'map',content:'Original schematic of existing OSM paths; not a reproduction of the installed map',dimensionsInferred:true});
  continue;
 }
 const parts=[new THREE.BoxGeometry(.58,.16,.52).translate(0,.08,0),new THREE.BoxGeometry(.29,height,.24).translate(0,height/2+.16,0)];
 const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());
 const mesh=new THREE.Mesh(geometry,stone);mesh.position.set(x,y,z);mesh.rotation.y=yaw;
 mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1024;
  const ctx=canvas.getContext('2d');
  if(ctx){
   // Transparent ink preserves the existing shared stone material beneath it.
   ctx.fillStyle='#343733';ctx.textAlign='center';ctx.font='54px serif';
   const letters=[...marker.tags.name.replaceAll(' ','')];
   const lineHeight=Math.min(180,850/letters.length);
   ctx.font=`${Math.min(54,lineHeight*.8)}px serif`;
   letters.forEach((c,i)=>ctx.fillText(c,128,100+i*lineHeight));
   const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
   const ink=new THREE.Mesh(new THREE.PlaneGeometry(.27,1.32),new THREE.MeshStandardMaterial({map,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
   ink.position.set(0,.9,.121);mesh.add(ink);
  }
 }
 colliders.push({type:'box',args:[x,z,.29,.26,yaw,y,y+height+.16,spec.id+'_stone_waymarker']});
 result.markers.push({id:marker.id,pathId:route.id,point:[x,y,z],inscription:marker.tags.name,clearance,dimensionsInferred:true});
 }
 return result;
}

// Chō distance markers on the summit ascent. The survey supplies the exact
// location, stone and inscription. The dressing, crown and dimensions are
// interpretations of Kyoto's cut-stone waymarkers.
function appendDistanceStone(group,marker,surfaces,stone,yaw,colliders,ink,index){
 const [x,,z]=marker.point,ground=surfaces.terrainHeight??surfaces.height;
 const cs=Math.cos(yaw),sn=Math.sin(yaw);
 const corners=[[-.18,-.145],[.18,-.145],[.18,.145],[-.18,.145]];
 const heights=corners.map(([u,v])=>ground(x+u*cs+v*sn,z-u*sn+v*cs));
 if(!heights.every(Number.isFinite))return null;
 const y=Math.max(...heights),foot=Math.min(...heights)-y-.035;
 const owner=new THREE.Group();owner.position.set(x,y,z);owner.rotation.y=yaw;group.add(owner);
 const parts=staticParts(owner);
 const baseTop=.10,height=index===0?1.25:1.15;
 // Eight-sided sections give the face a broad flat for carving, with arrises
 // catching the light. Basal courses disappear into the grade on the high side.
 const rings=[
  [.177,.141,.029,foot],[.177,.141,.029,.064],[.154,.123,.025,baseTop],
  [.128,.108,.014,baseTop],[.123,.105,.016,height-.20],
  [.115,.103,.024,height-.12],[.068,.065,.021,height-.027],[.034,.035,.012,height]
 ];
 const vertices=[],sections=rings.map(([u,v,c,h])=>[
  [-u+c,h,-v],[u-c,h,-v],[u,h,-v+c],[u,h,v-c],
  [u-c,h,v],[-u+c,h,v],[-u,h,v-c],[-u,h,-v+c]
 ]);
 for(let k=1;k<sections.length;k++){
  const below=sections[k-1],above=sections[k];
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   vertices.push(...below[i],...above[i],...below[j],...below[j],...above[i],...above[j]);
  }
 }
 const cap=sections.at(-1);
 for(let i=1;i<cap.length-1;i++)vertices.push(...cap[0],...cap[i+1],...cap[i]);
 parts.sheet(vertices,stone);
 if(ink){
  const inscription=new THREE.PlaneGeometry(.211,.82),uv=inscription.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,(index+uv.getX(i))/2);
  // The shaft narrows by 3 mm toward the shoulder. Follow its face so the
  // inscription stays at the surface even when seen nearly edge-on.
  const slope=.003/(height-.20-baseTop);
  const mid=height/2+.011;
  inscription.rotateX(-Math.atan(slope)).translate(0,mid,.1088-slope*(mid-baseTop));
  parts.put(inscription,ink,false);
 }
 const stats=parts.flush(),base={halfWidth:rings[0][0],halfDepth:rings[0][1],yaw};
 colliders.push({type:'box',args:[x,z,base.halfWidth,base.halfDepth,yaw,y+foot,y+height,marker.id+'_stone_waymarker']});
 return {id:marker.id,point:[x,y,z],inscription:marker.tags.inscription,triangles:stats.triangles,
  base,dimensionsInferred:true};
}

// Only admitted, built stones own a footprint. Compare the same oriented
// plinth as its physical solid with the actual post cylinder. The inferred
// station is rejected before its timber, foundations or donor ink are emitted.
export function distanceStoneGateExclusion(markers){
 const stones=markers.filter(m=>m.kind==='distance').map(({id,point,base})=>({
  id,x:point[0],z:point[2],hw:base.halfWidth,hd:base.halfDepth,
  limit:Math.hypot(base.halfWidth,base.halfDepth),cs:Math.cos(base.yaw),sn:Math.sin(base.yaw)
 }));
 return ({posts})=>{
  for(const s of stones)for(const p of posts){
   const dx=p.x-s.x,dz=p.z-s.z,limit=s.limit+p.radius;
   if(Math.abs(dx)>limit||Math.abs(dz)>limit)continue;
   const du=Math.max(0,Math.abs(dx*s.cs-dz*s.sn)-s.hw);
   const dv=Math.max(0,Math.abs(dx*s.sn+dz*s.cs)-s.hd);
   if(du*du+dv*dv<=p.radius*p.radius)return s.id+'-distance-stone';
  }
  return null;
 };
}

function distanceStoneInk(markers){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='33px serif';
 for(const [index,marker] of markers.entries()){
  if(!marker)continue;
  const lines=marker.tags.inscription?.replace(/\s/gu,'').match(/[^丁]+丁/gu);
  if(!lines)continue;
  for(const [column,line] of lines.entries()){
   const x=index*128+86-column*45;
   [...line].forEach((letter,i)=>{
    const y=22+i*35;
    ctx.fillStyle='#b4b0a3';ctx.fillText(letter,x+1,y+1);
    ctx.fillStyle='#4d4b43';ctx.fillText(letter,x,y);
   });
  }
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map,alphaTest:.35,roughness:1});
}

const MAP_DESTINATIONS=[
 {id:'way/301527741',name:'熊鷹社'},
 {id:'way/301554315',name:'御膳谷奉拝所'},
 {id:'way/626313728',name:'一ノ峰'},
 {id:'way/626313751',name:'三ノ峰'}
];
// Names and locations come from mapped POIs; the official shrine map confirms
// the destination names. Projection is geographic, not a claimed route guide.
export function yotsutsujiMapDestinations(features){
 return MAP_DESTINATIONS.flatMap(spec=>{
  const poi=features.pois.find(p=>p.id===spec.id);
  return poi?.point?[{...spec,point:poi.point.slice()}]:[];
 });
}

function addJunctionMap(group,marker,features,surfaces,stone,yaw,colliders){
 const [x,,z]=marker.point,y=surfaces.height(x,z),frame=new THREE.Group();
 frame.position.set(x,y,z);frame.rotation.y=yaw;group.add(frame);
 const parts=[new THREE.BoxGeometry(1.65,1.12,.10).translate(0,1.45,0)];
 for(const side of [-1,1])parts.push(new THREE.BoxGeometry(.09,1.06,.12).translate(side*.69,.53,0));
 const geometry=mergeGeometries(parts);parts.forEach(p=>p.dispose());
 const mesh=new THREE.Mesh(geometry,stone);mesh.castShadow=mesh.receiveShadow=true;frame.add(mesh);
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=512;
  const ctx=canvas.getContext('2d');
  if(ctx){
   ctx.fillStyle='#e0ddcd';ctx.fillRect(0,0,768,512);
   ctx.fillStyle='#292e2a';ctx.font='32px serif';ctx.textAlign='center';ctx.fillText('四ツ辻周辺案内図',384,46);
   // An original schematic derived from the existing metric network. Lines
   // outside the local diagram are clipped, never attached to invented nodes.
   ctx.save();ctx.beginPath();ctx.rect(24,65,720,420);ctx.clip();
   const project=p=>[384+(p[0]-x)*.68,275+(p[2]-z)*.68];
   ctx.strokeStyle='#786550';ctx.lineWidth=5;
   for(const path of features.paths){
    if(!path.points.some(p=>Math.abs(p[0]-x)<530&&Math.abs(p[2]-z)<300))continue;
    ctx.beginPath();path.points.forEach((p,i)=>{const q=project(p);if(i)ctx.lineTo(...q);else ctx.moveTo(...q);});ctx.stroke();
   }
   ctx.fillStyle='#a32f26';ctx.beginPath();ctx.arc(384,275,8,0,Math.PI*2);ctx.fill();
   ctx.font='20px serif';ctx.fillText('現在地',384,304);
   ctx.textAlign='left';ctx.font='bold 19px serif';
   for(const destination of yotsutsujiMapDestinations(features)){
    const [px,py]=project(destination.point);
    if(px<35||px>725||py<80||py>460)continue;
    ctx.fillStyle='#8e332a';ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#26332b';ctx.textAlign=px>570?'right':'left';ctx.fillText(destination.name,px+(px>570?-9:9),py-6);
   }
   ctx.fillStyle='#26332b';ctx.font='20px serif';ctx.textAlign='left';ctx.fillText('北 ↑',40,95);ctx.restore();
   const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
   const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.53,1.02),new THREE.MeshStandardMaterial({map,roughness:1}));
   panel.position.set(0,1.45,.051);frame.add(panel);
  }
 }
 colliders.push({type:'box',args:[x,z,.85,.12,yaw,y,y+2.02,'yotsutsuji_osm_map_landmark']});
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

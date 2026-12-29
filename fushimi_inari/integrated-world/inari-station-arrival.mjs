import * as THREE from 'three';
import {buildStoppedInariTrain} from './inari-stopped-train.mjs';
import {buildNaraSouth} from './nara-south-track.mjs';
import {ticketHallSign,ticketHallTrim} from './inari-street-hall.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {createInariStationArrivalSpec,inariStationSurfaceHeight} from './inari-station-arrival-spec.mjs';
import {subtractConvex} from './entrance-area-surfaces-layout.mjs';
import {buildNaraConcourse,ticketCases} from './nara-concourse.mjs';
import {buildInariPlatforms} from './inari-platform-decks.mjs';
import {markGlazing} from './glazing-mark.mjs';

const NAME='JR Inari east arrival';
const clamp=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
function polygonSlab(parts,ring,top,bottom,material){
 const triangles=THREE.ShapeUtils.triangulateShape(ring.map(q=>new THREE.Vector2(...q)),[]);
 for(const face of triangles){const [a,b,c]=face.map(i=>ring[i]);parts.sheet([a[0],top,a[1],c[0],top,c[1],b[0],top,b[1]],material);}
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];parts.sheet([a[0],bottom,a[1],a[0],top,a[1],b[0],top,b[1],a[0],bottom,a[1],b[0],top,b[1],b[0],bottom,b[1]],material);}
}

// Isolated builder: caller swaps the old authored station ONLY after built=true,
// then appends these colliders. It never rewrites feature data or other groups.
export function buildInariStationArrival(root,materials,features,surfaces,options={}){
 const previous=root.getObjectByName(NAME);if(previous)return previous.userData.api;
 const spec=options.spec??createInariStationArrivalSpec(features,surfaces);if(!spec)return {built:false,reason:'station footprint or public street unavailable'};
 const group=new THREE.Group();group.name=NAME;
 const palette={
  stone:new THREE.MeshStandardMaterial({color:'#aaa99f',roughness:.98,side:THREE.DoubleSide}),
  floor:new THREE.MeshStandardMaterial({color:'#bcbab0',roughness:.92,side:THREE.DoubleSide}),
  asphalt:new THREE.MeshStandardMaterial({color:'#535853',roughness:.98}),
  cream:new THREE.MeshStandardMaterial({color:'#e3dfce',roughness:.90}),
  red:new THREE.MeshStandardMaterial({color:'#b62e1b',roughness:.55}),
  roof:new THREE.MeshStandardMaterial({color:'#656b65',roughness:.85,side:THREE.DoubleSide}),
  dark:new THREE.MeshStandardMaterial({color:'#202822',roughness:.78}),
  metal:new THREE.MeshStandardMaterial({color:'#a6aeaa',metalness:.65,roughness:.38}),
  tactile:new THREE.MeshStandardMaterial({color:'#d7b544',roughness:.8}),
  seat:new THREE.MeshStandardMaterial({color:'#3e657b',roughness:.92}),
  interior:new THREE.MeshStandardMaterial({color:'#dfded0',roughness:.88,emissive:'#b8b6a2',emissiveIntensity:.13}),
  glass:markGlazing(new THREE.MeshStandardMaterial({color:'#95b2b6',metalness:.05,roughness:.12,transparent:true,opacity:.15,side:THREE.DoubleSide,depthWrite:false}),'clear','JR Inari clear glazing'),
  light:new THREE.MeshStandardMaterial({color:'#f8f4dd',emissive:'#fff2c7',emissiveIntensity:.75}),
  fascia:new THREE.MeshStandardMaterial({color:'#e9e7dd',roughness:.87}),
 };
 const staticGeometry=staticParts(group),colliders=[],landmarks=[];
 const addCollider=(x,z,w,d,yaw,yMin,yMax,id)=>colliders.push({type:'box',args:[x,z,w/2,d/2,yaw,yMin,yMax,id]});
 const building=new THREE.Group();building.name='Mapped JR Inari east ticket hall';building.position.set(spec.frame.origin[0],spec.publicFloor,spec.frame.origin[1]);building.rotation.y=spec.frame.yaw;group.add(building);
 const p=staticParts(building),b=spec.building,w=b.width,d=b.length;
 // Hollow hall: the old solid back-wall proxy would block the exit journey.
 // Keep the hall top fixed, but close its plinth to the lowest local terrain
 // support. A thin slab above the street left a visible .23m air gap.
 let foundationBottom=spec.streetFloor-.12;
 if(typeof surfaces.terrainHeight==='function')for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2]){const q=spec.local(u,v),support=surfaces.terrainHeight(...q);if(Number.isFinite(support))foundationBottom=Math.min(foundationBottom,support-.12);}
 const foundationDepth=spec.publicFloor-foundationBottom;
 // The dressed floor owns the walking datum. Stop the concrete just below.
 p.box(w,foundationDepth-.012,d,0,-(foundationDepth+.012)/2,0,palette.floor);
 // Two external tongues own only gaps OUTSIDE the hall footprint. A single
 // bridging box across the hall would duplicate its top and cause z-fighting.
 for(const [lo,hi]of [[-4.2,-w/2],[w/2,3.7]])p.box(hi-lo,foundationDepth-.012,2.7,(lo+hi)/2,-(foundationDepth+.012)/2,0,palette.floor);
 for(const side of [-1,1]){
  p.box(w,3.9,.18,0,1.95,side*d/2,palette.cream);
  p.box(.16,3.9,d/2-2,side*w/2,1.95,-d/4-1,palette.cream);
  p.box(.16,3.9,d/2-2,side*w/2,1.95,d/4+1,palette.cream);
  const at=spec.local(0,side*d/2);addCollider(...at,w,.20,spec.frame.yaw,spec.publicFloor,spec.publicFloor+3.9,'inari-hall-end');
  for(const v of [-d/4-1,d/4+1]){const q=spec.local(side*w/2,v);addCollider(...q,.18,d/2-2,spec.frame.yaw,spec.publicFloor,spec.publicFloor+3.9,'inari-hall-wall');}
 }
 // Cream plaster, restrained vermilion frame and tiled gable, observed facade.
 for(const side of [-1,1]){p.box(.24,.18,d+.5,side*(w/2+.04),3.75,0,palette.red);for(const v of [-d/2,-7,7,d/2]){p.box(.23,3.8,.23,side*(w/2+.04),1.9,v,palette.red);p.box(.26,.38,.26,side*(w/2+.04),.19,v,palette.dark);}}
 const roofHalf=w/2+.65,end=d/2+.65;
 for(const side of [-1,1]){
  p.sheet([0,b.roofRidge,-end,side*roofHalf,b.roofEave,-end,0,b.roofRidge,end,0,b.roofRidge,end,side*roofHalf,b.roofEave,-end,side*roofHalf,b.roofEave,end],palette.roof);
  p.box(.17,.18,2*end,side*roofHalf,b.roofEave-.06,0,palette.fascia);
 }
 p.box(.32,.18,2*end,0,b.roofRidge+.07,0,palette.roof);
 // Townphoto2016: aluminum-framed side windows and upper transoms, with a
 // vermilion lower rail. These shallow facade inserts leave the center open.
 for(const side of [-1,1]){
  const v=side*4.0,face=w/2+.11;
  p.box(.05,1.85,2.25,face,1.61,v,palette.dark);
  p.box(.025,1.68,2.07,face+.03,1.61,v,palette.glass);
  p.box(.06,.26,2.25,face,2.77,v,palette.dark);
  p.box(.025,.18,2.07,face+.035,2.77,v,palette.glass);
  for(const edge of [-1,1])p.box(.07,2.42,.065,face+.04,1.77,v+edge*1.125,palette.metal);
  for(const y of [.68,2.54,2.61,2.93])p.box(.07,.065,2.32,face+.04,y,v,palette.metal);
  p.box(.065,1.85,.05,face+.04,1.61,v,palette.metal);
  p.box(.18,.16,2.55,face+.035,.56,v,palette.red);
 }
 // Small pitched tiled entrance canopy, matching observed attachment and
 // white fascia; all dimensions remain inferred, with the same clear opening.
 const canopyBack=w/2-.10,canopyFront=w/2+1.16,canopyTop=3.15,canopyEave=2.90;
 p.sheet([canopyBack,canopyTop,-3.3,canopyFront,canopyEave,-3.3,canopyBack,canopyTop,3.3,canopyBack,canopyTop,3.3,canopyFront,canopyEave,-3.3,canopyFront,canopyEave,3.3],palette.roof);
 p.box(.14,.13,6.7,canopyFront,canopyEave-.045,0,palette.fascia);
 ticketHallTrim(root,p,b,palette);
 // Four gate housings leave usable 0.9m lanes. Route uses v=0 central lane.
 for(const v of ticketCases)addCollider(...spec.local(.15,v),1.55,.42,spec.frame.yaw,spec.publicFloor,spec.publicFloor+.966,'inari-ticket-gate');
 // Gate2019: cylindrical vermilion supports, red headers and exposed gray
 // service pipes. No new object enters the center exit lane or stair envelope.
 for(const v of [-3.4,-2.25,2.25,3.4]){
  p.beam([-.8,.25,v],[-.8,3.30,v],.095,palette.red,.095,10);p.beam([-.8,0,v],[-.8,.25,v],.108,palette.dark,.108,10);
  const q=spec.local(-.8,v);addCollider(...q,.22,.22,spec.frame.yaw,spec.publicFloor,spec.publicFloor+3.3,'inari-gate-red-support');
 }
 p.box(.20,.20,7.25,-.8,3.22,0,palette.red);
 for(const v of [-2.8,2.8]){p.beam([-2.8,3.02,v],[2.7,3.02,v],.065,palette.metal,.065,8);p.beam([2.7,3.02,v],[2.7,2.72,v],.065,palette.metal,.065,8);}
 // Fare adjustment is on the north side of the hall.
 const fareU=-2.25,fareV=-4.3;
 // Face the landing. A west-facing reader would be against the return wall.
 p.box(.75,1.55,.64,fareU,.775,fareV,palette.metal);
 p.box(.744,1.23,.04,fareU,.968,fareV+.339,palette.tactile);
 p.box(.71,.126,.653,fareU,.064,fareV,palette.dark);
 p.box(.565,.077,.069,fareU,.479,fareV+.371,palette.dark);
 p.box(.532,.023,.076,fareU,.49,fareV+.381,palette.metal);
 const fareWorld=spec.local(fareU,fareV);addCollider(...fareWorld,.763,.74,spec.frame.yaw,spec.publicFloor,spec.publicFloor+1.55,'inari-fare-adjustment');
 // North facade telephone enclosure and red postbox from the 2016 facade.
 // They sit tightly against the wall, west of the public street-margin route.
 const boothU=3.94,boothV=-4.70,streetBase=spec.streetFloor-spec.publicFloor;
 p.box(.83,.11,1.02,boothU,streetBase+.055,boothV,palette.dark);p.box(.87,.12,1.06,boothU,streetBase+2.16,boothV,palette.dark);
 p.box(.07,2.05,1.02,boothU-.38,streetBase+1.08,boothV,palette.dark);
 for(const side of [-1,1]){p.box(.07,2.05,.07,boothU+.38,streetBase+1.08,boothV+side*.47,palette.dark);p.box(.71,1.65,.022,boothU,streetBase+1.15,boothV+side*.47,palette.glass);}
 p.box(.42,.07,.50,boothU-.05,streetBase+.86,boothV,palette.metal);
 const boothWorld=spec.local(boothU,boothV);addCollider(...boothWorld,.87,1.06,spec.frame.yaw,spec.streetFloor,spec.streetFloor+2.22,'inari-source-phone');
 const postU=4.02,postV=-3.38;
 p.box(.12,.64,.12,postU,streetBase+.32,postV,palette.dark);p.box(.45,.63,.48,postU,streetBase+.96,postV,palette.red);
 p.box(.056,.038,.465,postU+.239,streetBase+1.243,postV,palette.red);
 p.box(.21,.036,.233,postU,streetBase+.018,postV,palette.dark);
 const postWorld=spec.local(postU,postV);addCollider(...postWorld,.48,.50,spec.frame.yaw,spec.streetFloor,spec.streetFloor+1.28,'inari-source-postbox');
 addCollider(...spec.local(5.086,2.703),.156,.713,spec.frame.yaw,spec.streetFloor,spec.streetFloor+2.13,'inari-station-guide');
 // The fitted surfaces now own the landing, treads and grouted hall floor.
 const concourse=buildNaraConcourse(building,p,palette,spec);
 const sign=ticketHallSign(w),stationSign=sign.material;
 building.add(sign);
 for(const s of [-1,1]){
  addCollider(...spec.local(-6.37,1.497*s),4.805,.264,spec.frame.yaw,spec.publicFloor,spec.publicFloor+1.88,'inari-hand-rail');
  addCollider(...spec.local(2.216,2.691*s),2.198,1.252,spec.frame.yaw,spec.publicFloor,spec.publicFloor+3.35,'inari-window');
  addCollider(...spec.local(-2.19,5.07*s),2.112,.364,spec.frame.yaw,spec.publicFloor,spec.publicFloor+3.35,'inari-services');
  addCollider(...spec.local(-.22,4.46*s),1.748,.368,spec.frame.yaw,spec.publicFloor,spec.publicFloor+3.12,'inari-door');
  addCollider(...spec.local(1.89,3.474*s),2.104,.514,spec.frame.yaw,spec.publicFloor,spec.publicFloor+3.31,'inari-booth');
  addCollider(...spec.local(2.316,2.172*s),2.101,.265,spec.frame.yaw,spec.publicFloor,spec.publicFloor+1.123,'inari-counter');
 }
 p.box(2.8,.07,.18,0,3.353,0,palette.light);
 const buildingStats=p.flush();

 // Platform footprints are mapped polygons, independently of the hall heading.
 const stairOpening=[[-8.8,-1.35],[-4.2,-1.35],[-4.2,1.35],[-8.8,1.35]].map(p=>spec.local(...p));
 for(const platform of [spec.platform2,spec.platform1]){
  if(platform===spec.platform1){polygonSlab(staticGeometry,platform.points,spec.platformFloor,spec.railTop-.3,palette.stone);continue;}
  // The sourced platform slab must physically open where the inferred lower
  // stair starts. A lower sampler alone would place feet inside an intact slab.
  const faces=THREE.ShapeUtils.triangulateShape(platform.points.map(q=>new THREE.Vector2(...q)),[]);
  for(const face of faces)for(const piece of subtractConvex(face.map(i=>platform.points[i]),stairOpening))polygonSlab(staticGeometry,piece,spec.platformFloor,spec.railTop-.3,palette.stone);
 }
 const railYaw=Math.atan2(-spec.track.east[1],spec.track.east[0]),railLocal=spec.track.local;
 const railParts=new THREE.Group();railParts.name='JR rail bed and platform canopy';railParts.position.set(...[spec.track.origin[0],spec.railTop,spec.track.origin[1]]);railParts.rotation.y=railYaw;group.add(railParts);const r=staticParts(railParts);
 const railStart=Number.isFinite(options.northRailStart)?options.northRailStart:15-spec.track.length/2;
 const railEnd=15+spec.track.length/2,railLength=railEnd-railStart,railCenter=(railStart+railEnd)/2;
 const southLine=options.south?buildNaraSouth(group,options.south,options.streetFinish,colliders):null;
 if(!southLine)for(const trackU of [0,-spec.track.trackSpacing]){
  r.box(3.0,.26,railLength,trackU,-.35,railCenter,palette.asphalt);
  for(const side of [-1,1])r.box(.065,.14,railLength,trackU+side*spec.track.gauge/2,-.035,railCenter,palette.metal);
  for(let v=Number.isFinite(options.northRailStart)?railStart:-100;v<135;v+=.65)r.box(2.1,.13,.18,trackU,-.18,v,palette.dark);
 }
 // P2 photographed tactile edge is built with the other platform details below.
 // Closed west edge + selected doorway gap: no free walk onto active rails.
 // These are safety colliders rather than invented physical platform fences.
 for(const platform of [spec.platform2,spec.platform1])for(let i=0;i<platform.points.length;i++){
  const a=platform.points[i],q=platform.points[(i+1)%platform.points.length],length=Math.hypot(q[0]-a[0],q[1]-a[1]),steps=Math.ceil(length/2);
  for(let j=0;j<steps;j++){const t=(j+.5)/steps,x=a[0]+(q[0]-a[0])*t,z=a[1]+(q[1]-a[1])*t;
   // Preserve P2->hall opening and selected train door connector.
   const stationU=(x-spec.frame.origin[0])*spec.frame.east[0]+(z-spec.frame.origin[1])*spec.frame.east[1],stationV=(x-spec.frame.origin[0])*spec.frame.south[0]+(z-spec.frame.origin[1])*spec.frame.south[1];
   const doorGap=Math.hypot(x-spec.train.doorPosition[0],z-spec.train.doorPosition[2]);
   if(platform===spec.platform2&&((Math.abs(stationV)<2.4&&stationU>-10.5)||doorGap<1.5))continue;
   addCollider(x,z,length/steps+.04,.12,-Math.atan2(q[1]-a[1],q[0]-a[0]),spec.platformFloor-.2,spec.platformFloor+2,'inari-platform-safe-edge');
  }
 }
 // Two official-plan footbridges and their platform finishes.
 const platformDetails=buildInariPlatforms(railParts,r,palette,spec,surfaces,stairOpening);
 const platformStats=staticGeometry.flush(),railStats=r.flush();
 if(southLine){railStats.batches+=southLine.batches;railStats.triangles+=southLine.triangles;}

 const {trainGroup,doors,trainStats,destination}=buildStoppedInariTrain(group,spec,railYaw,palette.light);
 // Selected vestibule walls have a genuine 1.3m opening toward platform2.
 const selectedV=spec.train.carCenters[spec.train.selectedCar]+spec.train.doorOffsets[spec.train.selectedDoor];
 for(const side of [-1,1]){const a=railLocal(side*1.4,selectedV);if(side===-1)addCollider(...a,.15,19.5,railYaw,spec.train.floor,spec.train.floor+2.7,'inari-train-wall');else for(const v of [selectedV-5.2,selectedV+5.2]){const q=railLocal(1.4,v);addCollider(...q,.15,9.1,railYaw,spec.train.floor,spec.train.floor+2.7,'inari-train-door-jamb');}}
 for(const v of [-spec.train.carLength/2,spec.train.carLength/2]){const q=railLocal(0,v);addCollider(...q,2.8,.15,railYaw,spec.train.floor,spec.train.floor+2.7,'inari-selected-car-end');}
 const trainStop=trainGroup.position.clone();
 const setDoorOpen=f=>{const amount=clamp(f);for(const {leaf,base,half}of doors)leaf.position.z=base+half*.68*amount;return amount;};
 const setTrainOffset=offset=>{if(!Array.isArray(offset)||offset.length!==3||!offset.every(Number.isFinite))throw Error('Train offset must be three finite world meters');trainGroup.position.copy(trainStop).add(new THREE.Vector3(...offset));threshold.visible=Math.hypot(...offset)<.05;};
 const setMode=mode=>{const night=mode==='night';palette.interior.emissiveIntensity=night?.32:.13;palette.light.emissiveIntensity=night?1.65:.75;stationSign.emissiveIntensity=destination.emissiveIntensity=night?.8:.2;
  concourse.material.emissiveIntensity=night?.83:mode==='gold'?.56:.37;
  api.lightMode=mode;api.gates?.setMode(mode);
 };
 // Own only physically built surfaces; never return arbitrary terrain as support.
 const surfaceHeight=(x,z)=>{
  const base=inariStationSurfaceHeight(spec,x,z);if(base!==null)return base;
  const dx=x-spec.track.origin[0],dz=z-spec.track.origin[1],u=dx*spec.track.east[0]+dz*spec.track.east[1],v=dx*spec.track.direction[0]+dz*spec.track.direction[1];
  if(Math.abs(u)<=1.38&&spec.train.carCenters.some(c=>Math.abs(v-c)<=spec.train.carLength/2))return spec.train.floor;
  // The visible 18cm train/platform gap is bridged only at the selected opening.
  if(u>=1.35&&u<=2.25&&Math.abs(v-selectedV)<=.65)return spec.train.floor;
  return null;
 };
 // Small threshold sheet is functional, explicit and only spans the exit doorway.
 const threshold=new THREE.Group();threshold.position.set(spec.track.origin[0],spec.train.floor,spec.track.origin[1]);threshold.rotation.y=railYaw;threshold.userData.dynamic=true;const tp=staticParts(threshold);tp.box(.9,.035,1.3,1.8,-.0175,selectedV,palette.metal);tp.flush();threshold.name='Selected doorway gap plate';group.add(threshold);
 landmarks.push({id:'jr_inari_station',label:'JR Inari — east exit',position:spec.publicExit.position},{id:'inari_platform2',label:'2 · Uji / Nara',position:spec.route.platformDoor});
 const routePoints=[spec.train.doorPosition,spec.route.platformDoor,spec.route.stairTop,spec.route.stairBottom,spec.route.gate,spec.route.exit];
 const doorCenter=railLocal(spec.train.carWidth/2,selectedV),closedDoorCollider={type:'box',args:[...doorCenter,.07,.65,railYaw,spec.train.floor,spec.train.floor+2.4,'inari-closed-train-door']};
 const api={built:true,group,trainGroup,thresholdGroup:threshold,sign,spec,colliders,closedDoorCollider,landmarks,routePoints,foundationBottom,builtIds:[spec.sourceFeature,spec.platform1.id,spec.platform2.id],setDoorOpen,setTrainOffset,setMode,surfaceHeight,sampleHeight:surfaceHeight,stats:{building:buildingStats,concourse:concourse.stats,platform:platformStats,platformDetails,rail:railStats,train:trainStats},update(snapshot){setDoorOpen(snapshot.doorOpen??0);if(snapshot.trainOffset)setTrainOffset(snapshot.trainOffset);}};
 const [canopyX,canopyZ]=spec.local(w/2+.77,0);
 api.merchantEmitters=[[canopyX,spec.publicFloor+2.51,canopyZ]];
 group.userData={built:true,revision:spec.revision,sourceFeature:spec.sourceFeature,provenance:spec.provenance,stats:api.stats};Object.defineProperty(group.userData,'api',{value:api,enumerable:false});
 setDoorOpen(0);root.add(group);return api;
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

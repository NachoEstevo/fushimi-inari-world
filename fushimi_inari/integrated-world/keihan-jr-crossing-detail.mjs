import * as THREE from 'three';
import {southRailSpec} from './nara-south-alignment.mjs';
import {naraRailAlignment} from './nara-alignment.mjs';
import {buildNaraSignals} from './nara-crossing-signals.mjs';
import {createNaraContact} from './nara-contact.mjs';
import {buildNaraTrack} from './nara-track.mjs';
import {buildNaraLocal,placeNaraLocal} from './nara-local.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';

const NAME='JR Nara crossing · mapped approach detail';
// OSM API way/full snapshots, 2026-10-24. Heights are modeled, not surveyed.
export const JR_CROSSING_SOURCE={west:'way/24590286',east:'way/801938138',street:'way/79699849',nodes:['node/717498925','node/3338256050'],gauge:1.067,northRailStart:0};
const traces=[
 [[-218.226513,-322.548225],[-216.912885,-267.133382],[-214.495444,-206.475392],[-210.463335,-131.512846],[-207.744854,-85.760536],[-207.279610,-81.151909],[-205.628452,-64.710020],[-202.307892,-40.219732],[-197.564234,-15.339826],[-193.340554,5.321072],[-185.978761,34.442250]],
 [[-214.303873,-322.726336],[-213.546712,-306.317843],[-212.780429,-266.899611],[-211.685739,-232.735659],[-209.934234,-198.571708],[-207.744854,-157.951225],[-205.774411,-118.755633],[-204.570252,-96.859089],[-203.648887,-85.382049],[-203.238379,-80.984930],[-201.942995,-67.292632],[-199.206269,-47.255124],[-195.922198,-28.308547],[-189.682464,1.692056],[-182.457507,33.518299]],
];
const crossingXZ=[[-207.744854,-85.760536],[-203.648887,-85.382049]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=p=>Array.isArray(p)&&p.every(Number.isFinite);

export function createKeihanJrCrossingSpec(features,surfaces,inariSpec){
 const road=features?.paths?.find(p=>p.id===JR_CROSSING_SOURCE.street);
 if(!road?.points||!crossingXZ.every(q=>road.points.some(p=>Math.hypot(p[0]-q[0],p[2]-q[1])<.002))||typeof surfaces?.height!=='function'||typeof inariSpec?.track?.local!=='function')return null;
 const railFloors=crossingXZ.map(p=>surfaces.height(...p)+.015);
 if(!railFloors.every(Number.isFinite)||!Number.isFinite(inariSpec.railTop))return null;
 const south=southRailSpec(inariSpec,surfaces);
 const tracks=traces.map((trace,index)=>{
  const trackU=index===0?-inariSpec.track.trackSpacing:0,join=inariSpec.track.local(trackU,JR_CROSSING_SOURCE.northRailStart);
  if(!finite(join)||Math.hypot(join[0]-trace.at(-1)[0],join[1]-trace.at(-1)[1])>35)return null;
  const source=[...trace.map(p=>[...p]),join],crossZ=crossingXZ[index][1];
  const railHeight=z=>{
   // Keep road rails flush; use a gentle DEM-derived northern grade and the
   // already accepted station rail datum at the southern ownership seam.
   if(z>=crossZ){
    const u=clamp((z-crossZ)/67,0,1);
    return railFloors[index]+(inariSpec.railTop-railFloors[index])*u*u*(3-2*u);
   }
   const northY=surfaces.terrainHeight?.(...source[0])??surfaces.height(...source[0]);
   return railFloors[index]+(northY+.14-railFloors[index])*clamp((crossZ-z)/(crossZ-source[0][1]),0,1);
  };
  const aligned=naraRailAlignment(trace,crossingXZ[index],join,inariSpec.track.direction);
  if(!aligned)return null;
  const points=aligned.map(p=>[p[0],railHeight(p[1]),p[1]]),lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][2]-points[i-1][2]));
  const crossingIndex=points.findIndex(p=>Math.hypot(p[0]-crossingXZ[index][0],p[2]-crossingXZ[index][1])<.001);
  const crossingDistance=lengths[crossingIndex],length=lengths.at(-1);
  const at=distance=>{
   const absolute=distance+crossingDistance;
   if(absolute>length)return south.tracks[index].at(absolute-length);
   const s=clamp(absolute,0,length);let i=1,end=lengths.length-1;
   while(i<end){
    const mid=(i+end)>>>1;
    if(lengths[mid]<s)i=mid+1;
    else end=mid;
   }
   const a=points[i-1],b=points[i],span=lengths[i]-lengths[i-1],t=(s-lengths[i-1])/span;
   return {position:a.map((v,k)=>v+(b[k]-v)*t),direction:[(b[0]-a[0])/span,(b[2]-a[2])/span]};
  };
  return {sourceId:index===0?JR_CROSSING_SOURCE.west:JR_CROSSING_SOURCE.east,points,source,railHeight,length,crossingDistance,at,trackU,join};
 });
 if(tracks.some(t=>!t||t.points.some(p=>!finite(p))))return null;
 // Keep the whole formation on the recorded alignment, even before entry.
 // Four cars with three inter-car gaps. Dimensions and motion are inferred.
 const cars=4,carLength=19.5,carSpacing=20.2,length=carLength+(cars-1)*carSpacing;
 const initialFront=-100.9,endFront=225;
 if(tracks[0].crossingDistance<endFront)return null;
 // West track is platform 1, bound for Kyoto. Running distances increase
 // northwards while the mapped geometry remains ordered southwards.
 const running={at(distance){
  const {position,direction}=tracks[0].at(-distance);
  return {position,direction:[-direction[0],-direction[1]]};
 }};
 return {revision:'keihan-jr-crossing-4',source:JR_CROSSING_SOURCE,tracks,running,south,crossing:[-205.69687,(railFloors[0]+railFloors[1])/2,-85.57129],roadBounds:[-212.4,-198.7,-93.4,-77.5],gauge:1.067,train:{carLength,carSpacing,carWidth:2.8,cars,length,speed:11.2,stopFront:-19,initialFront,endFront},inferred:'Rail heights and last source-node to existing station tangent transition; train appearance, dimensions, timing and crossing equipment sizes. No timetable or surveyed claim.'};
}

function segmentEntersRect(from,to,rect){
 let lo=0,hi=1;for(const [axis,min,max]of [[0,rect[0],rect[1]],[2,rect[2],rect[3]]]){const d=to[axis]-from[axis];if(Math.abs(d)<1e-9){if(from[axis]<min||from[axis]>max)return false;continue;}const a=(min-from[axis])/d,b=(max-from[axis])/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)return false;}return true;
}
const inRect=(p,r)=>p[0]>=r[0]&&p[0]<=r[1]&&p[2]>=r[2]&&p[2]<=r[3];

// Deterministic bounded state machine, independently tested without WebGL.
// The movement guard is mandatory: proximity alone cannot protect a crossing
// after a train commits and a visitor subsequently approaches it.
export function createJrCrossingController(spec){
 const state={phase:'approach',front:spec.train.initialFront,clock:0,barrier:0,passes:0,active:false};
 const status=()=>state.phase==='warning'?'Crossing closing':state.phase==='passing'?'Train crossing':state.phase==='waiting'?'Train waiting':'Crossing open';
 const occupied=p=>inRect(p,spec.roadBounds)&&Math.abs(p[1]-spec.crossing[1]-1.7)<5;
 const canMove=(from,to)=>{
  if(!finite(from)||!finite(to))return false;
  if(!['warning','passing'].includes(state.phase)||Math.min(from[1],to[1])>spec.crossing[1]+6)return true;
  if(inRect(from,spec.roadBounds))return !inRect(to,spec.roadBounds)||Math.hypot(to[0]-spec.crossing[0],to[2]-spec.crossing[2])>Math.hypot(from[0]-spec.crossing[0],from[2]-spec.crossing[2]);
  return !segmentEntersRect(from,to,spec.roadBounds);
 };
 function step(dt,camera){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.1);const distance=Math.hypot(camera[0]-spec.crossing[0],camera[2]-spec.crossing[2]);
  state.active=distance<190||state.phase==='passing'||state.phase==='departure';
  if(state.phase==='gone'){
   state.clock+=dt;
   // Repeat for a visitor who remains at the bridge, not only after leaving
   // the whole neighborhood. Both the departing and reset formation must be
   // distant; a viewer beside either train end must never see it disappear.
   const trainDistance=front=>{const a=spec.running.at(front).position,b=spec.running.at(front-spec.train.length).position,dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((camera[0]-a[0])*dx+(camera[2]-a[2])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(camera[0]-a[0]-dx*t,camera[2]-a[2]-dz*t);};
   if((state.clock>=30||distance>190)&&trainDistance(state.front)>100&&trainDistance(spec.train.initialFront)>100){state.phase='approach';state.front=spec.train.initialFront;state.clock=0;return state;}
  }
  if(!state.active)return state;
  if(state.phase==='approach'){
   const t=spec.train,run=t.stopFront-t.initialFront,duration=12.45;
   const cruise=10.85,ramp=duration-run/cruise;
   state.clock+=dt;
   const remaining=duration-state.clock;
   if(remaining<=0){state.front=t.stopFront;state.phase='waiting';state.clock=0;}
   else if(state.clock<ramp)state.front=t.initialFront+.5*cruise*state.clock**2/ramp;
   else if(remaining<ramp)state.front=t.stopFront-.5*cruise*remaining**2/ramp;
   else state.front=t.initialFront+cruise*(state.clock-.5*ramp);
  }
  else if(state.phase==='waiting'){if(!occupied(camera)&&distance>12){state.clock+=dt;if(state.clock>=1){state.phase='warning';state.clock=0;}}else state.clock=0;}
  else if(state.phase==='warning'){
   if(occupied(camera)){state.phase='waiting';state.clock=0;}
   else{state.clock+=dt;if(state.clock>=4){state.phase='passing';state.clock=0;}}
  }else if(state.phase==='passing'){
   if(!occupied(camera)){
    state.front+=Math.min(spec.train.speed,1.21*(state.clock+.5*dt))*dt;
    state.clock+=dt;
   }
   if(state.front-spec.train.length>10){state.phase='departure';state.clock=0;state.passes++;}
  }else if(state.phase==='departure'){
   const {endFront,speed}=spec.train;
   const remaining=endFront-state.front,brake=42;
   state.front=remaining>brake?Math.min(endFront,state.front+speed*dt):
    endFront-Math.max(0,Math.sqrt(remaining)-dt*speed/(2*Math.sqrt(brake)))**2;
   if(state.front===spec.train.endFront){state.phase='gone';state.clock=0;}
  }
  const target=['warning','passing'].includes(state.phase)?1:0;state.barrier+=clamp(target-state.barrier,-dt*.45,dt*.45);
  return state;
 }
 return {state,step,canMove,get status(){return status();},blockedMessage:'Train crossing — please wait behind the barrier.'};
}

export function buildKeihanJrCrossingDetail(root,features,surfaces,colliders=[],options={}){
 const old=root.getObjectByName(NAME);if(old)return old.userData.api;
 const spec=options.spec??createKeihanJrCrossingSpec(features,surfaces,options.inariSpec);
 if(!spec)return {built:false,reason:'Mapped JR crossing or station seam unavailable'};
 const group=new THREE.Group();group.name=NAME;group.userData.dynamic=true;
 const colors={steel:'#adb6b3',dark:'#242c2b',sleeper:'#bbb9a9',cream:'#e7e7db'};
 const palette=Object.fromEntries(Object.entries(colors).map(([key,color])=>[key,new THREE.MeshStandardMaterial({color,roughness:key==='steel'?.42:.88,metalness:key==='steel'?.55:0})]));
 const detailGroups=[];
 const {stats:trackStats,profile}=buildNaraTrack(group,spec,surfaces,options.streetFinish,detailGroups);

 const devices=new THREE.Group();devices.name='JR crossing mechanisms';group.add(devices);detailGroups.push(devices);
 const pending=[];
 const {arms,lights,stats:deviceStats}=buildNaraSignals(devices,spec,surfaces,profile,pending);

 // Pale control cabinets visible beside the east/south crossing in the
 // supplied walk video at 1:04. Dimensions and placement are inferred;
 // retain the mapped road envelope and train clearance unchanged.
 const cabinets=new THREE.Group();cabinets.name='JR crossing control cabinets';group.add(cabinets);detailGroups.push(cabinets);
 const cabinetParts=staticParts(cabinets);
 for(const [x,z,w,h,d]of [[-198.3,-74.8,1.25,1.75,.62],[-196.95,-74.8,.54,.78,.42]]){
  const samplePoints=[[x,z],...[-1,1].flatMap(a=>[-1,1].map(b=>[x+a*(w/2+.08),z+b*(d/2+.08)]))],supports=samplePoints.map(([px,pz])=>surfaces.height(px,pz)),ground=samplePoints.map(([px,pz])=>surfaces.terrainHeight?.(px,pz)??surfaces.height(px,pz)),bottom=Math.min(...supports,...ground)-.12,base=Math.max(...supports,...ground)+.13;
  cabinetParts.box(w+.16,base-bottom,d+.16,x,(bottom+base)/2,z,palette.sleeper);
  cabinetParts.box(w,h,d,x,base+h/2,z,palette.cream);
  cabinetParts.box(w+.06,.055,d+.06,x,base+h+.0275,z,palette.steel);
  const front=z-d/2-.012;
  cabinetParts.box(w-.09,h-.12,.025,x,base+h/2,front,palette.steel);
  cabinetParts.box(w-.13,h-.16,.016,x,base+h/2,front-.021,palette.cream);
  for(const y of [base+h*.22,base+h*.78])cabinetParts.box(.035,.10,.035,x-w/2+.06,y,front-.028,palette.steel);
  cabinetParts.box(.033,.12,.05,x+w/2-.14,base+h*.53,front-.034,palette.dark);
  for(let i=0;i<5;i++)cabinetParts.box(w*.43,.018,.012,x,base+.18+i*.045,front-.033,palette.dark);
 }
 const cabinetStats=cabinetParts.flush();deviceStats.batches+=cabinetStats.batches;deviceStats.triangles+=cabinetStats.triangles;
 cabinets.userData.reference='User walk video K0UC5GkHbaU at 1:04; cabinet forms observed, positions/dimensions inferred.';

 const trainGroup=new THREE.Group();trainGroup.name='JR Nara passing local · series 205-1000';trainGroup.userData.dynamic=true;group.add(trainGroup);
 const {cars,stats:trainStats}=buildNaraLocal(trainGroup,spec);
 const contact=createNaraContact(group,spec,profile);
 const controller=createJrCrossingController(spec);let lastTime=null,initialized=false,lastFront=null;
 function update(camera,time){
  const position=camera.position?[camera.position.x,camera.position.y,camera.position.z]:camera,dt=lastTime===null?0:Math.max(0,time-lastTime);lastTime=time;
  controller.step(dt,position);const s=controller.state;
  if(initialized&&!s.active&&lastFront===s.front)return controller.status;
  const speed=lastFront!==null&&dt>0?clamp((s.front-lastFront)/dt,0,spec.train.speed):0;
  if(lastFront!==s.front)placeNaraLocal(cars,spec,s.front);
  contact.update(cars,s.front,position);
  initialized=true;lastFront=s.front;
  const angle=Math.PI*.5*s.barrier**2*(3-2*s.barrier);
  for(const arm of arms)arm.group.rotation.x=arm.sign*angle;
  const warning=['warning','passing'].includes(s.phase);for(const lens of lights)lens.material.emissiveIntensity=warning&&Math.floor(time*2)%2===(lens.side===1?1:0)?1.8:0;
  group.userData.crossingState={phase:s.phase,front:s.front,barrier:s.barrier,passes:s.passes,speed};
  return controller.status;
 }
 const api={built:true,group,trainGroup,detailGroups,update,canMove:controller.canMove,controller,spec,get status(){return controller.status;},blockedMessage:controller.blockedMessage,stats:{tracks:trackStats,devices:deviceStats,train:trainStats,contact:{batches:1,triangles:contact.triangles},cars:cars.length,colliders:pending.length,lightsAdded:0},provenance:'Mapped OSM rail24590286/801938138, existing road crossing nodes and JR station seam; interpreted four-car series 205-1000 local and crossing fittings.'};
 group.userData.stats=api.stats;Object.defineProperty(group.userData,'api',{value:api,enumerable:false});root.add(group);colliders.push(...pending);update([0,40,0],0);return api;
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

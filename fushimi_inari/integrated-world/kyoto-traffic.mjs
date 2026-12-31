import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {deckElevation} from './kyoto-central.mjs';
import {taxi,cityBus} from './kyoto-karasuma.mjs';
import {roadGlow} from './kyoto-road-glow.mjs';
import {roadLanes,lanePoint} from './kyoto-traffic-paths.mjs';
import {lampState} from './kyoto-traffic-lights.mjs';

const bus=2,van=1;
const half=[2.31,1.86,5.33];
const cruise=7.4,brake=3.1;

export function populateLane(lane){
 const count=Math.max(2,Math.round(lane.length/103)),space=lane.length/count;
 const cars=[];
 for(let i=0;i<count;i++){
  // The two Karasuma turns and the covered eastbound taxi lane have
  // tighter clearances. Keep full-height buses on the wider approaches.
  const coach=lane.id!==0&&lane.id!==2&&lane.id!==3&&(i+lane.id)%5===1;
  const kind=coach?bus:(i+lane.id)%3===0?van:0;
  const car={kind,half:half[kind],speed:cruise,s:space*(i+.42+.23*Math.sin(i*53+lane.id*7))};
  for(const stop of lane.stops){
   if(stop.main||car.s<stop.s-18||car.s>stop.s+35)continue;
   car.s=stop.s-car.half-1.4;car.speed=0;
  }
  cars.push(lanePoint(lane,car.s,car));
 }
 return {lane,cars,ahead:{}};
}

// All distances in metres, time in seconds. The walker always has priority.
// Limit a follower by both the gap and the stopping distance of the leader.
export function advanceLane(fleet,dt,time,eye){
 const {lane,cars,ahead}=fleet;
 let leader=cars[0];
 for(let i=cars.length-1;i>=0;i--){
  const car=cars[i],s=car.s,speed=car.speed;
  let gap=leader.s-s+(leader.s<s?lane.length:0)-leader.half-car.half-2.4+leader.speed**2/(2*brake);
  for(const stop of lane.stops){
   const distance=stop.s-s-car.half-.83;
   if(distance<-.83||distance>26)continue;
   const aspect=lampState(time,stop.main);
   if(aspect===2||aspect===1&&speed*speed<=2*brake*(distance+.002))gap=Math.min(gap,distance);
  }
  const dx=eye.x-car.x,dz=eye.z-car.z;
  if(dx*dx+dz*dz<32*32&&Math.abs(eye.y-(car.y??eye.y)-1.7)<2.6){
   // Check the actual curve at the viewer, including the two left turns.
   const reach=Math.hypot(dx,dz);
   lanePoint(lane,s+reach,ahead);
   if((ahead.x-eye.x)**2+(ahead.z-eye.z)**2<(car.kind===bus?2.68:2.23)**2){
    gap=Math.min(gap,reach-car.half-2.25);
   }
  }
  const target=Math.min(cruise,Math.max(0,Math.sqrt(2*brake*Math.max(0,gap))-brake*dt));
  car.speed=Math.min(speed+dt*1.72,target);
  const delta=Math.min(Math.max(0,gap),.5*(speed+car.speed)*dt);
  car.s=(s+delta)%lane.length;
  if(delta)lanePoint(lane,car.s,car);
  leader=car;
 }
}

function batch(kind,material,count,scene){
 const p=railParts(cityUV);
 if(kind===bus)cityBus(p,0,0,0);
 else taxi(p,0,0,0,1,kind===van);
 const name=['taxicabs','city vans','local buses'][kind];
 const {geometry}=p.flush(new THREE.Group(),material,name);
 const mesh=new THREE.InstancedMesh(geometry,material,count);
 mesh.count=0;mesh.name='Kyoto · '+name;
 mesh.frustumCulled=false;mesh.receiveShadow=true;
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 scene.add(mesh);
 return mesh;
}

export function streetTraffic(scene,source,ground,paint,streetHeight){
 const fleets=roadLanes(source.paths,source.traffic).map(populateLane);
 const total=fleets.reduce((a,b)=>a+b.cars.length,0);
 const batches=[],nose={},tail={},transform=new THREE.Object3D();
 const view=new THREE.Vector3(),rotation=transform.rotation;
 let last,glow,intensity=0,wet=0;
 function h({x,z}){
  if(streetHeight)return streetHeight(x,z);
  const bridge=deckElevation(x,z);
  return bridge===undefined?ground(x,z)+.069:bridge-.043;
 }
 function draw(car,lane,d2){
  const {kind,x,z,s}=car;
  const reach=kind===bus?3.1:1.41;
  lanePoint(lane,s-reach,tail);lanePoint(lane,s+reach,nose);
  const a=h(tail),b=h(nose);
  car.y=(a+b)*.5;
  const mesh=batches[kind]??=batch(kind,paint.material,total,scene);
  transform.position.set(x,car.y,z);
  rotation.set(0,Math.atan2(tail.z-nose.z,nose.x-tail.x),Math.atan2(b-a,reach*2),'YXZ');
  transform.updateMatrix();
  mesh.setMatrixAt(mesh.count++,transform.matrix);
  if(intensity>0&&d2<64*64){
   glow??=roadGlow(scene,total,h);
   glow.add(car,rotation.y,(b-a)/(reach*2),d2,intensity,wet);
  }
 }
 return {
  setLight(lamps,rain=0){
   wet=THREE.MathUtils.clamp(+rain||0,0,1);
   intensity=THREE.MathUtils.smoothstep(lamps+wet*.24,.19,.86);
  },
  update(camera,time,options={},high=false){
   const eye=camera.position;
   const held=options.blocked||options.reducedMotion;
   const dt=held||last===undefined?0:Math.max(0,Math.min(.10,time-last));
   last=held?undefined:time;
   const reach=high?164:122;
   if(camera.quaternion)view.set(0,0,-1).applyQuaternion(camera.quaternion);
   for(const mesh of batches)if(mesh)mesh.count=0;
   glow?.begin();
   if(dt)paint.signals.advance(dt,time);
   for(const fleet of fleets){
    if(dt)advanceLane(fleet,dt,paint.signals.clock,eye);
    for(const car of fleet.cars){
     const dx=car.x-eye.x,dz=car.z-eye.z,d=dx*dx+dz*dz;
     if(d>reach*reach||dx*view.x+dz*view.z< -9)continue;
     draw(car,fleet.lane,d);
    }
   }
   glow?.end();
   for(const mesh of batches)if(mesh){
    mesh.visible=mesh.count>0;
    if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
   }
  },
  dispose(){
   for(const mesh of batches)if(mesh){
    mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose();
   }
   glow?.dispose();glow=null;
   batches.length=0;
  }
 };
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

import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {kintetsuLine,kintetsuTimetable,pitch,wires} from './kyoto-kintetsu-line.mjs';
import {kintetsuCar,kintetsuUV} from './kyoto-kintetsu-stock.mjs';

// One Kyoto-bound local, from the Kujō crossing to Tōji-michi. The
// street owns all textures and lighting. Only the rigid bodies move.
export function drawKintetsu(group,surface,paint,rail,loaded){
 const line=kintetsuLine(rail,surface.ground);
 if(!line)return;
 const root=new THREE.Group(),schedule=kintetsuTimetable(line);
 root.name='Kintetsu · Kyoto local';root.visible=false;group.add(root);
 const cars=[],resources=[],pose={},first={},last={},centre={};
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function build(){
  for(const cab of [1,0,0,-1]){
   let mesh;
   if(!cab&&cars.length===2){
    mesh=cars[1].clone();root.add(mesh);
   }else{
    const p=railParts(kintetsuUV);
    kintetsuCar(p,cab);
    mesh=p.flush(root,paint.interior??paint.material,'Kintetsu');
    resources.push(mesh.geometry);
   }
   mesh.name='Kintetsu · car '+(cars.length+1);
   mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
   cars.push(mesh);
  }
 }
 const wireRuns=[[-1550,-1806],[-1550,-1294],[-1294,-1088]]
  .map(([from,to])=>({from,to,z:(from+to)*.5}));
 function overhead(x,z){
  for(const run of wireRuns){
   const range=Math.abs(run.z-z)-Math.abs(run.to-run.from)*.5;
   const active=range<138&&Math.abs(x+1830)<151&&(!loaded||loaded(-1830,run.z));
   if(active&&!run.mesh){
    const p=railParts(kintetsuUV);
    if(run.from===-1550&&run.to===-1294){
     wires(p,rail,surface.ground,-1542,-1550);
     wires(p,rail,surface.ground,-1346.19,-1294);
    }else wires(p,rail,surface.ground,run.from,run.to);
    run.mesh=p.flush(group,paint.material,'Kintetsu · catenary');
    run.mesh.castShadow=run.mesh.receiveShadow=run.mesh.matrixAutoUpdate=false;
    resources.push(run.mesh.geometry);
   }
   if(run.mesh)run.mesh.visible=active;
  }
 }
 let elapsed,prev,placed;
 function show(s,x,z){
  line.point(s,centre);
  // The closest possible wrap is always beyond the drawing radius.
  // Keep both ends of the consist above already loaded rail spans.
  const edge=Math.min(z+1898,-1094-z);
  const radius=Math.min(root.visible?168:156,edge-4);
  if(radius<=0||(x-centre.x)**2+(z-centre.z)**2>=radius*radius)return false;
  if(loaded){
   line.point(s+41.56,first);line.point(s-41.56,last);
   if(!loaded(first.x,first.z)||!loaded(last.x,last.z))return false;
  }
  if(!cars.length)build();
  if(s===placed)return true;
  placed=s;
  for(let i=0;i<4;i++){
   const car=cars[i];
   line.pose(s+(1.5-i)*pitch,pose);
   car.position.set(pose.x,pose.y,pose.z);
   car.rotation.set(0,pose.yaw,pose.grade,'YXZ');
   car.updateMatrix();
  }
  return true;
 }
 return {
  update(camera,time=0,options={}){
   if(!root.parent)return;
   const {x,z}=camera.position;
   overhead(x,z);
   if(Math.abs(x+1830)>168||z< -1788||z> -1192){
    root.visible=false;prev=undefined;return;
   }
   if(options.reducedMotion||reduced?.matches){
    prev=undefined;
    root.visible=show(line.stop,x,z);
    return;
   }
   // Enter from Kujō to see the arrival or from Tōji-michi to catch
   // the departure. Once started, the schedule is camera independent.
   elapsed??=z< -1538?schedule.depart+17.9:schedule.arrive-16.51;
   if(!options.blocked&&prev!==undefined){
    elapsed=(elapsed+Math.max(0,Math.min(.2,time-prev)))%schedule.duration;
   }
   prev=options.blocked?undefined:time;
   root.visible=show(schedule.centre(elapsed),x,z);
  },
  dispose(){
   if(!root.parent)return;
   root.removeFromParent();root.clear();cars.length=0;
   for(const run of wireRuns)run.mesh?.removeFromParent();
   for(const geometry of resources)geometry.dispose();
   resources.length=0;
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

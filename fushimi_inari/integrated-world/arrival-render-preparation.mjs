import {createTrainArrivalSequence} from './train-arrival-sequence.mjs';

// Use the production renderer under the loading sheet; never advance the real
// arrival timeline or start audio while compiling/uploading its visible poses.
export async function prepareTrainArrival({station,camera,prepareView,compile,render,settle,prepareAppearance=()=>{}}){
 if(!station?.built)return false;
 const position=camera.position.clone(),quaternion=camera.quaternion.clone();
 const first=createTrainArrivalSequence(station.spec.arrival).start();
 const poses=[{pose:first.pose,offset:first.trainOffset,doors:0},
  {pose:station.spec.arrival.interiorPose,offset:[0,0,0],doors:1},
  {pose:station.spec.arrival.platformPose,offset:[0,0,0],doors:1}];
 try{
  // Bake the static station probe with the train at its stop, not in transit.
  station.setTrainOffset([0,0,0]);station.setDoorOpen(0);
  camera.position.set(...station.spec.arrival.interiorPose.position);
  camera.lookAt(...station.spec.arrival.interiorPose.target);
  await prepareView();await prepareAppearance();
  for(let i=0;i<poses.length;i++){
   const {pose,offset,doors}=poses[i];
   station.setTrainOffset(offset);station.setDoorOpen(doors);
   camera.position.set(...pose.position);camera.lookAt(...pose.target);
   await prepareView();
   await compile();await render();await settle();
  }
  return true;
 }finally{
  station.setTrainOffset([0,0,0]);station.setDoorOpen(0);
  camera.position.copy(position);camera.quaternion.copy(quaternion);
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

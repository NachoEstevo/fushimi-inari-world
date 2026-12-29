import * as THREE from 'three';
import {GOLDEN_ATMOSPHERE} from './atmosphere-profile.mjs';
import {panoramaVisible} from './panorama-policy.mjs';
import {LIGHT_PRESETS} from './route-lighting-nodes.mjs';
import {rainLight} from './rain-light.mjs';

export const VIEW_DISTANCES=Object.freeze({balanced:150,high:200,ultra:200});
export const OUTLOOK_DISTANCES=Object.freeze({balanced:150,high:200,ultra:200});
export const HORIZON_COLORS=Object.freeze({day:'#d7e6e7',gold:GOLDEN_ATMOSPHERE.horizon,night:'#34465c'});
// Tunable: share of the time-of-day sun hue mixed into the authored horizon.
// The mix keeps the horizon's linear luminance, so night haze stays as readable.
export const FOG_SUN_TINT=Object.freeze({day:.22,gold:.3,night:.12});

const luminance=color=>.2126*color.r+.7152*color.g+.0722*color.b;
// Sun-tinted haze in linear light. The natural sky paints this same colour at
// its horizon, so fully fogged silhouettes still meet the dome without a seam.
export function hazeColor(mode,target=new THREE.Color()){
 const key=Object.hasOwn(HORIZON_COLORS,mode)?mode:'day';
 const horizon=target.set(HORIZON_COLORS[key]),sun=new THREE.Color(LIGHT_PRESETS[key].color);
 return horizon.lerp(sun.multiplyScalar(luminance(horizon)/Math.max(1e-6,luminance(sun))),FOG_SUN_TINT[key]);
}
export const HAZE_COLORS=Object.freeze(Object.fromEntries(Object.keys(HORIZON_COLORS).map(mode=>[mode,'#'+hazeColor(mode).getHexString()])));

// Render distance is independent of world construction and walking support.
export function createViewingDistance({scene,camera,debugCamera=false,quality='balanced',timeOfDay='day'}){
 let outlook=false,currentFar=null,rain=0;
 function setRain(value){
  rain=value;
  scene.fog.color.set(HAZE_COLORS[timeOfDay]).lerp(rainLight(timeOfDay).horizon,rain);
  scene.fog.near=camera.far*(.65-.28*rain);
 }
 function apply(){
  const far=currentFar??(debugCamera?12000:VIEW_DISTANCES[quality]);
  camera.far=far;camera.updateProjectionMatrix();
  if(!scene.fog?.isFog)scene.fog=new THREE.Fog(HAZE_COLORS[timeOfDay],far*.65,far*.95);
  else scene.fog.far=far*.95;
  setRain(rain);
 }
 function setQuality(value){quality=Object.hasOwn(VIEW_DISTANCES,value)?value:'balanced';currentFar=debugCamera?12000:(outlook?OUTLOOK_DISTANCES:VIEW_DISTANCES)[quality];apply();}
 function setTimeOfDay(value){timeOfDay=Object.hasOwn(HORIZON_COLORS,value)?value:'day';apply();}
 quality=Object.hasOwn(VIEW_DISTANCES,quality)?quality:'balanced';
 timeOfDay=Object.hasOwn(HORIZON_COLORS,timeOfDay)?timeOfDay:'day';apply();
 return {setQuality,setTimeOfDay,setRain,update(position,dt){
  if(debugCamera)return;
  outlook=panoramaVisible(position,outlook);
  // Keep the spire visible from the plaza. Both distances stay inside
  // the 215 / 265 m ring of streamed city blocks.
  const plaza=position.x< -985&&position.x> -1470&&position.z< -2040&&position.z> -2450;
  const target=plaza?(quality==='balanced'?203:248):(outlook?OUTLOOK_DISTANCES:VIEW_DISTANCES)[quality];
  const previous=currentFar??camera.far;
  if(Math.abs(target-previous)<.5){if(previous!==target){currentFar=target;apply();}return;}
  // The same hysteresis as the city panorama prevents boundary flicker. Fog
  // and clipping move together rather than cutting the distant scene abruptly.
  currentFar=previous+(target-previous)*(1-Math.exp(-Math.max(0,dt)*2));apply();
 },get stats(){return {quality,timeOfDay,outlook,far:camera.far,fogNear:scene.fog.near,fogFar:scene.fog.far,fogColor:scene.fog.color.getHexString(),debugCamera};}};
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

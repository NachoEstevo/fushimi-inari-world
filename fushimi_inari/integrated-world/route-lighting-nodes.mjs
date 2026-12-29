import {seatRouteMarkers} from './route-marker-sites.mjs';
import * as THREE from 'three';
import {routeLanternFrame} from './route-lantern.mjs';
import {createRouteLightPool} from './route-light-pool.mjs';
import {SUN_DIRECTIONS,GOLDEN_ATMOSPHERE} from './atmosphere-profile.mjs';
import {float,vec3,uv,exp,smoothstep,uniform,instancedBufferAttribute,positionView,screenDPR} from 'three/tsl';

// Exposure is calibrated for the Neutral (Khronos PBR) output transform set by
// render-quality-nodes.mjs, which is ~1.4x darker in mid-tones than ACES at the
// same exposure but keeps vermilion hue/saturation and paving texture contrast.
// Day keeps the outgoing energy of the original preset on open ground, with
// more of it in the sun and less in the sky, so shade reads as shade. horizon
// is the broad glow on the sun's side (SkyFillLight), relative to fill.
// penumbra is the shadow filter radius in atlas texels. shelter is the colour of
// the light left under a roof, and lamps the level of the lamp field. By day
// that field only holds staffed counters (viewer.mjs).
export const LIGHT_PRESETS={
 day:{sun:2.55,color:0xffeed2,sky:0xcce4ff,ground:0x806b52,fill:1.16,horizon:{color:0xfff0d8,strength:.2},shelter:0xf6e2c8,lamps:1.7,penumbra:1.1,exposure:1,offset:SUN_DIRECTIONS.day,glow:0,power:0},
 gold:{sun:2.5,color:GOLDEN_ATMOSPHERE.light,sky:GOLDEN_ATMOSPHERE.sky,ground:GOLDEN_ATMOSPHERE.ground,fill:.84,horizon:{color:0xffa873,strength:1.2},shelter:0xe2b49c,lamps:.75,penumbra:1.9,exposure:1.15,offset:SUN_DIRECTIONS.gold,glow:.55,power:5},
 night:{sun:.52,color:0xa9c1f2,sky:0x91a8cc,ground:0x484963,fill:.68,horizon:{color:0x91a8cc,strength:0},shelter:0x7f8fb4,lamps:2.3,penumbra:1.9,exposure:1.45,offset:SUN_DIRECTIONS.night,glow:1,power:16}
};

// Interpretive low path lights. Grounded outside the paved trail; not a survey
// of installed shrine fixtures. Three nearby, shadow-free lights bound GPU cost.
export function routeLightPositions(route,ground,spacing=28){
 const result=[];let accumulated=0;
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  if(length<1e-6)continue;
  accumulated+=length;if(accumulated<spacing)continue;accumulated%=spacing;
  const x=b[0]-dz/length*2.6,z=b[2]+dx/length*2.6,y=ground(x,z);
  if(Number.isFinite(y)&&Math.abs(y-b[1])<1.2&&result.every(p=>Math.hypot(x-p[0],z-p[2])>12))result.push([x,y,z]);
 }
 return result;
}

// Preserve source ordering on ties, using the caller's fixed three-light slots.
export function selectNearestRouteEmitters(emitters,position,nearest,distances){
 nearest.fill(-1);distances.fill(Infinity);
 for(let i=0;i<emitters.length;i++){
  const p=emitters[i],d=(p[0]-position.x)**2+(p[1]-position.y)**2+(p[2]-position.z)**2;
  for(let j=0;j<3;j++)if(nearest[j]<0||d<distances[j]){
   for(let k=2;k>j;k--){nearest[k]=nearest[k-1];distances[k]=distances[k-1];}
   nearest[j]=i;distances[j]=d;break;
  }
 }
 return nearest;
}

export function installRouteLighting(scene,route,ground,{extraRoutes=[],existingLights=[],extraEmitters=[],bollardEmitters=[],hangingEmitters=[],lanternMaterial=null}={}){
 const positions=routeLightPositions(route,ground);
 const standing=extraEmitters.concat(bollardEmitters);
 for(const extra of extraRoutes)for(const p of routeLightPositions(extra,ground,20))if(positions.every(q=>Math.hypot(p[0]-q[0],p[2]-q[2])>12))positions.push(p);
 // A mapped or modelled standing lamp takes precedence over an estimated
 // low trail marker. Filter after sampling so distant positions stay put.
 for(let i=positions.length-1;i>=0;i--){
  const [x,y,z]=positions[i];
  if(standing.some(p=>Math.hypot(p[0]-x,p[2]-z)<5.25&&Math.abs(p[1]-y)<4.5))positions.splice(i,1);
 }
 seatRouteMarkers(positions,ground);
 const emitters=[...positions.map(([x,y,z])=>[x,y+.9,z]),...standing];
 for(const light of existingLights){const p=light.getWorldPosition(new THREE.Vector3());emitters.push(p.toArray());light.visible=false;light.intensity=0;}
 // Small paper lamps sit only a few centimetres from the painted timber.
 // Use a much lower output than the markers out on the open trail.
 const hangingStart=emitters.length;
 emitters.push(...hangingEmitters);
 const gains=new Float64Array(emitters.length).fill(1);
 gains.fill(.095,hangingStart);
 // Narrow approach luminaires sit less than a metre above the stone.
 const firstColumn=positions.length+extraEmitters.length;
 gains.fill(.24,firstColumn,firstColumn+bollardEmitters.length);
 const group=new THREE.Group();group.name='Interpretive trail light markers';scene.add(group);
 const posts=new THREE.InstancedMesh(routeLanternFrame(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72}),positions.length);
 const glowMaterial=new THREE.MeshBasicMaterial({color:0xffca80,toneMapped:false});
 const heads=new THREE.InstancedMesh(new THREE.BoxGeometry(.145,.17,.145),glowMaterial,positions.length),matrix=new THREE.Matrix4();
 positions.forEach(([x,y,z],i)=>{posts.setMatrixAt(i,matrix.makeTranslation(x,y,z));heads.setMatrixAt(i,matrix.makeTranslation(x,y+.77,z));});
 group.add(posts,heads);
 const strength=uniform(0),radius=uv().sub(.5).length();
 const haloMaterial=new THREE.PointsNodeMaterial({transparent:true,depthWrite:false,
  blending:THREE.AdditiveBlending,toneMapped:false,sizeAttenuation:false,alphaToCoverage:false});
 haloMaterial.positionNode=instancedBufferAttribute(new THREE.InstancedBufferAttribute(
  new Float32Array(positions.flatMap(([x,y,z])=>[x,y+.77,z])),3));
 haloMaterial.sizeNode=float(180).div(positionView.z.negate().max(1)).clamp(4,18).div(screenDPR);
 haloMaterial.colorNode=vec3(1,.65,.28);
 haloMaterial.opacityNode=exp(radius.mul(radius).mul(-24))
  .mul(float(1).sub(smoothstep(.35,.5,radius))).mul(strength);
 const halos=new THREE.Sprite(haloMaterial);halos.count=positions.length;
 halos.frustumCulled=false;group.add(halos);
 const lights=Array.from({length:3},()=>{const light=new THREE.PointLight(0xffbc72,0,11,2);scene.add(light);return light;});
 const nearest=new Int32Array(3),distances=new Float64Array(3);
 const pool=createRouteLightPool(lights,emitters,gains);
 let preset=LIGHT_PRESETS.day,elapsed=1;
 function setMode(mode){
  preset=LIGHT_PRESETS[mode]??LIGHT_PRESETS.day;
  if(lanternMaterial)lanternMaterial.emissiveIntensity=.035+1.95*preset.glow;
  glowMaterial.color.set(preset.glow?0xffca80:0xb9b6a1);
  strength.value=preset.glow;halos.visible=preset.glow>0;
  pool.reset();elapsed=1;
 }
 function update(camera,dt){
  if(!preset.power)return;
  elapsed+=dt;
  if(elapsed>=.25){
   elapsed=0;
   selectNearestRouteEmitters(emitters,camera.position,nearest,distances);
   pool.assign(camera.position,nearest,distances,preset.power);
  }
  pool.fade(dt,preset.power);
 }
 // Steady light for the lamps beyond the three moving slots. Paper lanterns and
 // low columns keep a share of a trail lamp, as they do in the pool above.
 const lamps=emitters.map((position,i)=>({position,gain:i>=hangingStart?.5:gains[i]<1?.4:.85}));
 return {positions,lamps,stats:{markers:positions.length,draws:3,dynamicLights:3,shadows:0},setMode,update};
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

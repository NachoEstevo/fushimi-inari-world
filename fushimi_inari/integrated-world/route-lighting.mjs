import {seatRouteMarkers} from './route-marker-sites.mjs';
import * as THREE from 'three';

export const LIGHT_PRESETS={
 day:{sun:2.15,color:0xfff0db,sky:0xddeeff,ground:0x73755d,fill:1.55,exposure:1.02,offset:[-45,65,35],glow:0,power:0},
 gold:{sun:2.5,color:0xffa45c,sky:0xe1c4af,ground:0x68544b,fill:1.12,exposure:1.04,offset:[-65,28,35],glow:.55,power:5},
 night:{sun:.34,color:0x9db7ef,sky:0x9aaaca,ground:0x465068,fill:.84,exposure:1.15,offset:[-45,65,35],glow:1,power:16}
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

export function installRouteLighting(scene,route,ground,{extraRoutes=[],existingLights=[],extraEmitters=[]}={}){
 const positions=routeLightPositions(route,ground);
 for(const extra of extraRoutes)for(const p of routeLightPositions(extra,ground,20))if(positions.every(q=>Math.hypot(p[0]-q[0],p[2]-q[2])>12))positions.push(p);
 seatRouteMarkers(positions,ground);
 const emitters=[...positions.map(([x,y,z])=>[x,y+.9,z]),...extraEmitters];
 for(const light of existingLights){const p=light.getWorldPosition(new THREE.Vector3());emitters.push(p.toArray());light.visible=false;light.intensity=0;}
 const group=new THREE.Group();group.name='Interpretive trail light markers';scene.add(group);
 const posts=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.82,.13),new THREE.MeshStandardMaterial({color:0x353c36,roughness:.85}),positions.length);
 const glowMaterial=new THREE.MeshBasicMaterial({color:0xffca80,toneMapped:false});
 const heads=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.18,.16),glowMaterial,positions.length),matrix=new THREE.Matrix4();
 positions.forEach(([x,y,z],i)=>{posts.setMatrixAt(i,matrix.makeTranslation(x,y+.29,z));heads.setMatrixAt(i,matrix.makeTranslation(x,y+.77,z));});
 group.add(posts,heads);
 const halos=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(positions.flatMap(([x,y,z])=>[x,y+.77,z]),3)),new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{strength:{value:0}},
  vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(180./max(1.,-p.z),4.,18.);}',
  fragmentShader:'uniform float strength;void main(){float r=length(gl_PointCoord-.5);float a=exp(-r*r*24.)*(1.-smoothstep(.35,.5,r));gl_FragColor=vec4(1.,.65,.28,a*strength);}'
 }));group.add(halos);
 const lights=Array.from({length:3},()=>{const light=new THREE.PointLight(0xffbc72,0,11,2);scene.add(light);return light;});
 let preset=LIGHT_PRESETS.day,elapsed=1;
 return {positions,stats:{markers:positions.length,draws:3,dynamicLights:3,shadows:0},setMode(mode){preset=LIGHT_PRESETS[mode]??LIGHT_PRESETS.day;glowMaterial.color.set(preset.glow?0xffca80:0xb9b6a1);halos.material.uniforms.strength.value=preset.glow;halos.visible=preset.glow>0;for(const light of lights)light.intensity=0;elapsed=1;},update(camera,dt){
  if(!preset.power)return;elapsed+=dt;if(elapsed<.25)return;elapsed=0;
  const nearest=emitters.map(p=>({p,d:(p[0]-camera.position.x)**2+(p[1]-camera.position.y)**2+(p[2]-camera.position.z)**2})).sort((a,b)=>a.d-b.d);
  lights.forEach((light,i)=>{const entry=nearest[i];light.intensity=entry?preset.power*Math.max(0,Math.min(1,(625-entry.d)/225)):0;if(entry)light.position.fromArray(entry.p);});
 }};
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

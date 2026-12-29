import {basinCeiling} from './temizuya-textures.mjs';
import * as THREE from 'three';

const palettes={pond:{day:'#5a8171',gold:'#75846c',night:'#39555a'},lake:{day:'#4e7e87',gold:'#708b8d',night:'#314a58'},shinike:{day:'#4c563f',gold:'#67694b',night:'#383e34'}};

// One material per desired kind, shared by all its water meshes. Standard
// lighting/shadows remain authoritative; ripples never move vertices or levels.
export function createWaterAppearance({kind='pond'}={}){
 if(!palettes[kind])throw new RangeError('Water kind must be pond, lake or shinike');
 const shinike=kind==='shinike';
 // Low roughness retains wooded reflection detail in the cached environment;
 // gentle normal variation breaks its edges without a frosted surface.
 const roughnessForMode=mode=>shinike?(mode==='night'?.17:mode==='gold'?.13:.14):mode==='night'?.34:kind==='pond'?.28:.24;
 // Water's dielectric Fresnel response is set by IOR, rather than metallic
 // tint. Static scene environment ownership/capture stays with the caller.
 const Material=shinike?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial;
 const material=new Material({color:palettes[kind].day,roughness:roughnessForMode('day'),metalness:shinike?0:.08,emissive:0x000000,side:THREE.DoubleSide,...(shinike?{ior:1.333,specularIntensity:1,clearcoat:0,transmission:0,opacity:.62,transparent:true,depthWrite:false,forceSinglePass:true}: {})});
 const uniforms={uWaTime:{value:0},uWaStrength:{value:1},uWaWaveA:{value:new THREE.Vector4(...(shinike?[1.25,3.14,.014,.65]:kind==='pond'?[2.7,1.9,.008,.65]:[1.05,.73,.021,.48]))},uWaWaveB:{value:new THREE.Vector4(...(shinike?[3.66,-1.52,.009,-.43]:kind==='pond'?[-1.5,3.1,.005,-.43]:[-.61,1.31,.012,-.31]))}};
 let mode='day';
 material.userData.waterAppearance={kind,uniforms,get mode(){return mode;},update(seconds){if(!Number.isFinite(seconds)||seconds<0)throw new RangeError('Water time must be finite nonnegative elapsed seconds');uniforms.uWaTime.value=seconds;},setMode(value){if(!palettes[kind][value])throw new RangeError('Water mode must be day, gold or night');mode=value;material.color.set(palettes[kind][value]);material.roughness=roughnessForMode(value);uniforms.uWaStrength.value=value==='night'?.78:1;}};
 material.customProgramCacheKey=()=> 'water-appearance-r100-pond-optics-v5';
 material.onBeforeCompile=shader=>{
  if(!shader.vertexShader.includes('#include <project_vertex>')||!shader.fragmentShader.includes('#include <normal_fragment_maps>')||!shader.fragmentShader.includes('#include <color_fragment>'))throw Error('Water appearance requires Three r164 standard shader hooks');
  if(shinike&&(!shader.fragmentShader.includes('#include <roughnessmap_fragment>')||!shader.fragmentShader.includes('#include <opaque_fragment>')))throw Error('Shin-ike optics requires Three r164 physical shader hooks');
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='varying vec2 vWaWorldXZ;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 waWorldPosition = vec4( transformed, 1.0 );
   #ifdef USE_BATCHING
    waWorldPosition = batchingMatrix * waWorldPosition;
   #endif
   #ifdef USE_INSTANCING
    waWorldPosition = instanceMatrix * waWorldPosition;
   #endif
   vWaWorldXZ = ( modelMatrix * waWorldPosition ).xz;`);
  shader.fragmentShader=`varying vec2 vWaWorldXZ;
   uniform float uWaTime;
   uniform float uWaStrength;
   uniform vec4 uWaWaveA;
   uniform vec4 uWaWaveB;
  `+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Cross-axis phase modulation bends wavefronts into irregular patches.
   // Gradients include the chain rule so highlights follow the same surface.
   float waWarpA = dot( vWaWorldXZ, vec2( -0.41, 0.67 ) ) - uWaTime * 0.11;
   float waWarpB = dot( vWaWorldXZ, vec2( 0.73, 0.29 ) ) + uWaTime * 0.14;
   float waPhaseA = dot( vWaWorldXZ, uWaWaveA.xy ) + uWaTime * uWaWaveA.w + 1.7 * sin( waWarpA );
   float waPhaseB = dot( vWaWorldXZ, uWaWaveB.xy ) + uWaTime * uWaWaveB.w + 1.4 * sin( waWarpB );
   // Unequal wavelengths and headings break up the crossed-wave lattice.
   // Slow broad ripples and finer capillary detail drift independently.
   float waPhaseC = dot( vWaWorldXZ, vec2( 0.53, -0.37 ) ) + uWaTime * 0.19;
   float waPhaseD = dot( vWaWorldXZ, vec2( 5.13, 2.41 ) ) - uWaTime * 0.83;
   float waBroadTone = sin( dot( vWaWorldXZ, vec2( 0.17, 0.11 ) ) );
   diffuseColor.rgb *= 0.97 + 0.035 * waBroadTone + 0.006 * sin( waPhaseC );`);
  if(shinike){
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    // Two broad, non-aligned scales subtly vary gloss without adding
    // normal texture allocations or another reflection render.
    float waRoughPatch = sin( dot( vWaWorldXZ, vec2( 0.31, -0.23 ) ) + 0.6 * sin( dot( vWaWorldXZ, vec2( -0.19, 0.37 ) ) ) );
    roughnessFactor = clamp( roughnessFactor + 0.012 * waRoughPatch, 0.10, 0.20 );`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    // Alpha is a shallow-water visibility approximation, not transmission
    // or measured turbidity. Preserve bed visibility looking down while
    // distant grazing water carries the reflected wooded surroundings.
    float waFacing = clamp( abs( dot( normal, normalize( vViewPosition ) ) ), 0.0, 1.0 );
    float waGrazing = pow( 1.0 - waFacing, 5.0 );
    diffuseColor.a = mix( opacity, 0.94, waGrazing );
    #include <opaque_fragment>`);
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec2 waDa = ( uWaWaveA.xy + 1.7 * vec2( -0.41, 0.67 ) * cos( waWarpA ) ) * cos( waPhaseA );
   vec2 waDb = ( uWaWaveB.xy + 1.4 * vec2( 0.73, 0.29 ) * cos( waWarpB ) ) * cos( waPhaseB );
   vec2 waSlope = ${shinike?'0.23':'0.40'} * ( uWaWaveA.z * waDa + uWaWaveB.z * waDb )
    + 0.30 * uWaWaveA.z * vec2( 0.53, -0.37 ) * cos( waPhaseC )
    + 0.07 * uWaWaveB.z * vec2( 5.13, 2.41 ) * cos( waPhaseD );
   ${shinike?`
   vec2 waE = vec2( 7.61, -1.5 ), waF = vec2( 1.71, 7.84 );
   float waPe = dot( vWaWorldXZ, waE ) + uWaTime * 1.33 + 1.7 * sin( waPhaseA );
   float waPf = dot( vWaWorldXZ, waF ) - uWaTime * 1.81 + 1.85 * sin( waPhaseB );
   waSlope += ( waE + 1.7 * waDa ) * cos( waPe ) * .00148 + ( waF + 1.85 * waDb ) * cos( waPf ) * .00133;
   `:''}
   waSlope *= uWaStrength;
   // Three's normal is view-space here. Transform the world-space analytic
   // gradient first, then project it onto this surface's actual tangent plane.
   vec3 waViewSlope = mat3( viewMatrix ) * vec3( waSlope.x, 0.0, waSlope.y );
   vec3 waTangentSlope = waViewSlope - normal * dot( waViewSlope, normal );
   normal = normalize( normal - faceDirection * waTangentSlope );`);
 };
 return material;
}

export function createBasinWaterAppearance(environment,{impact=[.68,.11],wood=false}={}){
 const material=new THREE.MeshStandardMaterial({color:'#325249',metalness:.08,roughness:.13,envMap:environment,envMapIntensity:1.25});
 const waterTime={value:0},waterLight={value:1.25},waterCeiling={value:basinCeiling(wood)},waterImpact={value:new THREE.Vector2(...impact)};
 material.userData.waterAppearance={update(seconds){waterTime.value=seconds;},setMode(mode){waterLight.value=material.envMapIntensity=mode==='night'?.08:mode==='gold'?.85:1.25;}};
 material.customProgramCacheKey=()=> 'temizuya-water-r2';
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{waterTime,waterLight,waterCeiling,waterImpact});
  const varying='varying vec3 basinPos, basinView, basinNormal;\nuniform float waterTime;\n';
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    basinPos=position;
    basinNormal=normal;
    basinView=vec3(vec4(-(modelViewMatrix*vec4(position,1.0)).xyz,0.0)*modelViewMatrix);
    if(position.z<=.005)transformed.z+=.0016*sin(position.x*31.0+waterTime*2.0)*cos(position.y*24.0-waterTime*1.6);`);
  shader.fragmentShader=varying+'uniform vec2 waterImpact;uniform float waterLight;uniform sampler2D waterCeiling;uniform mat4 modelViewMatrix;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    vec2 delta=basinPos.xy-waterImpact;
    float dist=length(delta);
    float ring=cos(dist*94.0-waterTime*7.0)*exp(-dist*3.25);
    float waveY=sin(basinPos.y*24.0-waterTime*1.6);
    vec2 ripple=normalize(delta+vec2(.0001))*ring*.128+vec2(cos(basinPos.x*31.0+waterTime*2.0+waveY),waveY)*.047;
    bool stream=basinPos.z>.005;
    vec3 basinN=stream?normalize(basinNormal):normalize(vec3(ripple,1.0));
    normal=normalize(mat3(modelViewMatrix)*basinN);
    vec3 ray=reflect(-normalize(basinView),basinN);
    vec2 roofUv=(ray.xy/max(.12,ray.z)+basinPos.xy*.55)*.081+.5;
    float grazing=pow(1.0-clamp(dot(normalize(basinView),basinN),0.0,1.0),3.0);
    float spray=stream?.78+.22*sin(basinPos.z*160.0+waterTime*22.0):exp(-dist*47.0)*(.64+.36*ring);
    totalEmissiveRadiance+=waterLight*(texture2D(waterCeiling,roofUv).rgb*(.063+.22*grazing)+vec3(.32,.43,.43)*spray);`);
 };
 return material;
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

import * as THREE from 'three';
import {railTraces,southCurveX} from './keihan-rail-traces.mjs';
import {railYardLimits} from './keihan-rail-background.mjs';
import {pathWidth} from '../geography/geo-core.mjs';
import {canalBankX,inariCanal} from './keihan-canal.mjs';

const sourceIds=['way/946510942','way/79699849','way/1057050892','way/297888106','way/79699850'],shoulder=2,fade=.5;
// Existing paved ways omitted by the original road-only blend. Keep the alley
// at the east gate and the canal-bank walk at the bridge, not their full traces.
const pedestrianTraces=[{id:'way/777222941',from:0,to:5},{id:'way/118027062',from:0,to:3},{id:'way/790920573',from:3,to:10}];
const smooth=(a,b,value)=>{const t=Math.max(0,Math.min(1,(value-a)/(b-a)));return t*t*(3-2*t);};

export function makeKeihanStreetGroundMask(features){
 const paths=sourceIds.map(id=>features.paths?.find(p=>p.id===id));
 if(paths.some(p=>!p||p.points.length<2||!p.points.flat().every(Number.isFinite)))return null;
 const segments=[];
 for(const path of paths){
  const radius=pathWidth(path.tags??{})/2+shoulder;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i],dx=b[0]-a[0],dz=b[2]-a[2];
   if(dx*dx+dz*dz>1e-8)segments.push({a:[a[0],a[2]],b:[b[0],b[2]],radius});
  }
 }
 for(const trace of pedestrianTraces){
  const path=features.paths?.find(p=>p.id===trace.id);
  if(!path||path.points.length<=trace.to||!path.points.flat().every(Number.isFinite))return null;
  // A narrow inferred mineral edge belongs to the mapped paving only; it
  // must not paint the unsurveyed parcels or manufacture building coverage.
  const radius=pathWidth(path.tags??{})/2+.35;
  for(let i=trace.from+1;i<=trace.to;i++){const a=path.points[i-1],b=path.points[i];segments.push({a:[a[0],a[2]],b:[b[0],b[2]],radius});}
 }
 for(const trace of railTraces)for(let i=1;i<trace.points.length;i++)segments.push({a:trace.points[i-1],b:trace.points[i],radius:1.65});
 // The frozen road, local pedestrian and rail-verge source has 43 segments. Stop at the
 // stone-torii approach; way/105449676 beyond the garden is not included.
 // A substantially changed trace
 // needs review instead of silently increasing every terrain fragment's work.
 if(!segments.length||segments.length>48)return null;
 const bounds=[Math.min(...segments.flatMap(s=>[s.a[0]-s.radius-fade,s.b[0]-s.radius-fade])),Math.max(...segments.flatMap(s=>[s.a[0]+s.radius+fade,s.b[0]+s.radius+fade])),Math.min(...segments.flatMap(s=>[s.a[1]-s.radius-fade,s.b[1]-s.radius-fade])),Math.max(...segments.flatMap(s=>[s.a[1]+s.radius+fade,s.b[1]+s.radius+fade]))];
 const mask=(x,z)=>{
  if(x<bounds[0]||x>bounds[1]||z<bounds[2]||z>bounds[3])return 0;
  let weight=0;
  for(const s of segments){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz))),distance=Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t);weight=Math.max(weight,1-smooth(s.radius-fade,s.radius+fade,distance));}
  return weight;
 };
 return {mask,segments,bounds,sourceIds:[...sourceIds,...pedestrianTraces.map(t=>t.id),...railTraces.map(t=>t.id)],shoulder,fade};
}

// The MLIT crossing photo and 00:14 of pzqrZKD0eR8 show hard shoulders,
// not forest litter, between the west entrance, postal frontage and clinic.
// Reuse the existing mineral attribute before the geometry is split. No
// changes to the street distance shader, path admission or ground heights.
export function finishCrossingShoulders(geometry,features){
 const p=geometry.attributes.position,weight=geometry.attributes.entranceGround;
 if(!weight||weight.count!==p?.count)return;
 const clinic=features.buildings?.find(b=>b.id==='way/296201566')?.points;
 const post=features.buildings?.find(b=>b.id==='way/295577531')?.points;
 const avenue=features.paths?.find(b=>b.id==='way/105449711'&&b.tags?.surface==='asphalt')?.points[0];
 const station=features.buildings?.find(b=>b.id==='way/626177632')?.points;
 const gate=features.paths?.find(p=>p.id==='way/952687114')?.points;
 if(!clinic?.[4]||!post?.[2]||!avenue)return;
 if(Math.hypot(clinic[4][0]+345.648,clinic[4][2]+150.459,post[1][0]+320.525,
   post[1][2]+129.286,avenue[0]+328.216,avenue[2]+134.385)>.03)return;
 const band=(v,lo,hi)=>smooth(lo-.54,lo+.17,v)*(1-smooth(hi-.17,hi+.54,v));
 // The same March 2026 walk at 03:34–04:09 shows mineral shoulders at
 // the bridge head, the JR cabinets and the side of the striped awning.
 const bridge=features.paths?.find(p=>p.id==='way/105449702')?.points;
 const shopWall=features.buildings?.find(b=>b.id==='way/305213546')?.points;
 const jr=bridge?.[1]&&shopWall?.[3]&&Math.hypot(bridge[0][0]+212.032,bridge[0][2]+86.206,
  bridge[1][0]+230.669,bridge[1][2]+91.56,shopWall[3][0]+196.004,shopWall[3][2]+78.992)<.02;
 const southStreet=features.paths?.find(p=>p.id==='way/944841272')?.points;
 const counter=features.buildings?.find(b=>b.id==='way/305215308')?.points;
 const pharmacy=features.buildings?.find(b=>b.id==='way/305214938')?.points;
 const kiosk=pharmacy?.[3]&&Math.hypot(pharmacy[0][0]+152.518,pharmacy[0][2]+3.584,
  pharmacy[3][0]+133.853,pharmacy[3][2]+3.651)<.03;
 const turn=features.paths?.find(p=>p.id==='way/57832384')?.points?.[0];
 const north=turn&&Math.hypot(turn[0]+157.252,turn[2]+85.95)<.02;
 const far=features.paths?.find(p=>p.id==='way/57832384')?.points?.[3];
 const end=far&&Math.hypot(far[0]+157.024,far[2]+264.428)<.02?-264.36:-151.62;
 const hasStation=southStreet?.some(([x,,z])=>Math.hypot(x+157.1,z-55.4)<.12)
  &&counter?.length===5&&Math.hypot(counter[0][0]+153.43,counter[0][2]-56.016)<.01;
 const sweets=features.buildings?.find(b=>b.id==='way/305213542')?.points?.[0];
 const yatai=sweets&&Math.hypot(sweets[0]+296.415,sweets[2]+111.965)<.02;
 const canal=jr&&inariCanal(features,0,null).bridges.length>0;
 const [eastYards,westYards]=railYardLimits(features.buildings);
 const west=clinic[4][0],east=post[1][0],junction=avenue[2];
 const approach=station?.[3]&&gate?.[1]&&Math.hypot(station[3][0]-gate[1][0],station[3][2]-gate[1][2])<.015;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i);if(x<west-1||x> -129)continue;
  if(x> -190){
   const z=p.getZ(i);
   if(kiosk&&z<5&&z>-22){
    const southWall=band(x,-153.85,-132.86)*band(z,-5.81,-3.15);
    const step=band(x,-155.01,-151.72)*band(z,-13.7,2.55);
    weight.setX(i,Math.max(weight.getX(i),step,southWall));
    continue;
   }
   if(north&&z<-71&&z>end-2){
    const shoulders=band(x,-162.26,-152.54)*band(z,end,-75.51);
    // Hardstanding at the two deep setbacks. The narrow residences keep
    // their private gardens behind the shop line.
    const bays=band(x,-164.43,-149.57)*Math.max(band(z,-207.98,-165.63),band(z,-154.7,-144.1),band(z,-260.22,-232.14));
    const corner=band(x,-175,-152)*band(z,-90.19,-80.02);
    weight.setX(i,Math.max(weight.getX(i),shoulders,corner,bays));
    continue;
   }
   if(!hasStation||x< -166||z<13||z>115)continue;
   // Mineral paving in front of the station, former rail alignment,
   // staff drive and shop entrances. Retain planting around the garden.
   const row=band(x,-163.9+Math.max(0,z-62)*.109,-146.7)*band(z,31,91);
   const rail=band(x,-165.4,-154.8)*band(z,21,69);
   const drive=band(x,-157.6,-130)*band(z,28.9,40.1);
   const court=band(x,-153.6,-135.9)*band(z,76.2,102.3);
   // Stone setts around the west and north sides of the fenced monument.
   const verge=band(x,-154.71,-149.76)*band(z,14.2,25.99);
   const lantern=band(x,-150.43,-144.63)*band(z,14,18.09);
   weight.setX(i,Math.max(weight.getX(i),row,rail,drive,court,verge,lantern));
   continue;
  }
  if(x> -324&&x< -299){
   const z=p.getZ(i);
   if(z> -62&&z<26){
    // Paved courts stop outside both fenced shoulders. Leave the ballast
    // and the initial rail mask entirely under railway ownership.
    let k=0;
    if(eastYards&&z>=eastYards.first-.55&&z<=eastYards.last+.55){
     k=band(z,eastYards.first,eastYards.last)*smooth(2.25,3.19,x-southCurveX[0](z))*smooth(-.62,.31,eastYards.xAt(z)-x);
    }
    if(westYards&&z>=westYards.first-.55&&z<=westYards.last+.55){
     k=Math.max(k,band(z,westYards.first,westYards.last)*smooth(2.40,3.29,southCurveX[1](z)-x)*smooth(-.62,.31,x-westYards.xAt(z)));
    }
    if(k>0)weight.setX(i,Math.max(weight.getX(i),k));
    continue;
   }
  }
  // The photographed service strip between the sweets case and the
  // neighbouring shop is paved. Leave its walking admission unchanged.
  if(yatai&&x> -299.5&&x< -295){
   const edge=band(x,-298.94,-295.76)*band(p.getZ(i),-112.79,-101.75);
   weight.setX(i,Math.max(weight.getX(i),edge));
  }
  if(x>east+5.4){
   if(!jr||x< -263)continue;
   const z=p.getZ(i);
   // Only the built-up western shoulder and the two outer bridgeheads.
   // The orchard and rails on the other bank retain their original finish.
   if(canal&&z> -486&&z<287){
    const bank=canalBankX(-1,z);
    const edge=band(x,bank-13.55,bank+.14)*band(z,-483,285);
    const head=band(x,bank-15,bank+23)*Math.max(band(z,-344,-335),band(z,143,152));
    weight.setX(i,Math.max(weight.getX(i),edge,head));
   }
   if(z< -101||z> -71)continue;
   const landing=band(x,-247.2,-229.2)*band(z,-93,-76.34+(x+240)*.27);
   const cabinets=band(x,-210.84,-196.12)*band(z,-93.25,-74.17);
   const corner=band(x,-198.72,-191.63)*band(z,-96.7,-78.75);
   weight.setX(i,Math.max(weight.getX(i),landing,cabinets,corner));
   continue;
  }
  const z=p.getZ(i);if(z< -179||z>post[2][2]+1)continue;
  const shop=band(x,west,avenue[0])*band(z,clinic[4][2],junction);
  const road=band(x,clinic[1][0],avenue[0]+3.32)*band(z,-178,junction);
  const rail=band(x,east-.31,east+4.75)*band(z,post[1][2],post[2][2]);
  const doorway=band(x,post[0][0],east)*band(z,junction,post[1][2]);
  const ramp=approach?band(x,avenue[0]+2.64,station[1][0]+1.23)*band(z,station[0][2],gate[0][2]):0;
  weight.setX(i,Math.max(weight.getX(i),shop,road,rail,doorway,ramp));
 }
}

// Appearance on existing terrain only. Call after the entrance blend and
// before spatialMeshes. Source street centre lines retain all their corners;
// the two-metre mineral shoulder is inferred from the supplied street views.
export function blendKeihanStreetGround(geometry,material,features){
 const layout=makeKeihanStreetGroundMask(features);
 if(!layout||!geometry.attributes?.position)return {built:false,reason:'Keihan street trace unavailable or changed'};
 finishCrossingShoulders(geometry,features);
 const previous=material.onBeforeCompile,previousKey=material.customProgramCacheKey(),count=layout.segments.length;
 material.onBeforeCompile=shader=>{
  previous.call(material,shader);
  shader.uniforms.keihanStreetSegments={value:layout.segments.map(s=>new THREE.Vector4(...s.a,...s.b))};
  shader.uniforms.keihanStreetRadii={value:layout.segments.map(s=>s.radius)};
  shader.uniforms.keihanStreetBounds={value:new THREE.Vector4(...layout.bounds)};
  shader.vertexShader='varying vec2 keihanStreetXZ;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkeihanStreetXZ=position.xz;');
  shader.fragmentShader=`varying vec2 keihanStreetXZ;
uniform vec4 keihanStreetSegments[${count}];
uniform float keihanStreetRadii[${count}];
uniform vec4 keihanStreetBounds;
float keihanStreetMask(vec2 p){
 if(p.x<keihanStreetBounds.x||p.x>keihanStreetBounds.y||p.y<keihanStreetBounds.z||p.y>keihanStreetBounds.w)return 0.0;
 float weight=0.0;
 for(int i=0;i<${count};i++){
  vec4 segment=keihanStreetSegments[i];vec2 direction=segment.zw-segment.xy;
  float along=clamp(dot(p-segment.xy,direction)/dot(direction,direction),0.0,1.0);
  float distanceToStreet=length(p-segment.xy-direction*along);
  weight=max(weight,1.0-smoothstep(keihanStreetRadii[i]-.5,keihanStreetRadii[i]+.5,distanceToStreet));
 }
 return weight;
}
`+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float keihanGroundWeight=keihanStreetMask(keihanStreetXZ);
 if(keihanGroundWeight>0.0){
  float keihanGrain=fract(sin(dot(floor(keihanStreetXZ*30.0),vec2(127.1,311.7)))*43758.5453);
  float keihanTextureLuma=dot(diffuseColor.rgb,vec3(.299,.587,.114));
  vec3 keihanMineral=vec3(.26,.275,.26)+vec3((keihanGrain-.5)*.026+(keihanTextureLuma-.5)*.015);
  diffuseColor.rgb=mix(diffuseColor.rgb,keihanMineral,keihanGroundWeight);
 }`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>','vec3 keihanBaseNormal=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,keihanBaseNormal,keihanGroundWeight));');
 };
 material.customProgramCacheKey=()=>`${previousKey}-keihan-street-mineral-v1-${count}`;
 material.needsUpdate=true;
 return {built:true,segments:count,bounds:layout.bounds,sourceIds:layout.sourceIds,inferredShoulder:shoulder,fade,geometryUnchanged:true};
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

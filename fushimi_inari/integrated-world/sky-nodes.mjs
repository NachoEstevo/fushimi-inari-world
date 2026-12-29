import * as THREE from 'three';
import {SUN_DIRECTIONS,GOLDEN_ATMOSPHERE} from './atmosphere-profile.mjs';
import {normalizeVisualLook} from './visual-look.mjs';
import {cloudScattering,loadSkyScatter,paintSkyLight} from './sky-scattering.mjs';
import {createInariRidge} from './inari-ridge.mjs';
import {kyotoSkyline} from './kyoto-skyline.mjs';
import {createPaintedClouds} from './aozora-clouds.mjs';
import {HORIZON_COLORS,HAZE_COLORS} from './viewing-distance.mjs';
import {float,vec3,vec4,modelViewProjection,mix,sin,exp,smoothstep,uv,uniform,instancedBufferAttribute,varying,screenDPR} from 'three/tsl';

// Canvas textures repaint only on appearance changes; cloud motion stays on the GPU.
export const SKY_SUN_DIRECTIONS=SUN_DIRECTIONS;
export const SKY_CLOUD_DRIFT=.0018;
export const SUN_CORE_RADIUS_UV=.11;
export const skyDistanceScale=far=>Math.min(1,far/7500);
// [zenith, middle, horizon, lit cloud, cloud shade] per time of day.
export const SKY_PALETTES=Object.freeze({
  day:Object.freeze(['#3687c7','#89c8ec','#d7e6e7','#f8fbfc','#b9d2e0']),
  gold:GOLDEN_ATMOSPHERE.skyPalette,
  night:Object.freeze(['#081326','#172942','#34465c','#52647b','#293b52'])
});
// Creative palettes retain each time-of-day's brightness: night remains dark.
export const CREATIVE_SKY_PALETTES=Object.freeze({
  sakura:Object.freeze({
    day:Object.freeze(['#7899cf','#c1bce4','#f4d5df','#fff8ed','#b7b3cf']),
    gold:Object.freeze(['#686eaf','#c88eaf',GOLDEN_ATMOSPHERE.horizon,'#ffe3d1','#a282a8']),
    night:Object.freeze(['#17152d','#30213e','#493047','#6e506a','#382c49'])
  }),
  aozora:Object.freeze({
    day:Object.freeze(['#0754bb','#1074d6','#d7e6e7','#fffaf0','#8badd2']),
    gold:Object.freeze(['#314f9b','#ad83bc',GOLDEN_ATMOSPHERE.horizon,'#ffe6c2','#777eae']),
    night:Object.freeze(['#071435','#172b57','#34465c','#788fb5','#263a64'])
  }),
  'soft-light':Object.freeze({
    day:Object.freeze(['#829eae','#c1d0cd','#e8dfca','#fff4dc','#a7b9b3']),
    gold:Object.freeze(['#9189bc','#cb9ba5',GOLDEN_ATMOSPHERE.horizon,'#ffdbc0','#b18491']),
    night:Object.freeze(['#111a30','#242c46','#3c4158','#62667e','#2f3650'])
  })
});
// One palette source for the dome and the sky-derived environment. A horizon
// that is the authored fog horizon becomes the sun-tinted haze the fog uses.
export function skyPalette(mode,look){
  const key=Object.hasOwn(SKY_PALETTES,mode)?mode:'day';
  const [zenith,middle,authored,lit,shade]=(CREATIVE_SKY_PALETTES[normalizeVisualLook(look)]??SKY_PALETTES)[key];
  return {mode:key,zenith,middle,horizon:authored===HORIZON_COLORS[key]?HAZE_COLORS[key]:authored,lit,shade};
}
// Keep the original angular texel density and discard the blank southern
// hemisphere. The furthest painted bank reaches row 528, below the horizon.
// Clamp-to-edge samples zero coverage outside it, including under the camera.
const domeRows=640,cloudRows=544;
function skySphere(radius,rows){
  const sphere=new THREE.SphereGeometry(radius,48,24);
  const tex=sphere.attributes.uv;
  for(let i=0;i<tex.count;i++)tex.setY(i,1-(1-tex.getY(i))*1024/rows);
  return sphere;
}

export function installSky(scene,camera,terrain){
  const ridge=createInariRidge(camera,terrain),skyline=terrain&&kyotoSkyline();
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=domeRows;
  const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  // This layer is a smooth gradient, a halo and one small lunar disc.
  texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
  const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.BackSide,depthWrite:false,toneMapped:false,fog:false});
  const dome=new THREE.Mesh(skySphere(6000,domeRows),material);
  dome.name='Atmosphere · sparse clouds';dome.frustumCulled=false;dome.renderOrder=-100;
  scene.add(dome);
  const cloudCanvas=document.createElement('canvas');cloudCanvas.width=2048;cloudCanvas.height=cloudRows;
  const cloudCtx=cloudCanvas.getContext('2d'),cloudTexture=new THREE.CanvasTexture(cloudCanvas);
  cloudTexture.colorSpace=THREE.SRGBColorSpace;
  const scatter=cloudScattering(cloudTexture),cloudMaterial=scatter.material;
  let volume=null,volumeStatus='loading',cloudSource=null;
  const clouds=new THREE.Mesh(skySphere(5800,cloudRows),cloudMaterial);
  clouds.name='Drifting sky clouds';clouds.frustumCulled=false;clouds.renderOrder=-95;scene.add(clouds);
  const sunRadius=uv().sub(.5).length();
  const sunCore=float(1).sub(smoothstep(SUN_CORE_RADIUS_UV-.006,SUN_CORE_RADIUS_UV+.005,sunRadius));
  const spriteHaloStrength=uniform(1);
  const sunHalo=exp(sunRadius.mul(sunRadius).mul(-25)).mul(.17).mul(spriteHaloStrength);
  const sunMaterial=new THREE.SpriteNodeMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false});
  // Transparent sky layers render after the opaque city. Keep their angular
  // sizes, but depth-test at the far plane even in the corners of a wide
  // view. A finite sphere otherwise lets clouds cover the skyline.
  const farDepth=uniform(1).onRenderUpdate(({camera})=>camera.reversedDepth?0:1);
  const clip=modelViewProjection;
  cloudMaterial.vertexNode=sunMaterial.vertexNode=vec4(clip.xy,clip.w.mul(farDepth),clip.w);
  const sunTint=uniform(new THREE.Color('#fff4d0')),sunCenter=uniform(new THREE.Color('#fff9e6'));
  const gradientRange=uniform(new THREE.Vector2(.015,.115));
  const baseTint=new THREE.Color(),baseCenter=new THREE.Color();
  // A warm emitting surface extends to the limb. A broad tint gradient alone
  // can make the edge much darker than the surrounding illuminated air.
  const sunsetLimb=new THREE.Color('#ed2919'),sunsetCenter=new THREE.Color(1.9,1,.24);
  const discLight=mix(sunTint,sunCenter,float(1).sub(smoothstep(gradientRange.x,gradientRange.y,sunRadius)));
  const emission=vec3(2.55,2.27,1.45).mul(sunCore);
  sunMaterial.colorNode=discLight.add(emission);
  sunMaterial.opacityNode=sunCore.max(sunHalo).mul(float(1).sub(smoothstep(.4,.5,sunRadius)));
  const sunDisc=new THREE.Sprite(sunMaterial);sunDisc.name='Solar disc';sunDisc.scale.setScalar(350);
  sunDisc.frustumCulled=false;sunDisc.renderOrder=-98;scene.add(sunDisc);
  const sunDirection=new THREE.Vector3();
  const startedAt=performance.now()/1000;
  const positions=[],sizes=[],phases=[];let starSeed=8402;
  const random=()=>((starSeed=(Math.imul(starSeed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<480;i++){
    const y=.07+random()*.93,az=random()*Math.PI*2,r=Math.sqrt(1-y*y);
    positions.push(Math.cos(az)*r*5000,y*5000,Math.sin(az)*r*5000);
    sizes.push(i%43===0?11:i%7===0?6:2.5+random()*1.5);phases.push(random()*6.28);
  }
  // WebGPU point primitives are always one pixel: instanced sprite quads retain
  // the original circular profile and screen-space sizes on both backends.
  const starTime=uniform(0),distanceScale=uniform(skyDistanceScale(camera.far));
  const phase=varying(instancedBufferAttribute(new THREE.InstancedBufferAttribute(new Float32Array(phases),1)));
  const radius=uv().sub(.5).length();
  const core=float(1).sub(smoothstep(.07,.22,radius));
  const halo=exp(radius.mul(radius).mul(-22)).mul(.32);
  const alpha=core.add(halo).mul(sin(starTime.mul(.7).add(phase)).mul(.12).add(.88))
    .mul(float(1).sub(smoothstep(.43,.5,radius)));
  const starsMat=new THREE.PointsNodeMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false,
    blending:THREE.AdditiveBlending,sizeAttenuation:false,alphaToCoverage:false});
  starsMat.positionNode=instancedBufferAttribute(new THREE.InstancedBufferAttribute(new Float32Array(positions),3)).mul(distanceScale);
  starsMat.sizeNode=instancedBufferAttribute(new THREE.InstancedBufferAttribute(new Float32Array(sizes),1)).mul(screenDPR.min(1.7)).div(screenDPR);
  starsMat.colorNode=mix(vec3(.75,.86,1),vec3(1,.95,.84),sin(phase).mul(.5).add(.5));
  starsMat.opacityNode=alpha;
  starsMat.depthNode=farDepth;
  const stars=new THREE.Sprite(starsMat);stars.count=phases.length;
  stars.frustumCulled=false;stars.renderOrder=-99;scene.add(stars);
  let mode='day',look='natural',disposed=false,rain=0;
  function setRain(value){
    rain=value;scatter.setRain(value);
    stars.visible=mode==='night'&&value<1;sunDisc.visible=mode!=='night'&&value<1;
  }
  const paintedClouds=createPaintedClouds({onReady(){if(look==='aozora'&&!disposed)paint();}});
  function updateDiscColors(){
    const weight=mode==='gold'&&look==='natural'?1-spriteHaloStrength.value:0;
    sunTint.value.lerpColors(baseTint,sunsetLimb,weight);
    sunCenter.value.lerpColors(baseCenter,sunsetCenter,weight);
    gradientRange.value.set(.015+.013*weight,.115-.019*weight);
  }
  function paint(){
    ridge?.set(mode,look);
    setRain(rain);
    baseTint.set(mode==='gold'?GOLDEN_ATMOSPHERE.disc:'#fff4d0');
    baseCenter.set(mode==='gold'?'#ffb16a':'#fff9e6');
    updateDiscColors();
    sunDirection.fromArray(SKY_SUN_DIRECTIONS[mode]??SKY_SUN_DIRECTIONS.day).normalize().multiplyScalar(5400);
    const {zenith,middle,horizon,lit,shade}=skyPalette(mode,look);
    const gradient=ctx.createLinearGradient(0,0,0,1024);
    gradient.addColorStop(0,zenith);
    if(mode==='gold'){
      gradient.addColorStop(.22,look==='aozora'?'#4c67af':'#646ea1');
      gradient.addColorStop(.365,middle);gradient.addColorStop(.462,'#ef9478');
    }else{
      gradient.addColorStop(.30,middle);
      if(mode==='day'&&look==='natural')gradient.addColorStop(.408,'#96c7df');
      if(mode==='night')gradient.addColorStop(.45,look==='aozora'?'#294770':'#283f60');
    }
    if(look==='aozora'&&mode==='day'){gradient.addColorStop(.42,'#1388d5');gradient.addColorStop(.475,'#49afe3');gradient.addColorStop(.50,'#a7d5e8');}
    gradient.addColorStop(.51,horizon);gradient.addColorStop(1,horizon);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,2048,1024);
    paintSkyLight(ctx,SKY_SUN_DIRECTIONS[mode],mode);
    skyline?.(ctx,mode,look);
    const painted=look==='aozora'&&paintedClouds.stats.status==='ready';
    const source=painted?paintedClouds:volume;
    // The time of day relights the same cloud data entirely with uniforms.
    if(cloudSource!==source){
      cloudCtx.clearRect(0,0,2048,cloudRows);
      if(painted)paintedClouds.paint(cloudCtx);
      else if(volume)cloudCtx.drawImage(volume,0,0,2048,512);
      cloudSource=source;cloudTexture.needsUpdate=true;
    }
    scatter.set(mode,painted,lit,shade);
    texture.needsUpdate=true;
  }
  function setMode(value){
    const next=Object.hasOwn(SKY_PALETTES,value)?value:'day';
    if(next===mode)return;
    mode=next;paint();
  }
  function setLook(value){
    const next=normalizeVisualLook(value);
    if(next==='aozora')void paintedClouds.prepare();
    if(next===look)return;
    look=next;paint();
  }
  paint();
  void loadSkyScatter().then(bitmap=>{
    if(disposed){bitmap?.close?.();return;}
    volume=bitmap;volumeStatus=bitmap?'ready':'unsupported';
    if(bitmap&&!(look==='aozora'&&paintedClouds.stats.status==='ready'))paint();
  }).catch(()=>{volumeStatus='unavailable';});
  function centerSky(origin,scale){
    dome.position.copy(origin);clouds.position.copy(origin);stars.position.copy(origin);
    sunDisc.position.copy(origin).addScaledVector(sunDirection,scale);
  }
  // A reflection can be prepared while the player is still at the station.
  // Anchor its sky to the probe, including when scene transforms are frozen.
  function centerForCapture(origin){
    const objects=[dome,clouds,stars,sunDisc],saved=objects.map(o=>o.position.clone());
    centerSky(origin,distanceScale.value);
    for(const object of objects)object.updateMatrixWorld(true);
    return ()=>objects.forEach((object,i)=>{
      object.position.copy(saved[i]);object.updateMatrixWorld(true);
    });
  }
  return {setMode,setLook,setRain,sunDisc,ridge,centerForCapture,get rain(){return rain;},get naturalSunset(){return mode==='gold'&&look==='natural';},
    setSpriteHaloStrength(value){if(value!==spriteHaloStrength.value){spriteHaloStrength.value=value;updateDiscColors();}},
    get stats(){return {...paintedClouds.stats,look,mode,volumeStatus,canvasBytes:(domeRows+cloudRows)*2048*4};},dispose(){
    if(disposed)return;disposed=true;paintedClouds.dispose();volume?.close?.();volume=null;
    for(const object of [dome,clouds,sunDisc,stars]){scene.remove(object);if(object===dome||object===clouds)object.geometry.dispose();object.material.dispose();}
    ridge?.dispose();texture.dispose();cloudTexture.dispose();
  },update(){
    ridge?.update();
    const seconds=performance.now()/1000,scale=skyDistanceScale(camera.far);
    dome.scale.setScalar(scale);clouds.scale.setScalar(scale);distanceScale.value=scale;
    // The opaque core occupies 22% of the sprite. Enlarge that core at sunset
    // (~1.7 degrees) while preserving its direction and the daytime disc.
    sunDisc.scale.setScalar((mode==='gold'?740:350)*scale);
    centerSky(camera.position,scale);
    const painted=look==='aozora'&&paintedClouds.stats.status==='ready';
    clouds.rotation.y=(painted?(mode==='gold'?1.89:1.35):0)+(seconds-startedAt)*SKY_CLOUD_DRIFT;starTime.value=seconds;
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

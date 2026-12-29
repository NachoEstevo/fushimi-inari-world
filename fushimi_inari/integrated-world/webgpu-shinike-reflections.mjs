import * as THREE from 'three/webgpu';
import {Fn,normalWorld,pmremTexture,positionWorld,smoothstep,vec3,vec4} from 'three/tsl';

// Four supporting lines follow the west, east, south and north banks of
// Shin-ike. Put their reflection a few metres behind the waterline, where
// the trunks stand. A ray hitting one trunk then samples the same place in
// the captured image even when the observer walks along the opposite bank.
export function pondProbeHull(water,center){
 const nx=[-1,1,-.58,.14],nz=[-.48,-.246,1,-1],distance=[0,0,0,0];
 const vertices=water.geometry.attributes.position,point=new THREE.Vector3();
 for(let i=0;i<vertices.count;i++){
  point.fromBufferAttribute(vertices,i).applyMatrix4(water.matrixWorld).sub(center);
  for(let k=0;k<4;k++)distance[k]=Math.max(distance[k],point.x*nx[k]+point.z*nz[k]);
 }
 return {nx,nz,distance:distance.map((d,k)=>d+2.4*Math.hypot(nx[k],nz[k]))};
}

function pondEnvironment(water,center,map){
 const hull=pondProbeHull(water,center),nx=vec4(...hull.nx),nz=vec4(...hull.nz);
 const local=positionWorld.sub(vec3(center.x,center.y,center.z));
 const remaining=vec4(...hull.distance).sub(nx.mul(local.x)).sub(nz.mul(local.z));
 const direction=Fn(builder=>{
  // EnvironmentNode asks for both irradiance and specular radiance.
  // Only the reflected ray has a finite intersection with the bank.
  const ray=builder.context.getUV();
  if(ray===normalWorld)return ray;
  const speed=nx.mul(ray.x).add(nz.mul(ray.z));
  const t=remaining.div(speed.max(.001)).toVar();
  const travel=t.x.min(t.y).min(t.z.min(t.w));
  // Above the tree line the sky is effectively at infinity.
  const shift=smoothstep(.38,.87,ray.y).oneMinus();
  return ray.mul(travel).add(local.mul(shift)).normalize();
 })();
 return pmremTexture(map,direction);
}

// Preserve exactly the same reflection scenery while compiling or capturing.
// The caller may await compilation only under the welcome sheet.
function beginShinikeCaptureState({scene,renderer,center,forestChunks,overlays,resources}){
 const visibility=new Map(),shadows=new Map(),lodLevels=new Map(),remember=(object,visible)=>{if(!object)return;if(!visibility.has(object))visibility.set(object,object.visible);object.visible=visible;};
 const previous={environment:scene.environment,background:scene.background,matrixAuto:scene.matrixWorldAutoUpdate,target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),autoClear:renderer.autoClear,autoClearColor:renderer.autoClearColor,autoClearDepth:renderer.autoClearDepth,autoClearStencil:renderer.autoClearStencil,xr:renderer.xr.enabled,clearColor:renderer.getClearColor(new THREE.Color()),clearAlpha:renderer.getClearAlpha(),viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest(),shadowAuto:renderer.shadowMap.autoUpdate,shadowNeeds:renderer.shadowMap.needsUpdate};
 let restoreSky;
 function restore(){
  restoreSky?.();
  for(const [object,visible] of visibility)object.visible=visible;
  // Pinned r180 stores hysteresis state separately from level visibility.
  for(const [object,level]of lodLevels)object._currentLevel=level;
  for(const [shadow,state]of shadows){shadow.autoUpdate=state.autoUpdate;shadow.needsUpdate=state.needsUpdate;}
  scene.environment=previous.environment;scene.background=previous.background;scene.matrixWorldAutoUpdate=previous.matrixAuto;
  renderer.xr.enabled=previous.xr;renderer.autoClear=previous.autoClear;renderer.autoClearColor=previous.autoClearColor;renderer.autoClearDepth=previous.autoClearDepth;renderer.autoClearStencil=previous.autoClearStencil;
  renderer.shadowMap.autoUpdate=previous.shadowAuto;renderer.shadowMap.needsUpdate=previous.shadowNeeds;
  renderer.setClearColor(previous.clearColor,previous.clearAlpha);renderer.setRenderTarget(previous.target,previous.face,previous.mip);
  renderer.setViewport(previous.viewport);renderer.setScissor(previous.scissor);renderer.setScissorTest(previous.scissorTest);
 }
 try{
  scene.traverse(object=>{
   // r180's ShadowNode reads the light's flags, not renderer.shadowMap's.
   // Preserve pending walking-view updates while probe-only visibility is active.
   if(object.isLight&&object.shadow&&!shadows.has(object.shadow)){
    const shadow=object.shadow;shadows.set(shadow,{autoUpdate:shadow.autoUpdate,needsUpdate:shadow.needsUpdate});
    shadow.autoUpdate=false;shadow.needsUpdate=false;
   }
   const materials=Array.isArray(object.material)?object.material:[object.material];
   if(object.userData.environmentTransient===true||materials.some(m=>m?.userData.waterAppearance)||object.userData.shinikeSubmergedBacking||object.name==='Visitor flashlight'||/^Visitor \d+ · /.test(object.name))remember(object,false);
   if(object.isLOD){lodLevels.set(object,object.getCurrentLevel());for(const level of object.levels)remember(level.object,level.object.visible);}
  });
  for(const object of overlays())remember(object,false);
  restoreSky=resources?.sky?.centerForCapture?.(center);
  for(const {object,bounds} of forestChunks)remember(object,center.distanceTo(bounds.center)<bounds.radius+220);
  // Water receivers are hidden; retain the stable global environment for scenery.
  // Temporarily removing it invalidates cached r180 standard-material bindings.
  scene.environment=resources?.environment??previous.environment;renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
  // Only the probe camera changes between the six faces; reuse the same world
  // transforms without taking ownership from a caller that already froze them.
  if(previous.matrixAuto===true)scene.updateMatrixWorld();scene.matrixWorldAutoUpdate=false;
  return restore;
 }catch(error){restore();throw error;}
}

// Bounded cached r187 cube PMREM, retaining two native prefiltered outputs.
export function captureShinikeEnvironment({scene,renderer,center,forestChunks,overlays,resources=null}){
 const size=256,generator=resources?.generator??new THREE.PMREMGenerator(renderer);
 let target=resources?.targets.find(candidate=>candidate!==resources.current);
 if(!target){
  target=new THREE.CubeRenderTarget(size,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:false,colorSpace:THREE.LinearSRGBColorSpace,depthBuffer:false});
  for(let mip=size;mip>=8;mip/=2)target.texture.mipmaps.push({width:mip,height:mip});
  target.texture.isPMREMTexture=true;
  resources?.targets.push(target);
 }

 const restore=beginShinikeCaptureState({scene,renderer,center,forestChunks,overlays,resources});
 let completed=false;
 try{
  generator.fromScene(scene,0,.1,12000,{size,position:center,renderTarget:target});
  completed=true;
  if(resources){resources.current=target;return {texture:target.texture,dispose(){}};}
  return target;
 }finally{
  restore();
  if(!completed){target.dispose();if(resources)resources.targets.splice(resources.targets.indexOf(target),1);}
  if(!resources)generator.dispose();
 }
}

export function installShinikeReflections({scene,renderer,water,sky,forestChunks=[],overlays=()=>[],now=()=>performance.now(),clock=()=>performance.now(),onEnvironment=()=>{}},capture=null){
  const stats={captures:0,resolution:256,facesPerCapture:6,error:null,captureCpuMs:null,maxCaptureCpuMs:0,captureStartedAt:null};
  if(!water?.isMesh||water.material?.userData.waterAppearance?.kind!=='shinike')return {stats,position:null,async prepare(){return {prepared:false,captures:0,error:null};},update(){},dispose(){}};
  // Keep both the capture graph and its two textures alive while renderer node
  // bindings can still reference them. Only installation disposal releases them.
  const resources=capture?null:{sky,generator:new THREE.PMREMGenerator(renderer),targets:[],current:null,environment:scene.environment};
  const captureEnvironment=capture??(options=>captureShinikeEnvironment({...options,resources}));
  water.updateWorldMatrix(true,false);
  const bounds=new THREE.Box3().setFromObject(water),center=bounds.getCenter(new THREE.Vector3());center.y+=.12;
  const material=water.material,originalMap=material.envMap,originalIntensity=material.envMapIntensity;
  const originalNode=material.envNode;
  let localEnvironment=null;
  const settledAnchor=new THREE.Vector3(),lastPosition=new THREE.Vector3();
  let current=null,attemptedKey=null,pendingKey=null,keySince=0,settledSince=null,lastTime=null,disposed=false;
  const nearPond=position=>position.distanceTo(center)<=90;
  function refresh(){
    try{
      // CPU submission/driver time only; this does not wait for GPU completion.
      const started=clock();stats.captureStartedAt=started;let next;
      try{next=captureEnvironment({scene,renderer,center,forestChunks,overlays});}
      finally{stats.captureCpuMs=Math.max(0,clock()-started);stats.maxCaptureCpuMs=Math.max(stats.maxCaptureCpuMs,stats.captureCpuMs);}
      if(!next?.texture)throw Error('Shin-ike environment capture returned no texture');
      const previous=current,currentMap=material.envMap;
      // r187 resolves changed native cube PMREMs in EnvironmentNode per object.
      // The first custom map changes the graph; equivalent cached cube swaps do
      // not. Older runtimes retain their explicit invalidation contract.
      const sameProbeType=currentMap?.isPMREMTexture===true&&next.texture.isPMREMTexture===true&&
        currentMap.isCubeTexture===true&&next.texture.isCubeTexture===true;
      current=next;material.envMap=next.texture;
      // Match the gain to the captured sky, only once the new cube is ready.
      material.envMapIntensity=material.userData.waterAppearance.mode==='night'?1.86:1.15;
      if(next.texture.isPMREMTexture&&next.texture.isCubeTexture){
        if(!localEnvironment)localEnvironment=pondEnvironment(water,center,next.texture);
        else localEnvironment.value=next.texture;
        material.envNode=localEnvironment;
      }else material.envNode=originalNode;
      if(THREE.REVISION!=='187'||!sameProbeType)material.needsUpdate=true;
      try{onEnvironment(next.texture);}catch(error){stats.receiverError=String(error.message??error);}
      previous?.dispose();stats.captures++;stats.error=null;return true;
    }catch(error){stats.error=String(error.message??error);return false;}
  }
  return {stats,get position(){return center.clone();},async prepare({appearanceKey,settle=async()=>{}}={}){
    const before=stats.captures;
    // Exercise the actual capture graph and both retained output textures while
    // loading owns the renderer. Only a fully settled explicit appearance key
    // can replace its first-visit refresh; unkeyed preparation just warms it.
    for(let i=0;i<2;i++){
      if(disposed)return {prepared:false,captures:stats.captures-before,error:stats.error};
      const success=refresh();await settle();
      if(!success)return {prepared:false,captures:stats.captures-before,error:stats.error};
    }
    const prepared=!disposed;
    if(prepared&&typeof appearanceKey==='string')attemptedKey=appearanceKey;
    return {prepared,captures:stats.captures-before,error:stats.error};
  },arrive(position,appearanceKey,selectDetails){
    // Direct navigation already owns the renderer and has finished loading
    // the local textures. Resolve the first view before releasing controls.
    if(disposed||!current||appearanceKey===attemptedKey||!nearPond(position))return false;
    selectDetails();
    attemptedKey=appearanceKey;
    return refresh();
  },update(position,appearanceKey){
    if(disposed||!Number.isFinite(position.x)||!Number.isFinite(position.y)||!Number.isFinite(position.z))return;
    const time=now();
    if(pendingKey!==appearanceKey){pendingKey=appearanceKey;keySince=time;}
    const near=nearPond(position);
    // Frame-sized walking steps are small: measure speed as well as displacement
    // from the settling anchor so continuous movement cannot unlock a probe.
    const elapsed=lastTime===null?0:time-lastTime;
    const movement=lastTime===null?0:position.distanceTo(lastPosition);
    const moving=movement>0&&(elapsed<=0||movement/(elapsed/1000)>=.1);
    if(!near)settledSince=null;
    else if(settledSince===null||moving||position.distanceTo(settledAnchor)>=.5){
      settledSince=time;settledAnchor.copy(position);
    }
    lastPosition.copy(position);
    lastTime=time;
    if(!near||attemptedKey===appearanceKey||time-keySince<1000||settledSince===null||time-settledSince<300)return;
    // Coalesce changing looks while walking. Keep the previous environment until
    // one stable key can be captured after arrival; a failed key is not retried.
    attemptedKey=appearanceKey;
    refresh();
  },dispose(){
    if(disposed)return;disposed=true;
    try{onEnvironment(null);}catch(error){stats.receiverError=String(error.message??error);}
    material.envMap=originalMap;material.envMapIntensity=originalIntensity;material.envNode=originalNode;
    localEnvironment?.dispose();localEnvironment=null;material.needsUpdate=true;current?.dispose();current=null;
    if(resources){for(const target of resources.targets)target.dispose();resources.generator.dispose();resources.targets.length=0;}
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

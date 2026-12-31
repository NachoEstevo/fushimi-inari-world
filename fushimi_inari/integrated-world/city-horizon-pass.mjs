import * as THREE from 'three';
import {compileSelectedVisuals} from './scoped-compilation.mjs';
import {restorePrecompileTarget} from './renderer-precompile-state.mjs';
import {texture,uniform,vec4,mix,smoothstep} from 'three/tsl';
import {rainLight} from './rain-light.mjs';

export const CITY_HORIZON_FAR=6000;
export const CITY_HORIZON_MAX_PIXELS=262144;
export function cityHorizonSize(width,height){
 const aspect=Math.max(1,width)/Math.max(1,height);
 const scale=Math.min(1,768/Math.max(1,width),Math.sqrt(CITY_HORIZON_MAX_PIXELS/(Math.max(1,width)*Math.max(1,height))));
 const w=Math.max(1,Math.floor(Math.max(1,width)*scale));
 return [w,Math.max(1,Math.min(Math.floor(CITY_HORIZON_MAX_PIXELS/w),Math.floor(w/aspect)))];
}

// Fogged terrain still writes depth. Its fully-extinguished pixels represent
// atmosphere just as clear sky does; they must not occlude a distant horizon.
export function cityHorizonDepthGate(camera,fog,edge=fog?.far){
 const distance=fog?.isFog?Math.max(camera.near,Math.min(camera.far,edge)):camera.far;
 const point=new THREE.Vector3(0,0,-distance).applyMatrix4(camera.projectionMatrix);
 const threshold=camera.coordinateSystem===THREE.WebGPUCoordinateSystem?point.z:point.z*.5+.5;
 return {threshold:THREE.MathUtils.clamp(threshold,0,1),direction:camera.reversedDepth?-1:1};
}

// The lowland and the summit are mutually exclusive. Both reuse this small
// target. Neither can draw any geometry from the main scene.
// Linear colour joins the existing post chain before its single output transform.
export function createCityHorizonPass({renderer,worldScene,root,camera,ridge,releaseBasin}){
 const parent=root.parent,horizonScene=new THREE.Scene(),horizonCamera=new THREE.PerspectiveCamera();
 horizonScene.name='Isolated mapped city horizon';horizonScene.add(root);
 if(ridge)horizonScene.add(ridge.mesh);
 horizonScene.fog=new THREE.Fog(worldScene.fog?.color??'#d7e6e7',600,CITY_HORIZON_FAR);
 const target=new THREE.RenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,depthBuffer:true});
 target.texture.name='Bounded city horizon';
 const frustum=new THREE.Frustum(),projectionView=new THREE.Matrix4(),drawingSize=new THREE.Vector2();
 const lastWorld=new THREE.Matrix4(),lastProjection=new THREE.Matrix4(),lastFog=new THREE.Color();
 const facadeLight=new THREE.Color(),eveningFill=new THREE.Color('#916d89');
 const active=uniform(0),depthCutoff=uniform(1),depthDirection=uniform(1),feather=uniform(0),sample=texture(target.texture),replacements=new Map(),bindings=[],boundMeshes=new WeakSet();
 let lastRidge=0,hill;
 // The district owns its geometry, lights and lifetime. It reuses this
 // depth-gated colour target and never extends the main scene frustum.
 function mountOverlook(view){
  hill?.removeFromParent();
  hill=view;horizonScene.add(view);cached=false;
  return ()=>{
   view.removeFromParent();
   if(hill===view){hill=null;cached=false;}
  };
 }
 let disposed=false,initialized=false,cached=false,structure=null,lastStructure=null,lastFar=null,lastFogPresent=false,preparing=null,preparedStructure=null;
 const stats={active:false,width:1,height:1,maxPixels:CITY_HORIZON_MAX_PIXELS,far:CITY_HORIZON_FAR,renders:0,cachedFrames:0,bindings:0};
 const structureKey=()=>root.children.map(child=>`${child.id}:${child.children.length}:${child.geometry?.id??''}`).join('|')+':'+(root.userData.panoramaGeometryVersion??0)+':'+(hill?.id??0);
 function bindMaterials(){
  stats.bindings++;
  root.traverse(object=>{
   if(!object.isMesh||object.userData.kyotoBasin||boundMeshes.has(object))return;
   const original=object.material;
   if(!replacements.has(original))replacements.set(original,new THREE.MeshBasicMaterial({
    color:original.color,map:original.map,vertexColors:original.vertexColors,side:original.side,
    polygonOffset:original.polygonOffset,polygonOffsetFactor:original.polygonOffsetFactor,polygonOffsetUnits:original.polygonOffsetUnits
   }));
   const material=replacements.get(original);boundMeshes.add(object);object.material=material;bindings.push({object,original,material});
  });
 }
 // r187 keys its render context and render list using camera identity. Both
 // preparation and display use this isolated camera, including parented poses.
 function positionView(source){
  source.updateWorldMatrix(true,false);
  horizonCamera.copy(source,false);
  horizonCamera.matrixAutoUpdate=false;
  horizonCamera.matrix.copy(source.matrixWorld);
  horizonCamera.near=ridge?.mesh.visible?1:hill?.visible?Math.min(112,source.far*.62):Math.max(.1,source.far>=CITY_HORIZON_FAR?source.near:source.far);
  horizonCamera.far=CITY_HORIZON_FAR;
  stats.near=horizonCamera.near;
  horizonCamera.updateProjectionMatrix();
  horizonCamera.updateMatrixWorld(true);
 }
 function render(){
  active.value=0;stats.active=false;
  const ridgeVersion=hill?.visible?-(hill.userData.version||1):ridge?.mesh.visible?ridge.version:0;
  const visible=root.visible||!!ridgeVersion;
  if(disposed||(!visible&&initialized))return;
  // This builder adds one spatial-chunk group once. Observe that shallow
  // structure, not every facade mesh; explicit versions support future rebuilds.
  const nextStructure=structureKey();
  const structureChanged=nextStructure!==structure;
  if(structureChanged){bindMaterials();structure=nextStructure;}
  const gate=cityHorizonDepthGate(camera,worldScene.fog);
  depthCutoff.value=gate.threshold;depthDirection.value=gate.direction;
  // Feather only over the last stretch of fog. In perspective depth a
  // slightly later start compensates for the denser samples at near Z.
  const fog=worldScene.fog;
  if(ridgeVersion&&fog?.isFog){
   const start=cityHorizonDepthGate(camera,fog,fog.near+(fog.far-fog.near)*.145);
   feather.value=Math.abs(gate.threshold-start.threshold);
  }else feather.value=0;
  stats.depthCutoff=gate.threshold;stats.reversedDepth=gate.direction<0;
  camera.updateWorldMatrix(true,false);
  const size=renderer.getDrawingBufferSize(drawingSize),[width,height]=cityHorizonSize(size.x,size.y);
  if(width!==stats.width||height!==stats.height){target.setSize(width,height);stats.width=width;stats.height=height;cached=false;}
  const fogPresent=!!worldScene.fog?.color;
  const fogChanged=fogPresent!==lastFogPresent||(fogPresent&&!lastFog.equals(worldScene.fog.color));
  if(visible&&cached&&ridgeVersion===lastRidge&&lastStructure===structure&&lastFar===camera.far&&!fogChanged&&lastWorld.equals(camera.matrixWorld)&&lastProjection.equals(camera.projectionMatrix)){
   active.value=1;stats.active=true;stats.cachedFrames++;return;
  }
  positionView(camera);
  horizonScene.updateMatrixWorld(true);
  frustum.setFromProjectionMatrix(projectionView.multiplyMatrices(horizonCamera.projectionMatrix,horizonCamera.matrixWorldInverse),horizonCamera.coordinateSystem,horizonCamera.reversedDepth);
  const inView=root.visible||!!(ridge?.mesh.visible&&frustum.intersectsBox(ridge.mesh.geometry.boundingBox))||
   !!(hill?.visible&&frustum.intersectsBox(hill.geometry.boundingBox));
  if(!inView&&initialized)return;
  stats.meshes=bindings.length;stats.visibleChunks=root.visible?bindings.filter(({object})=>object.visible&&frustum.intersectsObject(object)).length:0;
  stats.cameraPosition=new THREE.Vector3().setFromMatrixPosition(horizonCamera.matrixWorld).toArray();
  stats.coordinateSystem=horizonCamera.coordinateSystem;
  if(worldScene.fog?.color){
   horizonScene.fog.color.copy(worldScene.fog.color);
   // The roofs look up into cool skylight. Only a fraction of the light
   // scattering in the warm western haze strikes the distant facades.
   if(fogChanged||structureChanged){
    const fog=worldScene.fog.color;
    const sunset=THREE.MathUtils.smoothstep(fog.r-fog.b,.12,.5);
    facadeLight.copy(fog).multiplyScalar(.8).lerp(eveningFill,.83*sunset);
    for(const [original,material]of replacements)material.color.copy(original.color).multiply(facadeLight);
   }
  }else if(fogChanged)for(const [original,material]of replacements)material.color.copy(original.color);
  const previous={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),
   autoClear:renderer.autoClear,color:renderer.getClearColor(new THREE.Color()),alpha:renderer.getClearAlpha(),
   viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest()};
  try{
   renderer.autoClear=true;renderer.setRenderTarget(target);renderer.setScissorTest(false);renderer.setClearColor(0,0);
   // Initialize transparent pixels once even before the first outlook. The
   // post chain samples this texture while inactive, so it must have storage.
   if(!inView){renderer.clear();initialized=true;return;}
   cached=false;
   renderer.render(horizonScene,horizonCamera);initialized=true;active.value=1;stats.active=true;stats.renders++;
   lastWorld.copy(camera.matrixWorld);lastProjection.copy(camera.projectionMatrix);lastFar=camera.far;lastStructure=structure;lastRidge=ridgeVersion;
   lastFogPresent=fogPresent;if(fogPresent)lastFog.copy(worldScene.fog.color);cached=true;
  }finally{
   renderer.autoClear=previous.autoClear;renderer.setClearColor(previous.color,previous.alpha);
   renderer.setRenderTarget(previous.target,previous.face,previous.mip);
   renderer.setViewport(previous.viewport);renderer.setScissor(previous.scissor);renderer.setScissorTest(previous.scissorTest);
  }
 }
 function prepare(cameraOverride=camera,{yieldWork,batchSize=4}={}){
  if(disposed)return Promise.resolve();
  if(preparing)return preparing;
  const nextStructure=structureKey();
  if(preparedStructure===nextStructure)return Promise.resolve();
  stats.prepareStatus='preparing';stats.prepareError=null;
  preparing=(async()=>{
    if(nextStructure!==structure){bindMaterials();structure=nextStructure;cached=false;}
    positionView(cameraOverride);
    if(worldScene.fog?.color)horizonScene.fog.color.copy(worldScene.fog.color);
    // Bind the real target only for synchronous pipeline submission. Never
    // retain global renderer state while yielding or awaiting GPU compilation.
    const compiler={compileAsync(scope,compileCamera,targetScene){
      const previous={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),mrt:renderer.getMRT()};
      try{renderer.setRenderTarget(target);return renderer.compileAsync(scope,compileCamera,targetScene);}
      finally{restorePrecompileTarget(renderer,previous);renderer.setRenderTarget(previous.target,previous.face,previous.mip);}
    }};
    // Scoped compilation borrows the real scene only during synchronous
    // submission. The dedicated scene has no lights. r187 prepares the map,
    // vertex buffers and render pipeline together for this scene/camera pair.
    await compileSelectedVisuals(compiler,horizonScene,[root,ridge?.mesh,hill].filter(Boolean),horizonCamera,{
      reuseRenderScene:true,getLights:()=>[],includeHiddenRoots:true,batchSize,yieldWork,
      report(value){stats.preparation=value;}
    });
    preparedStructure=nextStructure;
    stats.prepareStatus='ready';
  })().catch(error=>{stats.prepareStatus='failed';stats.prepareError=String(error.message??error);throw error;}).finally(()=>{preparing=null;});
  return preparing;
 }
 const transmission=uniform(1),airlight=uniform(new THREE.Color(0));
 return {render,prepare,stats,mountOverlook,get hasOverlook(){return !!hill;},texture:target.texture,setRain(value,mode){
  const p=rainLight(mode),veil=p.veil*value;
  transmission.value=1-veil;airlight.value.copy(p.horizon).multiplyScalar(veil);
 },compose(color,depth){
  // Keep all still-visible foreground silhouettes. Fully fogged geometry has
  // finite depth, so testing only clear depth would leave an opaque white wall.
  const edge=depth.sub(depthCutoff).mul(depthDirection);
  const fade=smoothstep(feather.max(1e-8).negate(),0,edge);
  // Source-over blending into the cleared target already multiplied
  // canopy colour by coverage once, including on subpixel silhouettes.
  const weight=fade.mul(active).mul(sample.a);
  // Attenuate the panorama alone. The foreground and coverage stay intact.
  const skyline=sample.rgb.mul(transmission).div(sample.a.max(.0001)).add(airlight);
  return mix(color,vec4(skyline,color.a),weight);
 },dispose(){
  if(disposed)return;disposed=true;active.value=0;stats.active=false;
  for(const {object,original,material}of bindings)if(object.material===material)object.material=original;
  hill?.removeFromParent();hill=null;
  ridge?.mesh.removeFromParent();
  releaseBasin?.();
  for(const material of replacements.values())material.dispose();target.dispose();
  if(root.parent===horizonScene){horizonScene.remove(root);parent?.add(root);}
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

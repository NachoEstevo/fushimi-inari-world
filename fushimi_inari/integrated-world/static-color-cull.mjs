import {Frustum,Box3,Sphere,Vector3,Object3D,Matrix4,WebGPUCoordinateSystem} from 'three';
const hasShear=matrix=>{
 const e=matrix.elements,a=e[0]**2+e[1]**2+e[2]**2,b=e[4]**2+e[5]**2+e[6]**2,c=e[8]**2+e[9]**2+e[10]**2;
 return Math.abs(e[0]*e[4]+e[1]*e[5]+e[2]*e[6])>1e-6*Math.sqrt(a*b)||Math.abs(e[0]*e[8]+e[1]*e[9]+e[2]*e[10])>1e-6*Math.sqrt(a*c)||Math.abs(e[4]*e[8]+e[5]*e[9]+e[6]*e[10])>1e-6*Math.sqrt(b*c);
};
// Three transforms each object's local sphere again for every view. A static
// owner's answer cannot change, so keep the identical world sphere beside it.
// This serves shadow views too: it is the stock test, not a tighter one.
const WORLD_SPHERE=Symbol('static world sphere');
function intersectsCachedSphere(frustum){return frustum.intersectsSphere(this[WORLD_SPHERE]);}
// Sphere/plane frustum tests admit corner false positives. A sphere enclosing
// the entire view can safely reject some of them before shader construction.
// Only explicit static owners and the main camera qualify; never shadow views.
export function installStaticColorCull(renderer,camera,entries){
 const original=renderer.getRenderObjectFunction(),bounds=new Map(),seen=new Set(),center=new Vector3(),sphere=new Sphere(),box=new Box3(),matrix=new Matrix4(),corner=new Vector3();
 const frustum=new Frustum();let radius=Infinity,skipped=0,submitted=0;
 const cached=[];
 function cacheWorldSphere(object){
  if(typeof object.intersectsFrustum!=='function'||Object.hasOwn(object,'intersectsFrustum'))return;
  const source=object.boundingSphere!==undefined?object.boundingSphere:object.geometry?.boundingSphere;
  if(!source)return;
  object[WORLD_SPHERE]=source.clone().applyMatrix4(object.matrixWorld);
  object.intersectsFrustum=intersectsCachedSphere;cached.push(object);
 }
 for(const {object:root}of entries)root.traverse(object=>{
  if(seen.has(object)||!object.isMesh||object.isSkinnedMesh||object.morphTargetInfluences?.length)return;
  let shear=hasShear(object.matrixWorld);
  if(object.isInstancedMesh&&!shear)for(let i=0;i<object.count;i++){object.getMatrixAt(i,matrix);if(hasShear(matrix)){shear=true;break;}}
  if(object.onBeforeRender!==Object3D.prototype.onBeforeRender||[object.material].flat().some(m=>m?.positionNode||m?.vertexNode||m?.displacementMap))return;
  seen.add(object);let local;
  if(shear){
   local=object.isInstancedMesh?object.boundingBox:object.geometry?.boundingBox;
   if(!local&&object.geometry){if(object.isInstancedMesh)object.computeBoundingBox();else object.geometry.computeBoundingBox();local=object.isInstancedMesh?object.boundingBox:object.geometry.boundingBox;}
   if(local)box.copy(local).applyMatrix4(object.matrixWorld).getBoundingSphere(sphere);
  }else{
   local=object.isInstancedMesh?object.boundingSphere:object.geometry?.boundingSphere;
   if(!local&&object.geometry){if(object.isInstancedMesh)object.computeBoundingSphere();else object.geometry.computeBoundingSphere();local=object.isInstancedMesh?object.boundingSphere:object.geometry.boundingSphere;}
   if(local)sphere.copy(local).applyMatrix4(object.matrixWorld);
  }
  if(local){
   sphere.radius*=1.00001;
   if(Number.isFinite(sphere.radius)&&sphere.radius>=0&&[sphere.center.x,sphere.center.y,sphere.center.z].every(Number.isFinite)){
    // A sphere can intersect every plane while all actual vertices lie beyond
    // one of them. Snapshot a conservative box for the same static owner too.
    if(object.isInstancedMesh){if(!object.boundingBox)object.computeBoundingBox();box.copy(object.boundingBox);}
    else {if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();box.copy(object.geometry.boundingBox);}
    box.applyMatrix4(object.matrixWorld).expandByScalar(Math.max(.001,sphere.radius*1e-5));
    const valid=!box.isEmpty()&&[box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].every(Number.isFinite);
    bounds.set(object,{sphere:sphere.clone(),box:valid?box.clone():null});
    cacheWorldSphere(object);
   }
  }
 });
 // Keep r180's fixed dispatch signature; a rest array here costs every draw.
 function draw(object,scene,view,geometry,material,group,lightsNode,clippingContext,passId){
  const bound=bounds.get(object);
  if(view===camera&&bound&&(bound.sphere.center.distanceToSquared(center)>(radius+bound.sphere.radius+1e-3)**2||(bound.box&&!frustum.intersectsBox(bound.box)))){skipped++;return;}
  submitted++;return (original??renderer.renderObject).call(renderer,object,scene,view,geometry,material,group,lightsNode,clippingContext,passId);
 }
 renderer.setRenderObjectFunction(draw);
 return {update(){camera.updateWorldMatrix(true,false);frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);center.setFromMatrixPosition(camera.matrixWorld);const z=camera.reversedDepth?(camera.coordinateSystem===WebGPUCoordinateSystem?0:-1):1;radius=0;for(const x of [-1,1])for(const y of [-1,1])radius=Math.max(radius,corner.set(x,y,z).unproject(camera).distanceTo(center));},get stats(){return {skipped,submitted,radius,objects:bounds.size,cachedSpheres:cached.length};},dispose(){if(renderer.getRenderObjectFunction()===draw)renderer.setRenderObjectFunction(original);bounds.clear();for(const object of cached.splice(0)){delete object.intersectsFrustum;delete object[WORLD_SPHERE];}}};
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

import {Fn, If, float, vec3, uniform, varying, instancedBufferAttribute, positionWorld,
 cameraPosition, cameraProjectionMatrixInverse, screenUV, getViewPosition, isBackgroundDepth,
 smoothstep, sin, sqrt, max, min, abs, dot} from 'three/tsl';
import * as THREE from 'three/webgpu';

export const SHAFT_RAY_EPSILON=.000001;
export const SHAFT_MAX_INTEGRATED_LENGTH=8;

// A broad forward shoulder keeps shafts readable off-axis. The tighter
// lobe adds a soft peak toward the sun, with a finite gain even on-axis.
const shaftForwardScattering=Fn(([cosTheta])=>{
 const broad=smoothstep(-.58,.78,cosTheta).mul(.58);
 const tight=smoothstep(.72,.98,cosTheta).mul(.4);
 return broad.add(tight).add(.92);
}).setLayout({name:'shaftForwardScattering',type:'float',inputs:[{name:'cosTheta',type:'float'}]});

// The caller supplies stable, per-instance world-space center/radius and half-length/phase
// attributes alongside the proxy's instance matrices. All shafts share the unit sun axis.
// `depthTexture` must be a plain texture node bound to the already-rendered scene depth,
// not a PassTextureNode: that would schedule the scene pass from inside the volume pass.
export function createShaftVolumeNodes({depthTexture, centerRadius, lengthPhase}){
 const data=varying(instancedBufferAttribute(centerRadius));
 const meta=varying(instancedBufferAttribute(lengthPhase));
 const axis=uniform(new THREE.Vector3(0,1,0));
 const tint=uniform(new THREE.Color('#fff1cf')),strength=uniform(.025),time=uniform(0);
 const opacity=Fn(()=>{
  const delta=positionWorld.sub(cameraPosition);
  const ray=delta.div(delta.length().max(SHAFT_RAY_EPSILON));
  const rel=cameraPosition.sub(data.xyz), y=dot(rel,axis), dy=dot(ray,axis);
  const radial=rel.sub(axis.mul(y)), radialRay=ray.sub(axis.mul(dy));
  const a=dot(radialRay,radialRay), b=dot(radial,radialRay);
  const radius=max(data.w,.001), half=max(meta.x,.001);
  const c=dot(radial,radial).sub(radius.mul(radius));
  const disc=b.mul(b).sub(a.mul(c));
  // Avoid divisions by zero even on invalid paths: WGSL can evaluate both
  // sides of a select. Axial rays inside the cylinder have unbounded radial t.
  const root=sqrt(max(disc,0)), safeA=max(a,SHAFT_RAY_EPSILON);
  const radialNear=b.negate().sub(root).div(safeA),radialFar=b.negate().add(root).div(safeA);
  const parallel=a.lessThan(SHAFT_RAY_EPSILON);
  const radialValid=parallel.select(c.lessThanEqual(0),disc.greaterThanEqual(0));
  const rn=parallel.select(float(-100000),radialNear),rf=parallel.select(float(100000),radialFar);
  const safeDy=dy.greaterThanEqual(0).select(max(dy,SHAFT_RAY_EPSILON),min(dy,-SHAFT_RAY_EPSILON));
  const t0=half.negate().sub(y).div(safeDy),t1=half.sub(y).div(safeDy);
  const axialParallel=abs(dy).lessThan(SHAFT_RAY_EPSILON);
  const axialValid=axialParallel.select(abs(y).lessThanEqual(half),float(1).equal(1));
  const an=axialParallel.select(float(-100000),min(t0,t1)),af=axialParallel.select(float(100000),max(t0,t1));
  const start=max(max(rn,an),0), end=min(rf,af);
  const depth=depthTexture.sample(screenUV).r.toVar();
  const viewPos=getViewPosition(screenUV,depth,cameraProjectionMatrixInverse);
  // Perspective camera: reconstructed view-space distance is a ray distance.
  const opaqueDistance=isBackgroundDepth(depth).select(float(100000),viewPos.length());
  const span=max(min(end,opaqueDistance).sub(start),0);
  // Cross-section coordinates use a fixed world basis, common to all views.
  const fallback=axis.y.abs().greaterThan(.95).select(vec3(0,0,1),vec3(0,1,0));
  const right=axis.cross(fallback).normalize(),forward=axis.cross(right).normalize();
  // Evaluate the same opening in the plane perpendicular to the solar ray.
  // Its projection is constant all the way from the crown to the ground.
  const opening=q=>{
   const r=q.length().div(radius),edge=float(1).sub(smoothstep(.35,1,r));
   const u=dot(q,right).div(radius),v=dot(q,forward).div(radius);
   const openings=sin(u.mul(4.1).add(v.mul(2.7)).add(meta.y).add(sin(time.mul(.65).add(meta.y)).mul(.22)))
    .mul(sin(v.mul(4.7).sub(u.mul(2.3)).add(meta.y.mul(1.61)).sub(sin(time.mul(.43).add(meta.y.mul(1.31))).mul(.18))));
   return edge.mul(smoothstep(-.5,.6,openings).mul(.8).add(.2));
  };
  const sample=fraction=>{
   const p=rel.add(ray.mul(start.add(span.mul(fraction))));
   const h=dot(p,axis),q=p.sub(axis.mul(h));
   const ends=smoothstep(0,.22,h.div(half).add(1)).mul(float(1).sub(smoothstep(.55,1,h.div(half))));
   return opening(q).mul(ends);
  };
  const density=sample(1/6).add(sample(.5)).add(sample(5/6)).div(3);
  const valid=radialValid.and(axialValid);
  const distance=start.add(span.mul(.5));
  const fade=smoothstep(.05,.6,distance).mul(float(1).sub(smoothstep(28,48,distance)));
  // The ray points from the camera into the volume, and the axis toward the sun.
  // Their positive alignment means incoming sunlight continues toward the eye.
  const scattering=shaftForwardScattering(dy);
  const light=valid.select(density.mul(min(span,SHAFT_MAX_INTEGRATED_LENGTH)).mul(strength).mul(fade).mul(scattering),0).toVar();
  If(meta.z.greaterThan(.5).and(isBackgroundDepth(depth).not()),()=>{
   const surface=rel.add(ray.mul(opaqueDistance)),h=dot(surface,axis);
   // The source site records ground + 15 cm. A soft height window rejects
   // nearby railings and upper surfaces; opaque depth clips the projected light.
   const aboveGround=surface.y.add(axis.y.mul(half)).add(.15);
   const onGround=float(1).sub(smoothstep(.25,.75,abs(aboveGround)));
   const nearby=float(1).sub(smoothstep(28,48,opaqueDistance));
   light.addAssign(opening(surface.sub(axis.mul(h))).mul(onGround).mul(nearby).mul(strength).mul(2.2));
  });
  return light;
 })();
 return {opacity,tint,strength,time,axis};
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

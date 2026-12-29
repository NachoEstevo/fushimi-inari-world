import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createWaterAppearance} from './water-appearance.mjs';
const shader=()=>({uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader});
test('pond and lake use distinct opaque standard-light palettes with no emissive light source',()=>{const pond=createWaterAppearance({kind:'pond'}),lake=createWaterAppearance({kind:'lake'});assert.ok(pond.isMeshStandardMaterial&&lake.isMeshStandardMaterial);assert.notEqual(pond.color.getHex(),lake.color.getHex());for(const m of [pond,lake]){assert.equal(m.transparent,false);assert.equal(m.emissive.getHex(),0);assert.equal(m.side,THREE.DoubleSide);assert.equal(m.normalMap,null);}});
test('real Three r164 shader hooks retain standard lighting and never displace water vertices',()=>{const m=createWaterAppearance(),s=shader();m.onBeforeCompile(s);assert.ok(s.fragmentShader.includes('#include <lights_physical_fragment>'));assert.ok(s.fragmentShader.includes('#include <normal_fragment_maps>'));assert.ok(s.fragmentShader.includes('mat3( viewMatrix ) * vec3( waSlope.x, 0.0, waSlope.y )'));assert.ok(s.fragmentShader.includes('waViewSlope - normal * dot( waViewSlope, normal )'));assert.ok(s.fragmentShader.includes('faceDirection * waTangentSlope'));assert.ok(s.vertexShader.includes('instanceMatrix * waWorldPosition'));assert.ok(s.vertexShader.includes('batchingMatrix * waWorldPosition'));assert.ok(!/transformed\s*[+\-*]?=/.test(s.vertexShader));assert.ok(!/position\s*[+\-*]?=/.test(s.vertexShader));assert.ok(!s.fragmentShader.includes('totalEmissiveRadiance +='));});
test('updates and lighting modes retain uniform identities and the same shader program cache key',()=>{const m=createWaterAppearance(),c=m.userData.waterAppearance,u=c.uniforms,key=m.customProgramCacheKey(),s=shader();m.onBeforeCompile(s);for(const mode of ['gold','night','day']){const before=m.version;c.setMode(mode);c.update(17.25);assert.equal(m.version,before);assert.equal(m.customProgramCacheKey(),key);assert.equal(c.uniforms,u);assert.equal(s.uniforms.uWaTime,u.uWaTime);assert.equal(u.uWaTime.value,17.25);assert.equal(c.mode,mode);assert.equal(m.emissive.getHex(),0);}const old=u.uWaTime.value;assert.throws(()=>c.update(NaN),/finite/);assert.throws(()=>c.update(-1),/nonnegative/);assert.equal(u.uWaTime.value,old);assert.throws(()=>c.setMode('sunset'),/day, gold or night/);assert.equal(c.mode,'day');});
test('one shared material can compile independent shader variants while preserving stable controls',()=>{const m=createWaterAppearance({kind:'lake'}),a=shader(),b=shader();m.onBeforeCompile(a);m.onBeforeCompile(b);assert.equal(a.uniforms.uWaWaveA,b.uniforms.uWaWaveA);m.userData.waterAppearance.update(4.5);assert.equal(a.uniforms.uWaTime.value,4.5);assert.equal(b.uniforms.uWaTime.value,4.5);assert.equal(createWaterAppearance({kind:'pond'}).customProgramCacheKey(),m.customProgramCacheKey());assert.throws(()=>createWaterAppearance({kind:'sea'}),/pond, lake or shinike/);assert.throws(()=>m.onBeforeCompile({uniforms:{},vertexShader:'',fragmentShader:''}),/r164/);});
test('view-space tangent perturbation is camera-rotation equivariant for a tilted surface',()=>{const normal=new THREE.Vector3(.1,1,.2).normalize(),slope=new THREE.Vector3(.03,0,-.015),project=(n,v)=>n.clone().sub(v.clone().addScaledVector(n,-v.dot(n))).normalize(),expected=project(normal,slope),rotation=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.7,-1.1,.2)),rotated=project(normal.clone().transformDirection(rotation),slope.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(rotation)));assert.ok(expected.transformDirection(rotation).distanceTo(rotated)<1e-12);});

test('Shin-ike uses a muted olive palette with calm analytic normals in every lighting mode',()=>{const m=createWaterAppearance({kind:'shinike'}),ctl=m.userData.waterAppearance,shaderState=shader();m.onBeforeCompile(shaderState);assert.equal(ctl.kind,'shinike');assert.equal(m.roughness,.14);assert.equal(m.metalness,0);for(const mode of ['day','gold','night']){ctl.setMode(mode);const rgb=m.color;assert.ok(rgb.b<rgb.r&&rgb.b<rgb.g);assert.equal(m.transparent,true);assert.equal(m.emissive.getHex(),0);}assert.equal(ctl.uniforms.uWaWaveA.value.z,.014);assert.equal(ctl.uniforms.uWaWaveB.value.z,.009);assert.ok(!/transformed\s*[+\-*]?=/.test(shaderState.vertexShader));});

test('Shin-ike exposes water IOR specular response and retains a caller-owned static environment across modes/time',()=>{const m=createWaterAppearance({kind:'shinike'}),environment=new THREE.CubeTexture(),control=m.userData.waterAppearance;assert.equal(m.isMeshPhysicalMaterial,true);assert.equal(m.ior,1.333);assert.equal(m.specularIntensity,1);assert.equal(m.metalness,0);assert.equal(m.transmission,0);assert.equal(m.clearcoat,0);const f0=((m.ior-1)/(m.ior+1))**2;assert.ok(f0>.020&&f0<.021);m.envMap=environment;m.envMapIntensity=1.15;const version=m.version;for(const [mode,roughness]of [['day',.14],['gold',.13],['night',.17]]){control.setMode(mode);control.update(42.5);assert.equal(m.roughness,roughness);assert.equal(m.envMap,environment);assert.equal(m.envMapIntensity,1.15);assert.equal(m.version,version);assert.equal(control.uniforms.uWaTime.value,42.5);assert.equal(m.ior,1.333);assert.equal(m.metalness,0);}const physical={uniforms:{},vertexShader:THREE.ShaderLib.physical.vertexShader,fragmentShader:THREE.ShaderLib.physical.fragmentShader};m.onBeforeCompile(physical);assert.ok(physical.fragmentShader.includes('#include <lights_physical_fragment>'));assert.ok(physical.fragmentShader.includes('#include <envmap_physical_pars_fragment>'));assert.ok(physical.fragmentShader.includes('normal = normalize( normal - faceDirection * waTangentSlope )'));assert.ok(!/transformed\s*[+\-*]?=/.test(physical.vertexShader));});

test('Shin-ike gloss/ripple changes preserve other pond and lake optical settings in every mode',()=>{for(const [kind,day,a,b]of [['pond',.28,.008,.005],['lake',.24,.021,.012]]){const m=createWaterAppearance({kind}),c=m.userData.waterAppearance;assert.equal(m.isMeshPhysicalMaterial,undefined);assert.equal(m.metalness,.08);assert.equal(m.roughness,day);assert.equal(c.uniforms.uWaWaveA.value.z,a);assert.equal(c.uniforms.uWaWaveB.value.z,b);c.setMode('gold');assert.equal(m.roughness,day);c.setMode('night');assert.equal(m.roughness,.34);assert.equal(m.envMap,null);}});

test('only Shin-ike uses angle-dependent single-pass native alpha and keeps opacity/depth settings through lighting/time updates',()=>{const water=createWaterAppearance({kind:'shinike'}),control=water.userData.waterAppearance,environment=new THREE.CubeTexture();water.envMap=environment;water.envMapIntensity=1.15;for(const mode of ['day','gold','night']){control.setMode(mode);control.update(83);assert.equal(water.opacity,.62);assert.equal(water.transparent,true);assert.equal(water.depthWrite,false);assert.equal(water.depthTest,true);assert.equal(water.forceSinglePass,true);assert.equal(water.side,THREE.DoubleSide);assert.equal(water.blending,THREE.NormalBlending);assert.equal(water.premultipliedAlpha,false);assert.equal(water.transmission,0);assert.equal(water.envMap,environment);assert.equal(water.envMapIntensity,1.15);}const shaderState={uniforms:{},vertexShader:THREE.ShaderLib.physical.vertexShader,fragmentShader:THREE.ShaderLib.physical.fragmentShader};water.onBeforeCompile(shaderState);assert.ok(shaderState.fragmentShader.includes('#include <opaque_fragment>'));assert.ok(THREE.ShaderChunk.opaque_fragment.includes('gl_FragColor = vec4( outgoingLight, diffuseColor.a )'));for(const kind of ['pond','lake']){const m=createWaterAppearance({kind});assert.equal(m.opacity,1);assert.equal(m.transparent,false);assert.equal(m.depthWrite,true);assert.equal(m.forceSinglePass,false);}});


test('multiscale ripples use world coordinates after instance transforms and keep a bounded gentle slope',()=>{
 for(const kind of ['pond','lake','shinike']){
  const m=createWaterAppearance({kind}),s=shader();m.onBeforeCompile(s);
  const a=m.userData.waterAppearance.uniforms.uWaWaveA.value,b=m.userData.waterAppearance.uniforms.uWaWaveB.value;
  const originalBound=a.z*Math.hypot(a.x,a.y)+b.z*Math.hypot(b.x,b.y);
  const da=Math.hypot(a.x,a.y)+1.7*Math.hypot(-.41,.67),db=Math.hypot(b.x,b.y)+1.4*Math.hypot(.73,.29);
  const crosswind=kind==='shinike'?.00148*(Math.hypot(7.61,-1.5)+1.7*da)+.00133*(Math.hypot(1.71,7.84)+1.85*db):0;
  assert.equal(s.fragmentShader.includes('waE + 1.7 * waDa'),kind==='shinike');
  const multiscaleBound=(kind==='shinike'?.23:.40)*(a.z*da+b.z*db)+.30*a.z*Math.hypot(.53,-.37)+.07*b.z*Math.hypot(5.13,2.41)+crosswind;
  assert.ok(multiscaleBound<originalBound,`${kind} maximum gradient stays calm`);
  assert.ok(s.vertexShader.indexOf('instanceMatrix * waWorldPosition')<s.vertexShader.indexOf('vWaWorldXZ = ( modelMatrix * waWorldPosition ).xz'));
  assert.ok(s.vertexShader.indexOf('batchingMatrix * waWorldPosition')<s.vertexShader.indexOf('instanceMatrix * waWorldPosition'));
  assert.ok(s.fragmentShader.includes('uWaWaveA.xy + 1.7 * vec2( -0.41, 0.67 ) * cos( waWarpA )'));
  assert.ok(s.fragmentShader.includes('uWaWaveB.xy + 1.4 * vec2( 0.73, 0.29 ) * cos( waWarpB )'));
  for(const phase of ['waPhaseA','waPhaseB','waPhaseC','waPhaseD'])assert.ok(s.fragmentShader.includes(`cos( ${phase} )`));
  assert.ok(s.fragmentShader.includes('dot( vWaWorldXZ, vec2( 0.53, -0.37 ) ) + uWaTime * 0.19'));
  assert.ok(s.fragmentShader.includes('dot( vWaWorldXZ, vec2( 5.13, 2.41 ) ) - uWaTime * 0.83'));
  assert.ok(!s.fragmentShader.includes('sin( waPhaseA ) * sin( waPhaseB )'));
 }
});


test('cross-axis phase modulation obeys the analytic gradient chain rule',()=>{
 const m=createWaterAppearance({kind:'shinike'}),u=m.userData.waterAppearance.uniforms;
 for(const [wave,warp,amount,drift]of [[u.uWaWaveA.value,[-.41,.67],1.7,-.11],[u.uWaWaveB.value,[.73,.29],1.4,.14]]){
  for(const [x,z,time]of [[0,0,0],[3.2,-7.1,4.5],[-21,13,99]]){
   const height=(px,pz)=>Math.sin(px*wave.x+pz*wave.y+time*wave.w+amount*Math.sin(px*warp[0]+pz*warp[1]+time*drift));
   const w=x*warp[0]+z*warp[1]+time*drift,phase=x*wave.x+z*wave.y+time*wave.w+amount*Math.sin(w),epsilon=1e-5;
   const gradient=[wave.x,wave.y].map((k,i)=>(k+amount*warp[i]*Math.cos(w))*Math.cos(phase));
   assert.ok(Math.abs(gradient[0]-(height(x+epsilon,z)-height(x-epsilon,z))/(2*epsilon))<1e-7);
   assert.ok(Math.abs(gradient[1]-(height(x,z+epsilon)-height(x,z-epsilon))/(2*epsilon))<1e-7);
  }
 }
});

test('Shin-ike reveals the bed head-on and retains grazing reflection coverage without changing other water shaders',()=>{
 const water=createWaterAppearance({kind:'shinike'}),s=shader();water.onBeforeCompile(s);
 assert.ok(s.fragmentShader.includes('diffuseColor.a = mix( opacity, 0.94, waGrazing )'));
 assert.ok(s.fragmentShader.includes('abs( dot( normal, normalize( vViewPosition ) ) )'));
 assert.ok(s.fragmentShader.indexOf('float waFacing')>s.fragmentShader.indexOf('normal = normalize( normal - faceDirection * waTangentSlope )'));
 assert.ok(s.fragmentShader.indexOf('diffuseColor.a = mix')<s.fragmentShader.indexOf('#include <opaque_fragment>'));
 assert.ok(s.fragmentShader.includes('roughnessFactor + 0.012 * waRoughPatch'));
 for(const kind of ['pond','lake']){const other=shader();createWaterAppearance({kind}).onBeforeCompile(other);assert.ok(!other.fragmentShader.includes('waFacing'));assert.ok(!other.fragmentShader.includes('waRoughPatch'));}
 const missing=shader();missing.fragmentShader=missing.fragmentShader.replace('#include <opaque_fragment>','');assert.throws(()=>water.onBeforeCompile(missing),/physical shader hooks/);
});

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

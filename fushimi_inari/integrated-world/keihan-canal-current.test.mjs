import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanApproach,keihanApproachLayout} from './keihan-approach.mjs';
import {canalBankX} from './keihan-canal.mjs';
import {createInariStationArrivalSpec} from './inari-station-arrival-spec.mjs';
import {createKeihanJrCrossingSpec} from './keihan-jr-crossing-detail.mjs';
import {ledgeWidth,bankShrubs,canalFittings,canalTrees} from './keihan-canal-banks.mjs';
import {canalSkyline,skyline} from './keihan-canal-skyline.mjs';
import {canalWaves,finishCanalWater} from './keihan-canal-current.mjs';
import {canalMasonry} from './keihan-canal-masonry.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const floor=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const layout=keihanApproachLayout(features,floor);
const fixture=()=>buildKeihanApproach(new THREE.Group(),features,floor);

test('the west bank guard ends outside both railings of the oblique pedestrian deck',()=>{
 const {bridge,canal}=layout,parts=[];
 canalFittings(parts,-105,-70,floor.terrainHeight,canal.waterY);
 const p=parts[0].attributes.position;
 let north=-Infinity,south=Infinity;
 for(let i=0;i<p.count;i++){
  if(p.getY(i)<canal.waterY+1.7)continue;
  const [,v]=bridge.relative(p.getX(i),p.getZ(i));
  if(v<0)north=Math.max(v,north);
  else south=Math.min(v,south);
 }
 // Neither a post projecting into the walk nor a gap at the corner.
 assert.ok(north< -3.04&&north> -3.15,north);
 assert.ok(south>6.29&&south<6.4,south);
 parts[0].dispose();
});

test('reduced motion freezes the current and Zen resumes from the same phase',()=>{
 const {group,drawBatches}=fixture();
 const {material,geometry}=group.getObjectByName('Keihan approach water');
 assert.equal(drawBatches,8);
 assert.equal(geometry.attributes.position.count/3,210);
 const effect=material.userData.waterAppearance,time=effect.uniforms.uWaTime;
 const version=material.version;
 effect.update(.08);
 assert.equal(time.value,.08);
 effect.update(64,0);effect.update(901,0);
 assert.equal(time.value,.08);
 effect.update(901.06,.5);
 assert.ok(Math.abs(time.value-.11)<1e-9);
 for(const mode of ['night','gold','day']){
  effect.setMode(mode);
  assert.equal(effect.mode,mode);
  assert.ok(Math.abs(time.value-.11)<1e-9);
  assert.equal(material.version,version);
 }
 effect.update(901.10);
 assert.ok(Math.abs(time.value-.15)<1e-9);
 effect.update(30000);
 assert.ok(time.value<=.251);
 assert.throws(()=>effect.update(NaN),RangeError);
 assert.throws(()=>effect.update(-1),RangeError);
 assert.throws(()=>effect.update(30100,-1),RangeError);
 assert.throws(()=>effect.setMode('dusk'),RangeError);
});

test('two different banks, finite slopes and retaining courses fit within 1 MiB including mip levels',()=>{
 const map=canalSkyline(features,floor.terrainHeight,layout.canal.waterY,layout.bridge.west[2]);
 const {width,height}=skyline;
 const {data}=map.image;
 const at=(x,y,east)=>data[4*(x+width*(y+(east?height:0)))+3];
 for(const east of [true,false])for(let x=0;x<width;x++){
  assert.equal(at(x,0,east),0);
  assert.equal(at(x,height-1,east),255);
 }
 // At z=-70 the lower bank pines interrupt the reflected sky.
 const d=-70-layout.bridge.west[2],x=Math.floor(width*(.5+skyline.scale*d/(skyline.reach+Math.abs(d))));
 assert.equal(at(x,35,true),0);
 assert.notDeepEqual(data.slice(0,data.length/2),data.slice(data.length/2));
 const wave=canalWaves(),stone=canalMasonry();
 assert.equal(wave.wrapS,THREE.RepeatWrapping);
 assert.equal(wave.wrapT,THREE.RepeatWrapping);
 assert.deepEqual(wave.image.data,canalWaves().image.data);
 for(const channel of [0,1]){
  const field=wave.image.data.filter((_,i)=>i%4===channel);
  const mean=field.reduce((s,x)=>s+x,0)/field.length;
  const rms=Math.sqrt(field.reduce((s,x)=>s+(x-mean)**2,0)/field.length);
  assert.ok(Math.abs(mean-128)<1.5);
  assert.ok(rms>10&&rms<68);
 }
 let bytes=0;
 for(const texture of [map,wave,stone]){
  assert.ok(texture.isDataTexture&&texture.generateMipmaps&&!texture.isRenderTargetTexture);
  for(let {width:w,height:h}=texture.image;;w=Math.max(w/2,1),h=Math.max(h/2,1)){
   bytes+=w*h*4;
   if(w===1&&h===1)break;
  }
 }
 assert.ok(bytes<1024*1024);
});

// Compile the same TSL branches without a browser. Only the backend's
// sample instruction printer is replaced. Capture every bound texture.
function samples(mesh,node){
 const calls=[];
 const builder=new THREE.NodeBuilder(mesh,{backend:{isWebGPUBackend:true},debug:{diagnostics:false}});
 builder.camera=new THREE.PerspectiveCamera();
 builder.setShaderStage('fragment');
 builder.generateTextureLevel=(map,sampler,coords,level)=>{
  calls.push(map);
  return 'sampleLevel('+sampler+', '+coords+', '+level+')';
 };
 return {code:builder.flowStagesNode(node,'vec3').code,calls};
}

test('water maps are sampled only nearby and match both actual ledges',{skip:!THREE.TSL},async()=>{
 const water=fixture().group.getObjectByName('Keihan approach water');
 const p=water.geometry.attributes.position,original=p.array.slice();
 // Node resolves three/webgpu but not the browser import map for water.
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 water.material=createWaterAppearance();
 finishCanalWater(water,layout,features,floor);
 const {material:m,geometry:g}=water;
 assert.deepEqual(p.array,original);
 const gap=g.attributes.canalBanks;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(Math.abs(gap.getX(i)-(x-canalBankX(-1,z)-ledgeWidth(-1)))<1e-5);
  assert.ok(Math.abs(gap.getY(i)-(canalBankX(1,z)-x-ledgeWidth(1)))<1e-5);
 }
 const {code,calls}=samples(water,m.emissiveNode);
 assert.equal(calls.length,3);
 assert.equal(calls[0],calls[1]);
 assert.match(calls[2].name,/bank elevations/);
 const start=code.indexOf('< 150.0'),end=code.lastIndexOf('}');
 assert.ok(start>0);
 assert.equal((code.slice(start,end).match(/sampleLevel\(/g)??[]).length,3);
 const shader=m.emissiveNode;
 for(const mode of ['night','gold','day'])m.userData.waterAppearance.setMode(mode);
 assert.equal(m.emissiveNode,shader);
});

test('clipping twice keeps the same stone shader and masks out all deck vertices',{skip:!THREE.TSL},()=>{
 const result=fixture();
 const ground=[-290,32,-500,-180,32,-500,-180,32,300,-290,32,-500,-180,32,300,-290,32,300];
 result.clipTerrain(ground);
 const mesh=result.group.getObjectByName('Keihan approach concrete'),node=mesh.material.colorNode;
 const {code,calls}=samples(mesh,node);
 assert.equal(calls.length,1);
 assert.match(code,/< 135\.0/);
 assert.ok(code.indexOf('sampleLevel(')>code.indexOf('< 135.0'));
 result.clipTerrain(ground);
 assert.equal(mesh.material.colorNode,node);
 const {canalWall,position}=mesh.geometry.attributes;
 const start=result.group.userData.bankRimVertexStart;
 assert.ok(start>0&&start<position.count);
 assert.ok(canalWall.array.every((weight,i)=>weight===(i<start?0:1)));
});

test('all east-bank shrub volumes clear both curved train envelopes and the walking deck',()=>{
 const source=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial(),1);
 source.name='Irregular open pine tiers with fine radial needle fans';
 source.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.5);
 const root=new THREE.Group(),group=new THREE.Group();
 root.add(source);
 canalTrees(root,group,[],-224,-112,floor.terrainHeight);
 canalTrees(root,group,[],-112,4,floor.terrainHeight);
 assert.equal(group.children.length,2);
 const m=new THREE.Matrix4(),p=new THREE.Vector3();
 for(const mesh of group.children){
  assert.equal(mesh.geometry,source.geometry);
  assert.equal(mesh.material,source.material);
  assert.equal(mesh.castShadow,false);
 }
 // Two public viewpoints on opposite sidewalks. Looking along either
 // reach must not pull in the opposite crown batch.
 const camera=new THREE.PerspectiveCamera(45,1364/720,.06,1800);
 function visible(position,target){
  camera.position.set(...position);camera.lookAt(...target);camera.updateMatrixWorld();
  const matrix=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const frustum=new THREE.Frustum().setFromProjectionMatrix(matrix);
  return group.children.filter(mesh=>frustum.intersectsObject(mesh)).map(m=>m.count);
 }
 assert.deepEqual(visible([-225.19,34.02,-90.84],[-223.09,32.48,-92.67]),[33+8]);
 assert.deepEqual(visible([-221.43,34.2,-83.16],[-217,30.57,-65]),[21+4]);
 assert.equal(bankShrubs.length,12);
 const station=createInariStationArrivalSpec(features,floor);
 const {tracks}=createKeihanJrCrossingSpec(features,floor,station);
 for(let i=0;i<bankShrubs.length;i++){
  const mesh=group.children[i<8?0:1];
  const index=i<8?mesh.count-8+i:mesh.count-12+i;
  mesh.getMatrixAt(index,m);
  p.setFromMatrixPosition(m);
  assert.ok(Math.abs(p.z-bankShrubs[i][0])<1e-5);
  // Evergreen spray centers are inside unit spheres and each tip extends
  // by at most 0.20 * sqrt(384/64), in the unscaled local coordinates.
  const r=1.5*m.getMaxScaleOnAxis();
  const [,v]=layout.bridge.relative(p.x,p.z);
  assert.ok(Math.abs(v-1.625)>4.625+r);
  for(const track of tracks){
   for(let d=-40;d<40;d+=.25){
    const [x,,z]=track.at(d).position;
    assert.ok(Math.hypot(p.x-x,p.z-z)>r+1.7+.125);
   }
  }
 }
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

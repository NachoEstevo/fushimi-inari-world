import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildKeihanStation} from './keihan-station.mjs';
import {postLines,postX,roofOutline} from './keihan-platform-canopy.mjs';
import {wallX} from './keihan-station-platform.mjs';
import {warningRuns} from './station-tactile-detail.mjs';
import {createStationMaterialStudy} from './webgpu-station-materials.mjs';
import {platformUV} from './keihan-platform-light.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
function fixture(){
 const t=()=>Object.assign(new THREE.DataTexture(new Uint8Array([250,250,250,255]),1,1),{channel:1});
 const maps={ao:t(),light:t()};
 const station=buildKeihanStation(new THREE.Group(),{},features,{height:()=>30.03},{platformLight:maps});
 return {maps,station};
}
test('platform, wall and ramp share static visibility and indirect fixture light in both modes',()=>{
 const {maps,station}=fixture();
 const base=station.group.children.filter(m=>m.material?.aoMap===maps.ao);
 assert.equal(base.length,5);
 const geometries=base.map(m=>m.geometry);
 const study=createStationMaterialStudy(station);
 study.setEnabled(true);
 let disposed=0;
 for(const t of Object.values(maps))t.addEventListener('dispose',()=>disposed++);
 for(const mode of ['balanced','high','balanced','high']){
  study.setQuality(mode);
  for(const [i,m]of base.entries()){
   assert.equal(m.geometry,geometries[i],'no copy of the second UV channel on tier change');
   assert.equal(m.material.aoMap,maps.ao);
   assert.equal(m.material.lightMap,maps.light);
   assert.equal(m.geometry.attributes.uv1.count,m.geometry.attributes.position.count);
   assert.ok(m.geometry.attributes.uv1.array.every(Number.isFinite));
  }
  if(mode==='high'){
   assert.equal(study.stats.surfaces.textures,6);
   assert.equal(study.stats.surfaces.geometryUVs,0);
  }
 }
 station.trainGroup.traverse(o=>{if(o.isMesh)assert.notEqual(o.material.aoMap,maps.ao);});
 study.dispose();assert.equal(disposed,0,'renderer palette does not dispose scene textures');
});

test('the four charts are disjoint through the passenger area and the ramp registration follows its grade',()=>{
 const {station:{spec}}=fixture();
 const u=(...p)=>platformUV(...p,spec)[0];
 for(const z of [-200,-184,-168,-157]){
  const east=u('deck',-309,0,z),west=u('deck',-319,0,z);
  assert.ok(0<east&&east<west&&west<u('wall',wallX(z),0,z));
  assert.ok(u('wall',wallX(z),3.1,z)<u('ramp',...spec.gate.rampHead));
 }
 const head=platformUV('ramp',...spec.gate.rampHead,spec);
 const foot=platformUV('ramp',...spec.gate.rampFoot,spec);
 assert.ok(Math.abs(head[0]-foot[0])<1e-9&&head[1]<foot[1]);
 for(const [name,w,h]of [['occlusion',640,1392],['practicals',320,696]]){
  const buffer=readFileSync(new URL('../assets/textures/keihan/'+name+'-v1.webp',import.meta.url));
  assert.equal(buffer.toString('ascii',8,16),'WEBPVP8 ');
  assert.deepEqual([buffer.readUInt16LE(26)&16383,buffer.readUInt16LE(28)&16383],[w,h]);
  assert.ok(buffer.length<43000);
 }
});

test('the support line reaches the soffit inside the rain mask and stays out of the door and walk corridor',()=>{
 const {station}=fixture(),p=station.spec.route.platformDoor;
 const posts=station.colliders.filter(c=>c.args.at(-1)==='keihan-canopy-post');
 assert.equal(posts.length,postLines.length);
 const outline=roofOutline(),v=new THREE.Vector3();
 for(const [i,z]of postLines.entries()){
  assert.ok(Math.abs(postX(z)-posts[i].args[0])<.00001);
  assert.ok(Math.abs(z-p[2])>1.5&&Math.abs(postX(z)-p[0])>.7);
  for(let j=0;j<4;j++){
   const a=outline[j],b=outline[(j+1)%4];
   v.set(postX(z)-a[0],0,z-a[2]);
   assert.ok((b[0]-a[0])*v.z-(b[2]-a[2])*v.x>0);
  }
 }
});

test('the painted warning dots match the caps down each oblique strip, including both ends',()=>{
 const {station}=fixture(),spec=station.spec;
 const study=createStationMaterialStudy(station);
 study.setEnabled(true);study.setQuality('high');
 const strip=station.group.children.find(m=>m.material?.userData.stationMaterialStudy==='tactile');
 assert.equal(strip.material.map,strip.material.bumpMap);
 const relief=station.group.getObjectByName('Keihan central warning studs');
 assert.equal(study.stats.tactileDetail.triangles,64000);
 const m=new THREE.Matrix4(),q=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 const ray=new THREE.Raycaster(undefined,new THREE.Vector3(0,-1,0),0,.2);
 station.group.updateMatrixWorld(true);
 const runs=warningRuns(spec);
 for(const [k,run] of runs.entries())for(const j of [0,15,236,run.columns-1])for(const row of [0,2,4]){
  relief.getMatrixAt((k*run.columns+j)*5+row,m);
  q.setFromMatrixPosition(m);ray.ray.origin.copy(q).addScaledVector(up,.1);
  const hit=ray.intersectObject(strip)[0];
  assert.ok(hit);
  for(const n of hit.uv.toArray()){
   const phase=n*25;
   assert.ok(Math.abs(phase-Math.floor(phase)-.5)<.002);
  }
 }
 study.dispose();
});

test('sunlight crosses closed train windows while the mullions keep their shadows',()=>{
 const {station}=fixture(),windows=[];
 let casters=0;
 station.trainGroup.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material.transparent)windows.push(o);
  else if(o.castShadow)casters++;
 });
 assert.equal(windows.length,3,'main glazing and two moving panes');
 assert.ok(windows.every(w=>!w.castShadow&&w.receiveShadow));
 assert.ok(casters>8);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {refineShrineBuilding} from './shrine-building-refinements.mjs';
import {refineRomonGate} from './romon-gate.mjs';
import {replaceRomonKitsune} from './romon-kitsune.mjs';
import {romonLampLocations} from './romon-lanterns.mjs';
import {withoutPart} from './romon-export-detail.mjs';

async function fixture(){
  const previous=globalThis.document,glyphs=[];
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({
    fillText:text=>glyphs.push(text)
  },{get:(target,k)=>target[k]??(()=>{})})})};
  try{
    const bytes=await readFile(new URL('romon.glb',import.meta.url));
    const gltf=await new GLTFLoader().register(()=>({name:'stub-image',loadTexture:()=>Promise.resolve(new THREE.Texture())}))
      .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
    const {scene}=gltf;
    const m=new Proxy({},{get:(t,k)=>t[k]??=new THREE.MeshStandardMaterial({name:String(k)})});
    refineShrineBuilding(scene,'romon',m);
    const kit=replaceRomonKitsune(scene);
    let yields=0;
    const stats=await refineRomonGate(scene,m,()=>{yields++;});
    scene.updateMatrixWorld(true);
    return {scene,stats,m,yields,glyphs,kit};
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
}

test('Rōmon exports accept all five matched changes with one cloth, one enamel atlas, and the authored lamp material',async()=>{
  const {scene,stats,m,yields,glyphs,kit}=await fixture();
  assert.ok(kit.built&&stats.built&&stats.outerTorii&&stats.guardians&&stats.wallLanterns&&stats.lattice);
  assert.equal(stats.figures,2);assert.equal(stats.screens,4);
  assert.ok(stats.triangles<22500&&stats.batches<=9&&yields>=5);
  assert.ok(glyphs.join('').includes('伏伏見見稲稲荷荷大大社社'));
  const tiles=new Set(),lights=new Set();
  let triangles=0;
  scene.traverse(o=>{
    if(!o.isMesh)return;
    triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
    if(o.material.name==='Rōmon · enamel, hardware and blinds')tiles.add(o.material.map);
    if(o.material===m.lanternGlowMat)lights.add(o);
  });
  assert.equal(tiles.size,1);
  assert.equal(lights.size,2,'one retained source chamber batch plus the new post-mounted chambers');
  assert.ok(triangles<156000,'gatehouse including both sculptures');
  const already=await refineRomonGate(scene,m,()=>assert.fail('must not duplicate parts'));
  assert.equal(already,stats);
});

test('cloth clears the walker, gilt face stays visible, and inner piers and open leaves leave the portal unobstructed',async()=>{
  const {scene}=await fixture();
  const cloth=scene.getObjectByName('Romon cloth panels · integrated repair');
  assert.equal(cloth.children.length,5);
  assert.equal(new Set(cloth.children.map(o=>o.material.map)).size,1);
  assert.ok(new THREE.Box3().setFromObject(cloth).min.y-2.108>2.04);
  const front=(x,y)=>new THREE.Raycaster(new THREE.Vector3(x,y,5),new THREE.Vector3(0,0,-1),0,10);
  for(const x of [-1.48,0,1.48])for(const y of [2.62,3.38,3.81,4.09]){
    assert.equal(front(x,y).intersectObject(scene).length,0,'constant clear width at eye level');
  }
  assert.equal(front(0,8.45).intersectObject(scene)[0]?.object.material.name,'Rōmon · enamel, hardware and blinds');
  const strut=new THREE.Raycaster(new THREE.Vector3(0,7.59,24),new THREE.Vector3(0,0,-1),0,3).intersectObject(scene);
  assert.equal(strut[0]?.object.name,'MAT_Vermilion_ShuIro');
});

test('both leaves have recessed joints, raised nail plates and inset hinge caps facing the passage',async()=>{
  const {scene,m}=await fixture();
  for(const side of [-1,1]){
    const hit=(y,z)=>new THREE.Raycaster(new THREE.Vector3(0,y,z),new THREE.Vector3(side,0,0)).intersectObject(scene)[0];
    const board=hit(3.85,-.987),seam=hit(3.85,-.821),stud=hit(3.61,-.987),cap=hit(2.35,-.25);
    assert.equal(board.object.material,m.vermilionMat);
    assert.ok(seam.distance>board.distance+.004&&seam.distance<board.distance+.007);
    assert.equal(stud.object.material.name,'Rōmon · enamel, hardware and blinds');
    assert.equal(cap.object.material,stud.object.material);
    assert.ok(stud.distance<board.distance-.01&&cap.distance>1.59);
  }
});

test('lamp locations follow the complete shrine transform, and unknown geometry is left untouched',()=>{
  const p=romonLampLocations(new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(-2,40,1));
  assert.equal(p.hanging.length,4);assert.equal(p.standing.length,2);
  assert.ok(Math.abs(p.standing[0][0]+8.8)<.0001&&Math.abs(p.standing[0][1]-42.64)<.0001);
  const fixture=new THREE.Mesh(new THREE.BoxGeometry()),index=fixture.geometry.index;
  assert.equal(withoutPart(fixture,()=>true,108),null);
  assert.equal(fixture.geometry.index,index);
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

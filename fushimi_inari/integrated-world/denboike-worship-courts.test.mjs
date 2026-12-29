import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {textureTierURL} from './texture-streaming.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {buildDenboikeWorshipCourts} from './denboike-worship-courts.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../geography/'+file,import.meta.url)));
const terrain=read('terrain.json'),features=read('features.json');
const ground=(x,z)=>heightAt(terrain,x,z);
const materials=Object.fromEntries(['vermilionMat','entryStoneMat','roofMat','blackNemakiMat'].map(key=>[key,new THREE.MeshStandardMaterial()]));
const pathIds=['way/439990445','way/626342296'];

test('the southern worship shelter and separate Tsukihi court replace their own mapped footprints',()=>{
  const url=new URL('../assets/textures/denboike-nameboards-v1.webp',import.meta.url).href;
  const balanced=textureTierURL(url,'balanced');
  assert.equal(textureTierURL(url,'high'),balanced);
  assert.ok(readFileSync(new URL(balanced)).length<14*1024);
  const root=new THREE.Group(),colliders=[];
  const result=buildDenboikeWorshipCourts(root,features,materials,ground,colliders);
  assert.deepEqual(result.builtIds,['way/626342297','way/626177617','way/439990442','way/626342295']);
  assert.equal(result.group.children.length,3);
  assert.ok(result.stats.triangles>350&&result.stats.triangles<6700);
  assert.ok(result.stats.batches<=19);
  assert.equal(colliders.length,13);
  const pose=new THREE.Vector3();root.updateMatrixWorld(true);
  result.group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    assert.equal(mesh.castShadow,false);
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      pose.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
      const localHeight=pose.y-ground(pose.x,pose.z);
      const house=mesh.parent.name==='Denboike timber headquarters';
      assert.ok(house?localHeight>-2.5&&localHeight<8:localHeight>-.60&&localHeight<4.15,`out of grade ${localHeight}`);
    }
  });
  assert.equal(buildDenboikeWorshipCourts(root,features,materials,ground,colliders).group,result.group);
  assert.equal(colliders.length,13);
});

test('both mapped spur centrelines and the three-step approach retain pedestrian clearance',()=>{
  const colliders=[];
  buildDenboikeWorshipCourts(new THREE.Group(),features,materials,ground,colliders);
  assert.equal(features.paths.find(p=>p.id===pathIds[0]).tags.step_count,'3');
  for(const id of pathIds){
    const {points:[a,b]}=features.paths.find(p=>p.id===id);
    for(let i=0;i<=100;i++){
      const x=a[0]+(b[0]-a[0])*i/100,z=a[2]+(b[2]-a[2])*i/100;
      for(const {type,args} of colliders){
        const dx=x-args[0],dz=z-args[1];
        if(type==='cylinder')assert.ok(Math.hypot(dx,dz)-args[2]>.50);
        else{
          const yaw=args[4],u=dx*Math.cos(yaw)-dz*Math.sin(yaw),v=dx*Math.sin(yaw)+dz*Math.cos(yaw);
          assert.ok(Math.hypot(Math.max(0,Math.abs(u)-args[2]),Math.max(0,Math.abs(v)-args[3]))>.50);
        }
      }
    }
  }
});

test('unmapped or displaced approaches never claim a building',()=>{
  const root=new THREE.Group(),colliders=[];
  const shifted={...features,buildings:features.buildings.filter(b=>['way/626342297','way/626177617'].includes(b.id)),paths:features.paths.filter(p=>pathIds.includes(p.id)).map(p=>({...p,points:p.points.map(([x,y,z])=>[x+45,y,z])}))};
  assert.deepEqual(buildDenboikeWorshipCourts(root,shifted,materials,ground,colliders).builtIds,[]);
  assert.deepEqual(buildDenboikeWorshipCourts(root,features,materials,()=>NaN,colliders).builtIds,[]);
  assert.equal(root.children.length,0);assert.equal(colliders.length,0);
});

test('the surveyed rear building keeps its broad pitched roof and a low open porch',()=>{
  const root=new THREE.Group(),colliders=[];
  const result=buildDenboikeWorshipCourts(root,features,materials,ground,colliders);
  const h=result.group.getObjectByName('Denboike timber headquarters');
  h.updateWorldMatrix(true,true);
  const pose=new THREE.Vector3();
  const ray=(u,z,dy)=>{
    const o=h.localToWorld(pose.set(u,0,z).clone());
    o.y=ground(o.x,o.z)+dy;
    return new THREE.Raycaster(o,new THREE.Vector3(0,1,0),0,20).intersectObject(h,true).map(hit=>hit.point.y-ground(o.x,o.z));
  };
  const solids=colliders.filter(s=>s.args.at(-1)==='denboike_enclosed_headquarters');
  assert.equal(solids.length,2);
  const porch=h.localToWorld(new THREE.Vector3(2.4,0,2));
  for(const {args:[x,z,hw,hd,yaw]} of solids){
    const u=(porch.x-x)*Math.cos(yaw)-(porch.z-z)*Math.sin(yaw);
    const v=(porch.x-x)*Math.sin(yaw)+(porch.z-z)*Math.cos(yaw);
    assert.ok(Math.abs(u)>hw+.5||Math.abs(v)>hd+.5);
  }
  // The west porch cantilevers over a clear standing space. The main ridge
  // must be higher than the eave while both remain lower than hillside trees.
  const canopy=ray(2.4,2,1.15),ridge=ray(6.8,-4,3.5),eave=ray(.6,-4,3.5);
  assert.ok(canopy.length&&canopy[0]>1.9&&canopy[0]<4);
  assert.ok(ridge.length&&eave.length&&ridge[0]>eave[0]+1.35);
  const partial={...features,buildings:features.buildings.filter(b=>b.id!=='way/626342295')};
  assert.ok(!buildDenboikeWorshipCourts(new THREE.Group(),partial,materials,ground,[]).builtIds.includes('way/439990442'));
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

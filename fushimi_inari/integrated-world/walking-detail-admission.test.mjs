import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanFrontages} from './keihan-frontages.mjs';
import {buildKeihanUrasando} from './keihan-urasando.mjs';
import {installKeihanStreetCommerce} from './keihan-street-commerce.mjs';
import {buildKeihanStreetObservedDetails} from './keihan-street-observed-details.mjs';
import {buildKeihanStation} from './keihan-station.mjs';
import {buildKeihanStationDetailPolish} from './keihan-station-detail-polish.mjs';
import {buildKeihanVideoMerchandise} from './keihan-video-merchandise.mjs';
import {collectInstancePrewarmEntries} from './instance-prewarm-entries.mjs';
import {createWalkingPrewarm} from './walking-prewarm.mjs';
import {compileSelectedVisuals} from './scoped-compilation.mjs';

// Exercise the actual viewer integration without starting its browser entry
// point. Keep this admission loop local there; the fixtures are real builders.
const viewer=readFileSync(new URL('./viewer.mjs',import.meta.url),'utf8');
const start=viewer.indexOf('  for(const object of preparationResidency){');
const end=viewer.indexOf('  const yieldPreparation=',start);
assert.ok(start>0&&end>start,'the viewer must snapshot its known late owners');
const admit=new Function('THREE','preparationResidency','preparationBounds',viewer.slice(start,end));
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));

function fixture(){
 const scene=new THREE.Scene(),root=new THREE.Group(),colliders=[];scene.add(root);
 const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
 const keihanFrontages=buildKeihanFrontages(root,features,surfaces,{},colliders);
 const keihanUrasando=buildKeihanUrasando(root,features,surfaces,{},colliders);
 // The platform fittings and ramp reuse the real station plan and prints.
 // A bare group with a floor height would skip those batches.
 const keihanStation=buildKeihanStation(root,{},features,surfaces);
 assert.equal(keihanStation.built,true);
 const assembly={root,colliders,surfaces,legacy:{interactables:[]},keihanFrontages,keihanUrasando,
  keihanStation,
  walkHeight:(x,z)=>keihanFrontages.surfaceHeight(x,z)??keihanUrasando.surfaceHeight(x,z)??surfaces.height(x,z)};
 const families=[installKeihanStreetCommerce(assembly),buildKeihanStreetObservedDetails(assembly),
  buildKeihanStationDetailPolish(assembly),buildKeihanVideoMerchandise(assembly)];
 const owners=families.flatMap(f=>f.detailGroups);root.updateWorldMatrix(true,true);
 return {scene,root,families,owners};
}

test('all twenty real late detail owners are admitted even when dormant, without changing their scene ownership',()=>{
 const f=fixture();assert.deepEqual(f.families.map(v=>v.detailGroups.length),[7,8,1,4]);
 let meshes=0;for(const owner of f.owners)owner.traverse(o=>{if(o.isMesh)meshes++;});
 assert.equal(meshes,201,'81 static leaves plus 120 hidden vessel leaves include the articulated caps and tabs of eight drinks');assert.equal(collectInstancePrewarmEntries(f.owners).length,0,'the former instance-only pass omitted every ordinary detail mesh');
 const existing=f.root.children[0],originalBounds=new THREE.Sphere(new THREE.Vector3(9000,0,0),1);
 const bounds=new Map([[existing,originalBounds]]);f.owners[0].visible=false;
 const before=f.owners.map(o=>({object:o,parent:o.parent,visible:o.visible,position:o.position.toArray(),rotation:o.quaternion.toArray(),scale:o.scale.toArray()}));
 admit(THREE,new Set([existing,...f.owners]),bounds);
 assert.equal(bounds.get(existing),originalBounds,'authoritative existing bounds keep their identity');assert.equal(bounds.size,21);
 for(const owner of f.owners){const b=bounds.get(owner);assert.ok(b?.isBox3&&!b.isEmpty());assert.ok([...b.min,...b.max].every(Number.isFinite));assert.ok(b.min.x<-100,'bounds are in the supported world location, not local coordinates');}
 for(const old of before){const o=old.object;assert.equal(o.parent,old.parent);assert.equal(o.visible,old.visible);assert.deepEqual(o.position.toArray(),old.position);assert.deepEqual(o.quaternion.toArray(),old.rotation);assert.deepEqual(o.scale.toArray(),old.scale);}
});

test('walking preparation compiles dormant late groups before their first activation, while hidden dispensed cans stay owned separately',async()=>{
 const f=fixture(),bounds=new Map();for(const owner of f.owners)owner.visible=false;admit(THREE,new Set(f.owners),bounds);
 const camera=new THREE.PerspectiveCamera();camera.position.set(-306,32.7,-182);
 const tasks=[],compiledOwners=new Set(),compiledMeshes=new Set(),parents=new Map();
 for(const owner of f.owners)owner.traverse(o=>parents.set(o,o.parent));
 const renderer={hasInitialized:()=>true,async compileAsync(scene){for(const object of scene.children)if(object.isMesh)compiledMeshes.add(object);}};
 const service=createWalkingPrewarm({entries:[...bounds].map(([object,bounds])=>({object,bounds})),radius:264,refillIntervalMs:0,
  schedule:task=>{tasks.push(task);},compile:async(object,{isCurrent})=>{
   assert.equal(object.visible,false,'preparation must not depend on world activation');
   await compileSelectedVisuals(renderer,f.scene,[object],camera,{batchSize:1,reuseRenderScene:true,includeHiddenRoots:true,yieldWork:async()=>{},getLights:async()=>[]});
   compiledOwners.add(object);return isCurrent();
  }});
 for(let time=0;time<10&&compiledOwners.size<f.owners.length;time++){
  service.update(camera.position,time*100,{direction:new THREE.Vector3(1,0,0)});while(tasks.length)await tasks.shift()();
 }
 assert.equal(compiledOwners.size,20);assert.equal(compiledMeshes.size,81,'only the nine added static batches join the walking pass; tray variants stay covered by zen.prepare');
 const trayRoots=f.families[0].machines.flatMap(machine=>machine.can.children),trayMeshes=[];
 for(const variant of trayRoots)variant.traverse(object=>{if(object.isMesh)trayMeshes.push(object);});
 assert.equal(trayMeshes.length,120,'every prebuilt tray vessel includes its existing, now articulated cap or tab');
 const hiddenTrays=new Set(trayMeshes);
 for(const owner of f.owners)owner.traverse(o=>{
  if(o.isMesh)assert.equal(compiledMeshes.has(o),!hiddenTrays.has(o),'each static detail is admitted and hidden trays stay separate');
 });
 await compileSelectedVisuals(renderer,f.scene,trayRoots,camera,{includeHiddenRoots:true,reuseRenderScene:true,yieldWork:async()=>{},getLights:async()=>[]});
 assert.ok(trayMeshes.every(mesh=>compiledMeshes.has(mesh)),'every selectable tray variant is explicitly warmed, including hidden products');
 for(const owner of f.owners)assert.equal(owner.visible,false);for(const [o,parent]of parents)assert.equal(o.parent,parent);
 assert.equal(service.stats.failed,0);service.dispose();
});

test('empty and nonfinite late bounds never enter the walking spatial index',()=>{
 const empty=new THREE.Group(),invalid=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());mesh.position.x=NaN;invalid.add(mesh);
 const bounds=new Map();admit(THREE,new Set([empty,invalid]),bounds);assert.equal(bounds.size,0);
 mesh.geometry.dispose();mesh.material.dispose();
});

test('all edible stages are warmed before a first bite, including initially hidden senbei pieces',async()=>{
 const f=fixture(),camera=new THREE.PerspectiveCamera(),compiled=new Set(),renderer={hasInitialized:()=>true,async compileAsync(scene){for(const object of scene.children)if(object.isMesh)compiled.add(object);}};
 for(const [kind,item] of [['senbei','fox-senbei'],['soft-serve','tofu'],['soft-serve','matcha'],['grill','dango']]){
  const serving=f.families[0].createServing(kind,item);f.root.add(serving);
  await compileSelectedVisuals(renderer,f.scene,serving.userData.preparationRoots,camera,{includeHiddenRoots:true,reuseRenderScene:true,yieldWork:async()=>{},getLights:async()=>[]});
  for(let remaining=serving.userData.bites;remaining>=0;remaining--){serving.userData.setBitesRemaining(remaining);serving.traverseVisible(object=>{if(object.isMesh)assert.ok(compiled.has(object),kind+' never exposes an unwarmed bite stage');});}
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {createPublicFloorQuery} from './public-walk-domain.mjs';
import {shrineStreetCorner} from './inari-street-corner.mjs';
import {printBounds} from './keihan-merchant-print.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),barriers=read('sources/entrance-barriers');
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const granite=new THREE.MeshStandardMaterial();

function legacy(){
 const source=new THREE.Group(),group=new THREE.Group(),parts=[];
 source.position.set(-60,36.467,4.34);
 source.rotation.y=-Math.PI/2+.06;
 for(const [w,h,y]of [[1.55,.45,.225],[1.18,.40,.65],[.78,4.8,3.25]]){
  const part=new THREE.Mesh(new THREE.BoxGeometry(w,h,w));
  part.position.set(-5.8,y,45.2);source.add(part);parts.push(part);
 }
 const shaft=parts[2],p=shaft.getWorldPosition(new THREE.Vector3());
 const colliders=[{type:'box',args:[p.x,p.z,.8,.8,source.rotation.y,36.467,42.267,'shagohyo_pillar']}];
 shaft.userData.interactable={title:'Shagōhyō (社号標) & Ichiban Torii'};
 const build=(data=features,rings=barriers,facades)=>shrineStreetCorner(group,data,surfaces.terrainHeight,colliders,rings,[shaft],granite,facades);
 return {source,group,shaft,colliders,build};
}

test('the three pieces, original inscription owner and collider follow the surveyed pillar as one',()=>{
 const {source,group,shaft,colliders,build}=legacy(),study=build();
 assert.ok(study);assert.equal(group.children.length,3);assert.equal(source.children.length,0);
 assert.equal(shaft.parent,group);assert.equal(shaft.material,granite);
 assert.equal(shaft.position.x,-148.276);assert.equal(shaft.position.z,19.191);
 const solids=colliders.filter(o=>o.args.at(-1)==='shagohyo_pillar');
 assert.equal(solids.length,1);
 assert.deepEqual(solids[0].args.slice(0,2),[-148.276,19.191]);
 assert.equal(colliders.filter(o=>o.args.at(-1)==='shagohyo_rail').length,4);
 assert.equal(colliders.filter(o=>o.args.at(-1)==='jr_globe_pole').length,2);
 assert.equal(colliders.filter(o=>o.args.at(-1)==='shagohyo_lantern').length,2);
 const all=[...study.parts,...study.litParts];
 for(const g of all)for(const key of ['normal','uv','color','position'])assert.ok(g.attributes[key].array.every(Number.isFinite));
 assert.ok(all.reduce((n,g)=>n+(g.index??g.attributes.position).count/3,0)<4600);
 const uv=study.parts[0].attributes.uv,[a,b,c,d]=printBounds('shagohyo');
 assert.ok(Math.abs(uv.getX(0)-a)<.00001&&Math.abs(uv.getY(0)-b)<.00001);
 assert.ok(Math.abs(uv.getX(2)-c)<.00001&&Math.abs(uv.getY(2)-d)<.00001);
 assert.equal(build(),undefined);
});

test('the southern service line follows the registered counters and uses no additional light objects',()=>{
 const ids=[305215308,305215287,305215290,305215320].map(id=>({id:'way/'+id}));
 const skipped=legacy(),built=legacy();
 const base=skipped.build(features,barriers,ids.slice(1)),fitted=built.build(features,barriers,ids);
 const added=built.colliders.filter(({args})=>args.at(-1).startsWith('jr_street_'));
 assert.equal(added.length,6);
 assert.equal(added.filter(({args})=>args.at(-1)==='jr_street_utility').length,5);
 assert.equal(skipped.colliders.length+6,built.colliders.length);
 assert.equal(fitted.litParts.length,base.litParts.length+4);
 const triangles=study=>[...study.parts,...study.litParts].reduce((n,g)=>n+(g.index??g.attributes.position).count/3,0);
 assert.ok(triangles(fitted)-triangles(base)<1600);
 for(const {args:[x,z,r,y,top]}of added){
  assert.ok(!surfaces.sample(x,z));
  assert.ok(y<surfaces.terrainHeight(x,z)&&top>y+5);
  assert.ok(r<.19);
 }
 for(const g of [...fitted.parts,...fitted.litParts]){
  for(const name of ['position','normal','color','uv'])assert.ok(g.attributes[name].array.every(Number.isFinite));
 }
});

test('missing, displaced or reassigned source data leaves both the marker and its collision alone',()=>{
 const moved=structuredClone(barriers);
 moved.ways.find(w=>w.id==='way/1119369980').points[3][0]+=.2;
 for(const fail of [
  f=>f.build(features,moved),f=>f.build({...features,pois:[]}),
  f=>{f.shaft.position.y+=.3;return f.build();},
  f=>{f.colliders[0].args[0]+=.1;return f.build();}
 ]){
  const f=legacy();
  assert.equal(fail(f),undefined);assert.equal(f.source.children.length,3);
  assert.equal(f.group.children.length,0);assert.equal(f.colliders.length,1);
  assert.equal(f.shaft.userData.interactable.directAction,undefined);
 }
});

test('the leaping bronze is visible from Hommachi and the enclosed marker does not grant a step',()=>{
 const {group,build}=legacy(),{parts}=build();
 group.updateMatrixWorld(true);
 const support=createPublicFloorQuery(THREE,group,{entryStoneMat:granite},surfaces);
 assert.equal(support(-148.276,19.191),null);
 const fixtures=parts.map(g=>new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})));
 const y=surfaces.terrainHeight(-148.276,19.191);
 function bronze(h,z){
  const hit=new THREE.Raycaster(new THREE.Vector3(-154.38,y+h,z),new THREE.Vector3(1,0,0)).intersectObjects(fixtures)[0];
  assert.ok(hit&&Math.abs(hit.point.x+148.83)<.2);
  const {r,g,b}=new THREE.Color().fromBufferAttribute(hit.object.geometry.attributes.color,hit.face.a);
  return {r,g,b};
 }
 const neck=bronze(2.01,22.708),tail=bronze(3.05,23.753);
 assert.ok(neck.r<neck.b);
 assert.ok(tail.r>tail.g&&tail.g>tail.b);
});

test('the plaque reads from the pavement, leaving the main approach and both driveways clear',()=>{
 const {group,shaft,colliders,build}=legacy();
 build();group.updateMatrixWorld(true);
 const camera=new THREE.PerspectiveCamera();
 const proximity=createProximityInteractions({targets:[shaft],camera});
 for(const [x,z]of [[-154.4,19.16],[-148.29,14.22]]){
  camera.position.set(x,surfaces.height(x,z)+1.7,z);camera.lookAt(shaft.position);
  assert.equal(proximity.find(),shaft);
  assert.match(shaft.userData.interactable.directAction(),/伏見稲荷大社/);
 }
 camera.position.set(-157,35,15);camera.lookAt(shaft.position);
 assert.equal(proximity.find(),null);
 const world=new SpatialCollisionWorld();
 for(const {type,args}of colliders){
  if(type==='box')world.addBox(...args);else world.addCylinder(...args);
 }
 for(const id of ['way/79699850','way/944841272','way/626313863','way/305215323','way/105449722']){
  const path=features.paths.find(p=>p.id===id);
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.1);
   for(let j=0;j<=n;j++){
    const x=a[0]+(b[0]-a[0])*j/n,z=a[2]+(b[2]-a[2])*j/n;
    const r=world.resolvePlayer(x,surfaces.height(x,z)+1.7,z);
    assert.ok(Math.hypot(r.x-x,r.z-z)<1e-6,id);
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

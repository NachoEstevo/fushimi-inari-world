import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {integratedTerrainTriangles} from './terrain-triangles.mjs';
import {makeSouthernCourtGrade} from './southern-court-grade.mjs';
import {shinsenjoLayout,buildShinsenjoPrecinct} from './shinsenjo-precinct.mjs';
import {buildKaguraden} from './kaguraden.mjs';
import {auditShinsenjoGrade} from './gonden-service-r95.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {clearRearPrecinctLegacyTrees} from './rear-precinct-tree-clearance.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const romon={target:[0,42.382249,0]},grade=makeSouthernCourtGrade(features,romon);
const floor=44.122249;
const height=(x,z)=>grade.height(x,z,THREE.MathUtils.lerp(43.982249,heightAt(terrain,x,z),THREE.MathUtils.smoothstep(z,22,31)));
const positions=integratedTerrainTriangles({cols:9,rows:8,xmin:30,zmin:0,step:10},[],()=>null,height,{detailBounds:[grade.bounds]});
function fixture(){
 const root=new THREE.Group(),colliders=[],surfaces={height:()=>floor},options={terrainPositions:positions,registered:true};
 const record=buildShinsenjoPrecinct(root,{},features,surfaces,colliders,options);
 const stage=buildKaguraden(root,features,surfaces,{},colliders,options);
 return {root,record,stage,colliders};
}

test('service grade retains every public path sample and the well',()=>{
 assert.equal(makeSouthernCourtGrade({buildings:[]},romon),null);
 assert.equal(makeSouthernCourtGrade(features,{target:[0,NaN,0]}),null);
 assert.equal(grade.height(65.326,20.483,floor),floor);
 for(const {points}of features.paths)for(let i=1;i<points.length;i++){
  const [x,,z]=points[i-1],[u,,v]=points[i];
  const n=Math.ceil(2*Math.hypot(u-x,v-z));
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
   assert.equal(grade.height(a,b,100),100);
  }
 }
});

test('registered private grade clears the original roof with full coverage before the interior cut',()=>{
 const report=auditShinsenjoGrade(features,positions,floor);
 assert.equal(report.complete,true);assert.ok(report.maxTerrainAboveRoof < -3.8);
 assert.ok(report.maxTerrainAboveFloor < .5);
 const {record}=fixture();
 assert.deepEqual(record.builtIds,['way/305214596']);
 const floorY=makeShoulderTriangleHeight(positions);
 for(const [x,z]of record.ring)assert.ok(floorY(x,z)>record.foundationBottom);
 const altered=positions.map((v,i)=>i%3===1?v+6:v);
 const root=new THREE.Group(),colliders=[];
 const refused=buildShinsenjoPrecinct(root,{},features,{height:()=>floor},colliders,{terrainPositions:altered,registered:true});
 assert.equal(refused.built,false);assert.equal(colliders.length+root.children.length,0);
});

test('one owner per building and one physical barrier along the shared wall',()=>{
 const {root,record,stage,colliders}=fixture();
 assert.equal(buildKaguraden(root,features,{}, {},colliders),stage);
 assert.equal(buildShinsenjoPrecinct(root,{},features,{},colliders),record);
 assert.equal(root.children.length,2);
 const edges=new Set(colliders.map(c=>[c.args[0],c.args[1]].map(x=>x.toFixed(3)).join('/')));
 assert.equal(edges.size,29);assert.equal(colliders.length,29);
 const ring=shinsenjoLayout(features).ring;
 for(const [i,[x,z]]of ring.entries()){
  const [u,v]=ring[(i+1)%ring.length];
  assert.ok(edges.has([(x+u)*.5,(z+v)*.5].map(x=>x.toFixed(3)).join('/')),'missing perimeter '+i);
 }
 root.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(new THREE.Vector3(44.2,floor+1.54,16),new THREE.Vector3(0,0,1),0,13);
 const hits=ray.intersectObject(stage,true);
 assert.ok(hits.length>0&&hits[0].distance>4,'open stage must remain visible behind the barrier');
 const group=batchStaticScene(root);assert.equal(group.meshes.length,2);
 let n=0;
 for(const mesh of group.meshes){
  const {position,normal}=mesh.geometry.attributes;
  assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));
  for(let i=0;i<normal.count;i++)assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
  n+=position.count/3;
 }
 assert.equal(n,record.triangles+stage.userData.triangles);
 assert.ok(n<13500);
});

test('only the paired legacy tree inside Kaguraden and its collider are suppressed',()=>{
 const [x,z]=[59.325109,26.871162];
 const instanced=n=>{
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial(),n);
  for(let i=0;i<n;i++)mesh.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,44,z));
  return mesh;
 };
 const legacy={foliage:[instanced(1),instanced(2)]},colliders=[{type:'cylinder',args:[x,z,.45,44.69,54.17,'tree']}];
 assert.equal(clearRearPrecinctLegacyTrees(legacy,features,colliders,[]).count,0);
 const result=clearRearPrecinctLegacyTrees(legacy,features,colliders,['way/952815193']);
 assert.equal(result.count,1);assert.equal(colliders.length,0);
 for(const mesh of legacy.foliage)assert.equal(mesh.instanceMatrix.array[0],0);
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

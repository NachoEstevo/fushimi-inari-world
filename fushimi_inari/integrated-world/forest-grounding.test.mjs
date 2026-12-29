import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {forestFloor} from './forest-floor.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {refineForestTrunks} from './forest-bark.mjs';
import {reshapeWoodlandCards} from './forest-crowns.mjs';
import {coarseFoliageCards} from './foliage-card-lod.mjs';
import {pathClearance} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildPathMargins} from './path-margins.mjs';
import {extendForest} from './forest.mjs';

test('forest floor includes the outer mountain roadbeds on both sides of the DEM',()=>{
  for(const z of [-630,360]){
    const g=terrainTriangles({cols:2,rows:2,xmin:1450,zmin:z,step:10},()=>true,(x,z)=>x+z);
    const floor=forestFloor(g,()=>-99);
    assert.equal(floor(1452,z+7),1452+z+7);
  }
});

test('forest floor lands on the emitted planes on coarse tiles, stitched fans and the roadbed',()=>{
  const terrain={cols:5,rows:4,xmin:170,zmin:-10,step:10};
  const height=(x,z)=>63+Math.sin(.29*x+.17*z)+Math.cos(x*.43-z*.39);
  const vertices=terrainTriangles(terrain,(x,z)=>x===1&&z===1,height);
  const floor=forestFloor(vertices,height),reference=makeShoulderTriangleHeight(vertices);
  for(const x of [170,173.1,179.997,180,181.306,186,189.92,190,190.5,202.9,209.9]){
    for(const z of [-10,-7.22,-.48,0,.62,4.125,9.97,10,12.3,19.99]){
      assert.ok(Math.abs(floor(x,z)-reference(x,z))<1e-7);
    }
  }
  assert.ok(Math.abs(floor(203,-6)-height(203,-6))>.05,'coarse terrain does not follow raw height');
  assert.equal(floor(160,0),null);
  assert.equal(forestFloor(null,height),height);
});

test('cedar collar is buried below the shaft without moving a tree or editing the shared bark',()=>{
  const original=new THREE.CylinderGeometry(.22,.52,9.8,12,8).translate(0,4.9,0);
  const bark=new THREE.MeshStandardMaterial({map:new THREE.Texture(),normalMap:new THREE.Texture()});
  const tree=new THREE.InstancedMesh(original,bark,1),matrix=new THREE.Matrix4().makeTranslation(80,42,16);
  tree.setMatrixAt(0,matrix);
  refineForestTrunks(tree);
  assert.notEqual(tree.geometry,original);
  assert.ok(tree.geometry.index.count<=original.index.count);
  assert.equal(tree.material.map,bark.map);
  assert.equal(tree.material.normalMap,bark.normalMap);
  assert.ok(tree.material.vertexColors&&!bark.vertexColors);
  assert.deepEqual([...tree.instanceMatrix.array],matrix.elements);
  const {position:p,normal:n}=tree.geometry.attributes;
  assert.ok(Math.abs(tree.boundingBox.max.y-51.8)<1e-5&&tree.boundingBox.min.y<40.6);
  for(let i=0;i<p.count;i++){
    if(n.getY(i)>.99)continue;
    assert.ok(p.getX(i)*n.getX(i)+p.getZ(i)*n.getZ(i)>0,'outward-facing bark');
  }
  const prop=new THREE.InstancedMesh(new THREE.CylinderGeometry(),bark,1);
  refineForestTrunks(prop);
  assert.equal(prop.material,bark);
});

test('sugi and low rosettes retain streamed maps, card topology, tint and the middle LOD',()=>{
  for(const count of [12,28]){
    const original=mergeGeometries(Array.from({length:count},()=>new THREE.PlaneGeometry(1,1,3,3)));
    const mat=new THREE.MeshStandardMaterial({map:new THREE.Texture(),normalMap:new THREE.Texture()});
    const mesh=new THREE.InstancedMesh(original,mat,1);
    mesh.setColorAt(0,new THREE.Color(.4,.8,.6));
    const tint=mesh.instanceColor;
    reshapeWoodlandCards(mesh,count===12);
    assert.notEqual(mesh.geometry,original);
    assert.equal(mesh.material.map,mat.map);assert.equal(mesh.material.normalMap,mat.normalMap);
    assert.equal(mesh.instanceColor,tint);
    assert.equal(mesh.geometry.index.count,original.index.count);
    assert.ok(mesh.material.vertexColors&&!mat.vertexColors);
    const middle=coarseFoliageCards(mesh.geometry);
    assert.equal(middle.attributes.color.count,count*9);
    assert.ok(middle.index.count<mesh.geometry.index.count);
  }
});

test('ferns, shrubs and rocks sit in the rendered bank and clear both Senbon branches',()=>{
  const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
  const paths=features.paths.filter(p=>['way/260121328','way/377968455'].includes(p.id));
  const networkFeatures={paths,water:[],buildings:[]};
  const ground=(x,z)=>x>=170&&x<=260&&z>=0&&z<=90?60+(x-190)*.18:0;
  const network=makePathSurfaces(networkFeatures,ground);
  const terrainPositions=terrainTriangles({cols:10,rows:10,xmin:170,zmin:0,step:10},()=>true,
    (x,z)=>network.terrainHeight(x,z)-.06);
  const floor=forestFloor(terrainPositions,ground),distance=pathClearance(paths);
  const forest=new THREE.Group(),margins=new THREE.Group(),legacy={foliage:Array.from({length:4},
    ()=>new THREE.Mesh(new THREE.SphereGeometry(),new THREE.MeshStandardMaterial()))};
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
  try{
    extendForest(forest,legacy,networkFeatures,[],ground,distance,[],{terrainPositions});
    buildPathMargins(margins,network,ground,networkFeatures,[],{terrainPositions});
  }finally{
    if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
  }
  const matrix=new THREE.Matrix4(),point=new THREE.Vector3(),counts=new Set();
  function check(mesh,sink){
    const p=mesh.geometry.attributes.position;
    counts.add(sink);
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix);
      assert.ok(Math.abs(point.y+sink-floor(point.x,point.z))<1e-4);
      for(let v=0;v<p.count;v++){
        point.fromBufferAttribute(p,v).applyMatrix4(matrix);
        assert.ok((distance(point.x,point.z)?.distance??Infinity)>=1.349,'leaf or rock crossed a mapped branch');
      }
    }
  }
  for(const child of forest.children){
    if(child.name==='Forest understory · static fern/sedge LOD')check(child.levels[0].object,.049);
  }
  margins.traverse(mesh=>{
    if(mesh.isInstancedMesh)check(mesh,mesh.material.name==='Path margin embedded rocks'?.046:.035);
  });
  assert.equal(counts.size,3);
});

test('the north bend uses one existing forest cell without shifting later plantings',()=>{
  const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
  const route=features.paths.find(p=>p.id==='way/1148288542');
  const distance=pathClearance([route]);
  const ground=(x,z)=>x>860&&x<1020&&z>=-630&&z< -500?106+(z+620)*.12:0;
  const terrainPositions=terrainTriangles({cols:18,rows:15,xmin:850,zmin:-630,step:10},()=>true,
    (x,z)=>ground(x,z)-.06);
  const floor=forestFloor(terrainPositions,ground);
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
  try{
    const grow=id=>{
      const root=new THREE.Group(),colliders=[];
      const legacy={foliage:Array.from({length:4},()=>new THREE.Mesh(new THREE.SphereGeometry(),new THREE.MeshStandardMaterial()))};
      extendForest(root,legacy,{paths:[{...route,id}],water:[],buildings:[]},[],ground,distance,colliders,{terrainPositions});
      return {lots:root.children.length,colliders};
    };
    const before=grow('unrelated'),after=grow(route.id);
    assert.equal(after.lots,before.lots);
    assert.deepEqual(after.colliders.filter(c=>c.args[1]>=-590),before.colliders);
    const north=after.colliders.filter(c=>c.args[1]<-590);
    assert.equal(north.length,16);
    for(const {args:[x,z,r,y]} of north){
      assert.ok(distance(x,z).distance-r>2.5);
      assert.equal(y,floor(x,z));
    }
  }finally{
    if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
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

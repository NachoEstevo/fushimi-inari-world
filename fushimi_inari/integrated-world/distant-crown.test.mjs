import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {preservedForestLOD} from './forest-lod.mjs';

for(const maple of [false,true])test('far '+(maple?'maples':'cedars')+' retain their leaf texture, colour and source bounds at 20 triangles',()=>{
 const source=mergeGeometries(Array.from({length:maple?26:28},(_,i)=>
  new THREE.PlaneGeometry(2,1,3,3).rotateY(i*2.4).translate(0,i*.1,0)));
 const material=new THREE.MeshStandardMaterial({map:new THREE.Texture(),side:THREE.DoubleSide,alphaTest:.28});
 const chunks=new THREE.Group();
 for(let i=0;i<2;i++){
  const near=new THREE.InstancedMesh(source,material,1);
  near.setMatrixAt(0,new THREE.Matrix4().makeTranslation(20+i*30,5,43));
  near.setColorAt(0,new THREE.Color('#828179'));near.computeBoundingSphere();chunks.add(near);
 }
 preservedForestLOD(chunks,maple);
 const [near,middle,far]=chunks.children[0].levels.map(l=>l.object);
 assert.equal(middle.material,far.material);
 assert.equal(far.material,material);
 assert.equal(far.geometry,chunks.children[1].levels[2].object.geometry);
 assert.equal(far.geometry.index.count,60);
 assert.equal(far.count,near.count);
 assert.deepEqual(far.instanceColor.array,near.instanceColor.array);
 const {position,normal,uv}=far.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const v=new THREE.Vector3().fromBufferAttribute(position,i);
  assert.ok(far.geometry.boundingBox.containsPoint(v));
  assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-5);
  assert.ok([0,1].includes(uv.getX(i))&&[0,1].includes(uv.getY(i)));
 }
 near.computeBoundingBox();far.computeBoundingBox();
 for(const key of ['min','max'])assert.ok(near.boundingBox[key].distanceTo(far.boundingBox[key])<1e-5);
});

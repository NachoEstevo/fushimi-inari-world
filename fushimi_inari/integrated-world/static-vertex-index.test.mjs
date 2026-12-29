import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {indexStaticTriangles,indexStaticCells,packStaticVectors} from './static-vertex-index.mjs';

function floor(tiles=64){
  const g=new THREE.BufferGeometry(),count=tiles*6;
  const position=new Float32Array(count*3),uv=new Float32Array(count*2),color=new Uint8Array(count*3);
  for(let i=0;i<count;i++){
    const x=[0,1,0,1,1,0][i%6],z=[0,0,1,0,1,1][i%6];
    position.set([2*Math.floor(i/6)+x,0,z],i*3);
    uv.set([x,z],i*2);color.set([128,240,3],i*3);
  }
  g.setAttribute('position',new THREE.BufferAttribute(position,3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.BufferAttribute(color,3,true));
  g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(position,(_,i)=>i%3===1?-1:0),3));
  return g;
}
function bytes(array){return new Uint8Array(array.buffer,array.byteOffset,array.byteLength);}
function sameCorners(g,before){
  for(const [name,attr] of Object.entries(g.attributes)){
    const a=before.attributes[name];
    assert.equal(a.normalized,attr.normalized);assert.equal(a.itemSize,attr.itemSize);
    assert.equal(a.array.constructor,attr.array.constructor);
    const stride=attr.array.BYTES_PER_ELEMENT*attr.itemSize;
    const from=bytes(attr.array),output=new Uint8Array(stride*g.index.count);
    g.index.array.forEach((v,i)=>output.set(from.subarray(v*stride,(v+1)*stride),i*stride));
    assert.deepEqual(output,bytes(a.array));
  }
  assert.equal(g.index.count,before.attributes.position.count);
}

test('lossless reindexing keeps order, signed zero, normals, UV seams, colour and draw ranges',()=>{
  const g=floor();
  g.attributes.uv.setX(3,1-2**-22);g.attributes.normal.setY(5,1);
  g.attributes.color.setX(9,.75);g.attributes.position.setY(11,-0);
  g.attributes.uv.name='path';g.setDrawRange(3,12);g.addGroup(0,12,1);g.addGroup(12,24,2);
  g.computeBoundingBox();g.computeBoundingSphere();
  const before=g.clone();
  assert.ok(indexStaticTriangles(g)>0);
  assert.ok(g.index.array instanceof Uint16Array);
  assert.equal(g.attributes.uv.name,'path');
  assert.equal(g.attributes.position.count,64*4+4);
  assert.deepEqual(g.boundingBox,before.boundingBox);assert.deepEqual(g.boundingSphere,before.boundingSphere);
  assert.deepEqual(g.groups,before.groups);assert.deepEqual(g.drawRange,before.drawRange);
  sameCorners(g,before);
  assert.equal(indexStaticTriangles(g),0);
});

test('large cells choose index width from the number of distinct corners',()=>{
  for(const [tiles,Type] of [[12000,Uint16Array],[18000,Uint32Array]]){
    const g=floor(tiles),before=g.clone();
    assert.ok(indexStaticTriangles(g)>0);
    assert.ok(g.index.array instanceof Type);
    sameCorners(g,before);
  }
});

test('ineligible or unprofitable buffers remain untouched',()=>{
  for(const configure of [
    g=>g.attributes.uv.setUsage(THREE.DynamicDrawUsage),
    g=>g.morphAttributes.position=[g.attributes.position.clone()],
    g=>g.setAttribute('season',new THREE.InstancedBufferAttribute(new Float32Array(6),1)),
    g=>g.setAttribute('offset',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Float32Array(384*4),4),2,0)),
    g=>g.setAttribute('order',new THREE.BufferAttribute(Float32Array.from({length:384},(_,i)=>i),1)),
  ]){
    const g=floor();configure(g);const p=g.attributes.position;
    assert.equal(indexStaticTriangles(g),0);assert.equal(g.index,null);assert.equal(g.attributes.position,p);
  }
});

test('packed display normals and unit-domain attributes preserve linear precision',()=>{
  const g=floor(),a=g.attributes,p=a.position;
  const color=new THREE.BufferAttribute(Float32Array.from(a.color.array,v=>v/255),3);
  g.setAttribute('color',color);
  for(let i=0;i<p.count;i++){
    const d=i/17;
    a.normal.setXYZ(i,Math.sin(d),Math.cos(d),0);
    a.uv.setXY(i,i/(p.count-1),1-i/(p.count-1));
    a.color.setZ(i,(i%89)/88);
  }
  const before=g.clone();
  assert.equal(packStaticVectors(g),p.count*12);
  assert.equal(g.attributes.position,p);
  for(const key of ['color','normal','uv']){
    const packed=a[key],original=before.attributes[key];
    assert.equal(packed.normalized,true);assert.equal(packed.itemSize,original.itemSize);
    const precision=key==='normal'?32767:65535;
    for(let i=0;i<p.count;i++)for(const axis of ['getX','getY','getZ'].slice(0,packed.itemSize)){
      assert.ok(Math.abs(packed[axis](i)-original[axis](i))<=.50001/precision);
    }
  }
  assert.equal(packStaticVectors(g),0);
});

test('metric UVs, HDR light, interleaved, dynamic and nonfinite data retain the original buffers',()=>{
  const g=floor(),a=g.attributes;
  a.uv.setX(0,-.001);a.normal.setZ(8,NaN);
  g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(a.color.array.length).fill(1.1),3));
  const before={...a};
  assert.equal(packStaticVectors(g),0);assert.deepEqual(a,before);
  a.uv.setX(0,.25);a.uv.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Float32Array(a.position.count*4),4),3,0));
  assert.equal(packStaticVectors(g),0);
});

test('only finished static cells are indexed and work yields between cells',async()=>{
  const group=new THREE.Group(),g=floor(),skip=floor();let yields=0;
  group.add(new THREE.Mesh(g),new THREE.Mesh(floor()),new THREE.InstancedMesh(skip,new THREE.MeshBasicMaterial(),4));
  const report=await indexStaticCells([group],async()=>{yields++;});
  assert.equal(report.changed,2);assert.ok(report.bytesSaved>0);assert.equal(yields,2);
  assert.ok(g.index);assert.equal(skip.index,null);
});

test('independent frozen displays release redundant corners while shared and live buffers stay untouched',async()=>{
  const {compactFixedLeaves}=await import('./static-vertex-index.mjs');
  const root=new THREE.Group(),make=(g=floor(180))=>{
    const m=new THREE.Mesh(g);m.matrixAutoUpdate=false;root.add(m);return m;
  };
  const target=make(),source=target.geometry;
  source.computeBoundingBox();source.computeBoundingSphere();
  const before=source.attributes.position.array.slice(),shared=make();
  make(shared.geometry);
  const whole=make(),live=make(),dynamic=make(),retained=make(),clipped=make(),owner=make();
  whole.geometry.addGroup(0,30);live.matrixAutoUpdate=true;
  dynamic.geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  clipped.geometry.setDrawRange(0,135);
  owner.add(new THREE.Group());
  const skip=[whole,shared,live,dynamic,clipped,owner];
  const originals=[...skip,retained].map(m=>m.geometry);
  let slices=0;
  const r=await compactFixedLeaves(root,[target,...skip],()=>{slices++;});
  assert.equal(slices,1);assert.ok(r.bytesSaved>0&&r.changed===1&&r.packedBytes>0);
  assert.notEqual(target.geometry,source);assert.equal(source.index,null);
  assert.deepEqual(source.attributes.position.array,before);
  assert.ok(target.geometry.boundingBox.equals(source.boundingBox));
  assert.ok(target.geometry.boundingSphere.equals(source.boundingSphere));
  for(let i=0;i<source.attributes.position.count;i++){
    const j=target.geometry.index.getX(i);
    for(const k of ['position','uv','normal','color'])for(let u=0;u<source.attributes[k].itemSize;u++){
      const channel=['getX','getY','getZ'][u];
      assert.equal(target.geometry.attributes[k][channel](j),source.attributes[k][channel](i));
    }
  }
  [...skip,retained].forEach((m,i)=>assert.equal(m.geometry,originals[i]));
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

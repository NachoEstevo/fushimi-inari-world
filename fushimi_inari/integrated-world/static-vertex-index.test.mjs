import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {indexStaticTriangles,indexStaticCells} from './static-vertex-index.mjs';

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

test('only finished static cells are indexed and work yields between cells',async()=>{
  const group=new THREE.Group(),g=floor(),skip=floor();let yields=0;
  group.add(new THREE.Mesh(g),new THREE.Mesh(floor()),new THREE.InstancedMesh(skip,new THREE.MeshBasicMaterial(),4));
  const report=await indexStaticCells([group],async()=>{yields++;});
  assert.equal(report.changed,2);assert.ok(report.bytesSaved>0);assert.equal(yields,2);
  assert.ok(g.index);assert.equal(skip.index,null);
});

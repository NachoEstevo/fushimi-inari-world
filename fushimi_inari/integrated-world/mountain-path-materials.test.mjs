import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mountainPathMaterials,stainMountainSteps} from './mountain-path-materials.mjs';

test('mountain stairs keep their single matte tile and uneven restrained joint wear',()=>{
 const previous=globalThis.document,operations=[];let canvases=0;
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},createLinearGradient(){return {addColorStop(){}};},fillRect(x,y,w,h){operations.push({x,y,w,h,fill:this.fillStyle});}};
 globalThis.document={createElement(){canvases++;return {getContext:()=>ctx};}};
 try{
  const source=new THREE.MeshStandardMaterial(),{mountainTread:tread,mountainRetaining:retaining}=mountainPathMaterials({materials:{stoneMat:source}});
  assert.equal(canvases,1);assert.equal(tread.map.image.width,512);assert.equal(tread.map.image.height,256);assert.equal(tread.bumpMap,tread.map);assert.equal(tread.bumpScale,.003);assert.equal(tread.roughness,.97);
  assert.equal(tread.map.wrapT,THREE.ClampToEdgeWrapping);
  const flecks=operations.filter(o=>o.w<30&&o.h<15);
  const top=flecks.filter(o=>o.y<154),coping=flecks.filter(o=>o.y>=154&&o.y<176),riser=flecks.filter(o=>o.y>=176);
  assert.ok(top.length>=40&&coping.length>=40&&riser.length>=40);
  assert.ok(top.every(o=>o.y<18||o.y>126),'leave the walking centre clean');
  assert.ok(riser.every(o=>o.y>217),'riser deposits stay near the foot');
  assert.ok(coping.every(o=>o.y>=159&&o.y+o.h<176),'moss stays inside the cap strip');
  assert.ok(!operations.some(o=>o.w===2&&o.h===256),'no continuous dark stripe across the tread');
  tread.map.dispose();tread.dispose();retaining.dispose();source.dispose();
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('world-space step stains agree on shared edges even across different tile coordinates',()=>{
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([324,76,-34,324,76,-34,324.5,76,-33],3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,1,.5,0],2));
 stainMountainSteps(g);
 const {color}=g.attributes;
 assert.ok(color.normalized&&color.array instanceof Uint8Array);
 assert.deepEqual(color.array.slice(0,3),color.array.slice(3,6));
 assert.notDeepEqual(color.array.slice(0,3),color.array.slice(6));
 assert.ok(color.array.every(v=>v>=130));
 g.dispose();
});

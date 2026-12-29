import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import * as paths from './path-meshes.mjs';

function canvasDocument(){
  const noop=()=>{},context=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  return {createElement:()=>({width:512,height:256,getContext:()=>context}),body:{dataset:{}}};
}
function fixture(){
  const segment=(id,a,b,extra={})=>({id,a,b,ya:a[1],yb:b[1],width:2,kind:'stone',distance:0,stair:false,...extra});
  const segments=[
    segment('way/260121328',[240,60,50],[241,60.1,50]),
    segment('mountain',[300,100,10],[301.8,100,10]),
    segment('mountain',[301.8,100.16,10],[303.6,100.16,10],{stair:true,rise:.16,riserAt:'a',distance:1.8,handrail:true}),
    segment('precinct',[20,30,0],[22,30,0],{curbLip:.01}),
    segment('way/105449722',[-150,30,10],[-148,30.1,10],{width:8}),
    segment('way/79699850',[-149,30,8],[-149,30.1,12],{kind:'street',width:1}),
    segment('restricted',[400,110,10],[401,110,10],{kind:'restricted'})
  ];
  let elapsed=0;const calls=[];
  const network={segments,edgeCovered:(...args)=>{elapsed+=1;calls.push(['edge',...args]);return false;},sample:(...args)=>{elapsed+=.1;calls.push(['sample',...args]);return null;}};
  const ground=(x,z)=>{elapsed+=.1;calls.push(['ground',x,z]);return x>255?99.5:29.5;};
  const m=new THREE.MeshStandardMaterial(),legacy={materials:{stoneMat:m,gravelMat:m,flagstoneMat:m,precinctPaving:m}};
  return {network,legacy,ground,calls,now:()=>elapsed};
}
function snapshot(group){
  const objects=[];
  group.traverse(o=>objects.push({type:o.type,name:o.name,userData:o.userData,castShadow:o.castShadow,receiveShadow:o.receiveShadow,
    attributes:o.geometry?Object.fromEntries(Object.entries(o.geometry.attributes).map(([name,a])=>[name,Array.from(a.array)])):null,
    material:o.material?{color:o.material.color.toArray(),side:o.material.side,roughness:o.material.roughness,vertexColors:o.material.vertexColors}:null}));
  return objects;
}
test('paced path construction retains geometry, UVs, normals, colors and sampling order',async()=>{
  assert.equal(typeof paths.buildPathMeshesAsync,'function');
  const previous=globalThis.document;globalThis.document=canvasDocument();
  try{
    const a=fixture(),original=paths.buildPathMeshes(a.network,a.legacy,a.ground),b=fixture(),stages=[];let yields=0;
    const paced=await paths.buildPathMeshesAsync(b.network,b.legacy,b.ground,{yieldWork:async()=>{yields++;},now:b.now,onStage:stage=>stages.push(stage)});
    assert.deepEqual(snapshot(paced),snapshot(original));assert.deepEqual(b.calls,a.calls);assert.ok(yields>1);
    assert.deepEqual(paced.userData.mountainPaths,original.userData.mountainPaths);
    assert.deepEqual(stages.slice(0,6),['path ribbons and curbs','path materials','Okusha curb ownership','Okusha shoulder ownership','station street ownership','walking top ownership']);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('deriving flat normals in the renderer preserves walking triangles, projection and material boundaries',async()=>{
  const previous=globalThis.document;globalThis.document=canvasDocument();
  try{
    const a=fixture(),direct=paths.buildPathMeshes(a.network,a.legacy,a.ground),b=fixture();
    const compact=await paths.buildPathMeshesAsync(b.network,b.legacy,b.ground,{yieldWork:async()=>{},deriveNormals:true});
    const reference=snapshot(direct);
    let count=0;
    for(const mesh of reference)if(mesh.attributes){
      assert.equal(mesh.attributes.normal.length,mesh.attributes.position.length);
      delete mesh.attributes.normal;count++;
    }
    assert.ok(count>3);
    compact.traverse(mesh=>{if(mesh.isMesh)assert.equal(mesh.material.flatShading,true);});
    assert.deepEqual(snapshot(compact),reference);
    assert.deepEqual(b.calls,a.calls);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('path fixture preserves the bevel, landing courses and colour-free curb batches',()=>{
  const previous=globalThis.document;globalThis.document=canvasDocument();
  try{
    const f=fixture(),group=paths.buildPathMeshes(f.network,f.legacy,f.ground);
    // The scope label describes the whole network, not this geometry fixture.
    const data=snapshot(group);
    const {scope,...counts}=data[0].userData.mountainPaths;
    data[0].userData={...data[0].userData,mountainPaths:counts};
    // The step tint is the sole new stream. Verify it independently so
    // the original geometry, curbs, UV and material fingerprint still holds.
    const painted=data.filter(o=>o.attributes?.color);
    assert.equal(painted.length,1);
    const [{attributes,material}]=painted;
    assert.equal(material.vertexColors,true);
    assert.equal(attributes.color.length,114*3);
    assert.equal(attributes.color.length,attributes.position.length);
    assert.ok(attributes.position.every((v,i)=>i%3!==1||v>99),'only mountain steps');
    assert.ok(new Set(attributes.color).size>20);
    delete attributes.color;
    material.vertexColors=false;
    const hash=createHash('sha256').update(JSON.stringify(data)).digest('hex');
    assert.equal(hash,'b1cd431f8db6063dadfcdade2bfcfafbf6b854e2970ebd563a60a4b5f7d3d488');
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('path construction prepares the fixed Hommachi road cuts once for all Omotesando strips',()=>{
  const previous=globalThis.document;globalThis.document=canvasDocument();
  try{
    const f=fixture(),first=f.network.segments.find(s=>s.id==='way/105449722');
    f.network.segments.push({...first,a:[-148,30.1,10],b:[-146,30.2,10],distance:2});
    let scans=0;const filter=f.network.segments.filter;
    f.network.segments.filter=function(...args){scans++;return filter.apply(this,args);};
    paths.buildPathMeshes(f.network,f.legacy,f.ground);assert.equal(scans,1);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('Kandakara gravel meets the stone edges at both ends without crossing over the slabs',()=>{
  const previous=globalThis.document;globalThis.document=canvasDocument();
  try{
    const {network,legacy}=fixture();
    const segment=(id,x,z,u,v,kind)=>({id,a:[x,81,z],b:[u,81,v],ya:81,yb:81,width:1.3,kind,distance:0,stair:false});
    network.segments=[
      segment('way/1268326291',375,67,381,67,'stone'),
      segment('way/1268326288',379,67,381,74,'earth'),
      segment('way/127324643',378,74,385,74,'stone')
    ];
    const group=paths.buildPathMeshes(network,legacy,()=>80.73);
    group.updateMatrixWorld();
    const gravel=[];
    group.traverse(o=>{if(o.material?.color?.getHexString()==='eedec4')gravel.push(o);});
    const hit=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,83,z),new THREE.Vector3(0,-1,0)).intersectObjects(gravel)[0];
    assert.ok(hit(380,70.5));
    for(const z of [67,67.5,73.5,74])assert.ok(!hit(379+2*(z-67)/7,z));
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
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

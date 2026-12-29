import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {recentGround,buildPathMeshes} from './path-meshes.mjs';

test('recent ground samples reuse exact coordinates only',()=>{
  const calls=[],ground=recentGround((x,z)=>{calls.push([x,z]);return x*10+z;},2);
  assert.equal(ground(1,2),12);assert.equal(ground(1,2),12);assert.equal(ground(1,2.0000001),12.0000001);
  assert.equal(ground(3,4),34);assert.equal(ground(1,2),12,'evicted entries resample');
  assert.equal(ground(0,5),5);assert.equal(ground(0,5),5);assert.equal(ground(-0,5),5);
  assert.deepEqual(calls,[[1,2],[1,2.0000001],[3,4],[1,2],[0,5],[0,5],[-0,5]]);
});

test('mountain curbs and shoulders sample each shared ground point once',()=>{
  const previous=globalThis.document,noop=()=>{};
  const context=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  globalThis.document={createElement:()=>({width:512,height:256,getContext:()=>context}),body:{dataset:{}}};
  try{
    const segments=[{id:'mountain',a:[300,100,10],b:[309,100.4,10],ya:100,yb:100.4,width:2,kind:'stone',distance:0,stair:false}];
    const samples=new Map();
    const network={segments,edgeCovered:()=>false,sample:()=>null};
    const ground=(x,z)=>{const key=`${x},${z}`;samples.set(key,(samples.get(key)??0)+1);return 99.7+x*.001;};
    const m=new THREE.MeshStandardMaterial(),group=buildPathMeshes(network,{materials:{stoneMat:m,gravelMat:m,flagstoneMat:m,precinctPaving:m}},ground);
    assert.ok(group.userData.mountainPaths.retainingFaces>0&&group.userData.mountainPaths.groundedShoulders>0);
    assert.ok([...samples.values()].every(count=>count===1),'no point is resampled');
    assert.equal(document.body.dataset.mountainPaths,undefined,'diagnostics stay audit-only');
    const soil={...network,renderedFloor:()=>99.5};
    const built=buildPathMeshes(soil,{materials:{stoneMat:m,gravelMat:m,flagstoneMat:m,precinctPaving:m}},ground);
    assert.equal(built.userData.mountainPaths.groundedShoulders,0,'no elevated gravel over rendered soil');
    assert.equal(built.userData.mountainPaths.retainingFaces,group.userData.mountainPaths.retainingFaces);
    let low=Infinity;
    built.traverse(o=>{
      const p=o.geometry?.attributes.position;
      if(p)for(let i=0;i<p.count;i++)low=Math.min(low,p.getY(i));
    });
    assert.ok(low<=99.25,'walls reach beneath a 25 cm dip between foot samples');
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

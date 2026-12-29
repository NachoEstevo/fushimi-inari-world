import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {intersects} from './mountain-gate-spacing.mjs';
import {myobuLayout,myobuDimensions as D,myobuRoadbed,myobuWay} from './myobu-layout.mjs';
import {buildMyobuGates} from './myobu-gates.mjs';
import {myobuStones} from './myobu-stones.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {pathFrame} from './path-frame.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const terrain=read('terrain');
const paths=read('features').paths.filter(p=>p.points.some(([x,,z])=>x>=100&&x<210&&z> -25&&z<39));
const network=makePathSurfaces({paths},(x,z)=>heightAt(terrain,x,z));
const gates=myobuLayout(network);

test('the whole turn and large-gate progression clears every mapped walking lane and crown',()=>{
  assert.equal(gates.length,40);
  assert.equal(gates.filter(s=>!s.paint).length,3);
  assert.equal(gates[0].detail,'kao');assert.equal(gates.at(-1).detail,'fork');
  const held=[];
  for(const {x,z,feet,radius,scale,yaw} of gates){
    const envelope={x,z,cos:Math.cos(yaw),sin:Math.sin(yaw),
      width:D.reach*scale[0]+.02,depth:.407*scale[2]+.02};
    assert.ok(held.every(old=>!intersects(old,envelope)));
    held.push(envelope);
    for(const [px,pz] of feet)for(const s of network.segments){
      const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2];
      const t=Math.max(0,Math.min(1,((px-s.a[0])*dx+(pz-s.a[2])*dz)/(dx*dx+dz*dz)));
      assert.ok(Math.hypot(px-s.a[0]-dx*t,pz-s.a[2]-dz*t)>=s.width/2+radius+.06,s.id);
    }
  }
  assert.deepEqual(myobuLayout({segments:network.segments.filter(s=>s.id!==myobuWay)}),[]);
});

test('the roadbed and gravel agree with the mapped grade and preserve the other trails',()=>{
  const sample=myobuRoadbed(network);
  assert.equal(sample(10,15),network.terrainHeight(10,15));
  assert.equal(myobuRoadbed({segments:[],terrainHeight:sample}),sample);
  const grid={senbon:[],senbonGravel:[]};
  const stones=myobuStones(network,p=>[p]);
  for(const [i,s] of network.segments.entries()){
    if(s.id!==myobuWay)continue;
    const {a,b}=s,x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
    assert.ok(Math.abs(sample(x,z)-(s.ya+s.yb)/2+.044)<1e-6);
    const frame=pathFrame(network.segments,i);
    stones.emit(s,(p,y,w)=>{
      const n=p===a?frame.startNormal:frame.endNormal;
      return [p[0]+n[0]*w,y,p[2]+n[1]*w];
    },Math.hypot(a[0]-b[0],a[2]-b[2]),grid,(out,...points)=>out.push(...points));
  }
  for(const lane of Object.values(grid)){
    assert.ok(lane.length>100&&lane.every(p=>p.length===5&&p.every(Number.isFinite)));
  }
  const gravel=new THREE.BufferGeometry();
  gravel.setAttribute('position',new THREE.Float32BufferAttribute(grid.senbonGravel.flatMap(p=>p.slice(0,3)),3));
  stones.shade(gravel);
  const c=gravel.attributes.color.array;
  assert.ok(c.every(v=>v>.17&&v<=1.121)&&c.some(v=>v<.32));
});

test('four structural draws, separate lamps, paired contact on uneven ground and no per-gate mesh',t=>{
  const context=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
  const before=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>context})};
  t.after(()=>{if(before===undefined)delete globalThis.document;else globalThis.document=before;});
  const root=new THREE.Group(),colliders=[],emitters=[];
  const materials=Object.fromEntries(['entryStoneMat','vermilionMat','blackNemakiMat','goldMat','lanternGlowMat']
    .map(k=>[k,new THREE.MeshStandardMaterial()]));
  const renderedFloor=(x,z)=>network.terrainHeight(x,z)-.06+.12*Math.sin(.8*x+.46*z);
  const {stats,conflicts}=buildMyobuGates(root,{materials},{...network,renderedFloor},colliders,emitters);
  assert.equal(colliders.length,80);assert.equal(emitters.length,4);
  assert.ok(stats.minGap>3&&stats.batchTriangles.reduce((a,b)=>a+b)<49000);
  assert.equal(root.children.filter(o=>o.isInstancedMesh).length,4);
  assert.equal(root.children.filter(o=>o.name.includes('plaque')).length,2);
  for(const {args:[x,z,r,bottom,top]} of colliders){
    assert.ok(conflicts(x,z,.19));assert.ok(bottom<renderedFloor(x,z)&&top>renderedFloor(x,z)+4.5);
    for(let i=0;i<16;i++){
      const a=Math.PI*i/8;
      assert.ok(bottom<renderedFloor(x+Math.cos(a)*r,z+Math.sin(a)*r));
    }
  }
  assert.ok(emitters.flat().every(Number.isFinite));
  root.traverse(o=>{
    if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  });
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

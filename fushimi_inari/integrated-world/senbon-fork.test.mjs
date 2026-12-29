import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {makeSpatial} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {senbonFork,senbonRoadbed} from './senbon-fork.mjs';
import {senbonDrain,senbonGravel} from './senbon-aggregate.mjs';
import {buildSenbon} from './senbon.mjs';
import {senbonLayout} from './senbon-layout.mjs';
import {routeSpec} from './route-spec.mjs';

const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const features=read('../geography/features.json');
const spatial=makeSpatial(read('../geography/terrain.json'),features,read('./anchors.json'));
const ground=(x,z)=>x*.26-z*.13+14;
const network=makePathSurfaces({paths:features.paths.filter(p=>routeSpec.senbon.paths.some(s=>s.id===p.id))},ground);

test('two opposite source directions share one graded apron with a flush drain and matching seam',()=>{
  const fork=senbonFork(network.segments),buckets={senbonDrain:[],precinct:[]};
  assert.deepEqual(fork.center(0).map(n=>Math.round(n*1000)/1000),[189.774,Math.round((ground(189.774,17.9)+.14)*1000)/1000,17.9]);
  fork.landing(buckets,(out,...points)=>out.push(points));
  assert.equal(buckets.senbonDrain.length,2);assert.ok(buckets.precinct.length>=8);
  const [left,right]=buckets.senbonDrain;
  assert.deepEqual(left[0].slice(0,3),right[3].slice(0,3));
  assert.deepEqual(left[1].slice(0,3),right[2].slice(0,3));
  assert.deepEqual(left[1].slice(0,3),fork.center(fork.end));
  const along=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
  assert.ok(along(left[0],left[1])>.24&&along(left[0],left[1])<.25);
  assert.ok(along(left[1],left[2])>2&&along(left[1],left[2])<2.3);
  const trimmed=senbonRoadbed(network);
  assert.equal(trimmed(202,50),network.terrainHeight(202,50));
  const p=fork.center(5.38);assert.ok(trimmed(p[0],p[2])<p[1]);
  const disconnected={...network,segments:network.segments.filter(s=>s.id===network.segments[0].id)};
  assert.equal(senbonFork(disconnected.segments),null);
  assert.equal(senbonRoadbed(disconnected),network.terrainHeight);
});

test('gravel and slot relief reuse two small deterministic opaque colour tiles',()=>{
  for(const make of [senbonDrain,senbonGravel]){
    const a=make(),b=make();
    assert.equal(a.map,a.bumpMap);assert.equal(a.map.colorSpace,THREE.SRGBColorSpace);
    assert.equal(a.map.wrapS,THREE.RepeatWrapping);assert.equal(a.map.generateMipmaps,true);
    assert.ok(a.map.image.data.length<=384*1024);
    assert.deepEqual(a.map.image.data,b.map.image.data);
    for(let i=3;i<a.map.image.data.length;i+=4)assert.equal(a.map.image.data[i],255);
    a.map.dispose();a.dispose();b.map.dispose();b.dispose();
  }
});

// Treat every cap as a horizontal rectangle, including the actual instance
// scale, both clipped ends and yaw. Reject intersections even at different Y.
function footprint(mesh,i){
  const m=new THREE.Matrix4();mesh.getMatrixAt(i,m);
  const trim=mesh.geometry.attributes.headerTrim;
  const point=x=>{
    const t=Math.max(0,x*trim.getZ(i)-.98),p=new THREE.Vector3(x,0,0).applyMatrix4(m);
    return new THREE.Vector2(p.x+t*trim.getX(i),p.z+t*trim.getY(i));
  };
  const a=point(-1.475),b=point(1.475),u=b.clone().sub(a).normalize();
  return {c:a.clone().lerp(b,.5),u,v:new THREE.Vector2(-u.y,u.x),w:a.distanceTo(b)*.5,r:.11*Math.hypot(m.elements[8],m.elements[10])};
}
function separate(a,b){
  const delta=a.c.clone().sub(b.c);
  const extent=(o,n)=>o.w*Math.abs(o.u.dot(n))+o.r*Math.abs(o.v.dot(n));
  return [a.u,a.v,b.u,b.v].some(n=>Math.abs(delta.dot(n))>extent(a,n)+.0001+extent(b,n));
}

test('the real two-way layout fits all incised posts and overhanging headers, including the last bend',()=>{
  const before=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
  try{
    const mat=()=>new THREE.MeshPhysicalMaterial();
    const root=new THREE.Group(),colliders=[],lamps=[];
    const legacy={torii:{fresh:mat(),weathered:mat()},materials:{vermilionMat:mat(),blackNemakiMat:mat(),lanternGlowMat:mat()}};
    const report=buildSenbon(root,legacy,spatial,network.height,colliders,lamps);
    const instances=root.children.filter(o=>o.isInstancedMesh);
    assert.equal(instances.length,5);assert.equal(lamps.length,8);
    assert.ok(report.gates>=390&&report.gates<=490);
    const caps=Array.from({length:report.gates},(_,i)=>footprint(instances[3],i));
    for(let i=0;i<caps.length;i++)for(let j=0;j<i;j++){
      if(caps[i].c.distanceToSquared(caps[j].c)<14)assert.ok(separate(caps[i],caps[j]),'headers '+i+' and '+j);
    }
    for(let i=0;i<colliders.length;i++){
      const [x,z,r]=colliders[i].args;
      for(let j=0;j<i;j++){
        const [u,v,q]=colliders[j].args;
        assert.ok((x-u)**2+(z-v)**2>(r+q+.005)**2);
      }
    }
    const layouts=senbonLayout(spatial.twins,routeSpec.senbon.spacing);
    for(const {poses} of layouts)for(const p of poses)assert.ok(p.shift<=.25);
  }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}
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

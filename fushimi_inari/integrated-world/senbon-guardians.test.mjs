import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {senbonCrossing} from './senbon-crossing.mjs';
import {buildSenbonGuardians} from './senbon-guardians.mjs';
import {senbonFork} from './senbon-fork.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPlanarOccupancy} from './planar-occupancy.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {makeSpatial} from './spatial.mjs';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const f=read('../geography/features.json'),dem=read('../geography/terrain.json');
const paths=f.paths.filter(p=>p.points.some(([x,,z])=>x>=175&&x<205&&z>9&&z<32));
const ground=(x,z)=>heightAt(dem,x,z);
const network=()=>makePathSurfaces({paths},ground);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' != '+y);

test('four-way landing uses one paved surface all the way to the seam of the twin branches',()=>{
  const n=network(),before=n.height(174,12);
  const fork=senbonFork(n.segments),{tops,walls}=senbonCrossing(n);
  assert.equal(n.height(174,12),before);
  assert.equal(n.segments.filter(s=>s.crossing).length,10);
  assert.ok(walls.length&&walls.every(Number.isFinite));
  for(let i=0;i<tops.length;i+=9){
    const [x,y,z,a,b,c,u,v,w]=tops.slice(i,i+9);
    const cross=new THREE.Vector3(a-x,b-y,c-z).cross(new THREE.Vector3(u-x,v-y,w-z)).normalize();
    assert.ok(cross.y>.91);
    const px=(x+a+u)/3,pz=(z+c+w)/3;
    close(n.height(px,pz),(y+b+v)/3);
    close(n.sample(px,pz).height,(y+b+v)/3);
    assert.ok(n.terrainHeight(px,pz)<(y+b+v)/3-.1);
  }
  for(const [x,y,z]of fork.mouth)close(n.height(x,z),y);
  for(const s of n.segments.filter(s=>s.crossing)){
    for(let i=0;i<=20;i++){
      const t=i/20,x=s.a[0]+t*(s.b[0]-s.a[0]),z=s.a[2]+t*(s.b[2]-s.a[2]);
      close(n.sample(x,z).height,n.height(x,z));
      assert.ok(Math.abs(n.height(x+.025,z)-n.height(x-.025,z))<.023);
      assert.ok(Math.abs(n.height(x,z+.025)-n.height(x,z-.025))<.023);
    }
  }
});

test('stone pair rests on the low corners of both foundations with a clear route to the right',()=>{
  const n=network(),root=new THREE.Group(),colliders=[];
  senbonCrossing(n);
  n.renderedFloor=(x,z)=>n.terrainHeight(x,z)-.06;
  const info=buildSenbonGuardians(root,n,colliders);
  const {main}=makeSpatial(dem,f,read('./anchors.json'));
  const clear=createPlanarOccupancy(colliders,{clearance:.09});
  assert.equal(colliders.length,2);
  assert.ok(info.triangles<10000&&info.clearWidth>2.8);
  for(const c of info.contacts){
    const p=colliders.find(o=>o.args[0]===c.x).args;
    assert.ok(p[5]<c.lo&&p[6]>c.hi);
    assert.ok(clear(c.x,c.z,.01));
  }
  const approach=main.filter(([x,,z])=>x>=184&&x<200&&z>10&&z<31);
  assert.ok(approach.length>=10);
  assert.ok(approach.some(([x,,z])=>Math.hypot(x-197.555,z-28.865)<.01));
  for(const [x,,z] of approach)assert.equal(clear(x,z,.31),false);
  const group=root.children[0];
  assert.equal(group.children.length,2);
  for(const m of group.children){
    assert.ok(m.isMesh&&m.receiveShadow&&m.castShadow);
    for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    assert.ok(m.geometry.index.array.every(i=>i<m.geometry.attributes.position.count));
  }
});

test('incomplete fork or a missing terrain sample never leaves an orphan base',()=>{
  const root=new THREE.Group(),colliders=[];
  for(const n of [network(),{segments:[]}]){
    n.renderedFloor=()=>null;
    assert.equal(buildSenbonGuardians(root,n,colliders),null);
  }
  assert.equal(root.children.length+colliders.length,0);
  const n=network();n.segments=n.segments.filter(s=>s.id!=='way/626313773');
  assert.equal(senbonCrossing(n),null);
  assert.ok(n.segments.every(s=>!s.crossing));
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

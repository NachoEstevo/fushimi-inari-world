import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {gondenAccessToriiLayout,gondenGateGrade,gondenThreshold} from './gonden-access-torii-layout.mjs';
import {buildGondenAccessTorii} from './gonden-access-torii.mjs';
import {buildGondenKitsune} from './gonden-kitsune.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {tamayamaAccessFeatures} from './tamayama-access-width.mjs';
import {SpatialCollisionWorld} from './collision.mjs';

const source=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const ids=['way/105449693','way/1213198209','way/626177623','way/1133055114','way/1133055110','way/1133055115'];
const features=tamayamaAccessFeatures({paths:source.paths.filter(p=>ids.includes(p.id))});
const layout=gondenAccessToriiLayout(features);
const point=(u,d)=>[layout.center[0]-Math.cos(layout.yaw)*u-Math.sin(layout.yaw)*d,
                    layout.center[1]+Math.sin(layout.yaw)*u-Math.cos(layout.yaw)*d];

function approach(){
  // A high north kerb and low south bank reproduce the two sides of the DEM.
  const ground=(x,z)=>44.64+Math.max(x-75.725,0)*.27+Math.max(0,-35-z)*.41-Math.max(0,z+32)*.27;
  const net=makePathSurfaces(features,ground);
  const previous={height:net.height,terrainHeight:net.terrainHeight,sample:net.sample};
  const apron=gondenThreshold(net);
  net.terrainHeight=gondenGateGrade(net);
  net.renderedFloor=(x,z)=>net.terrainHeight(x,z)-.06-(z< -39?1.2:0);
  return {net,apron,previous};
}

test('the Gonden terrace preserves the mapped axis, first rise, neighbours and support owners',()=>{
  const {net,apron,previous}=approach();
  assert.equal(net.sample,previous.sample);
  const stair=net.segments.find(s=>s.stair);
  assert.equal(net.height(...layout.center),stair.ya);
  assert.ok(Math.abs(stair.ya-apron.level-stair.rise)<1e-6);
  for(let d=0;d<=11;d+=.25){
    const p=point(0,d);
    assert.equal(net.height(...p),previous.height(...p));
    assert.equal(net.terrainHeight(...p),previous.terrainHeight(...p));
  }
  for(const p of [[73.69,-41.144],[74,-27.62],[67,-43.47],[62,-33.8],[81.78,-35.91]]){
    assert.equal(net.terrainHeight(...p),previous.terrainHeight(...p));
    assert.equal(net.height(...p),previous.height(...p));
  }
  const grade=point(-4.13,1.61);
  assert.ok(Math.abs(net.terrainHeight(...grade)-(apron.level-.045))<.001);
  const missing={...previous,segments:[]};
  assert.equal(gondenGateGrade(missing),previous.terrainHeight);
  assert.equal(missing.height,previous.height);
});

test('one stone batch faces the lane and seats both guardians, with scroll north and jewel south',()=>{
  const {net,apron}=approach(),root=new THREE.Group(),colliders=[];
  const report=buildGondenKitsune(root,layout,net,colliders);
  assert.equal(report.built,true);
  assert.equal(buildGondenKitsune(root,layout,net,colliders),report);
  assert.equal(root.children.length,1);
  assert.equal(colliders.length,2);
  const mesh=root.children[0],{index,attributes:{position:p,normal,uv,color}}=mesh.geometry;
  for(const a of [normal,p,uv,color]){
    assert.ok(a.array.every(Number.isFinite));
    assert.equal(a.count,p.count);
  }
  assert.ok(uv.array.every(v=>v>=0&&v<=1));
  assert.ok(report.triangles<9400);
  assert.equal(index.count,report.triangles*3);
  const f=i=>new THREE.Vector3().fromBufferAttribute(p,index.getX(i));
  for(let i=0;i<index.count;i+=3){
    const a=f(i),b=f(i+1),c=f(i+2);
    assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-8,'non-degenerate carving');
  }
  assert.equal(mesh.position.y,apron.level);
  assert.ok(mesh.localToWorld(new THREE.Vector3(0,0,1)).x<mesh.position.x-.99);
  for(const [i,seat] of report.seats.entries()){
    const {args}=colliders[i],sign=i?1:-1;
    assert.deepEqual(args.slice(0,2),[seat.x,seat.z]);
    assert.ok(seat.levels.every(y=>y>seat.bottom));
    assert.ok((seat.z-layout.center[1])*sign>4);
    const contacts=[],snout=[];
    for(let k=0;k<p.count;k++){
      const x=p.getX(k)-sign*4.13,y=p.getY(k),z=p.getZ(k)-1.61;
      if(Math.abs(x)>2||y<2.479)continue;
      assert.ok(Math.abs(x)<.67&&Math.abs(z)<.443&&y<=4.4);
      if(Math.abs(y-2.48)<.002&&Math.abs(x)<.63)contacts.push(x);
      if(y>3.83&&y<3.915&&z>.17)snout.push(x);
    }
    assert.ok(contacts.length>=60);
    const extent=Math.max(...snout)-Math.min(...snout);
    assert.ok(i?extent<.24:extent>.38,'distinct attributes in the two mouths');
  }
});

test('no half pair or collider escapes a failed support sample',()=>{
  const {net}=approach(),root=new THREE.Group(),colliders=[];
  net.renderedFloor=(x,z)=>z< -33?44:NaN;
  assert.equal(buildGondenKitsune(root,layout,net,colliders).built,false);
  assert.equal(root.children.length+colliders.length,0);
});

test('public paving reaches both posts, admissions taper at the edges and the mapped lanes stay free',()=>{
  const {net,apron}=approach(),root=new THREE.Group(),colliders=[];
  const m=new THREE.MeshStandardMaterial(),materials={entryStoneMat:m,stoneMat:m,vermilionMat:m,gravelMat:m,blackNemakiMat:m};
  const legacy={materials,toriiMeshes:[],torii:{geometry:new THREE.BoxGeometry(),blackGeometry:new THREE.BoxGeometry(),fresh:m,weathered:m}};
  const build=()=>buildGondenAccessTorii(root,legacy,features,net,colliders);
  const report=build();assert.equal(report.built,true);
  assert.equal(build().kitsune,report.kitsune);
  assert.equal(colliders.length,6);
  assert.ok(report.forecourt.triangles<3200);
  assert.deepEqual(report.center,layout.center);
  assert.ok(layout.height/layout.pillarSpan>1.2&&layout.height/layout.pillarSpan<1.4);
  const world=new SpatialCollisionWorld();
  for(const c of colliders){
    if(c.type==='cylinder')world.addCylinder(...c.args);
    else world.addBox(...c.args);
  }
  const wall=root.getObjectByName('Chōja-sha and upper shrine row · lane backing').geometry.attributes;
  for(let i=0;i<wall.position.count;i+=6){
    const p=wall.position,low=p.getY(i);
    assert.ok(Math.abs(wall.normal.getY(i))<1e-6,'backing contributes no walking plane');
    for(const j of [i,i+1])assert.ok(low<=net.renderedFloor(p.getX(j),p.getZ(j)));
  }
  root.updateMatrixWorld(true);
  const floor=createPublicFloorQuery(THREE,root,materials,net);
  const domain=createPublicWalkDomain({surfaces:net,isPublicWalkSupport:(x,z)=>!!floor(x,z)});
  for(const sign of [-1,1]){
    for(let d=.04;d<6.43;d+=.04){
      const [x,z]=point(sign*Math.min(2.16,2.55-.23*d),d);
      assert.ok(domain.contains(x,z));
      const p=world.resolvePlayer(x,apron.level+1.7,z);
      assert.ok(Math.hypot(p.x-x,p.z-z)<1e-5);
      assert.ok(Math.abs(net.height(x,z)-apron.level)<.04);
    }
    assert.ok(floor(...point(sign*3.1,4.4)));
    assert.ok(!domain.contains(...point(sign*5.19,4.4)));
  }
  for(const s of net.segments){
    const [x,,z]=s.a,p=world.resolvePlayer(x,s.ya+1.7,z);
    assert.ok(Math.hypot(p.x-x,p.z-z)<1e-5);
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

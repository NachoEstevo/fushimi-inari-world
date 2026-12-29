import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makeSpatial} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {pathFrame} from './path-frame.mjs';
import {buildPathMeshes} from './path-meshes.mjs';
import {okushaCourtGrade} from './okusha-court.mjs';
import {okushaReturnWay} from './okusha-return.mjs';
import {buildOkushaCourtSurfacesR95} from './okusha-court-surface-r95.mjs';
import {goDaigoStone,poemBoard} from './okusha-poem.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {okushaCobbles} from './okusha-cobbles.mjs';
import {createPlanarOccupancy} from './planar-occupancy.mjs';

const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const dem=read('../geography/terrain.json'),features=read('../geography/features.json');
const spatial=makeSpatial(dem,features,read('anchors.json'));
const [x,,z]=spatial.byId.okusha.target,y=spatial.twins[0].at(1).point[1];
function ground(u,v){
  const scale=THREE.MathUtils.smoothstep(Math.hypot(u-x,v-z)/22,.7,1.3);
  return okushaCourtGrade(u,v,y+(heightAt(dem,u,v)-y)*scale,y);
}
const lane=features.paths.find(p=>p.id===okushaReturnWay);
const paths=features.paths.filter(p=>p.points.some(([u,,v])=>Math.abs(275-u)<20&&Math.abs(80-v)<20));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,JSON.stringify({a,b}));

test('the mapped footpath keeps the court datum, survey bend and endpoint, with only the steep return stepped',()=>{
  const before=JSON.stringify(lane),n=makePathSurfaces({paths},ground),s=n.segments.filter(t=>t.id===lane.id);
  assert.equal(lane.tags.highway,'path');assert.equal(JSON.stringify(lane),before);
  assert.equal(n.stats.okushaReturn?.estimated,true);
  const steps=s.filter(t=>t.stair);
  assert.equal(steps.length,n.stats.okushaReturn.steps);
  assert.equal(steps.length,21);
  assert.deepEqual(steps.filter(t=>t.startCap),[steps[0],steps[3]]);
  for(const p of lane.points){
    const part=s.find(t=>Math.hypot(t.a[0]-p[0],t.a[2]-p[2])<1e-6);
    if(part)close(part.ya,ground(p[0],p[2])+.14);
    else{
      close(p[0],s.at(-1).b[0]);close(p[2],s.at(-1).b[2]);close(s.at(-1).yb,ground(p[0],p[2])+.14);
    }
  }
  for(const [i,t] of s.entries()){
    const {a,b}=t,d=Math.hypot(b[0]-a[0],b[2]-a[2]);
    assert.ok(d>.28&&t.width===1.3);
    if(!i)continue;
    const previous=s[i-1];
    close(a[0],previous.b[0]);close(a[2],previous.b[2]);close(t.distance,previous.distance+Math.hypot(a[0]-previous.a[0],a[2]-previous.a[2]));
    close(t.ya-previous.yb,t.rise);
    const mid=n.sample(.5*(a[0]+b[0]),.5*(a[2]+b[2]));
    close(mid.height,.5*(t.ya+t.yb));
    if(!t.stair)continue;
    assert.equal(t.profileStatus,'inferred');assert.ok(t.rise>.10&&t.rise<.17&&a[2]>83);close(t.ya,t.yb);
  }
  const flat=makePathSurfaces({paths:[lane]},()=>62.4);
  assert.equal(flat.stats.okushaReturn,undefined);
  assert.ok(flat.segments.every(s=>!s.stair));
});

test('four ends of the granite coping close flush above the two approaches',()=>{
  const network=makePathSurfaces({paths:[lane]},ground),m=new THREE.MeshStandardMaterial();
  const materials={stoneMat:m,gravelMat:m,flagstoneMat:m,precinctPaving:m};
  const previous=globalThis.document,noop=()=>{};
  const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
  const ctx=new Proxy({createImageData:pixels,getImageData:(x,y,w,h)=>pixels(w,h),
    createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  globalThis.document={createElement:()=>({getContext:()=>ctx}),body:{dataset:{}}};
  let group;
  try{group=buildPathMeshes(network,{materials},ground);}
  finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
  group.updateMatrixWorld(true);
  let samples=0;
  for(const [i,s] of network.segments.entries()){
    if(!s.startCap)continue;
    const {startNormal}=pathFrame(network.segments,i);
    const normal=new THREE.Vector3(startNormal[0],0,startNormal[1]);
    const run=new THREE.Vector3(s.b[0]-s.a[0],0,s.b[2]-s.a[2]).normalize();
    for(const side of [-1,1])for(const inset of [.007,.03,.065,.094,.123])for(const dy of [.008,.04,.085,.12,.147]){
      const p=new THREE.Vector3(s.a[0],s.ya+s.curbLip-dy,s.a[2]).addScaledVector(normal,(s.width/2+inset)*side);
      const ray=new THREE.Raycaster(p.clone().addScaledVector(run,-.038),run,0,.076);
      const [hit]=ray.intersectObject(group,true);
      assert.ok(hit&&hit.point.distanceTo(p)<.00007);
      samples++;
    }
  }
  assert.equal(samples,100);
});

test('the apron perimeter sinks into rendered earth below a cut, with no extra object',()=>{
  const n=makePathSurfaces({paths},ground),court=new THREE.Group(),material=new THREE.MeshStandardMaterial();
  court.rotation.y=-.14;court.position.set(259,y,69);
  n.renderedFloor=(u,v)=>ground(u,v)-.06-(u>272&&u<275&&v>80?.274:0);
  buildOkushaCourtSurfacesR95(court,{paths},{gravelMat:material,precinctPaving:material},n);
  assert.equal(court.children.length,3);
  const positions=court.children.at(-1).geometry.attributes.position;
  assert.equal(positions.count,24);assert.ok(positions.getY(12)<-.4);
  for(let i=0;i<positions.count;i+=6){
    const a=new THREE.Vector3().fromBufferAttribute(positions,i),b=new THREE.Vector3().fromBufferAttribute(positions,i+2);
    for(let j=0;j<=100;j++){
      const p=court.localToWorld(a.clone().lerp(b,j/100));
      assert.ok(p.y<n.renderedFloor(p.x,p.z));
    }
  }
});

test('the poem stone retains its POI, supported fence and legible inscription in the existing Omokaru batches',()=>{
  const root=new THREE.Group(),colliders=[],n=makePathSurfaces({paths},ground);
  n.renderedFloor=(x,z)=>ground(x,z)-.06;
  const parts=staticParts(root),dark=new THREE.MeshStandardMaterial(),red=dark.clone(),sign=dark.clone(),stone=dark.clone();
  const m={entryStoneMat:stone,vermilionMat:red};
  const bank=okushaCobbles([{a:[272,59],b:[273,59],seats:[y,y],rows:4,stones:[]}],m);
  parts.put(bank.geometry,bank.material,false);
  const site=goDaigoStone(features,n,parts,m,dark,bank.material,colliders);
  const point=features.pois.find(p=>p.id==='node/9664306043');
  assert.equal(site.id,point.id);assert.equal(site.x,point.point[0]);assert.equal(site.z,point.point[2]);
  assert.equal(colliders.length,1);
  const blocked=createPlanarOccupancy(colliders);
  assert.ok(blocked(site.x,site.z,.1));
  assert.ok(site.low<n.renderedFloor(site.x,site.z)&&site.level>n.renderedFloor(site.x,site.z));
  for(const s of n.segments.filter(s=>s.id===lane.id)){
    for(let i=0;i<=12;i++){
      const [x,,z]=s.a.map((v,j)=>v+(s.b[j]-v)*i/12);
      assert.ok(!blocked(x,z,s.width/2));
    }
  }
  const text=[];
  poemBoard({fillRect(){},strokeRect(){},save(){},translate(){},scale(){},fillText:t=>text.push(t),restore(){}},site,parts,sign);
  assert.equal(text.join(''),point.tags.name+point.tags.inscription.replace(/\s/g,'').repeat(2));
  const stats=parts.flush();assert.ok(stats.triangles<1050&&stats.batches===4);
  for(const mesh of root.children)for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  const uv=root.children.find(mesh=>mesh.material===sign).geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)assert.ok(uv.getX(i)>.25&&uv.getX(i)<1);
  assert.equal(goDaigoStone({pois:[]},n),null);
  n.renderedFloor=()=>null;assert.equal(goDaigoStone(features,n),null);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {legacyFixture} from './legacy-fixture.mjs';
import {okumiyaApproach} from './okumiya-flight.mjs';
import {tamayamaAccessFeatures} from './tamayama-access-width.mjs';
import {refineTamayamaOkumiyaAccess} from './tamayama-okumiya-access.mjs';
import {okumiyaApron} from './okumiya-apron.mjs';
import {shinmeCourt} from './shinme-court.mjs';
import {okumiyaTerrace} from './okumiya-terrace.mjs';
import {refineOkumiya} from './okumiya-facade.mjs';
import {refineByakkoDetails,seatByakkoDetails} from './byakko-details.mjs';
import {buildByakkoShrine} from './byakko-shrine.mjs';
import {finishOkumiyaApproach} from './okumiya-lamps.mjs';
import {installOkumiyaBells} from './prayer-bells.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {buildUpperEnclosureR96} from './upper-enclosure-r96.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const terrain=read('terrain'),features=read('features');
const n=okumiyaApproach(tamayamaAccessFeatures(features),(x,z)=>heightAt(terrain,x,z));
refineTamayamaOkumiyaAccess(n,features);
const a=okumiyaApron(n),horse=shinmeCourt(n,a,features);
let rings=0;
const legacy=await legacyFixture(()=>rings++);
const m=legacy.materials,root=new THREE.Group();
m.entryStoneMat=m.stoneMat;m.precinctPaving=m.flagstoneMat;
const label=name=>legacy.interactables.find(o=>o.userData.interactable.title.startsWith(name));
const by=label('Byakko-sha'),ok=label('Okumiya');
const owner=by.parent,group=ok.parent;
refineByakkoDetails(owner,m);refineOkumiya(group,m);
root.add(owner,group);
owner.position.set(124.498,53.35,-27.323);owner.rotation.y=-Math.PI/2;
group.position.set(123.481,53.374,-15.941);group.rotation.y=-Math.PI/2;
const terrace=okumiyaTerrace(group,n,a),shrine=buildByakkoShrine(root,legacy,features,n);
const solid=(x,z,w,d,tag)=>({type:'box',args:[x,z,w,d,0,53.374,58,tag]});
const cols=[solid(123.481,-15.941,2.5,3.4,'okumiya'),solid(124.498,-27.323,2.4,2.2,'byakkosha')];
terrace.adaptCollider(cols);shrine.adaptCollider(cols);
const extra=finishOkumiyaApproach(root,m,a,n,cols,horse);

test('the planted approach leaves room for its two name boards and two plaques',()=>{
  const withFloor=finishOkumiyaApproach(new THREE.Group(),m,a,{...n,renderedFloor:n.terrainHeight},[],horse);
  const labelFaces=4*2; // The four canvas labels are omitted by the headless builder.
  assert.ok(withFloor.triangles>extra.triangles);
  assert.ok(withFloor.triangles+labelFaces<9500);
});

test('both mapped shrines keep the legacy sound targets and support only the photographed approach',()=>{
  assert.ok(terrace.stats.step<.13);
  assert.equal(shrine.stats.originalBoxes,6);
  assert.ok(shrine.stats.frame<8500);
  assert.ok(shrine.stats.fittings.triangles<3800);
  assert.equal(by,shrine.bell.object);assert.equal(group,ok.parent);
  assert.equal(buildByakkoShrine(root,legacy,features,n),null);
  assert.equal(okumiyaTerrace(group,n,a),null);
  const [gate,altar,porch]=cols.map(c=>c.args);
  assert.ok(Math.abs(gate[0]-gate[2]-120.526)<1e-5);
  const joint=porch[0]+porch[3]-(altar[0]-altar[3]);
  assert.ok(joint>=0&&joint<.075);
  assert.ok(porch[0]-porch[3]>122.4);
  assert.doesNotThrow(()=>shrine.adaptCollider([]));
  assert.equal(n.sample(122,-29.715).segment.kind,'gravel');
  assert.equal(n.sample(123,-22.605).segment.kind,'stone');
  assert.equal(n.sample(128,-30.9),null);
  assert.equal(n.sample(120.301,-15.807).segment.kind,'stone');
  assert.equal(n.sample(123,-16.106),null);
  assert.equal(extra.lights.filter(([x])=>x>123&&x<128).length,1);
  assert.ok(extra.batches<=8);assert.ok(extra.triangles<9500);
  root.traverse(o=>{
    if(!o.isMesh)return;
    for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
  });
});

test('full height and diagonal continuity at the narrow joint, path end and ell of the stone terrace',()=>{
  const d=.026;
  for(const [x0,x1,z0,z1] of [[118.46,119.93,-21.93,-16.6],[119.05,125.682,-24.225,-19.893],
    [120.74,128.966,-29.9,-20.03],[126.04,128.926,-21.74,-12.56]]){
    for(let x=x0;x<x1;x+=d)for(let z=z0;z<z1;z+=d){
      const h=n.sample(x,z)?.height;
      assert.ok(Number.isFinite(h),'walk support '+x+', '+z);
      for(const [u,v] of [[x+d,z],[x,z+d]]){
        const q=n.sample(u,v)?.height;
        if(u<x1&&v<z1)assert.ok(Math.abs(q-h)<.048,'gap '+u+', '+v);
      }
    }
  }
  const bed=mountainPathBed(n,a);
  for(const path of [a.stone,a.gravel])for(let j=0;j<path.length;j+=9){
    const [x,y,z,u,v,w,l,h,k]=path.slice(j,j+9);
    if(Math.min(x,u,l)<118)continue;
    assert.ok((u-x)*(k-z)-(w-z)*(l-x)<1e-9);
    for(const [s,t] of [[0,0],[1,0],[0,1],[.5,0],[0,.5],[.5,.5],[1/3,1/3]]){
      const X=x+(u-x)*s+(l-x)*t,Z=z+(w-z)*s+(k-z)*t,Y=y+(v-y)*s+(h-y)*t;
      const i=Math.floor(X),j=Math.floor(Z),p=X-i,q=Z-j,f=bed.height;
      const y0=p+q<=1?f(i,j)*(1-p-q)+f(i+1,j)*p+f(i,j+1)*q:
        f(i+1,j+1)*(p+q-1)+f(i+1,j)*(1-q)+f(i,j+1)*(1-p);
      assert.ok(y0-terrainSkinDepth<Y-.018);
    }
  }
});

test('mapped stair guardian retires the inferred duplicate and only that duplicate',()=>{
  const id='way/1051399549',center=[113.934,53.03,-24.284],guardian='okumiya_stair_lantern_'+id;
  const prior=solid(center[0],center[2],1.03,1.03,guardian);
  const cells=[...cols,prior],report=seatByakkoDetails(root,n,cells,{records:[{center,id,bottom:52.38,batches:5}]});
  assert.equal(report.owner,id);
  assert.equal(root.getObjectByName('Byakko photographed granite pedestal and fox case'),undefined);
  assert.equal(cells.filter(c=>/fox_case|1051399549/.test(c.args.at(-1))).length,1);
  assert.ok(root.getObjectByName('Byakko-sha · suzu'));
  assert.equal(seatByakkoDetails(root,n,cells),null);
});

test('continuous fitted granite return, leaving the public lane open',()=>{
  const data=[];
  const p=(x,z)=>[x,n.terrainHeight(x,z)-terrainSkinDepth,z];
  for(let x=115;x<=131;x++)for(let z=-32;z< -10;z++)
    data.push(...p(x,z),...p(x+1,z),...p(x,z+1),...p(x,z+1),...p(x+1,z),...p(x+1,z+1));
  const rail=buildUpperEnclosureR96(root,features,n,m,cols,{terrainPositions:data});
  assert.equal(rail.drawBatches,3);assert.ok(rail.triangles<6500);
  const rear=rail.sections.filter(s=>s.id==='rear-east');
  assert.ok(rear.length>=23);
  assert.ok(rear.every((s,i)=>s.stone&&s.index===i&&s.x>128.5));
  assert.ok(rail.sections.filter(s=>s.id==='north-woodland').every(s=>!s.stone));
  assert.equal(rail.newColliders,rail.sections.length);
});

test('nearest bell animates only its own vertices and normals, rings once and returns to rest',()=>{
  let time=0;
  const camera=new THREE.PerspectiveCamera(),anim=installOkumiyaBells(group,()=>time);
  assert.equal(installOkumiyaBells(group),null);
  root.updateMatrixWorld(true);
  const api=createProximityInteractions({camera,targets:[ok,by],now:()=>time});
  const mesh=ok.getObjectByName('Okumiya · three suzu and woven cords');
  const {position,normal}=mesh.geometry.attributes,p=position.array.slice(),r=normal.array.slice();
  assert.equal(p.length%9,0);assert.ok(mesh.geometry.index.count/3<8500);
  camera.rotation.y=-Math.PI/2;
  const pose=(x,z)=>{
    camera.position.set(x,54.942,z);anim.run(camera);shrine.bell.run(camera);
  };
  pose(124.37,-19.991);assert.equal(api.find(),null);
  pose(123.036,-25.473);assert.equal(api.find(),null);
  for(let i=0;i<3;i++){
    pose(120.136,-17.741+i*1.8);
    assert.equal(api.run()?.object,ok);assert.equal(api.run(),null);
    assert.equal(rings,i+1);
    time+=147;anim.run(camera);
    for(const [k,attr] of [position,normal].entries()){
      const rest=k?r:p;
      for(let j=0;j<3;j++){
        const lo=j*rest.length/3,hi=(j+1)*rest.length/3;
        const changed=attr.array.subarray(lo,hi).some((v,k)=>Math.abs(v-rest[k+lo])>.005);
        assert.equal(changed,i===j);
      }
    }
    time+=1850;anim.run(camera);
    assert.deepEqual(position.array,p);assert.deepEqual(normal.array,r);
  }
  const media=globalThis.matchMedia;
  try{
    globalThis.matchMedia=()=>({matches:true});
    pose(119.94,-15.941);assert.equal(api.run().object,ok);
    time+=110;anim.run(camera);assert.deepEqual(position.array,p);
    pose(121.845,-27.332);assert.equal(api.run().object,by);
    assert.equal(api.run(),null);assert.equal(rings,5);assert.equal(by.rotation.z,0);
  }finally{
    if(media)globalThis.matchMedia=media;else delete globalThis.matchMedia;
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

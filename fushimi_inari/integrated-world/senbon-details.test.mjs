import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makeSpatial} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildSenbon} from './senbon.mjs';
import {senbonFork} from './senbon-fork.mjs';
import {alignSenbonThreshold} from './senbon-threshold.mjs';
import {refineSenbonSakaki} from './senbon-sakaki.mjs';

const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const terrain=read('../geography/terrain.json'),features=read('../geography/features.json');
const spatial=makeSpatial(terrain,features,read('./anchors.json'));
const network=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));

function withCanvas(run){
  const old=globalThis.document;
  const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
  const createElement=()=>{
    const ctx=new Proxy({createImageData:pixels,getImageData:(_x,_y,w,h)=>pixels(w,h)},{get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>ctx};
  };
  globalThis.document={createElement};
  try{return run();}finally{if(old)globalThis.document=old;else delete globalThis.document;}
}

function tunnel(){
  const mat=()=>new THREE.MeshPhysicalMaterial(),root=new THREE.Group(),colliders=[];
  const legacy={torii:{fresh:mat(),weathered:mat()},materials:{vermilionMat:mat(),blackNemakiMat:mat(),lanternGlowMat:mat()}};
  buildSenbon(root,legacy,spatial,network.height,colliders);
  return {root,colliders};
}

test('low aggregate is static, grounded along both real grades and outside the central 1.24 m',()=>withCanvas(()=>{
  const {root,colliders}=tunnel();
  const stone=root.getObjectByName('Senbon · sleeve footings and loose aggregate');
  assert.equal(stone.castShadow,false);assert.equal(stone.receiveShadow,true);
  assert.ok(!stone.material.map&&!stone.material.transparent);
  assert.equal(colliders.length,830);
  const {attributes:{position:p,normal},index}=stone.geometry;
  assert.ok(index.count/3<9000);
  const arms=new Set();
  for(let i=0;i<p.count;i++){
    const sample=network.sample(p.getX(i),p.getZ(i));
    assert.ok(sample.distance>.62&&sample.distance<1);
    assert.ok(Math.abs(sample.height-p.getY(i))<.05);
    assert.ok(normal.getY(i)>.35);
    arms.add(sample.segment.id);
  }
  assert.deepEqual(arms,new Set(['way/260121328','way/377968455']));
}));

test('the incised portal shares the marker atlas, preserving the wayfinding target and clearing both first gates',()=>withCanvas(()=>{
  const {root,colliders}=tunnel();
  const group=new THREE.Group(),blocking=[];
  group.userData.zone='senbon';root.add(group);
  const add=(g,x,y,z,m=new THREE.MeshStandardMaterial())=>{
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);group.add(o);return o;
  };
  const marker=add(new THREE.BoxGeometry(.28,1.38,.28),-.15,.69,-2.15);
  marker.material.map=new THREE.CanvasTexture(document.createElement('canvas'));
  marker.userData.interactable={};
  const bush=add(new THREE.ConeGeometry(.45,2.15,8),-.15,1.15,-2.75);
  bush.material.color.set(0x244a26);
  const shafts=[],feet=[];
  for(const s of [-1,1]){
    feet.push(add(new THREE.CylinderGeometry(.46,.54,.32,16),3.15*s,.16,0));
    shafts.push(add(new THREE.CylinderGeometry(.28,.32,4.65,16),3.15*s,2.45,0));
  }
  add(new THREE.BoxGeometry(6.8,.04,.28),0,.02,-.85);
  refineSenbonSakaki(group);
  const report=alignSenbonThreshold(root,network,blocking);
  assert.equal(report.posts,2);assert.equal(blocking.length,3);
  assert.equal(root.getObjectByName('Senbon bifurcation stone'),marker);
  assert.match(marker.userData.interactable.description,/Okusha/);
  const markerMap=marker.material.map;
  assert.ok(markerMap.image.width*markerMap.image.height<=768*512);
  for(const [chart,node]of [marker,...shafts].entries()){
    assert.equal(node.material.map,markerMap);assert.equal(node.material.bumpMap,markerMap);
    const uv=node.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++){
      assert.equal(Math.floor(uv.getX(i)*3),chart);
      assert.ok(uv.getY(i)>=0&&uv.getY(i)<=1);
    }
  }
  for(const foot of feet){
    const g=foot.geometry;g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y<-.55&&g.boundingBox.max.y>.29);
    assert.ok(g.boundingBox.max.x<.541);
  }
  const [x,,z]=report.stone;
  const drain=senbonFork(network.segments).center(7.62);
  assert.ok(Math.hypot(x-drain[0],z-drain[2])>.169);
  for(const {args:[a,b,r]}of colliders)assert.ok(Math.hypot(a-x,b-z)>r+.19);
}));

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

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {entryFlights,entryHeight} from './entry-profile.mjs';
import {precinctLevel} from './precinct-grade.mjs';
import {makeSpatial,rigidPoint,rotateXZ} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildRomonStairs} from './romon-stairs.mjs';
import {createPublicFloorQuery} from './public-walk-domain.mjs';

const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const features=read('../geography/features.json');
const {romon}=makeSpatial(read('../geography/terrain.json'),features,read('anchors.json')).byId;
const datum=romon.target[1]-romon.source[1];
const local=(x,z)=>rotateXZ(x-romon.target[0],z-romon.target[2],-romon.yaw);
const world=(x,z)=>rigidPoint([x,0,z],romon.source,romon.target,romon.yaw);
const ground=(x,z)=>{
  const [u,v]=local(x,z);
  return datum+entryHeight(u,v,precinctLevel(v));
};
function fixture(){
  const network=makePathSurfaces(features,ground);
  const materials={entryStoneMat:new THREE.MeshStandardMaterial(),precinctPaving:new THREE.MeshStandardMaterial()};
  const {adapted,group,colliders,support}=buildRomonStairs(romon,network,materials);
  assert.equal(adapted,true);
  group.position.set(...world(0,0));group.rotation.y=romon.yaw;group.updateMatrixWorld(true);
  const query=createPublicFloorQuery(THREE,group,materials,network,ground);
  return {network,group,query,colliders,support};
}

test('the surveyed street and passage keep their mouths, with a single full-width architectural stair',()=>{
  const {network,colliders,support,group}=fixture();
  const adopted=network.segments.filter(s=>s.romonPodium);
  assert.deepEqual([...new Set(adopted.map(s=>s.id))].sort(),['way/626177624','way/626313865']);
  for(const segment of network.segments)if(['way/899428254','way/626177625'].includes(segment.id)){
    for(const [p,h]of [[segment.a,segment.ya],[segment.b,segment.yb]]){
      const a=support(p[0],p[2]);
      if(a!==undefined)assert.ok(Math.abs(a-h)<1e-5,'no lip at the original mouth');
    }
  }
  assert.equal(colliders.length,4);
  for(const {args:[x,z,hx]}of colliders)assert.ok(Math.abs(local(x,z)[0])-hx>1.59,'3.18 m minimum remaining width');
  assert.equal(group.children.length,3);
  assert.ok(group.children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)<3600);
});

test('each footfall, side and centre of both flights agrees with the visible surface and walking height',()=>{
  const {network,query,group}=fixture();
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  for(const f of entryFlights)for(let i=0;i<f.count;i++){
    const top=datum+f.bottom+(i+1)*f.rise/f.count;
    for(const dx of [-.4,-.17,0,.17,.4])for(const phase of [.13,.49,.85]){
      const [x,,z]=world(f.width*dx,f.start+(f.end-f.start)*(i+phase)/f.count);
      assert.ok(Math.abs(network.height(x,z)-top)<1e-6);
      const hit=query(x,z,top-.19);
      assert.ok(hit&&Math.abs(hit.point.y-top)<.00001,'physical tread '+i+' '+dx);
      ray.ray.origin.set(x,top+1,z);
      const surface=ray.intersectObject(group)[0];
      assert.ok(surface&&Math.abs(surface.point.y-top)<.00001,'visible tread');
      assert.ok(network.terrainHeight(x,z)<=top-.10);
    }
  }
});

test('continuous approaches have no step over 20 cm, in both directions and at each lateral lane',()=>{
  const {network,query}=fixture();
  for(const lane of [-1.1,0,1.1])for(const direction of [-1,1]){
    let previous;
    for(let i=0;i<=330;i++){
      const u=direction>0?i:330-i;
      const [x,,z]=world(lane,10.9-u*.05);
      const height=network.height(x,z);
      assert.ok(query(x,z,previous??height),JSON.stringify({lane,direction,u,local:local(x,z),height,previous}));
      if(previous!==undefined)assert.ok(Math.abs(height-previous)<.2,'delta at '+u);
      previous=height;
    }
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

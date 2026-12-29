import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {makeSpatial} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPlanarOccupancy} from './planar-occupancy.mjs';
import {installRouteLighting,routeLightPositions} from './route-lighting.mjs';
import {seatRouteMarkers} from './route-marker-sites.mjs';

const read=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)));
const terrain=read('../geography/terrain'),features=read('../geography/features');
const {main,returning,twins,byId}=makeSpatial(terrain,features,read('anchors'));
// The return path runs over the flat Mitsurugi court, not the raw bank.
const {target,radius}=byId.mitsurugi;
const ground=(x,z)=>Math.hypot(x-target[0],z-target[2])<=radius*.7?target[1]:heightAt(terrain,x,z);
const extras=[returning,...twins.map(s=>Array.from({length:81},(_,i)=>s.at(i/80).point))];
const original=routeLightPositions(main,ground);
for(const route of extras)for(const p of routeLightPositions(route,ground,20)){
  if(original.every(q=>Math.hypot(p[0]-q[0],p[2]-q[2])>12))original.push(p);
}

test('the six route shoes clear the guardians, timber gates, stone lantern, cedar and path margins',async()=>{
  const paths=makePathSurfaces(features,ground);
  const collides=createPlanarOccupancy([
    {type:'box',args:[188.385,19.758,.894,.894,4.0051]},
    {type:'cylinder',args:[163.764,6.731,.45]},
    {type:'cylinder',args:[164.766,7.264,.452]},
    {type:'cylinder',args:[264.873,-17.652,.313]},
    {type:'cylinder',args:[949.541,-213.651,.507]}
  ],{clearance:.085});
  const builders=[installRouteLighting];
  if(THREE.TSL)builders.push((await import('./route-lighting-nodes.mjs')).installRouteLighting);
  for(const build of builders){
    const scene=new THREE.Scene();
    const {positions,stats}=build(scene,main,ground,{extraRoutes:extras});
    assert.equal(stats.dynamicLights,3);
    assert.equal(positions.length,original.length);
    const moved=positions.filter((p,i)=>p[0]!==original[i][0]||p[2]!==original[i][2]);
    assert.equal(moved.length,6);
    for(const [i,[x,y,z]]of positions.entries()){
      const [a,b,c]=original[i];
      assert.ok(Math.hypot(x-a,z-c)<.7&&Math.abs(y-b)<.3);
      if(a===x&&c===z)assert.equal(y,b);
      else{
        assert.ok(!collides(x,z,.168));
        for(const [u,v]of [[0,0],[.2,0],[0,.2],[-.2,0],[0,-.2]])assert.equal(paths.sample(x+u,z+v),null);
      }
      for(const [u,,v]of positions.slice(i+1))assert.ok(Math.hypot(x-u,z-v)>12);
    }
  }
});

test('unrelated routes and unknown ground keep the sampled position',()=>{
  const markers=[[188.518,60.487,20.623],[188.49,60.49,20.6],[100,2,0]];
  const expected=structuredClone(markers);
  seatRouteMarkers(markers,()=>null);assert.deepEqual(markers,expected);
  seatRouteMarkers(markers,()=>5);assert.deepEqual(markers,expected);
  seatRouteMarkers(markers,()=>60.5);
  assert.deepEqual(markers.slice(1),expected.slice(1));
  assert.ok(markers[0][0]>189&&markers[0][2]>20.8);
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

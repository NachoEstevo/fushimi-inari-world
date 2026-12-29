import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {pathFootprint} from './path-frame.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {partitionStationStreetTops} from './station-street-path-ownership.mjs';
import {clipConvex,polygonArea,subtractConvex} from './entrance-area-surfaces-layout.mjs';
import {cornerGrade,hommachiJunction} from './hommachi-junction.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const terrain=read('terrain'),features=read('features');
const network=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));

test('a repeated clip vertex cannot put the rest of the road in both half planes',()=>{
 const stone=[[-3,0],[3,0],[3,3],[-3,3]];
 for(const epsilon of [0,1e-13]){
  const road=[[-2,-2],[-2,-2+epsilon],[2,-2],[2,2],[-2,2]];
  const pieces=subtractConvex(stone,road);
  assert.ok(Math.abs(pieces.reduce((area,p)=>area+Math.abs(polygonArea(p)),0)-10)<1e-8);
  for(const p of pieces)assert.deepEqual(clipConvex(p,road),[]);
 }
});

test('stepping from the JR crossing onto Hommachi uses the same grade through the whole corner',()=>{
 const level=network.height(-157.252,-85.95);
 let previous;
 for(let j=-72;j<=72;j++){
  const x=-157.252+j*.05,z=-85.95-j*.006;
  const y=network.height(x,z);
  assert.ok(Math.abs(y-cornerGrade(x,z,y,level))<1e-6);
  if(previous)assert.ok(Math.abs(y-previous)<.0015);
  previous=y;
 }
 const without=features.paths.filter(p=>p.id!=='way/1057050892');
 assert.equal(hommachiJunction(without,()=>0),null);
});

test('pavement and asphalt have disjoint ownership at the skew junction',()=>{
 const surfaces={stone:[],street:[]},tex={stone:[]},segments=network.segments;
 for(const [i,s]of segments.entries()){
  if(s.hommachiLevel==null)continue;
  const corners=pathFootprint(segments,i).map(([x,z],j)=>
   [x,cornerGrade(x,z,j===0||j===3?s.ya:s.yb,s.hommachiLevel),z]);
  for(const j of [0,2,1,0,3,2]){
   const p=corners[j];surfaces[s.kind].push(...p);
   if(s.kind==='stone')tex.stone.push(p[0]/2,p[2]/2);
  }
 }
 const stats=partitionStationStreetTops(surfaces,tex);
 assert.ok(stats.removedArea>50);
 const triples=points=>{
  const list=[];
  for(let i=0;i<points.length;i+=9)list.push([i,i+3,i+6].map(k=>[points[k],points[k+2]]));
  return list;
 };
 const street=triples(surfaces.street),stone=triples(surfaces.stone);
 for(const t of street)for(const q of stone)assert.ok(Math.abs(polygonArea(clipConvex(t,q)))<1e-7);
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

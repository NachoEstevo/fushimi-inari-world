import * as THREE from 'three';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {heightAt,routeMetrics} from '../geography/geo-core.mjs';
import {createPublicWalkDomain} from './public-walk-domain.mjs';
import {bridgeWater,installKyotoExpansion,kyotoHeight,northRoute,loadKyotoProfiles} from './kyoto-expansion.mjs';
import {gateBlocks} from './kyoto-station-access.mjs';
import {buildNorthGround} from './kyoto-north-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const source=read('kyoto/north'),base=read('terrain'),{walk}=source;
const ground=(x,z)=>heightAt(z< -1550?source.terrain:base,x,z);

test('explicit heights have priority over a model, then levels, then a local fallback',()=>{
 assert.equal(kyotoHeight(11,3,[8.5,2]),11);
 assert.equal(kyotoHeight(NaN,3,[8.5,2]),8.5);
 assert.equal(kyotoHeight(NaN,3),9);
 assert.equal(kyotoHeight(NaN,NaN,null,true),4);
 assert.equal(kyotoHeight(NaN,NaN),6);
});

test('the original world remains accessible when PLATEAU profiles fail',async t=>{
 t.mock.method(console,'warn',()=>{});
 t.mock.method(globalThis,'fetch',async()=>({ok:false,status:503}));
 assert.deepEqual(await loadKyotoProfiles(),{});
});

test('walking directions reuse the exact fork and cannot silently cut through a block',()=>{
 const [x,y,z]=walk[0],approach=[[x-1,y,z],walk[0],[x+1,y,z]];
 const route=northRoute(approach,walk,ground);
 assert.equal(route[1],walk[0]);assert.ok(!route.includes(approach[2]));
 assert.ok(routeMetrics(route).length>1839);
 assert.equal(route.at(-1)[2],walk.at(-1)[2]);
 for(let i=1;i<route.length;i++)assert.ok(Math.hypot(route[i-1][0]-route[i][0],route[i-1][2]-route[i][2])<1.91);
 assert.throws(()=>northRoute([approach[0]],walk,ground),/junction/);
});

test('no northern requests on the platform or in the shrine and planning alone fetches no meshes',async t=>{
 const requests=[];
 t.mock.method(globalThis,'fetch',async url=>{
  requests.push(url);return {ok:true,json:async()=>source};
 });
 const assembly={ground,walkHeight:ground,isWalkable:(x,z)=>z===0};
 const api=installKyotoExpansion({assembly,features:{paths:[]},report(){}});
 for(const point of [[-306,-182],[-157,-85],[2,0],[709,-305],[814,-400]])api.update(...point,true);
 assert.deepEqual(requests,[]);
 const [a,b]=await Promise.all([api.route([walk[0]]),api.route([walk[0]])]);
 assert.equal(a.length,b.length);
 assert.deepEqual(requests,['../geography/kyoto/north.json']);
 assert.equal(assembly.isWalkable(-205.1,-1600),false);
 assert.equal(assembly.isWalkable(0,0),true);
 api.dispose();
});

test('the Hommachi deck splits the water instead of carrying it over the roadway',()=>{
 const out=[];
 bridgeWater([[-177,0,-1061],[-165,0,-1061],[-167,0,-1059]],ground,out);
 assert.ok(out.length>=18);
 for(let i=0;i<out.length;i+=9){
  const side=Math.sign(out[i]+170.516);
  for(let k=i;k<i+9;k+=3)assert.ok((out[k]+170.516-(out[k+2]+1056.077)*.0652)*side>2.959);
 }
});

test('continuous public walking across the bridge and terrain seam with every neighboring roof loaded',async()=>{
 const surface=await buildNorthGround({source,ground,yieldFrame:async()=>{}});
 const clear=[];
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const sites=filterSectorBuildings(read('kyoto/bldg-'+i+'-'+j),source.paths);
  clear.push(surface.addWalls(sites));
 }
 const domain=createPublicWalkDomain({isWalkable:(x,z)=>!gateBlocks(x,z)&&surface.contains(x,z)});
 const bridge=source.paths.find(p=>p.id==='way/223403504');
 const start=walk.findIndex(p=>p[2]===bridge.points[0][2]);
 assert.ok(start>0);
 for(let j=start+1;j<walk.length;j++){
  const p=domain.resolveMove(walk[j-1],walk[j]);
  assert.ok(p&&Math.hypot(p[0]-walk[j][0],p[2]-walk[j][2])<.001,'blocked link '+j);
 }
 assert.ok(!surface.contains(-221,-2063));
 assert.ok(!surface.contains(-701,-1790));
 assert.equal(domain.contains(-221.7,-1572.46),false);
 const door=domain.resolveMove([-205.482,33.45,-1572.499],[-222,33.3,-1571.91]);
 assert.ok(door&&Math.abs(door[0]+222)<.02);
 const road=surface.paths.geometry;
 const {position}=road.attributes;
 assert.ok(road.index.count/3<60000);
 for(let i=0;i<position.count;i+=7){
  const h=ground(position.getX(i),position.getZ(i));
  assert.ok(Math.abs(position.getY(i)-h-.09)<.025);
 }
 assert.ok(road.boundingSphere instanceof THREE.Sphere);
 for(const release of clear)release();
 surface.dispose();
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

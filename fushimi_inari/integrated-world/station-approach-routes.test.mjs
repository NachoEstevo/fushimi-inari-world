import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildGraph,heightAt,nearestNode,shortestRoute,resample} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createKeihanStationSpec} from './keihan-station-spec.mjs';
import {keihanApproachLayout} from './keihan-approach.mjs';
import {createInariStationArrivalSpec} from './inari-station-arrival-spec.mjs';
import {inariStationRouteLayout} from './inari-station-route.mjs';
import {buildStationApproachRoutes,joinKeihanSummitLoop} from './station-approach-routes.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z)),graph=buildGraph(features.paths,terrain),romon=nearestNode(graph,features.pois.find(p=>p.tags.name==='楼門').point,10).node.point;
const keihan=createKeihanStationSpec(features,surfaces),jr=createInariStationArrivalSpec(features,surfaces);
const floor=(x,z)=>50+Math.sin(x*.07)+z*.01;
function setup(){return {
 spatial:{main:[[...romon]]},walkHeight:floor,isWalkable:()=>true,
 keihanStation:{built:true,spec:keihan,routePoints:[keihan.train.doorPosition,keihan.route.platformDoor,keihan.route.turn,keihan.route.gate,keihan.route.rampHead,keihan.route.rampFoot].map(p=>[...p])},
 keihanApproach:{built:true,routePoints:keihanApproachLayout(features,surfaces,keihan).routePoints},
 inariStation:{built:true,spec:jr,routePoints:[jr.train.doorPosition,jr.route.platformDoor,jr.route.stairTop,jr.route.stairBottom,jr.route.gate,jr.route.exit].map(p=>[...p])},
 inariStationRoute:{built:true,routePoints:inariStationRouteLayout(features,surfaces,jr).routePoints}
};}
const contains=(points,p)=>points.some(q=>Math.hypot(q[0]-p[0],q[2]-p[2])<1e-8);

test('both station routes begin on their platform and reach the exterior canonical Romon node',()=>{
 const a=setup(),r=buildStationApproachRoutes(a,features,terrain);
 for(const [key,spec]of [['keihan',keihan],['keihan_omotesando',keihan],['jr',jr]]){
  assert.ok(r[key]);assert.deepEqual(r[key].points[0],[spec.route.platformDoor[0],floor(spec.route.platformDoor[0],spec.route.platformDoor[2]),spec.route.platformDoor[2]]);
  assert.deepEqual(r[key].points.at(-1),[romon[0],floor(romon[0],romon[2]),romon[2]]);
  assert.equal(contains(r[key].points,spec.train.doorPosition),false,'train doorway is outside the walking tour');
  assert.ok(r[key].stops[0].includes(key==='jr'?'JR':'Keihan'));assert.equal(r[key].stops.at(-1),'Rōmon');
 }
});

test('Keihan Omotesando branch turns south at Hommachi then east through the first torii',()=>{
 const r=buildStationApproachRoutes(setup(),features,terrain),p=r.keihan_omotesando.points;
 for(const point of [[-157.252,0,-85.95],[-157.261,0,-82.343],[-157.407,0,10.342],[-149.06,0,10.742],[-73.144,0,6.724]])assert.ok(contains(p,point));
 assert.equal(contains(p,[-157.198,0,31.926]),false,'do not walk south past the Omotesando turn');
 assert.ok(p.length>r.keihan.points.length);
 assert.ok(r.keihan_omotesando.stops.includes('Omotesando · First torii'));
 const missing={...features,paths:features.paths.filter(p=>p.id!=='way/79699850')};
 const broken=buildStationApproachRoutes(setup(),missing,terrain);
 assert.equal(broken.keihan_omotesando,null);assert.ok(broken.keihan);assert.ok(broken.jr);
});

test('the optional shopping walk turns north, approaches Tanka from the road and leaves the default intact',()=>{
 const a=setup(),base=buildStationApproachRoutes(a,features,terrain);
 assert.equal('hommachi' in base,false);
 a.spatial.byId={futaba:{},otani:{},haneikai:{},tanka:{target:[-156.12,36,-363.796]}};
 const routes=buildStationApproachRoutes(a,features,terrain),{points,stops}=routes.hommachi;
 assert.deepEqual(routes.keihan,base.keihan);
 assert.deepEqual(routes.keihan_omotesando,base.keihan_omotesando);
 assert.ok(stops.at(-1).includes('Tanka'));
 for(const p of features.paths.find(q=>q.id==='way/57832384').points.slice(0,6)){
  assert.ok(contains(points,p));
 }
 const [x,y,z]=points.at(-1);
 assert.ok(Math.abs(x+157.239)<1e-6&&Math.abs(z+363.796)<1e-6);
 assert.equal(y,floor(x,z));
 assert.ok(points.at(-2)[0]>x&&Math.abs(points.at(-2)[2]-z)<1e-6);
 assert.ok(points.every(p=>p[1]===floor(p[0],p[2])));
 a.isWalkable=(_,z)=>z>-316;
 const blocked=buildStationApproachRoutes(a,features,terrain);
 assert.ok(!blocked.hommachi&&blocked.keihan);
 a.isWalkable=()=>true;
 delete a.spatial.byId.otani;
 assert.ok(!buildStationApproachRoutes(a,features,terrain).hommachi);
});

test('authored corners and real mapped gate/Omotesando/Urasando connections survive densification',()=>{
 const a=setup(),r=buildStationApproachRoutes(a,features,terrain);
 for(const [key,station,approach]of [['keihan',a.keihanStation,a.keihanApproach],['jr',a.inariStation,a.inariStationRoute]]){
  for(const p of [...station.routePoints.slice(1),...approach.routePoints])assert.ok(contains(r[key].points,p),`${key} lost owner corner ${p}`);
 }
 assert.ok(contains(r.keihan.points,[-304.141,0,-128.596]),'mapped gate path middle corner must not be replaced by a straight exit join');
 for(const p of features.paths.find(p=>p.id==='way/105449722').points.slice(0,-1))assert.ok(contains(r.jr.points,p),'JR follows every Omotesando bend');
 for(const p of [[-19.905,0,-20.561],[-19.659,0,-16.13],[-18.3,0,1.959]])assert.ok(contains(r.keihan.points,p),'Keihan uses mapped Urasando continuation');
});

test('every returned height comes from assembly and all three-dimensional steps are at most two metres',()=>{
 const a=setup(),calls=[];a.walkHeight=(x,z,previous)=>{calls.push({x,z,previous});return floor(x,z);};
 const r=buildStationApproachRoutes(a,features,terrain);
 for(const route of Object.values(r))for(let i=0;i<route.points.length;i++){
  const p=route.points[i];assert.equal(p[1],floor(p[0],p[2]));if(i)assert.ok(Math.hypot(...p.map((v,j)=>v-route.points[i-1][j]))<=2+1e-8);
 }
 assert.ok(calls.some(c=>Number.isFinite(c.previous)),'previous floor participates in the canonical sampler');
});

test('station data is preserved and returned arrays do not alias either owner',()=>{
 const a=setup(),before=JSON.stringify([a.keihanStation.routePoints,a.keihanApproach.routePoints,a.inariStation.routePoints,a.inariStationRoute.routePoints]),r=buildStationApproachRoutes(a,features,terrain);
 assert.equal(JSON.stringify([a.keihanStation.routePoints,a.keihanApproach.routePoints,a.inariStation.routePoints,a.inariStationRoute.routePoints]),before);
 r.keihan.points[0][0]=999;r.keihan.stops.push('changed');assert.equal(JSON.stringify([a.keihanStation.routePoints,a.keihanApproach.routePoints,a.inariStation.routePoints,a.inariStationRoute.routePoints]),before);
 assert.equal(buildStationApproachRoutes(a,features,terrain).keihan.stops.includes('changed'),false);
});

test('a missing owner withholds only its station while invalid shared connectivity withholds both',()=>{
 const a=setup();a.keihanStation.built=false;const r=buildStationApproachRoutes(a,features,terrain);assert.equal(r.keihan,null);assert.ok(r.jr);
 const disconnected={...features,paths:features.paths.filter(p=>!p.nodeIds.includes(5911582120))};assert.deepEqual(buildStationApproachRoutes(setup(),disconnected,terrain),{keihan:null,keihan_omotesando:null,jr:null});
});

test('unmapped joins, unavailable floors and unsupported samples fail closed',()=>{
 const a=setup();a.keihanApproach.routePoints[0]=[-300,0,-120];assert.equal(buildStationApproachRoutes(a,features,terrain).keihan,null);
 const b=setup();b.walkHeight=()=>NaN;assert.deepEqual(buildStationApproachRoutes(b,features,terrain),{keihan:null,keihan_omotesando:null,jr:null});
 const c=setup();c.isWalkable=()=>false;assert.deepEqual(buildStationApproachRoutes(c,features,terrain),{keihan:null,keihan_omotesando:null,jr:null});
 assert.deepEqual(buildStationApproachRoutes({},features,terrain),{keihan:null,keihan_omotesando:null,jr:null});
});

test('full default joins Keihan Omotesando to the summit loop at the real Romon node',()=>{
 const names=['楼門','奥社奉拝所','熊鷹社','四ツ辻 (Yottsu tsuji)','三ノ峰','二ノ峰','一ノ峰','御劔社','御膳谷奉拝所','四ツ辻 (Yottsu tsuji)','楼門'];
 const stops=names.map(name=>nearestNode(graph,features.pois.find(p=>p.tags.name===name).point,80).node);let loop=[];
 for(let i=1;i<stops.length;i++){const p=shortestRoute(graph,stops[i-1].id,stops[i].id);loop.push(...(i===1?p:p.slice(1)));}
 const approach=buildStationApproachRoutes(setup(),features,terrain).keihan_omotesando;
 const full=joinKeihanSummitLoop(approach,resample(loop,terrain,2),floor);
 assert.ok(full.length>1500);assert.deepEqual(full[0],approach.points[0]);assert.deepEqual(full.at(-1),approach.points.at(-1));
 for(let i=1;i<full.length;i++)assert.ok(Math.hypot(full[i][0]-full[i-1][0],full[i][2]-full[i-1][2])<2.001);
 for(const node of stops)assert.ok(contains(full,node.point));
 assert.equal(joinKeihanSummitLoop(approach,[[999,0,999]],floor),null);
 assert.equal(joinKeihanSummitLoop(approach,resample(loop,terrain,2),()=>NaN),null);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {drawNijoStation,drawOmiya} from './kyoto-nijo-stations.mjs';
import {nijoStationLevel,nijoPier,replacesNijoStationShell,nijoStationRoute,nijoStationLoop,nijoStationReturn,
 omiyaRoute,omiyaLoop,omiyaReturn} from './kyoto-nijo-stations-access.mjs';
import {source,near,walk,districtVisit,checkSpace,checkBudget} from './kyoto-nijo-checks.mjs';

const east=['0-6','0-7','1-6','1-7'],south=['3-3','3-4'];
const trips=functions=>functions.map(fn=>fn(source.paths));
const jr=trips([nijoStationRoute,nijoStationReturn,nijoStationLoop]);
const tram=trips([omiyaRoute,omiyaReturn,omiyaLoop]);
const visit=t=>districtVisit(t,drawNijoStation,nijoStationLevel,replacesNijoStationShell,east);
const terminus=t=>districtVisit(t,drawOmiya,nijoStationLevel,replacesNijoStationShell,south);

function connected(run,legs,length){
 const [a,b,loop]=legs;
 assert.deepEqual(a.at(-1),b[0]);assert.deepEqual(a[0],b.at(-1));assert.deepEqual(loop[0],loop.at(-1));
 for(const line of legs)near(walk(run.s,line),walk(run.s,line.slice().reverse()),.0001);
 near(walk(run.s,loop),length,.002);
 checkSpace(run,loop,/passage|terminus/);
}

test('Nijō has a sheltered public east-west crossing with clear headroom and a 60 m timber roof',t=>{
 const run=visit(t),{s,cover,removed}=run;
 assert.equal(cover.length,1);near(cover[0].roofY-cover[0].floor,4.473,.001);
 assert.equal(removed,5);assert.equal(nijoPier(-2823.61,-4885.739),true);
 assert.equal(nijoPier(-2823.61,-5021.919),false);
 assert.deepEqual(jr[0].at(-1),[-2769.576,-4903.178]);
 connected(run,jr,266.793);
 const dome=run.visit(...jr[0].at(-1)).find(m=>m.name.includes('Nijō dome'));
 dome.geometry.computeBoundingBox();const {min,max}=dome.geometry.boundingBox;
 near(max.y,s.ground(-2823.61,-4885.739)+.09+18.4,.002);
 near(max.z-min.z,60,1.17);
});

test('Shijō-Ōmiya connects the three Randen aprons with the curved Hankyu entrance',t=>{
 const run=terminus(t);
 assert.equal(run.removed,3);assert.deepEqual(tram[0].at(-1),[-2186.361,-4038.181]);
 connected(run,tram,180.732);
 for(const id of [762716130,1281420020,1281420021,1281420022]){
  const line=source.paths.find(p=>p.id==='way/'+id).points.map(([x,,z])=>[x,z]);
  near(walk(run.s,line),walk(run.s,line.slice().reverse()),.0001);
  checkSpace(run,line,/terminus/);
 }
});

function service(run,legs,name,snapshot,draws,tris,bytes){
 const {root,app,visit}=run,[x,z]=legs[0].at(-1),cam={position:{x,z}};
 assert.equal(root.children[0].children.length,0);
 app.setLight(1,.5);app.update(cam,0,{});assert.equal(root.children[0].children.length,1);
 const list=visit(x,z),train=list.find(m=>m.name.includes(name));
 const stopped=snapshot(train);
 for(let i=1;i<=197;i++)app.update(cam,i*.117,{});
 const rolling=snapshot(train);assert.notDeepEqual(rolling,stopped);
 app.update(cam,25,{blocked:true});assert.deepEqual(snapshot(train),rolling);
 app.update(cam,26,{reducedMotion:true});assert.deepEqual(snapshot(train),stopped);
 app.update(cam,27,{reducedMotion:true});assert.deepEqual(snapshot(train),stopped);
 app.setLight(0);checkBudget(run,legs[2],draws,tris,bytes);
}

test('the four-car JR service shares one draw and docks when reduced motion is enabled',t=>{
 service(visit(t),jr,'Sagano local',m=>{assert.equal(m.count,4);return [...m.instanceMatrix.array];},7,14000,1800000);
});

test('the second tram approaches on the mapped track and respects pause and reduced motion',t=>{
 service(terminus(t),tram,'Randen car',m=>m.position.toArray(),5,6100,1000000);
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

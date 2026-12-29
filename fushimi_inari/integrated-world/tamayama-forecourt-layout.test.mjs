import test from 'node:test';
import assert from 'node:assert/strict';
import {tamayamaForecourtPlan,tamayamaContinuationCourtPlan} from './tamayama-forecourt-layout.mjs';
import fs from 'node:fs';
import {TAMAYAMA_LAYOUT as L,tamayamaLocalSolids} from './tamayama-compound-layout.mjs';
import {subtractConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';

const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const inside=(point,polygons)=>polygons.some(p=>{
  let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>point[1])!==(p[j][1]>point[1])&&point[0]<(p[j][0]-p[i][0])*(point[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;
  return yes;
});

test('small mineral envelope surrounds existing lantern bases while retaining apron and all pedestal holes',()=>{
  const before=JSON.stringify(L),plan=tamayamaForecourtPlan(identity);
  assert.ok(plan.area>27&&plan.area<38,`${plan.area} square metres`);
  assert.equal(inside([2.6,1.85],plan.polygons),true,'mineral beside stone lantern');
  assert.equal(inside([4.4,1.88],plan.polygons),true,'mineral beside timber lantern');
  assert.equal(inside([0,1.9],plan.polygons),false,'retained stone apron');
  for(const base of tamayamaLocalSolids().filter(s=>s.id.includes('base-')))assert.equal(inside(base.center,plan.polygons),false,base.id);
  assert.equal(inside([0,4],plan.polygons),true,'visible mineral ground forward of apron');
  assert.equal(plan.estimatedFrontMargin,2,'photo-inferred front extent is explicit');
  for(const p of [[0,4.5],[5,2],[3,-1],[0,-10]])assert.equal(inside(p,plan.polygons),false,'bounded forecourt');
  assert.equal(JSON.stringify(L),before);
});

test('path junction, building and water obstacles are exact holes, without extra clearance strips',()=>{
  const cuts=[[[1.95,.5],[2.2,.5],[2.2,4.4],[1.95,4.4]],[[2.8,2.6],[3.8,2.6],[3.8,3.2]], [[-4,2.7],[-3,2.7],[-3,3.2],[-4,3.2]]];
  const plan=tamayamaForecourtPlan(identity,cuts);
  for(const p of plan.polygons)for(const cut of cuts){
    const area=Math.abs(polygonArea(p)),remaining=subtractConvex(p,cut).reduce((s,q)=>s+Math.abs(polygonArea(q)),0);
    assert.ok(Math.abs(area-remaining)<1e-8);
  }
  assert.equal(inside([2.21,2.9],plan.polygons),true,'mineral reaches path boundary');
  assert.equal(inside([2.1,4],plan.polygons),false,'crossing paving stays exposed in extended front court');
  assert.equal(inside([2.21,4],plan.polygons),true,'forward mineral reaches crossing paving without a grass seam');
});

test('compound world matrix owns the west-facing registration and its area is preserved',()=>{
  const matrix=[0,0,1,0,0,1,0,0,-1,0,0,0,103.331,50.14,-33.979,1];
  const local=tamayamaForecourtPlan(identity),world=tamayamaForecourtPlan(matrix);
  assert.ok(Math.abs(local.area-world.area)<1e-8);
  assert.equal(inside([103.331-1.85,-33.979+2.6],world.polygons),true);
  assert.equal(inside([103.331-1.9,-33.979],world.polygons),false);
});
test('south continuation court follows only its three registered ways and retains the treed bank',()=>{
  const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url))),before=JSON.stringify(features),plan=tamayamaContinuationCourtPlan(features);
  assert.deepEqual(plan.sourceIds,['way/1133055117','way/297888105','way/1133055118']);assert.equal(plan.estimatedWidth,6.4);
  assert.equal(inside([95.5,-27],plan.polygons),true);assert.equal(inside([100,-25],plan.polygons),true);
  assert.equal(inside([92.6,-25.7],plan.polygons),false,'photographed treed bank stays outside mineral court');
  assert.equal(inside([97,-36],plan.polygons),false);assert.equal(inside([98,-14],plan.polygons),false,'source terminal junction retained');
  assert.equal(JSON.stringify(features),before);
  const missing=tamayamaContinuationCourtPlan({...features,paths:features.paths.filter(p=>p.id!=='way/297888105')});assert.equal(missing.area,0);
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

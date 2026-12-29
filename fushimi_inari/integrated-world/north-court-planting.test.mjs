import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {northCourtPlantingLayout,ellipseBoundary} from './north-court-planting-layout.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url),'utf8'));
const spec=northCourtPlantingLayout(features);
const distance=(p,a,b)=>{const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[2])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[2]-t*dz);};
test('reference island remains west of mapped red frontage and south of shop frontage',()=>{
  assert.equal(spec.estimated,true);assert.equal(spec.hallId,'way/105449708');
  assert.ok(spec.center[0]+spec.radii[0]<23.8-2);
  assert.ok(spec.center[1]-spec.radii[1]>-29.722+4);
  assert.ok(spec.center[0]<31&&spec.center[1]<-15);
});
test('rounded planter perimeter preserves sourced crossing, shop and stair access corridors',()=>{
  for(const id of ['way/105449672','way/105449712','way/1133053714','way/1106589424']){
    const path=features.paths.find(p=>p.id===id),half=Number(path.tags.width??2)/2;
    for(let i=0;i<96;i++){
      const p=ellipseBoundary(spec,i*Math.PI*2/96);
      const gap=Math.min(...path.points.slice(1).map((b,j)=>distance(p,path.points[j],b)))-half;
      assert.ok(gap>.25,id+' clearance '+gap);
    }
  }
});
test('missing geographic context suppresses the island instead of guessing placement',()=>{
  assert.equal(northCourtPlantingLayout({buildings:[],paths:[]}),null);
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

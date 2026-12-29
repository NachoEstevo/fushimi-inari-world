import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {okumiyaApproach} from './okumiya-flight.mjs';
import {okumiyaTerrainGrade} from './okumiya-grade.mjs';
import {pathFootprint} from './path-frame.mjs';
import {refineTamayamaOkumiyaAccess} from './tamayama-okumiya-access.mjs';
import {okumiyaStairRailLayout} from './tamayama-stair-layout.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const terrain=read('terrain'),source=read('features');
const ids=['way/626313768','way/1392716577','way/105449724','way/1385048220','way/1133055119'];
const features={paths:source.paths.filter(p=>ids.includes(p.id)),buildings:source.buildings};
const ground=(x,z)=>heightAt(terrain,x,z);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y);

test('Okumiya side courses meet both stone housings, under the same 22 steps and central rail',()=>{
  const original=JSON.stringify(features.paths);
  const n=okumiyaApproach(features,ground),{flight,joints}=okumiyaStairRailLayout(n);
  assert.equal(JSON.stringify(features.paths),original);
  assert.equal(flight.length,22);assert.equal(joints.length,23);
  const {y0,rise,top,span}=n.stats.okumiyaFlight;
  close(y0,ground(102.107,-17.611)+.14);
  close(top,ground(117.168,-18.201)+.14);
  assert.ok(span>=14.4&&span<14.8&&rise>.07&&rise<.18);
  for(const [i,s] of flight.entries()){
    close(s.ya,s.yb);close(s.ya,y0+(i+1)*rise);
    close(joints[i][0],s.a[0]);close(joints[i][2],s.a[2]);
    for(const lane of [-6.8,-3.6,-.55,.55,3.6,6.8]){
      const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],ratio=lane/Math.hypot(dx,dz);
      const x=s.a[0]+dx*.5-dz*ratio,z=s.a[2]+dz*.5+dx*ratio;
      close(n.height(x,z),s.ya);
    }
  }
  close(joints.at(-1)[1],top+.84);
});

test('the full final tread and level court share one edge and do not project into the shrine',()=>{
  const n=okumiyaApproach(features,ground);
  const s=n.segments.findLastIndex(s=>s.id===ids[0]),c=n.segments.findIndex(s=>s.id===ids[1]);
  const a=pathFootprint(n.segments,s),b=pathFootprint(n.segments,c);
  for(const [left,right]of [[a[1],b[0]],[a[2],b[3]]])for(let i=0;i<2;i++)close(left[i],right[i]);
  n.terrainHeight=okumiyaTerrainGrade(n);
  refineTamayamaOkumiyaAccess(n,features);
  for(const lane of [-6.1,-4,-1,0,2,4,6.1]){
    const x=116.06+.08*lane,z=-18.112+lane;
    close(n.height(x,z),n.stats.okumiyaFlight.top);
    assert.ok(n.terrainHeight(x,z)<n.height(x,z));
  }
  assert.equal(n.sample(122,-17),null);
  close(n.terrainHeight(122,-17),ground(122,-17));
});

test('missing housings or a flat fixture retain the original six-metre stair',()=>{
  for(const n of [okumiyaApproach({paths:features.paths},ground),okumiyaApproach(features,()=>12)]){
    assert.equal(n.stats.okumiyaFlight,undefined);
    assert.equal(n.segments.find(s=>s.id===ids[0]).width,6);
    assert.equal(n.segments.find(s=>s.id===ids[1]).width,6);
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

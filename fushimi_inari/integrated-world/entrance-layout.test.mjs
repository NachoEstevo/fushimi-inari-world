import test from 'node:test';
import assert from 'node:assert/strict';
import {separatedTemizuya,entryWallRuns,entryGardenTiers,westStairHeight,westLandingTransition} from './entrance-layout.mjs';
import {rotateXZ} from './spatial.mjs';

test('pavilion clears inherited corridor roof and retains mapped lateral offset',()=>{
  const r={source:[0,1.6,0],target:[-1.878,42.39,.995],yaw:-Math.PI/2+.06};
  const t={source:[-10.5,0,11.5],target:[-6.951,41.97,-14.338]};
  const moved=separatedTemizuya(r,t),old=rotateXZ(t.target[0]-r.target[0],t.target[2]-r.target[2],-r.yaw);
  const local=rotateXZ(moved[0]-r.target[0],moved[2]-r.target[2],-r.yaw);
  assert.ok(Math.abs(local[0]-old[0])<1e-9);
  assert.ok(local[1]-2.3-4.9>1.8);
  assert.equal(moved[1],r.target[1]-r.source[1]);
  assert.deepEqual(t.target,[-6.951,41.97,-14.338]);
});
test('terrace wall runs leave the central 9.2m stair and western 4m stair open',()=>{
  for(const [a,b]of entryWallRuns){assert.ok(b< -4.6||a>4.6);assert.ok(a> -20.1);}
});
test('west stairs meet forecourt and upper terrace without a podium-height jump',()=>{
  assert.equal(westStairHeight(-22,13.8),0);assert.equal(westStairHeight(-22,1.89),1.6);
  assert.equal(westStairHeight(-10,6),null);
  let previous=0;for(let z=13.8;z>=1.89;z-=.1){const y=westStairHeight(-22,z);assert.ok(y-previous<.014);previous=y;}
});

test('upper landing remains level beyond the mapped stair endpoint',()=>{
  for(let z=1.89;z>=-3.4;z-=.1)assert.equal(westStairHeight(-22,z),1.6);
  assert.equal(westStairHeight(-22,-3.41),null);
});

test('planted tiers are set back with a continuous retaining level',()=>{
  const [lower,upper]=entryGardenTiers;
  assert.equal(upper.base,lower.top);
  assert.ok(upper.front<lower.back);
  for(const tier of entryGardenTiers){assert.ok(tier.front>tier.back);assert.ok(tier.top>tier.base);}
});

test('landing transition joins both datums and leaves unrelated courtyard untouched',()=>{
  assert.equal(westLandingTransition(-22,-3.4,2),1.6);
  assert.equal(westLandingTransition(-22,-7.4,2),2);
  assert.equal(westLandingTransition(-10,-5,2),2);
  for(const end of [1.2,2.1]){
    let last=1.6;
    for(let z=-3.4;z>=-7.4;z-=.05){const y=westLandingTransition(-22,z,end);assert.ok(Math.abs(y-last)<.011);last=y;}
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

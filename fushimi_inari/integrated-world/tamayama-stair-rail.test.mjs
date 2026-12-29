import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildTamayamaStairRail,buildOkumiyaStairRail} from './tamayama-stair-rail.mjs';
import {okumiyaStairRailLayout} from './tamayama-stair-layout.mjs';

test('mapped 6m upper flight explicitly owns a center rail and joins Okumiya landing',()=>{
  const {paths}=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
  const flight=paths.find(p=>p.id==='way/626313768'),landing=paths.find(p=>p.id==='way/1392716577');
  assert.equal(flight.tags['handrail:center'],'yes');assert.equal(flight.tags.highway,'steps');
  assert.equal(flight.tags.width,'6');
  assert.ok(flight.nodeIds.some(id=>landing.nodeIds.includes(id)));
});

test('upper twin rail suppresses only its own side rails and preserves grades/counts and lower rail',()=>{
  const segment=(id,z,width=6)=>({id,a:[0,0,z],b:[2,0,z],ya:3,yb:3.4,width,stair:true,handrail:true});
  const upper=segment('way/626313768',10),lower=segment('way/105449693',0,4.8),other=segment('unrelated',20);
  const n={segments:[lower,upper,other]},before=n.segments.map(s=>({...s})),root=new THREE.Group(),colliders=[];
  const layout=okumiyaStairRailLayout(n);assert.deepEqual(layout.flight,[upper]);
  const record=buildOkumiyaStairRail(root,n,colliders);
  assert.equal(record.path,upper.id);assert.equal(record.tubes,2);assert.equal(record.renderedWidth,6);
  assert.equal(upper.handrail,false);assert.equal(lower.handrail,true);assert.equal(other.handrail,true);
  assert.ok(colliders.every(c=>c.args.at(-1)==='okumiya_dividing_rail'));
  const count=colliders.length;assert.equal(buildOkumiyaStairRail(root,n,colliders),null);assert.equal(colliders.length,count);
  const lowerRecord=buildTamayamaStairRail(root,n,colliders);
  assert.equal(lowerRecord.tubes,1);assert.equal(lowerRecord.renderedWidth,4.8);assert.equal(root.children.length,2);
  for(let i=0;i<n.segments.length;i++)assert.deepEqual({...n.segments[i],handrail:true},before[i]);
  for(const group of root.children)for(const v of group.children[0].geometry.attributes.position.array)assert.ok(Number.isFinite(v));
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

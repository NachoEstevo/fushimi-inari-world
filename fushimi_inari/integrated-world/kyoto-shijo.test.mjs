import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {drawMinamiza} from './kyoto-minamiza.mjs';
import {streetBell,yasakaBells} from './kyoto-suzu.mjs';
import {releaseGeometry} from './kyoto-site-stages.mjs';
import {yasakaPlan,hallLevel,yasakaLevel} from './kyoto-yasaka-access.mjs';
import {courtYaw} from './kyoto-yasaka-heart.mjs';
import {shijoPaving,shijoCurb,widerSidewalk} from './kyoto-shijo-road.mjs';
import {gojoGrid,higashiyamaGrid} from './kyoto-sector-stream.mjs';
import {cellBounds} from './kyoto-street-cells.mjs';

const source=JSON.parse(readFileSync(new URL('../geography/kyoto/higashiyama/survey.json',import.meta.url)));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,16/9,.07,240);

test('the Minamiza silhouette, plaques and eaves stream as one draw at each distance',()=>{
 const group=new THREE.Group(),cover=[];
 const activity=drawMinamiza(group,()=>{},cover);
 assert.equal(cover.length,1);
 let released=0;
 const tri=[];
 for(const x of [-141,-23]){
  camera.position.set(x,40.18,-4091.8);
  activity.update(camera);
  group.updateMatrixWorld();
  const visible=[];
  group.traverseVisible(m=>{if(m.isMesh)visible.push(m);});
  assert.equal(visible.length,1);
  const [mesh]=visible,geo=mesh.geometry;
  const box=new THREE.Box3().setFromObject(mesh,true);
  assert.ok(box.max.y>65.9&&box.max.y<67);
  for(const a of Object.values(geo.attributes))assert.ok(a.array.every(Number.isFinite));
  tri.push(geo.index.count/3);
  geo.addEventListener('dispose',()=>released++);
 }
 assert.ok(tri[0]<tri[1]&&tri[1]<11500);
 activity.dispose();assert.equal(group.children.length,0);assert.equal(released,2);
});

test('the three Yasaka bells are reachable at the offertory boxes and the three smaller cords work independently',()=>{
 const targets=[],calls=[];
 const group=new THREE.Group();scene.add(group);
 const context={assembly:{legacy:{interactables:targets}},bell:()=>calls.push(1)};
 const interactions=createProximityInteractions({targets,camera});
 const sites=['kanjaden','otabisho','tenjin_bell'].map(id=>streetBell(id,group,context));
 sites.push(yasakaBells(group,context,yasakaPlan(source).plots.get(88108397),hallLevel,courtYaw));
 group.updateMatrixWorld();
 assert.equal(targets.length,6);
 for(const [i,target]of targets.entries()){
  const {x,y,z,nx,nz}=target.userData.interactable.focus;
  const a=x+nx*2,b=z+nz*2;
  if(i>=3)assert.equal(yasakaLevel(a,b,()=>0,source),hallLevel);
  camera.position.set(a,y+.21,b);camera.lookAt(x,y,z);
  for(const site of sites)site.update(camera);
  assert.equal(interactions.find(),target);
  assert.equal(interactions.run().message,'The bell rings gently.');
  assert.equal(interactions.run(),null);
  camera.position.set(x-nx*1.6,y,z-nz*1.6);camera.lookAt(x,y,z);
  assert.notEqual(interactions.find(),target);
 }
 assert.equal(calls.length,6);
 for(const site of sites)site.dispose();
 assert.equal(targets.length,0);
 releaseGeometry(group);
});

test('the widened pavement and four-lane carriageway share a single edge at the district seam',()=>{
 const curb=shijoCurb(-469,1);
 assert.ok(widerSidewalk(-469,curb+1,()=>0)>.14);
 assert.equal(widerSidewalk(-469,curb-1,()=>0),undefined);
 const edges=[];
 for(const grid of [gojoGrid,higashiyamaGrid]){
  const points=[];
  for(let k=0;k<grid.rows*grid.cols;k++){
   shijoPaving((poly,h)=>{
    if(h===.087)for(const [x,z]of poly)if(x===324)points.push(z);
    for(const p of poly)assert.ok(p.every(Number.isFinite));
   },cellBounds(k,grid));
  }
  edges.push(points.sort((a,b)=>a-b));
 }
 assert.equal(edges[0].length,2);
 assert.deepEqual(edges[0],edges[1]);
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

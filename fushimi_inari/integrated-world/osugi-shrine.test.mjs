import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildOsugiShrine} from './osugi-shrine.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
test('Osugi restores the mapped dead-end destination with clear access and bounded static batches',()=>{
 const root=new THREE.Group(),colliders=[],surfaces={height:()=>155,terrainHeight:()=>154.7};
 const result=buildOsugiShrine(root,features,surfaces,{},colliders);
 assert.equal(result.id,'way/342401488');assert.deepEqual(result.entrance,features.paths.find(p=>p.id==='way/1268937960').points.at(-1));
 assert.ok(result.stats.triangles<5000);assert.ok(result.stats.batches<=8);
 const world=new SpatialCollisionWorld();for(const c of colliders)world.addBox(...c.args);
 const path=features.paths.find(p=>p.id==='way/1268937960'),[a,b]=path.points;
 for(let i=0;i<=100;i++){
   const t=i/100,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,q=world.resolvePlayer(x,156.7,z);
   assert.ok(Math.hypot(q.x-x,q.z-z)<1e-7,`blocked at ${t}`);
 }
 assert.equal(buildOsugiShrine(root,features,surfaces,{},colliders),null);
 assert.equal(root.children.length,1);
});
test('Osugi uses shared timber surfaces without changing their ownership',()=>{
 const root=new THREE.Group(),texture=new THREE.Texture(),maps={map:texture,bumpMap:texture,roughnessMap:texture};
 const result=buildOsugiShrine(root,features,{height:()=>155,terrainHeight:()=>154.7},{architecturalSurfaceLibrary:{getMaps:()=>maps}},[]);
 let found=false;root.traverse(o=>{if(o.isMesh&&o.material.map===texture){found=true;assert.ok(o.geometry.attributes.uv);}});
 assert.ok(result.built&&found);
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

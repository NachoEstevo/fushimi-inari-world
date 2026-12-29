import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildYotsutsujiSupportsR95} from './yotsutsuji-support-r95.mjs';
import {yotsuForecourt} from './site-grading.mjs';

const stair={id:'way/1372826379',stair:true,a:[801.6,0,-210],b:[801.64,0,-209.2],ya:164.22,yb:164.22,width:2};
const ground=(x,z)=>163.8+(x-801)*.07+(z+216)*.015;
const stone=new THREE.MeshStandardMaterial();
test('actual court boundary and tread footprints receive vertical toe closure without new top faces',()=>{
 const root=new THREE.Group(),network={segments:[stair]},before=JSON.stringify(network),poly=JSON.stringify(yotsuForecourt);
 const r=buildYotsutsujiSupportsR95(root,network,ground,stone);
 assert.equal(r.built,true);assert.equal(r.treadBodies,1);assert.ok(r.courtPanels>50);assert.equal(r.drawBatches,1);
 assert.equal(r.terrainChanged,false);assert.equal(r.collidersAdded,0);
 const mesh=root.children[0],p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal;
 for(let i=0;i<p.count;i++){assert.ok([p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite));assert.ok(Math.abs(n.getY(i))<1e-5,'support may not add horizontal walkable faces');}
 root.updateMatrixWorld(true);
 const side=new THREE.Raycaster(new THREE.Vector3(799,164,-209.6),new THREE.Vector3(1,0,0));
 assert.ok(side.intersectObject(root,true).length>0,'solid side beneath real tread');
 const down=new THREE.Raycaster(new THREE.Vector3(801.62,170,-209.6),new THREE.Vector3(0,-1,0));
 assert.equal(down.intersectObject(root,true).length,0,'source path alone owns the top');
 assert.equal(JSON.stringify(network),before);assert.equal(JSON.stringify(yotsuForecourt),poly);assert.equal(buildYotsutsujiSupportsR95(root,network,ground,stone),r);
});
test('only registered bounded stair bodies are closed and invalid sources fail without partial mesh',()=>{
 const source={segments:[{...stair,id:'unrelated'},{...stair,a:[801,0,-201],b:[801,0,-200]}]};
 const root=new THREE.Group();assert.equal(buildYotsutsujiSupportsR95(root,source,ground,stone).treadBodies,0);
 const bad=new THREE.Group();assert.equal(buildYotsutsujiSupportsR95(bad,{segments:[stair]},()=>NaN,stone).built,false);assert.equal(bad.children.length,0);
 const invalid=new THREE.Group();assert.equal(buildYotsutsujiSupportsR95(invalid,{segments:[{...stair,width:NaN}]},ground,stone).built,false);assert.equal(invalid.children.length,0);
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

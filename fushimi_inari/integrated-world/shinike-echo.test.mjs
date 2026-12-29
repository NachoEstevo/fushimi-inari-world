import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {createShinikeSchool} from './shinike-carp.mjs';
import {installShinikeEcho} from './shinike-echo.mjs';
import {buildShinikeLanding,pondPoint} from './shinike-landing.mjs';

const level=65.31450325206612;
const eye=new THREE.Vector3(540,68,-126);
test('listening stones connect to the field note but stop on dry ground',()=>{
 const read=file=>JSON.parse(readFileSync(new URL('../geography/'+file+'.json',import.meta.url)));
 // The integrated shrine pad grades this bank above the raw elevation grid.
 const features=read('features'),ground=()=>66.312874;
 const surfaces=makePathSurfaces(features,ground);
 const root=new THREE.Group(),materials={entryStoneMat:new THREE.MeshStandardMaterial()};
 const water={built:true,waterLevel:level};
 assert.equal(buildShinikeLanding(root,surfaces,materials,{}),undefined);
 const walk=buildShinikeLanding(root,surfaces,materials,water);
 assert.ok(walk?.userData.publicWalkSupport);
 assert.equal(buildShinikeLanding(root,surfaces,materials,water),walk);
 assert.equal(materials.entryStoneMat.vertexColors,false);
 const support=createPublicFloorQuery(THREE,root,materials,surfaces,ground);
 const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:support});
 let last=surfaces.height(...pondPoint(0));
 for(let i=0;i<=114;i++){
  const [x,z]=pondPoint(i*.05);
  for(const u of [0,-.36,.36])assert.ok(domain.contains(...pondPoint(i*.05,u)),i+' / '+u);
  const y=Math.max(surfaces.height(x,z),support(x,z,last)?.point.y??-Infinity);
  assert.ok(y>level+.4&&Math.abs(y-last)<.17);
  last=y;
 }
 const at=t=>{const [x,z]=pondPoint(t);return [x,last,z];};
 assert.deepEqual(domain.resolveMove(at(0),at(5.5)),at(5.5));
 assert.ok(domain.resolveMove(at(0),at(8))[0]<at(6)[0]);
 assert.equal(domain.contains(...pondPoint(6.1)),false);
 assert.equal(domain.contains(...pondPoint(3,1.6)),false);
});

test('carp stay immersed and inside the near bank with one reusable, bounded mesh',()=>{
 const school=createShinikeSchool(level);
 const {geometry:g}=school.mesh,pos=g.attributes.position,buffer=pos.array;
 assert.ok(g.index.count<3000);
 assert.equal(school.mesh.castShadow,false);
 const v=new THREE.Vector3();
 for(let i=0;i<800;i++){
  school.update(eye,i*.11,'day',i%2);
  assert.equal(pos.array,buffer);
  for(let j=0;j<pos.count;j++){
   v.fromBufferAttribute(pos,j);
   assert.ok(g.boundingSphere.containsPoint(v));
   assert.ok(v.y<0&&v.y>-.6);
   v.add(school.mesh.position);
   assert.ok((v.x-542.674)*.908+(v.z+127.706)*.419>1.5);
  }
 }
 // Reduced motion can cancel a dive while the swim clock is stationary.
 const depth=pos.getY(0);
 school.update(eye,799*.11,'day',0);
 assert.ok(Math.abs(pos.getY(0)-depth-.14)<1e-6);
 const revision=pos.version;
 school.update(eye,799*.11,'day',0);
 assert.equal(pos.version,revision);
 school.update(new THREE.Vector3(),200,'day',0);
 assert.equal(school.mesh.visible,false);
 assert.equal(pos.version,revision);
 school.dispose();
});

test('the echo yields to field notes, obeys facing and cooldown, then releases its draw and prompt',()=>{
 const camera=new THREE.PerspectiveCamera(55,1.6,.1,100);
 camera.position.copy(eye);camera.lookAt(544,level,-122);
 const targets=[],root=new THREE.Group(),heard=[];
 const assembly={root,legacy:{interactables:targets},shinikeWater:{waterLevel:level,built:true}};
 const pulse=new THREE.Vector3(0,0,-1);
 const drizzle={value:0};
 const water={material:{userData:{waterAppearance:{echo:{value:pulse},drizzle}}}};
 let note=true,time=0;
 const audio={effect:k=>heard.push(k)};
 const echo=installShinikeEcho({assembly,water,audio,fieldNote:{isAvailable:()=>note}});
 const actions=createProximityInteractions({camera,targets,now:()=>time});
 assert.equal(actions.run(),null);
 note=false;
 camera.lookAt(532,68,-130);
 assert.equal(actions.run(),null);
 camera.lookAt(544,level,-122);
 assert.match(actions.run().message,/echoes/);
 assert.equal(actions.run(),null);
 for(let i=0;i<12;i++)echo.update(camera,.05,'day',1,false);
 assert.ok(pulse.z>0);
 // Photo mode holds both the ripple and the dive. Resuming must not
 // snap the fish back to the surface in the next frame.
 const phase=pulse.z,positions=echo.meshes[0].geometry.attributes.position;
 const depth=positions.getY(0),held=positions.version;
 for(let i=0;i<8;i++)echo.update(camera,.05,'day',1,true);
 assert.equal(pulse.z,phase);
 assert.equal(positions.version,held);
 echo.update(camera,.05,'day',1,false);
 assert.ok(pulse.z>phase&&Math.abs(positions.getY(0)-depth)<.01);
 for(let i=0;i<48;i++)echo.update(camera,.05,'day',1,false);
 assert.equal(pulse.z,-1);
 time=3010;
 actions.run();
 for(let i=0;i<12;i++)echo.update(camera,.05,'day',0,false);
 assert.deepEqual(heard,['clap','clap']);
 assert.equal(pulse.z,-1);
 const [,lights]=echo.meshes;
 echo.update(camera,.05,'night',1,false,true);
 assert.ok(drizzle.value>0&&!lights.visible);
 echo.update(camera,.05,'night',1,false,false,'autumn');
 assert.ok(!lights.visible);
 echo.update(camera,.05,'night',1,false);
 assert.ok(lights.visible);
 assert.ok(lights.geometry.attributes.position.array.every(Number.isFinite));
 const revision=lights.geometry.attributes.position.version;
 echo.update(camera,.05,'night',0,false);
 assert.equal(lights.geometry.attributes.position.version,revision);
 echo.update(camera,.05,'day',1,false);
 assert.equal(lights.geometry.attributes.position.version,revision);
 assert.ok(!lights.visible);
 echo.dispose();echo.dispose();
 assert.equal(root.children.length,0);
 assert.equal(targets.length,0);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {refineCourtLanterns} from './court-lanterns.mjs';
import {isUnsupportedEntranceProp} from './entrance-unsupported-props.mjs';
import {legacyFixture} from './legacy-fixture.mjs';
import {buildPrayerApproach,retireIllustrativeGates,offeringFace,prayerStairBed} from './sanctuary-access.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import {installPrayerBells,preparePrayerFront} from './naihaiden-offerings.mjs';
import {buildSanctuaryLanding} from './sanctuary-landing.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {rigidPoint,rotateXZ} from './spatial.mjs';
import {precinctLevel} from './precinct-grade.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {assembleShrine} from '../../scripts/bake-shrine-ambient.mjs';

test('retire the compressed placements, keeping the source geometries, lamps and independent gate colliders',async()=>{
  const legacy=await legacyFixture(),old=legacy.toriiMeshes;
  let disposed=0;
  for(const resource of Object.values(legacy.torii))resource.addEventListener('dispose',()=>disposed++);
  const other=legacy.colliders.filter(c=>c.args.at(-1)!=='torii');
  assert.equal(other.filter(c=>c.args.at(-1)==='lantern').length,40);
  assert.ok(other.some(c=>c.args.at(-1)==='naihaiden_honden'));
  const removed=legacy.scene.children.filter(isUnsupportedEntranceProp);
  const row=removed.filter(g=>g.isGroup);
  assert.equal(row.length,14);
  legacy.materials.entryStoneMat=new THREE.MeshStandardMaterial();
  const emitters=legacy.lanternPointLights.length,fixtures=refineCourtLanterns(legacy);
  assert.equal(fixtures.lamps,24);assert.equal(fixtures.retired,2);assert.ok(fixtures.triangles<=520);
  assert.equal(legacy.lanternPointLights.length,emitters-2);
  assert.ok(!legacy.lanternPointLights.some(o=>Math.abs(o.position.x)===6.6&&o.position.z===-35.5));
  assert.deepEqual(legacy.scene.children.filter(isUnsupportedEntranceProp),removed);
  const placed=legacy.scene.children.filter(g=>g.name.startsWith('Ishidorō'));
  assert.equal(placed.length,24);
  assert.equal(new Set(placed.map(g=>g.children[0].geometry)).size,1);
  for(const lamp of placed){
    const [body,glow]=lamp.children;
    assert.equal(glow.material,legacy.materials.lanternGlowMat);
    body.geometry.computeBoundingBox();const b=body.geometry.boundingBox;
    assert.ok(b.min.y<0&&b.max.y<2.27&&b.max.x<.45);
  }
  const v=new THREE.Vector3(),matrix=new THREE.Matrix4();
  let throughStair=0,fence=0;
  for(let i=0;i<old[2].count;i++){
    old[2].getMatrixAt(i,matrix);v.setFromMatrixPosition(matrix);
    if(Math.abs(v.x)<.05&&v.z> -26.5&&v.z< -17.9)throughStair++;
    if(Math.abs(Math.abs(v.x)-9.2)<.005&&v.z> -38&&v.z< -23)fence++;
  }
  assert.equal(throughStair,9);assert.equal(fence,10);
  assert.deepEqual(retireIllustrativeGates(legacy),{components:882,postColliders:790});
  const retained=other.filter(c=>!(c.args.at(-1)==='lantern'&&Math.abs(c.args[0])===6.6&&c.args[1]===-35.5));
  assert.equal(retained.length,other.length-2);
  assert.deepEqual(legacy.colliders,retained);assert.equal(disposed,0);
  for(const mesh of old)assert.equal(mesh.parent,null);
  assert.equal(legacy.toriiMeshes.length,0);
});

const anchor={source:[0,3.2,-26.2],target:[47.479,43.982249,-2.554],yaw:.06-Math.PI/2};
const world=(x,y,z)=>rigidPoint([x,y,z],anchor.source,anchor.target,anchor.yaw);
const local=(x,z)=>rotateXZ(x-anchor.target[0],z-anchor.target[2],-anchor.yaw);
const floor=(x,z)=>anchor.target[1]-3.2+precinctLevel(local(x,z)[1]-26.2);

test('rendered one-metre triangles never cut the approach paving at the foot of the steps',()=>{
  const bed=prayerStairBed(anchor,floor);
  const grid={step:10,cols:3,rows:3,xmin:30,zmin:-10};
  const terrain=terrainTriangles(grid,()=>true,(x,z)=>bed(x,z)-.06);
  const ray=new THREE.Ray(),a=new THREE.Vector3(),b=a.clone(),c=a.clone(),hit=a.clone();
  ray.direction.set(0,-1,0);
  for(let j=-42;j<=42;j++){
    for(const v of [-18.4,-19.18,-19.55,-19.601]){
      ray.origin.set(...world(j/10,3.2,v));let found=false;
      for(let i=0;i<terrain.length;i+=9){
        if(!ray.intersectTriangle(a.fromArray(terrain,i),b.fromArray(terrain,i+3),c.fromArray(terrain,i+6),false,hit))continue;
        assert.ok(hit.y<anchor.target[1]-1.63);
        found=true;break;
      }
      assert.ok(found);
    }
  }
  for(const [u,v]of [[-5.8,-20],[6,-21],[0,-22.3],[0,-18],[0,-31]]){
    const [x,,z]=world(u,0,v);assert.equal(bed(x,z),floor(x,z));
  }
});

test('public cross-path meets each of the nine steps and the landing in both directions before GLB arrival',()=>{
  const root=new THREE.Group(),colliders=[],obstacles=new SpatialCollisionWorld();
  const m={entryStoneMat:new THREE.MeshStandardMaterial(),precinctPaving:new THREE.MeshStandardMaterial(),blackNemakiMat:new THREE.MeshStandardMaterial()};
  buildPrayerApproach(root,anchor,m,colliders);
  buildSanctuaryLanding(root,anchor,m,colliders);root.updateMatrixWorld(true);
  for(const {args}of colliders)obstacles.addBox(...args);
  const query=createPublicFloorQuery(THREE,root,m,{height:floor},floor);
  const domain=createPublicWalkDomain({isPublicWalkSupport:(x,z)=>!!query(x,z)});
  for(const u of [-3.74,-2.43,0,1.4,3.74]){
    const z0=-17.51,z1=offeringFace+.3;
    const from=world(u,1.7,z0),to=world(u,4.9,z1);
    for(const [a,b]of [[from,to],[to,from]]){
      const p=domain.resolveMove(a,b);
      assert.ok(p&&Math.hypot(p[0]-b[0],p[2]-b[2])<1e-5);
      let previous=floor(a[0],a[2]);
      for(let i=0;i<=203;i++){
        const x=a[0]+(b[0]-a[0])*i/203,z=a[2]+(b[2]-a[2])*i/203;
        const h=query(x,z,previous)?.point.y;assert.ok(Number.isFinite(h),'no gap at '+x+','+z);
        assert.ok(Math.abs(h-previous)<.19);previous=h;
        const hit=obstacles.resolvePlayer(x,h+1.7,z);
        assert.ok(Math.hypot(hit.x-x,hit.z-z)<1e-6);
      }
    }
    const [x,y,z]=world(u,4.91,offeringFace+.14);
    const hit=obstacles.resolvePlayer(x,y,z);
    assert.ok(Math.abs(local(hit.x,hit.z)[1]-26.2-offeringFace-.28)<1e-5);
  }
});

test('one full-width grille keeps the original target, sound, cooldown and nearest cord',async()=>{
  let rings=0,time=0;
  const l=await legacyFixture(()=>rings++),target=l.interactables.find(o=>o.userData.interactable.title.startsWith('Nai-haiden'));
  const family=target.parent,initial=family.children.length;
  const box=preparePrayerFront(l);
  assert.equal(box,target);assert.equal(family.children.length,initial-24);
  assert.equal(preparePrayerFront(l),null);
  const anim=installPrayerBells(box,()=>time),camera=new THREE.PerspectiveCamera();
  const p=box.children[0].geometry.attributes.position,rest=p.array.slice();
  const api=createProximityInteractions({camera,targets:[box],now:()=>time});
  const cords=p.count/9;
  for(let i=0;i<9;i++){
    const x=(i-4)*1.1;
    camera.position.set(x,4.92,-20.1);anim.run(camera);assert.equal(api.find(),null);
    camera.position.z=-22.41;anim.run(camera);
    assert.equal(api.run().message,'The bell rings gently.');assert.equal(api.run(),null);assert.equal(rings,i+1);
    time+=139;anim.run(camera);
    let motion=0;
    for(let j=0;j<p.count;j++){
      const d=Math.abs(rest[3*j+2]-p.getZ(j));
      if(Math.floor(j/cords)===i)motion=Math.max(motion,d);else assert.equal(d,0);
    }
    assert.ok(motion>.16&&motion<.29);
    time+=1800;anim.run(camera);assert.deepEqual(p.array,rest);
    const version=p.version;anim.run(camera);assert.equal(p.version,version);
  }
});

test('clear the central post and stray beam, and keep separate, luminous hanging lanterns',async()=>{
  const {scene,materials:m}=await assembleShrine('naihaiden');
  const ray=new THREE.Raycaster(new THREE.Vector3(0,4.88,-19.5),new THREE.Vector3(0,0,-1));
  assert.ok(ray.intersectObject(scene)[0].point.z< -25);
  assert.equal(scene.getObjectByName('MAT_Lantern_Warm_Glow'),undefined);
  const context=scene.getObjectByName('Naihaiden hanging lantern and shade architecture R96');
  assert.equal(context.children.find(o=>o.material===m.lanternGlowMat).geometry.attributes.position.count,96*3);
  assert.equal(scene.getObjectByName('MAT_Granite_Stone_Moss').geometry.index.count,108*3);
  assert.equal(scene.getObjectByName('Naihaiden lattice offering front and bell cords R95'),undefined);
  const copper=scene.getObjectByName('MAT_Copper_Patina_Green');
  assert.equal(copper.geometry.index.count,(4028+108)*3);
  const group=scene.getObjectByName('Naihaiden · karahafu and screens');
  assert.ok(group.children.length<=10);
  for(let i=-12;i<=12;i++)for(let j=0;j<9;j++){
    ray.set(new THREE.Vector3(i*.21,6.90,-22.09-j*.145),new THREE.Vector3(0,1,0));
    const hits=ray.intersectObject(group);
    assert.ok(hits.length&&hits[0].point.y<9.24,'solid timber lining at '+i+','+j);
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

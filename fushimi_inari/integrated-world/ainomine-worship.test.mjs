import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildAinomine} from './mountain-landmarks.mjs';
import {ainomineBell} from './ainomine-worship.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {journalDiscoveryForInteraction} from './journey-journal.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const surfaces={height:()=>197,renderedFloor:()=>196.41};

test('the Ainomine tie swings at its own crossbar, rings once per gesture and honours reduced motion',t=>{
 const group=new THREE.Group(),camera=new THREE.PerspectiveCamera(),targets=[];
 let time=0,rings=0,reduced=false;
 const old=Object.getOwnPropertyDescriptor(globalThis,'matchMedia');
 t.after(()=>{if(old)Object.defineProperty(globalThis,'matchMedia',old);else delete globalThis.matchMedia;});
 globalThis.matchMedia=()=>({matches:reduced});
 const {bell}=ainomineBell(group,{},targets,()=>rings++,()=>time);
 const object=bell.object;assert.deepEqual(targets,[object]);
 assert.deepEqual(object.position.toArray(),[0,1.922,.317]);
 assert.equal(journalDiscoveryForInteraction(object.userData.interactable),'bell');
 group.updateMatrixWorld(true);camera.position.set(0,1.68,2.1);
 const pick=createProximityInteractions({camera,targets,now:()=>time});
 assert.equal(pick.find(),object);assert.match(pick.run().message,/rings gently/);
 time=146;bell.run();assert.ok(Math.abs(object.rotation.z)>.05);
 assert.equal(pick.run(),null);assert.equal(rings,1);
 time=1860;bell.run();assert.equal(object.rotation.z,0);
 pick.run();time+=90;bell.run();assert.equal(rings,2);assert.ok(Math.abs(object.rotation.z)>.04);
 time+=1801;bell.run();reduced=true;pick.run();time+=122;bell.run();
 assert.equal(rings,3);assert.equal(object.rotation.z,0);
 camera.position.z=5;assert.equal(pick.find(),null);
});

test('the existing Ainomine approach retains its colliders while both lanterns and posts reach the rendered bed',()=>{
 const root=new THREE.Group(),targets=[],colliders=[];
 const {group,plan,stats,bell}=buildAinomine(root,features,surfaces,{},colliders,targets,()=>{});
 assert.deepEqual(targets,[bell.object]);assert.equal(stats.bell,true);
 assert.deepEqual(JSON.parse(JSON.stringify(stats)),stats);
 assert.ok(stats.triangles<4700&&stats.batches<=12);
 assert.deepEqual(colliders,plan.solids);
 assert.equal(buildAinomine(root,features,surfaces,{},colliders,targets,()=>{}),null);
 assert.equal(targets.length,1);
 for(const s of [-1,1])for(const [u,v,r]of [[s*1.89,plan.lanternV,.2815],[s*plan.gateHalfSpan,plan.gateV,.215]]){
  const corners=new Set();
  for(const child of group.children){
   const p=child.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i)-u,z=p.getZ(i)-v;
    if(p.getY(i)+plan.floor>surfaces.renderedFloor())continue;
    if(Math.abs(Math.abs(x)-r)<1e-5&&Math.abs(Math.abs(z)-r)<1e-5)corners.add(Math.sign(x)+','+Math.sign(z));
   }
  }
  assert.equal(corners.size,4,'all corners of the footing extend into the rendered surface');
 }
});

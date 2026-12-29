import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {weatherPeakPlaza} from './ichinomine-granite.mjs';
import {refineIchinomine} from './ichinomine-refinements.mjs';
import {peakApproach} from './peak-approach.mjs';
import {createPublicFloorQuery} from './public-walk-domain.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

function canvas(){
 return {getContext:()=>({fillRect(){},beginPath(){},arc(){},moveTo(){},lineTo(){},ellipse(){},fill(){},stroke(){},fillText(){}})};
}
function fixture(){
 const root=new THREE.Group(),summit=new THREE.Group(),court=new THREE.Group(),canopy=new THREE.Group();
 const stone=new THREE.MeshStandardMaterial({map:new THREE.Texture()});
 const materials={entryStoneMat:stone,stoneMat:new THREE.MeshStandardMaterial(),flagstoneMat:new THREE.MeshStandardMaterial()};
 function add(parent,geometry,x,y,z,material=new THREE.MeshStandardMaterial()){
  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=mesh.receiveShadow=true;mesh.position.set(x,y,z);parent.add(mesh);
  return mesh;
 }
 const box=(parent,w,h,d,...args)=>add(parent,new THREE.BoxGeometry(w,h,d),...args);
 root.add(summit);summit.add(court);court.add(canopy);
 summit.userData.zone='summit';summit.position.set(1170.593,231.047797,6.039);
 summit.rotation.y=.099379;court.position.z=-1.2;canopy.position.set(0,1.02,-1.35);
 box(canopy,6.65,.16,4.95,0,3.49,0);
 add(canopy,new THREE.PlaneGeometry(4.472,1.08),0,2.67,1.584,new THREE.MeshStandardMaterial({map:new THREE.Texture()}));
 box(summit,21,.40,22,0,-.15,0,materials.flagstoneMat);
 box(court,13.6,1.02,11.5,0,.51,-5.5,materials.stoneMat);
 const steps=Array.from({length:6},(_,i)=>box(court,4.8,.17,.4,0,.085+.17*i,2.1-.36*i,stone));
 const lamps=[-1,1].map(s=>{
  const group=new THREE.Group();court.add(group);group.position.set(3.75*s,0,2.45);
  box(group,.62,.45,.62,0,.225,0);box(group,.22,1.65,.22,0,1.25,0);
  box(group,.68,.14,.68,0,2.12,0);box(group,.48,.52,.48,0,2.45,0);
  box(group,.36,.40,.36,0,2.45,0,new THREE.MeshBasicMaterial());
  box(group,.86,.24,.86,0,2.82,0);add(group,new THREE.ConeGeometry(.10,.22,8),0,3.04,0);
  return group;
 });
 const post=box(court,.34,2.85,.34,-4.2,2.44,1.65);
 const cap=add(court,new THREE.ConeGeometry(.28,.25,4),-4.2,3.97,1.65);
 const lights=lamps.map(o=>o.children[4]);
 const original=lights.map(o=>[o.geometry,o.material,o.position.clone()]);
 const result=refineIchinomine(summit,materials,{createCanvas:canvas});
 root.updateMatrixWorld(true);
 return {root,court,summit,lamps,steps,materials,post,cap,lights,original,result};
}

test('four grilles per tōrō leave the original glowing centre visible inside the stone reveal',()=>{
 const {lamps,lights,original}=fixture();
 for(const [k,lamp] of lamps.entries()){
  const core=lights[k];
  assert.equal(core.parent,lamp);assert.equal(core.geometry,original[k][0]);assert.equal(core.material,original[k][1]);
  assert.deepEqual(core.position,original[k][2]);
  for(const [x,z] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const probe=(u,y)=>{
    const eye=lamp.localToWorld(new THREE.Vector3(x+u*z,y,z-u*x));
    const direction=new THREE.Vector3(-x,0,-z).transformDirection(lamp.matrixWorld);
    return new THREE.Raycaster(eye,direction,0,1).intersectObject(lamp)[0];
   };
   const aperture=probe(0,2.45),bar=probe(.107,2.45),stone=probe(.192,2.45);
   assert.equal(aperture.object,core);
   assert.equal(bar.object,lamp.children[3]);assert.equal(stone.object,lamp.children[3]);
   assert.ok(stone.distance+.03<bar.distance&&bar.distance+.01<aperture.distance);
   assert.equal(probe(0,2.584).object,lamp.children[3]);
   assert.equal(probe(0,2.903).object,lamp.children[x===0?6:5]);
   assert.equal(probe(.273,.076).object,lamp.children[0]);
   assert.equal(probe(.28,2.105).object,lamp.children[2]);
   if(z!==0){
    assert.equal(probe(.236,1.667).object,lamp.children[1]);
    assert.equal(probe(.236,1.78),undefined,'the stone curl needs a free waist');
   }
  }
 }
});

test('the summit approach keeps one lantern roof per side, shared stone and a readable retained notice after batching',()=>{
 const {root,court,lamps,lights,steps,materials,result}=fixture();
 const notice=root.getObjectByName('Ichinomine summit elevation notice');assert.ok(notice);
 const origin=notice.getWorldPosition(new THREE.Vector3());
 const at=lamps[0].worldToLocal(origin.clone());
 assert.ok(Math.abs(at.z-.312)<.00001&&Math.abs(at.y-.237)<.00001);
 const granite=steps[0].material;
 let late=0;
 peakApproach({face(v){late+=v.length-2;},box(){late+=12;}},{summit:true},court,lamps,materials,[]);
 assert.equal(late,428,'only the two ramps and orbs remain in the late generic approach');
 const parts=[...steps,...lamps.flatMap(l=>l.children.slice(0,7)).filter(o=>!lights.includes(o))];
 assert.ok(parts.every(o=>o.material===granite));
 assert.equal(granite.map,materials.entryStoneMat.map);assert.equal(materials.entryStoneMat.vertexColors,false);
 const boundary=result.group.getObjectByName('Ichinomine low granite side returns');
 const paving=result.group.getObjectByName('Ichinomine side terrace paving');
 let total=0;
 for(const {geometry:g} of [...parts,boundary,paving]){
  const {position:p,normal:n,color,uv}=g.attributes;
  const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
  assert.ok(!g.index&&p.count===n.count&&p.count===color.count&&p.count===uv.count);
  for(let i=0;i<p.count;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
   assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7);
  }
  total+=p.count/3;
 }
 // Previous 102 bevelled solids, 24 slabs, six steps and two lamps with
 // the late peakApproach gables. The unchanged glow cubes are excluded.
 assert.ok(total+late<=2856+288+72+2*108+508,String(total+late));
 const {meshes}=batchStaticScene(root,new Set(lights));
 assert.equal(meshes.filter(o=>o.material===granite).length,1);
 assert.equal(root.getObjectByName(notice.name),notice);
 assert.ok(notice.getWorldPosition(new THREE.Vector3()).distanceTo(origin)<1e-6);
 assert.ok(lights.every(o=>o.parent.parent===court));
});

test('six supported treads climb onto the terrace and descend to the apron, including across weathered joints',()=>{
 const {root,court,summit,steps,lamps,materials,result,post,cap}=fixture();
 const floor=summit.position.y,query=createPublicFloorQuery(THREE,root,materials,{height:()=>floor});
 assert.ok(steps.every(o=>o.userData.publicWalkSupport));
 assert.ok(lamps.every(l=>l.children.every(o=>!o.userData.publicWalkSupport)));
 for(const lamp of lamps){
  const {x,z}=lamp.getWorldPosition(new THREE.Vector3());
  assert.ok(Math.abs(query(x,z,floor+.45).point.y-floor-.05)<.00002,'plinth counted as paving');
 }
 for(const step of steps){
  step.geometry.computeBoundingBox();
  const size=step.geometry.boundingBox.getSize(new THREE.Vector3());
  assert.ok(size.distanceTo(new THREE.Vector3(4.8,.17,.4))<1e-6,'changed the original stair envelope');
 }
 for(const x of [-2.32,-.91,-.63,-.34,0,.042,.52,1.4,2.32]){
  let previous=floor+.05;
  for(const direction of [1,-1])for(let i=0;i<=96;i++){
   const z=2.45-.025*(direction===1?i:96-i);
   const point=court.localToWorld(new THREE.Vector3(x,0,z));
   const hit=query(point.x,point.z,previous+.025);
   assert.ok(hit,'support at '+x+', '+z);
   const y=hit.point.y;
   assert.ok(Math.abs(y-previous)<.19,'vertical discontinuity at '+x+', '+z+' from '+previous+' to '+y);
   const depth=2.3-z,run=depth/.36;
   if(depth<-.02||depth>0&&run%1>.09&&run%1<.999){
    const expected=depth<0?.05:.17*Math.min(6,1+Math.floor(run));
    assert.ok(Math.abs(y-floor-expected)<.003,'missed tread at '+x+', '+z);
   }
   previous=y;
  }
 }
 result.dispose();result.dispose();
 assert.ok(steps.every(o=>!Object.hasOwn(o.userData,'publicWalkSupport')));
 assert.equal(post.parent,court);assert.equal(cap.parent,court);
 assert.equal(root.getObjectByName('Ichinomine summit elevation notice'),undefined);
});

test('Ninomine front stone joints remain flush across the landing on a single mapped mesh',()=>{
 const material=new THREE.MeshStandardMaterial({map:new THREE.Texture()});
 function plaza(zone){
  const owner=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(12.5,.4,13),material);
  owner.userData.zone=zone;owner.add(mesh);mesh.position.y=-.15;
  weatherPeakPlaza(mesh,false);owner.updateMatrixWorld(true);
  return mesh;
 }
 const ni=plaza('ninomine'),reference=plaza('sannomine');
 assert.equal(ni.material.map,material.map);
 assert.equal(ni.userData.publicWalkSupport,true);
 assert.equal(ni.geometry.groups.length,0);
 const extra=(ni.geometry.attributes.position.count-reference.geometry.attributes.position.count)/3;
 assert.ok(extra>0&&extra<=200);
 const ray=new THREE.Raycaster();
 for(let i=0;i<=100;i++)for(const z of [6.16,6.175,6.193,6.46,6.499]){
  ray.set(new THREE.Vector3(-6.24+i*.1248,1,z),new THREE.Vector3(0,-1,0));
  const surface=ray.intersectObject(ni,false)[0];
  assert.ok(surface&&Math.abs(surface.point.y-.05)<.00001,'interrupted approach surface');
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

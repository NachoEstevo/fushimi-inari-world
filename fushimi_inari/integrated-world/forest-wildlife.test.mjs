import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {birdPose,wildlifeAnchors,createForestWildlife,wildlifeBudget} from './forest-wildlife.mjs';

const tree=(x,z,r,y,tag='forest_tree')=>({type:'cylinder',args:[x,z,r,y,y+11,tag]});
// Recorded at the forest integration boundary. The two trees on Shin-ike's
// banks and the one beside Ainomine predate the generated woodland.
const trees=[
 tree(133.782,-6.54,.545,54.854),tree(134.476,4.443,.566,55.206),
 tree(534.637,-111.229,.476,65.636,'tree'),tree(563.793,-123.539,.485,65.331,'tree'),
 tree(654.415,-290.247,.496,120.965),tree(655.359,-270.668,.584,114.243,'tree'),
 tree(929.018,1.261,.511,195.414),tree(935.96,-12.25,.562,194.412,'tree'),
 tree(913.47,-196.66,.5,157.33),tree(930.51,-183.64,.49,155.73)
];

test('each crossing needs both trees, stays spaced and rejects trunk or roof incursions',()=>{
 const routes=wildlifeAnchors(trees);
 assert.equal(routes.length,5);
 assert.equal(wildlifeAnchors(trees,0).length,0);
 assert.equal(wildlifeAnchors(trees,2).length,2);
 assert.equal(wildlifeAnchors(trees.slice(1)).length,4);
 assert.equal(wildlifeAnchors([]).length,0);
 assert.deepEqual(wildlifeAnchors([...trees].reverse()),routes);
 for(const route of routes){
  const [x,y,z]=route.middle;
  for(const other of routes)if(route!==other)assert.ok(Math.hypot(x-other.middle[0],z-other.middle[2])>55);
  const blocks=extra=>!wildlifeAnchors([...trees,extra]).includes(route);
  assert.ok(blocks(tree(x,z,.4,y-3)));
  const roof={type:'box',args:[x+1,z+1,.12,1.6,Math.PI/4,y-.2,y+.2,'eaves']};
  assert.ok(blocks(roof));
  roof.args[5]-=7;roof.args[6]-=7;
  assert.equal(blocks(roof),false);
 }
});

test('beak follows the tangent, a glide separates two volleys of wingbeats and endpoints fade inside the foliage',()=>{
 for(const [index,route] of wildlifeAnchors(trees).entries()){
  const duration=route.duration;
  assert.equal(birdPose(route,index,0).flying,false);
  assert.equal(birdPose(route,index,duration).flying,false);
  assert.ok(birdPose(route,index,.02).opacity<.06&&birdPose(route,index,duration-.02).opacity<.06);
  const strikes=[0,0];
  let glides=0,gliding=false;
  for(let i=1;i<300;i++){
   const t=duration*i/300,p=birdPose(route,index,t),q=birdPose(route,index,t+.001);
   const heading=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(p.pitch,p.yaw,p.bank,'YXZ'));
   assert.ok(heading.angleTo(new THREE.Vector3(q.x-p.x,q.y-p.y,q.z-p.z))<.16);
   const open=p.tuck===0&&p.wing===.13;
   if(open&&!gliding)glides++;
   gliding=open;
   if(p.wing<0)strikes[Number(i>=150)]++;
   for(const [x,z]of route.trees)assert.ok(Math.hypot(x-p.x,z-p.z)>.93);
  }
  assert.ok(strikes.every(n=>n>10));
  assert.equal(glides,route.site==='Shin-ike'?2:1);
 }
});

test('only a nearby approach triggers flight, pausing freezes the pose and lingering does not retrigger it',()=>{
 const root=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 const wildlife=createForestWildlife({root,colliders:trees}),{group}=wildlife;
 let time=0;
 const step=(n,blocked=false,light='day')=>{for(let i=0;i<n;i++)wildlife.update(camera,time+=1/60,blocked,light);};
 camera.position.set(125.03,55.56,-2.31);camera.lookAt(100,56,-2);
 step(36);assert.equal(group.visible,false);
 camera.lookAt(133.3,57.45,-1.9);
 step(36,false,'night');assert.equal(group.visible,false);
 step(6);assert.equal(group.visible,false);
 step(36);assert.ok(group.visible);
 const position=group.position.clone(),wing=group.children[1].rotation.clone();
 step(900,true);assert.ok(group.position.equals(position)&&wing.equals(group.children[1].rotation));
 step(1);assert.ok(group.position.distanceTo(position)<.17);
 step(190);assert.equal(group.visible,false);
 for(let i=0;i<180;i++){step(1);assert.equal(group.visible,false);}
 camera.position.x=-200;step(2);camera.position.x=125;step(45);assert.ok(group.visible);
 camera.position.x=-200;step(1);assert.equal(group.visible,false);
 assert.equal(group.children[1].geometry,group.children[2].geometry);
 let triangles=0,draws=0;
 group.traverse(o=>{if(o.isMesh){triangles+=o.geometry.index.count/3;draws++;assert.ok(o.material.forceSinglePass);}});
 assert.ok(triangles<=wildlifeBudget.trianglesPerBird&&draws<=3);
 wildlife.dispose();assert.equal(root.children.length,0);
});

test('the invisible pond boundary is crossed only above a confirmed water surface',()=>{
 const pond={type:'box',args:[549.426,-119.533,8.2,10.5,-1.162,63.897,68.897,'shin_ike_pond']};
 const crosses=water=>wildlifeAnchors([...trees,pond],6,water).some(r=>r.site==='Shin-ike');
 assert.equal(crosses(),false);
 assert.equal(crosses({built:false,waterLevel:65.315}),false);
 assert.equal(crosses({built:true,waterLevel:66.25}),false);
 assert.ok(crosses({built:true,waterLevel:65.315}));
 pond.args[7]='pavilion';
 assert.equal(crosses({built:true,waterLevel:65.315}),false);
});

test('a change to reduced motion suppresses even an active crossing',async()=>{
 const saved=globalThis.matchMedia,preference={matches:true};
 globalThis.matchMedia=()=>preference;
 try{
  const {createForestWildlife}=await import('./forest-wildlife.mjs?motion');
  const root=new THREE.Group(),camera=new THREE.PerspectiveCamera();
  camera.position.set(125,55.56,-2.31);camera.lookAt(133.3,57.45,-1.9);
  const birds=createForestWildlife({root,colliders:trees});
  for(let i=0;i<120;i++){birds.update(camera,i/60);assert.equal(birds.group.visible,false);}
  preference.matches=false;
  for(let i=120;i<180;i++)birds.update(camera,i/60);
  assert.ok(birds.group.visible);
  preference.matches=true;
  birds.update(camera,3);
  assert.equal(birds.group.visible,false);
  birds.dispose();
 }finally{
  if(saved===undefined)delete globalThis.matchMedia;
  else globalThis.matchMedia=saved;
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installKeihanStreetLife} from './keihan-street-life.mjs';

async function streetFixture(height){
 const routes=[0,3.8,-3.8].map((x,i)=>({
  zone:['west-food-street-1','omotesando-west','west-food-street-3'][i],
  points:Array.from({length:61},(_,j)=>[x,height(x,j*.2),j*.2])
 }));
 const assembly={root:new Group(),surfaces:{height},walkHeight:height,isWalkable:()=>true};
 const street=installKeihanStreetLife(assembly,{plan:{routes,vendors:[],omitted:[]},loadAsset:async name=>{
  const bytes=readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 }});
 const camera={position:new Vector3(1.85,3.3,2.3)};
 street.update(camera,0);await street.ready;
 for(const p of street.people){
  const [x,y,z]=p.state.route.points[0];
  Object.assign(p.state,{x,y,z,target:1,pause:.22});
 }
 let time=0;
 return {street,camera,tick(dt){street.update(camera,time+=dt);street.group.updateMatrixWorld(true);}};
}

// Probe the exported shoe vertices after skinning, including the toe and
// heel. Checking just the control bone cannot detect an angled shoe slipping.
function soleProbe(person){
 let skin;
 person.model.traverse(o=>{if(o.material?.name==='Skin')skin=o;});
 const {position,skinIndex}=skin.geometry.attributes,soles={L:[],R:[]};
 let minimum=Infinity;
 for(let i=0;i<position.count;i++)minimum=Math.min(minimum,position.getY(i));
 for(let i=0;i<position.count;i++){
  if(position.getY(i)>minimum+.0005)continue;
  const side=skin.skeleton.bones[skinIndex.getX(i)].name.at(-1);
  soles[side].push(i);
 }
 assert.ok(soles.L.length>=10&&soles.R.length>=10);
 return ()=>{
  skin.skeleton.update();
  return [soles.L,soles.R].map(indices=>indices.map(i=>skin.getVertexPosition(i,new Vector3()).applyMatrix4(skin.matrixWorld)));
 };
}

// The two convex shoe outlines must have a separating axis in plan view.
// Test all pairs of sole vertices so this stays independent of index order.
function separated(left,right){
 for(const foot of [left,right])for(let i=0;i<foot.length;i++)for(let j=i+1;j<foot.length;j++){
  const dx=foot[j].x-foot[i].x,dz=foot[j].z-foot[i].z;
  const project=v=>v.x*dz-v.z*dx;
  const a=left.map(project),b=right.map(project);
  if(Math.max(...a)<Math.min(...b)||Math.max(...b)<Math.min(...a))return true;
 }
 return false;
}

function checkSupport(current,previous,height){
 assert.ok(separated(...current),'the feet stay apart throughout the turn');
 const gaps=current.map(foot=>foot.map(v=>v.y-height(v.x,v.z)));
 assert.ok(Math.min(...gaps.flat())>-.002,'neither shoe passes through the pavement');
 assert.ok(Math.min(...gaps.map(row=>Math.max(...row)))<.002,'one entire sole supports the body');
 if(!previous)return;
 const shifts=current.map((foot,i)=>Math.max(...foot.map((p,j)=>p.distanceTo(previous[i][j]))));
 assert.ok(Math.min(...shifts)<.001,'the supporting sole stays planted within a millimetre');
}

test('all three street rigs plant a full sole on a compound grade and swing their shoulders against the leading foot',async t=>{
 const height=(x,z)=>2+x*.055-z*.14;
 const {street,tick}=await streetFixture(height);
 t.after(()=>street.dispose());
 const probes=street.people.map(soleProbe),previous=[],series=probes.map(()=>[]);
 for(let frame=0;frame<240;frame++){
  tick([1/60,1/45,1/60,1/30][frame%4]);
  for(const [index,person] of street.people.entries()){
   const soles=probes[index]();
   checkSupport(soles,previous[index],height);previous[index]=soles;
   if(person.gait<.98)continue;
   const at=key=>person.bones[key].bone.getWorldPosition(new Vector3()).z;
   series[index].push({arm:at('UpperArm.L')-person.state.z,wrist:at('Fist.L')-person.state.z,
    swing:at('Fist.L')-at('Fist.R'),lead:at('Foot.L')-at('Foot.R')});
  }
 }
 for(const values of series){
  assert.ok(values.length>100);
  const range=key=>Math.max(...values.map(p=>p[key]))-Math.min(...values.map(p=>p[key]));
  assert.ok(range('arm')>.02&&range('wrist')>.1&&range('wrist')<.32);
  const fullSteps=values.filter(p=>Math.abs(p.lead)>.18);
  assert.ok(fullSteps.length>10&&fullSteps.every(p=>p.lead*p.swing<0));
 }
});

test('a greeting from behind and the return to the path use alternating pivot steps',async t=>{
 const height=()=>2;
 const {street,tick,camera}=await streetFixture(height);
 t.after(()=>street.dispose());
 const person=street.people[0],state=person.state,probe=soleProbe(person);
 for(let i=0;i<65;i++)tick(1/60);
 const start=state.z;
 camera.position.set(state.x+.2,3.54,state.z-2.25);
 person.interaction.data.directAction();
 let previous=probe(),turned=false,stepped=false;
 const lifted=[0,0];
 for(let frame=0;frame<255;frame++){
  const yaw=state.yaw;
  tick(1/60);
  assert.ok(Math.abs(yaw-state.yaw)<.057);
  const soles=probe();checkSupport(soles,previous,height);previous=soles;
  if(frame<106){
   assert.equal(state.z,start);
   for(let i=0;i<2;i++)if(soles[i].every(v=>v.y>2.024))lifted[i]++;
   if(Math.cos(state.yaw)<-.96)turned=true;
  }
  if(state.z>start){
   assert.ok(Math.cos(state.yaw)>.995);
   stepped=true;
  }
 }
 assert.ok(turned&&stepped&&lifted.every(n=>n>3));
});


test('a pivot on a short frame releases the other foot before the toes cross',async t=>{
 const height=()=>2;
 const {street,tick,camera}=await streetFixture(height);
 t.after(()=>street.dispose());
 const person=street.people[1],state=person.state,probe=soleProbe(person);
 state.pause=.32;
 for(let frame=0;frame<158;frame++)tick(1/90);
 camera.position.set(state.x-2.2,3.65,state.z-.2);
 person.interaction.data.directAction();
 let previous=probe();
 for(let frame=0;frame<350;frame++){
  tick(1/90);
  const current=probe();
  checkSupport(current,previous,height);
  previous=current;
 }
});

test('all three rigs stay on course with continuous foot support as the player runs past',async t=>{
 const height=(x,z)=>2+.045*x-.02*z;
 const {street,tick,camera}=await streetFixture(height);
 t.after(()=>street.dispose());
 for(const person of street.people){
  const s=person.state,probe=soleProbe(person);
  for(const dt of [1/30,1/60]){
   const [x,y,z]=s.route.points[20];
   Object.assign(s,{x,y,z,target:21,pause:0,direction:1,yaw:0,travel:0,state:'walk'});
   Object.assign(person,{steps:null,gait:0,animationDebt:0});
   camera.position.set(x,y+1.7,z+6);
   tick(dt);let previous=probe(),closest=Infinity;
   for(let frame=0;frame<2.8/dt;frame++){
    camera.position.z-=5*dt;
    const before=s.z;
    tick(dt);
    assert.equal(s.x,x);
    assert.ok(s.z>before&&s.state==='walk');
    const soles=probe(),d=Math.hypot(camera.position.x-s.x,camera.position.z-s.z);
    closest=Math.min(closest,d);
    if(d<7.8)checkSupport(soles,previous,height);
    previous=soles;
   }
   assert.ok(closest<.1);
  }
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

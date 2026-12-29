import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installKeihanStreetLife} from './keihan-street-life.mjs';
import {rollClearance,shoeRoll} from './visitor-footwork.mjs';

const zones=['omotesando-west','west-food-street-3','omotesando-torii','west-food-street-2','west-food-street-1'];
async function fixture(){
 const height=()=>2;
 const routes=zones.map((zone,i)=>({zone,points:Array.from({length:61},(_,j)=>[i*4,2,j*.2])}));
 const street=installKeihanStreetLife({root:new Group(),surfaces:{height},walkHeight:height,isWalkable:()=>true},{plan:{routes,vendors:[],omitted:[]},loadAsset:async name=>{
  const b=readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }});
 const camera={position:new Vector3(8,3.6,9)};
 street.update(camera,0);await street.ready;
 for(const p of street.people){p.stop=null;Object.assign(p.state,{x:p.state.route.points[10][0],y:2,z:2,target:11,pause:3.2,yaw:0,state:'pause'});}
 let time=0;
 const wrists=p=>['L','R'].map(s=>p.root.worldToLocal(p.bones['Fist.'+s].bone.getWorldPosition(new Vector3())));
 return {street,camera,wrists,tick(dt=1/60){street.update(camera,time+=dt);street.group.updateMatrixWorld(true);}};
}

test('people occupy their hands while they wait and let go before they walk',async t=>{
 const {street,tick,wrists}=await fixture();
 t.after(()=>street.dispose());
 const [elder,robe,camera,pack,plain]=street.people;
 assert.deepEqual([elder,robe,camera,pack].map(p=>p.restHands?.habit),['gathered','gathered','camera','straps']);
 assert.equal(plain.restHands,null,'someone may simply stand there');
 for(let i=0;i<110;i++)tick();
 for(const p of [elder,robe]){
  const [l,r]=wrists(p);
  assert.ok(l.x>0&&r.x<0&&l.distanceTo(r)<.26,'the hands meet at the waist without crossing');
  assert.ok(l.z>.14&&r.z>.14&&Math.abs(l.y-.95)<.1);
 }
 assert.ok(wrists(pack).every(w=>w.y>1&&w.z>.05),'at the shoulder straps');
 // No wrist may jump, whether taking hold, letting go or setting off.
 // Measure over a tenth of a second: farther bodies animate at 30 Hz.
 let before=street.people.map(wrists),fastest=0;
 for(let i=0;i<34;i++){
  for(let k=0;k<6;k++)tick();
  const now=street.people.map(wrists);
  now.forEach((pair,p)=>pair.forEach((w,s)=>fastest=Math.max(fastest,w.distanceTo(before[p][s])*10)));
  before=now;
 }
 assert.ok(fastest<1.2,`wrist speed ${fastest.toFixed(2)} m/s`);
 for(const p of street.people){
  assert.equal(p.state.state,'walk');
  assert.ok(wrists(p).every(w=>w.y<.95),'both arms swing again');
 }
});

test('a greeting takes the hands back from whatever they were holding',async t=>{
 const {street,camera,tick,wrists}=await fixture();
 t.after(()=>street.dispose());
 const person=street.people[1];
 for(let i=0;i<90;i++)tick();
 camera.position.set(person.state.x,3.6,person.state.z+2);
 person.interaction.data.directAction();
 let previous=wrists(person),fastest=0;
 for(let i=0;i<60;i++){tick();const now=wrists(person);now.forEach((w,s)=>fastest=Math.max(fastest,w.distanceTo(previous[s])*60));previous=now;}
 assert.ok(fastest<3,`wrist speed ${fastest.toFixed(2)} m/s`);
 assert.ok(previous.some(w=>w.y<.95),'the free arm is down');
});

test('a step leaves from the toe, lands on the heel and never sinks the shoe',()=>{
 const at=Array.from({length:101},(_,i)=>shoeRoll(i/100));
 assert.equal(at[0],0);assert.ok(Math.abs(at[100])<1e-9);
 assert.ok(Math.max(...at.slice(0,50))>.45&&Math.min(...at.slice(60))<-.2);
 for(const roll of at){
  const ankle=rollClearance(roll);
  assert.ok(ankle-.155*Math.sin(roll)>-1e-9&&ankle+.055*Math.sin(roll)>-1e-9);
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

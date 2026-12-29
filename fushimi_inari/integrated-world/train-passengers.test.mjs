import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KEIHAN_SEATING} from './keihan-seat-layout.mjs';
import {CABIN_DISPLAY,keihanCabinDisplayMaterial} from './keihan-cabin-display.mjs';
import {JR_PASSENGERS,TRAIN_PASSENGERS,installTrainPassengers,trainPassengerLayout} from './train-passengers.mjs';

const train={carLength:18.7,carWidth:2.792,carCenters:Array.from({length:7},(_,i)=>(i-6)*19.1),doorOffsets:[-6.1,0,6.1],selectedCar:5,selectedDoor:1};
const door=train.carCenters[5];

test('passengers stand clear of the doorway, the arrival aisle and the return seat path',()=>{
 const spots=trainPassengerLayout(train);
 assert.equal(spots.length,TRAIN_PASSENGERS.length);
 for(const s of spots){
  const [x,,z]=s.position;
  assert.ok(Math.abs(x)<train.carWidth/2-.2,'inside the body');
  // The doorway and the walk from the aisle (+z of the door) stay open.
  assert.ok(!(x>0&&Math.abs(z-door)<.9),'not in the open doorway');
  assert.ok(z<door-.3,'the arrival aisle beyond the door is clear');
  // Never on the bench cushions.
  assert.ok(Math.abs(x)<KEIHAN_SEATING.cushionX-KEIHAN_SEATING.cushionWidth/2||Math.abs(z-door)<KEIHAN_SEATING.vestibuleHalf,'not on a seat');
  assert.ok(Number.isFinite(s.yaw));
 }
});

test('the door-top display carries KH34 and stays above the doors',()=>{
 const m=keihanCabinDisplayMaterial();
 assert.equal(m.userData.lines.code,'KH34');assert.match(m.userData.lines.ja,/伏見稲荷/);
 assert.ok(CABIN_DISPLAY.y-CABIN_DISPLAY.height/2>2.4,'clears the 2.4 m door leaf');
 m.dispose();
});

test('passengers ride with their hands on a strap or folded, inside the car',async t=>{
 const trainGroup=new Group();
 const crew=installTrainPassengers({station:{trainGroup,spec:{train}},root:new Group(),loadAsset:async name=>{
  const b=readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }});
 t.after(()=>crew.dispose());
 const stats=await crew.ready;
 assert.equal(stats.error,null);assert.equal(crew.people.length,3);
 assert.deepEqual(crew.people.map(p=>p.hands?.habit).sort(),['gathered','strap','straps']);
 const camera={position:new Vector3(0,1.6,door)};
 for(let i=0;i<60;i++)crew.update(camera,1/30);
 trainGroup.updateMatrixWorld(true);
 for(const p of crew.people){
  const wrist=p.bones['Fist.L'].bone.getWorldPosition(new Vector3());
  assert.ok(Math.abs(wrist.x)<train.carWidth/2-.1);
  assert.ok(wrist.y>.8&&wrist.y<1.25,`${p.hands.habit} hand raised, not hanging`);
 }
});

test('JR riders stand in the aisle between the doors of the waiting local',()=>{
 const jr={carWidth:2.8,carCenters:[-20,0,20,40],doorOffsets:[-6.6,-2.2,2.2,6.6]};
 for(const s of trainPassengerLayout(jr,JR_PASSENGERS)){
  assert.ok(Math.abs(s.position[0])<.6,'between the benches');
  for(const d of jr.doorOffsets)assert.ok(Math.abs(s.z-d)>.9,'clear of the doors');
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

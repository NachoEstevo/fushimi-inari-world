import test from 'node:test';
import assert from 'node:assert/strict';
import {STREET_PATROLS} from './keihan-street-life.mjs';
import {createPersonInteraction,posePersonGreeting} from './person-interaction.mjs';

test('a greeting cannot restart its animation during cooldown and can repeat afterwards',()=>{
 let now=100;
 const greeting=createPersonInteraction({now:()=>now});
 assert.equal(greeting.progress(),null);
 greeting.data.directAction();now=1000;
 assert.equal(greeting.progress(),.5);
 greeting.data.directAction();assert.equal(greeting.progress(),.5);
 now=1900;assert.equal(greeting.progress(),null);
 greeting.data.directAction();assert.equal(greeting.progress(),0);
});

test('greeting adds a restrained head bow and returns to the resting pose at the end',()=>{
 let head=0,arm=0;
 const rig={Head:{bone:{rotateX:value=>head=value}},'UpperArm.R':{bone:{rotateZ:value=>arm=value}}};
 posePersonGreeting(rig,.5);assert.equal(head,.24);assert.equal(arm,-.18);
 posePersonGreeting(rig,0);assert.equal(head,0);assert.equal(Math.abs(arm),0);
});

test('individual greetings are stable, varied, brief and relevant to their place',()=>{
 let now=0;const make=()=>createPersonInteraction({seed:2,zone:'temizuya',now:()=>now});
 const first=make(),same=make();assert.equal(first.gesture,same.gesture);
 assert.equal(first.data.directAction(),same.data.directAction());now=2000;
 const second=first.data.directAction();assert.notEqual(second,createPersonInteraction({seed:2,zone:'temizuya',now:()=>now}).data.directAction());
 assert.ok(second.length<100);
 const vendor=createPersonInteraction({vendor:true,seed:1,kind:'grill',now:()=>now});
 assert.ok(['bow','nod'].includes(vendor.gesture));assert.match(vendor.data.directAction(),/grill|warm|fresh/i);
});

test('a managed greeting freezes while blocked and ignores large wall-clock jumps',()=>{
 let wall=0;const greeting=createPersonInteraction({now:()=>wall});
 greeting.advance(0);greeting.data.directAction();greeting.advance(.05);const before=greeting.progress();
 wall=60000;greeting.advance(.05,true);assert.equal(greeting.progress(),before);
 greeting.advance(.05,false);assert.ok(Math.abs(greeting.progress()-before-.05/1.8)<1e-10);
 wall=-100;assert.ok(greeting.progress()!==null);
});

test('food service can start an attendant greeting while its menu is paused',()=>{
 const greeting=createPersonInteraction({vendor:true,now:()=>0});
 greeting.advance(0,true);greeting.data.directAction();assert.equal(greeting.progress(),0);
 greeting.advance(.05,true);assert.equal(greeting.progress(),0);
 greeting.advance(.05,false);assert.ok(greeting.progress()>0);
});

test('street walkers have distinct lines on three visits, rotate gestures and respect the greeting cooldown',()=>{
 const allLines=new Set();
 for(const [seed,[zone]]of STREET_PATROLS.entries()){
  let time=0;
  const actor=createPersonInteraction({seed,zone,now:()=>time});
  const lines=new Set(),gestures=new Set();
  for(let i=0;i<3;i++){
   const line=actor.data.directAction(),gesture=actor.gesture;
   allLines.add(line);
   lines.add(line);gestures.add(gesture);
   time+=300;actor.data.directAction();
   assert.equal(actor.gesture,gesture);
   time+=1500;
  }
  assert.equal(gestures.size,3);assert.equal(lines.size,3);
 }
 assert.equal(allLines.size,STREET_PATROLS.length*3);
});

test('quiet precinct gestures and a single follow-up after visiting the second pair of foxes',()=>{
 let time=0,visited=false;
 const elder=createPersonInteraction({seed:3,zone:'romon',now:()=>time,visitedSteps:()=>visited});
 const greet=()=>{time+=1900;return elder.data.directAction();};
 assert.match(greet(),/key/);
 assert.doesNotMatch(greet(),/rice/);
 visited=true;
 assert.match(greet(),/rice.*jewels/);
 for(let i=0;i<3;i++)assert.doesNotMatch(greet(),/rice|jewels/);
 for(const zone of ['reception','entrance','temizuya','romon','gehaiden','naihaiden']){
  const visitor=createPersonInteraction({zone,seed:2,now:()=>time});
  for(let i=0;i<3;i++){
   time+=2000;visitor.data.directAction();
   assert.notEqual(visitor.gesture,'wave');
  }
 }
});

test('late greetings keep the food demonstration and the quiet precinct free of daytime promises',()=>{
 for(const [zone,kind] of [['gehaiden'],['temizuya'],['entrance'],[null,'senbei'],[null,'soft-serve'],[null,'grill']]){
  const make=light=>{
   const a=createPersonInteraction({zone,kind,vendor:!!kind,now:()=>0});a.advance(0,false,light);
   return a.data.directAction();
  };
  assert.notEqual(make('day'),make('night'));
  assert.doesNotMatch(make('night'),/sun|fresh|open|hours/i);
 }
});

test('pickup replies acknowledge the selected snack even on a quick second order',()=>{
 const make=()=>createPersonInteraction({vendor:true,kind:'soft-serve',now:()=>0});
 const tofu=make(),matcha=make();
 assert.match(tofu.data.directAction({id:'tofu'}),/tofu/);
 assert.match(matcha.data.directAction({id:'matcha'}),/Matcha/);
 assert.doesNotMatch(matcha.data.directAction({id:'matcha'}),/smiles/);
 assert.match(tofu.data.directAction(),/smiles/);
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

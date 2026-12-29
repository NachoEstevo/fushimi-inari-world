import test from 'node:test';
import assert from 'node:assert/strict';
import {visitorClearance,planVisitorRoutes,createVisitorState,stepVisitor,moveVisitor,planViewStop} from './visitor-navigation.mjs';
const assembly=(colliders=[])=>({colliders,walkHeight:()=>0,spatial:{byId:{entrance:{target:[0,0,0]}}},surfaces:{segments:Array.from({length:6},(_,i)=>({id:'path',distance:i,a:[i,0,0],b:[i+1,0,0],width:3,kind:'path',stair:false}))}});
test('visitor capsule rejects rails crossing the torso, solid bodies and cylinder centers',()=>{
 const clear=visitorClearance(assembly([{type:'box',args:[2,0,2,.04,0,.8,1.1]},{type:'cylinder',args:[8,0,.2,0,3]}]));
 assert.equal(clear(2,0),false);assert.equal(clear(2,.3),false);assert.equal(clear(2,.6),true);assert.equal(clear(8,0),false);
});
test('routes require an entirely clear public path with continuous walking height',()=>{
 assert.equal(planVisitorRoutes(assembly()).length,1);
 assert.equal(planVisitorRoutes(assembly([{type:'box',args:[3,0,.1,2,0,0,3]}])).length,0);
 const steep=assembly();steep.walkHeight=x=>x>2?2:0;assert.equal(planVisitorRoutes(steep).length,0);
 const stairs=assembly();stairs.surfaces.segments.forEach(s=>s.stair=true);assert.equal(planVisitorRoutes(stairs).length,0);
});
test('visitors pause, yield without overlapping, resume and reverse while staying on route',()=>{
 const route={points:[[0,0,0],[0,0,2],[0,0,4]]},p=createVisitorState(route);p.pause=0;
 stepVisitor(p,.05,[{x:0,y:0,z:.5}]);assert.equal(p.state,'yield');assert.equal(p.z,0);
 stepVisitor(p,.05,[]);assert.equal(p.state,'walk');assert.ok(p.z>0);
 let paused=false,returned=false;for(let i=0;i<700;i++){stepVisitor(p,.05,[]);paused ||= p.state==='pause';returned ||= p.direction===-1;assert.ok(p.z>=0&&p.z<=4);assert.equal(p.x,0);}
 assert.ok(paused&&returned);
 const before=p.z;stepVisitor(p,100,[]);assert.ok(Math.abs(p.z-before)<=p.speed*.05+.0001);
});

test('a walker facing a visitor turns back under the speed limit before taking another step',()=>{
 const state=createVisitorState({points:[[0,0,0],[1,0,0],[2,0,0]]});state.pause=0;
 const person={state,blockers:[]},eye={x:-2,y:1.55,z:0};
 assert.equal(state.yaw,Math.PI/2);
 let steps=0;
 for(let frame=0;frame<110;frame++){
  const {yaw,x,phase}=state;
  moveVisitor(person,eye,.05,frame<32?.5:null);
  assert.ok(Math.abs(state.yaw-yaw)<=.170001);
  if(frame<32){assert.equal(state.x,0);assert.equal(state.phase,phase);}
  if(state.x!==x){
   assert.ok(Math.sin(state.yaw)*Math.sign(state.x-x)>.87,'no moonwalking during a reversal');
   steps++;
  }
 }
 assert.ok(steps>15);
});

const gallery={points:Array.from({length:41},(_,i)=>[0,0,.2*i])};
test('watch a reachable display at the next footfall, occasionally walk by, never leave the pavement',()=>{
 const stop=planViewStop(gallery,[5,1.35,8.5]);
 assert.equal(stop.direction,1);
 assert.equal(planViewStop(gallery,[5,1.35,-.5]).direction,-1);
 for(const location of [null,[3,NaN,1],[16,1,3]])assert.equal(planViewStop(gallery,location),null);
 const state=createVisitorState(gallery),p={state,stop,blockers:[]},eye={x:11,y:1.7,z:2};
 const visits=[];
 for(let i=0;i<2500&&stop.visits<4;i++){
  const {looking}=p,{phase,z}=state;
  moveVisitor(p,eye,.05,null);
  assert.ok(state.z>=0&&state.z<=8&&state.x===0&&state.y===0);
  if(!p.looking)continue;
  if(looking){assert.equal(state.z,z);assert.equal(state.phase,phase);assert.equal(state.travel,0);}
  else visits.push(stop.visits);
  assert.ok(Math.abs(Math.cos(state.phase))<1e-6);
 }
 assert.equal(stop.visits,4);
 assert.deepEqual(visits,[1,2]);
});

test('yield even during the last step into a viewing stop, release the pose when greeted',()=>{
 const stop=planViewStop(gallery,[5,1.35,8.5]),state=createVisitorState(gallery);
 const p={state,stop,blockers:[]},eye={x:2,y:1.7,z:3};
 for(let i=0;i<250&&stop.landing===null;i++)moveVisitor(p,eye,.05,null);
 assert.notEqual(stop.landing,null);
 const z=state.z;
 p.blockers.push({x:0,y:0,z:z+.7});
 moveVisitor(p,eye,.05,null);
 assert.equal(state.z,z);assert.equal(state.state,'yield');assert.ok(!p.looking);
 p.blockers.length=0;
 for(let i=0;i<50&&!p.looking;i++)moveVisitor(p,eye,.05,null);
 assert.ok(p.looking&&state.pause>1.8);
 moveVisitor(p,eye,.05,.3);
 assert.equal(state.travel,0);assert.equal(p.looking,false);assert.ok(state.pause<=.92);
});

test('choose a continuous shoulder of the public path, falling back before a step or obstruction',()=>{
 const a=assembly();
 a.isWalkable=(x,z)=>z>=-.2;
 assert.ok(planVisitorRoutes(a)[0].points.every(p=>p[2]===1.25));
 a.walkHeight=(x,z)=>z>1&&x>3?.12:0;
 assert.ok(planVisitorRoutes(a)[0].points.every(p=>Math.abs(p[2]-.9)<1e-6));
 a.colliders.push({type:'cylinder',args:[3,1.2,.07,0,2]});
 assert.ok(planVisitorRoutes(a)[0].points.every(p=>p[2]===0));
});

test('passing close does not change a visitor’s timing or viewing stops',()=>{
 const landmark=[5,1.35,8.5];
 const walker=()=>({state:createVisitorState(gallery),stop:planViewStop(gallery,landmark),landmark,blockers:[]});
 const nearby=walker(),distant=walker();
 let watched=false;
 for(let i=0;i<240;i++){
  const {x,z}=nearby.state;
  moveVisitor(nearby,{x,y:1.7,z:z+.4},.05,null);
  moveVisitor(distant,{x:8,y:1.7,z},.05,null);
  assert.deepEqual(nearby.state,distant.state);
  assert.equal(nearby.looking,distant.looking);
  watched||=nearby.looking;
 }
 assert.ok(watched);
});

test('the older walker at Rōmon turns clear of the last half metre of the rear apron',()=>{
 const a=assembly();a.isWalkable=()=>true;
 a.spatial.byId={romon:{target:[3,0,0]}};
 a.walkHeight=x=>x>5.98?.025:0;
 for(const segment of a.surfaces.segments)segment.id='way/626177625';
 const [walk]=planVisitorRoutes(a);
 assert.ok(walk.points.at(-1)[0]<=5.5&&walk.points.at(-1)[0]>5.2);
 assert.ok(walk.points.every(([,y])=>y===0));
 a.spatial.byId={entrance:{target:[3,0,0]}};
 assert.equal(planVisitorRoutes(a)[0].points.at(-1)[0],6);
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

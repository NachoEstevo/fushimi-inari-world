import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3,Mesh,BoxGeometry} from 'three';
import {SpatialCollisionWorld} from './collision.mjs';
import {installKeihanStreetCommerce} from './keihan-street-commerce.mjs';
import {installStreetFoodService} from './street-food-service.mjs';
import {createProximityInteractions,interactionPrompt} from './proximity-interaction.mjs';

const eye=(x,z,y=1.67)=>new Vector3(x,y,z);

test('short sight lines clip rotated walls in local space, including negative cells and thin dividers',()=>{
 const world=new SpatialCollisionWorld();
 world.addBox(-4,-4,1.92,.016,Math.PI/4,1.22,2.43,'partition');
 assert.equal(world.blocksSight(eye(-4,-2),eye(-6,-4)),true);
 assert.equal(world.blocksSight(eye(-2,-4),eye(-4,-6)),true);
 assert.equal(world.blocksSight(eye(-4,-2),eye(-2,-4)),false);
 assert.equal(world.blocksSight(eye(-4,-2),eye(-6,-4,.4)),false);
 assert.equal(world.blocksSight(eye(-4,-2),eye(-6,-4,1.1)),true);
 assert.equal(world.blocksSight(eye(-4,-2),eye(-4,-3.1)),false);
 assert.equal(world.blocksSight(eye(-4,-2),eye(-4,-4)),true);
});

test('cylinders block inside the vertical segment interval, without extending beyond its ends',()=>{
 const world=new SpatialCollisionWorld();
 world.addCylinder(0,0,.25,0,1.5,'column');
 assert.equal(world.blocksSight(eye(.2,1),eye(.2,-1)),false);
 assert.equal(world.blocksSight(eye(.2,1),eye(.2,-1,1)),true);
 assert.equal(world.blocksSight(eye(.27,1),eye(.27,-1,1)),false);
 assert.equal(world.blocksSight(eye(0,1,1),eye(0,.28,1)),false);
 assert.equal(world.blocksSight(eye(0,0,1.7),eye(0,0,.8)),true);
 world.addBox(-1,0,1024,.02,0,1.6,2.5);
 assert.equal(world.blocksSight(eye(.2,1),eye(.2,-1)),true,'also cover the existing large-box bucket');
});

test('a sight query only visits nearby cells in the walking index',()=>{
 const world=new SpatialCollisionWorld();
 for(let i=0;i<3000;i++)world.addBox(i*1.3,22,1,2,1.4);
 let reads=0;
 world.boxes=new Proxy(world.boxes,{get(target,key){reads++;return target[key];}});
 assert.equal(world.blocksSight(eye(-1,.4),eye(-1,-1.2)),false);
 assert.equal(reads,0);
});

function person(x,z){
 const root=new Group();root.position.set(x,0,z);
 root.userData.interactable={proximity:true,visibleVisitor:true,directAction:()=> 'Hi!'};
 return root;
}

test('only framed contenders query obstacles, and an interaction always checks again',()=>{
 const camera=new PerspectiveCamera(65,16/9,.01,100);camera.position.y=1.7;
 const a=person(0,-2),b=person(.12,-2.4),out=person(8,-20),side=person(1.4,-.05);
 let time=0,calls=0,blocked=false;
 const obstacles={blocksSight(){calls++;return blocked;}};
 const service=createProximityInteractions({camera,targets:[out,side,a,b],obstacles,now:()=>time});
 for(;time<130;time++)assert.equal(service.find(),a);
 assert.equal(calls,1);
 time=150;assert.equal(service.find(),a);assert.equal(calls,2);
 camera.position.x=.23;assert.equal(service.find(),a);assert.equal(calls,3);
 a.position.x=.26;assert.equal(service.find(),a);assert.equal(calls,4);
 blocked=true;assert.equal(service.run(),null);assert.equal(calls,6);
 blocked=false;assert.equal(service.run().message,'Hi!');assert.equal(calls,7);
});

test('a post hides one attendant while the next visitor remains available',()=>{
 const camera=new PerspectiveCamera(65,16/9,.01,100);camera.position.y=1.7;
 const a=person(0,-1.75),b=person(-.86,-2);
 const obstacles=new SpatialCollisionWorld();
 obstacles.addCylinder(0,-1,.18,0,2.2);
 const service=createProximityInteractions({camera,targets:[a,b],obstacles});
 assert.equal(service.find(),b);
 assert.equal(service.run().object,b);
 b.visible=false;assert.equal(service.run(),null);
});

test('the trail board at Rōmon appears only when framed and opens the map once per input',()=>{
 const camera=new PerspectiveCamera(65,16/9,.03,300);camera.position.set(4.88,44.08,-3.97);
 const board=new Mesh(new BoxGeometry(1.36,.68,.08));
 board.position.set(3.576,44.002,-4.943);board.rotation.y=-1.29;
 let triggered=0;
 const data=board.userData.interactable={title:'Trail sign · ← 順路 千本鳥居',onTrigger(){triggered++;}};
 const obstacles=new SpatialCollisionWorld();obstacles.addCylinder(3.576,-4.943,.36,42.38,44.58,'sign');
 const runtime=createProximityInteractions({camera,targets:[board],obstacles});
 camera.lookAt(4.49,43.75,-.76);assert.equal(runtime.find(),null);assert.equal(runtime.run(),null);
 camera.lookAt(board.position);assert.equal(runtime.find(),board);
 assert.equal(interactionPrompt(data),'Open shrine map');
 assert.equal(interactionPrompt({...data,title:'Mapa Oficial del Predio'}),'Open shrine map');
 assert.equal(runtime.run().message,'');assert.equal(triggered,1);assert.equal(runtime.run(),null);
 obstacles.addBox(4.26,-4.44,.2,.22,.6,42,46,'wall');
 assert.equal(runtime.find(true),null,'the sign owns the end of the segment only');
});

test('the altar stays available along its full frontage and its visible bell takes precedence',()=>{
 const camera=new PerspectiveCamera(55,.56,.02,100);camera.position.set(4.45,1.7,0);
 const hall=new Mesh(new BoxGeometry(10,4,3));
 hall.position.set(0,2,-2.6);hall.userData.interactable={title:'Mitsurugi-sha',onTrigger:()=>true};
 const obstacles=new SpatialCollisionWorld();
 obstacles.addBox(0,-2.6,5,1.6,0,0,5,'hall');
 const bell=new Mesh(new BoxGeometry(.18,1.82,.12));bell.position.set(4.45,1.57,-1.55);
 let rang=0;bell.userData.interactable={actions:[{label:'Ring the bell',run(){rang++;return 'Ringing';}}]};
 const runtime=createProximityInteractions({camera,targets:[hall,bell],obstacles});
 assert.equal(runtime.run().message,'Ringing');assert.equal(rang,1);
 camera.position.x=-4.45;assert.equal(runtime.find(),hall);
 assert.equal(interactionPrompt(hall.userData.interactable),'Ring the bell');
 assert.equal(runtime.run().message,'The bell rings gently.');
 camera.rotation.y=Math.PI;assert.equal(runtime.find(),null);
});

test('stone and field note actions retain their separate semantics',()=>{
 const camera=new PerspectiveCamera(62,1,.04,100);camera.position.y=1.7;
 const stone=new Mesh(new BoxGeometry(.2,.2,.2));stone.position.set(0,1.5,-1.7);
 stone.userData.interactable={title:'Omokaru-ishi (おもかる石)',onTrigger(){}};
 const field=new Group();field.position.z=2;
 field.userData.interactable={proximity:true,requiresFacing:false,prompt:'Save note',directAction:()=>''};
 const obstacles=new SpatialCollisionWorld();obstacles.addBox(0,1,1,.04);
 const runtime=createProximityInteractions({camera,targets:[stone,field],obstacles});
 assert.equal(interactionPrompt(stone.userData.interactable),'Lift the wishing stone');
 assert.match(runtime.run().message,/stone/i);
 camera.rotation.y=Math.PI;assert.equal(runtime.run().message,'');
});

test('at a station bank the chosen machine follows the view and stays outside its own case',()=>{
 const camera=new PerspectiveCamera(65,16/9,.03,100);
 const assembly={root:new Group(),colliders:[],legacy:{interactables:[]},keihanStation:{spec:{platformFloor:31}}};
 const commerce=installKeihanStreetCommerce(assembly);
 const targets=commerce.machines.map(m=>m.group),obstacles=new SpatialCollisionWorld();
 for(const o of targets)obstacles.addBox(o.position.x,o.position.z,.39,.57,0,31,32.85);
 const runtime=createProximityInteractions({targets,camera,obstacles});
 camera.position.set(-301.24,32.7,-169.21);
 for(const target of targets){
  const {x,y,z}=target.userData.interactable.focus;
  camera.lookAt(x,y,z);assert.equal(runtime.find()===target,true);
 }
 camera.position.x=-298.72;camera.lookAt(targets[0].position);assert.equal(runtime.find(),null,'cannot operate the back');
 commerce.dispose();
});

test('the public side of the yatai opening serves the shared order, including a pending collection',()=>{
 const camera=new PerspectiveCamera(65,16/9,.03,100),scene=new Group();
 const grill={x:-306.28,y:29.98,z:-116.5,width:2.1,depth:.64,height:.91};
 const terrace={type:'box',args:[-307.15,-104.10,2.05,12.4,0,29.6,34,'yataimura_terrace']};
 const assembly={root:new Group(),colliders:[terrace],legacy:{interactables:[]},keihanStreetContext:{grill}};
 const commerce=installKeihanStreetCommerce(assembly),site=commerce.sites[0];
 const vendor=new Group();vendor.name='Food attendant · '+site.id;vendor.position.fromArray(site.vendorPosition);
 assembly.root.add(vendor);assembly.legacy.interactables.push(vendor);
 const food=installStreetFoodService({camera,scene,assembly,commerce,walker:{mode:'walk'},document:null});
 const targets=assembly.legacy.interactables,obstacles=new SpatialCollisionWorld();obstacles.addBox(...terrace.args);
 let time=0;
 const runtime=createProximityInteractions({camera,targets,obstacles,now:()=>time});
 camera.position.set(grill.x,grill.y+1.7,grill.z-.7);camera.lookAt(grill.x,grill.y+1.3,grill.z+.8);
 const data=vendor.userData.interactable;
 assert.equal(runtime.find().userData.interactable===data,true);
 assert.ok(food.order(site.id,'beef-skewer'));
 camera.rotation.y+=Math.PI;assert.equal(runtime.find(),null);assert.equal(runtime.run(),null);
 for(let i=0;i<35;i++)food.update(.1);
 time+=3500;camera.lookAt(grill.x,grill.y+1.3,grill.z+.8);
 assert.match(interactionPrompt(data),/Take/);
 const held=runtime.run();assert.equal(held.event.itemId,'beef-skewer');
 assert.equal(runtime.run(),null);
 time+=600;obstacles.addBox(grill.x,grill.z-.35,.4,.03,.25,grill.y,grill.y+2.5);
 assert.equal(runtime.run(),null,'neither vendor nor proxy can serve through a partition');
 food.dispose();commerce.dispose();
});

test('a queue at a low rail remains visible but a solid overlapping the visitor is never exempt',()=>{
 const camera=new PerspectiveCamera(65,16/9,.03,100);camera.position.y=1.7;
 const first=person(.09,-1.52),next=person(.06,-2.34),obstacles=new SpatialCollisionWorld();
 obstacles.addBox(0,-.86,2,.04,.12,0,1.1,'rail');
 const picker=createProximityInteractions({camera,targets:[next,first],obstacles});
 assert.equal(picker.find()===first,true);
 first.userData.interactable.isAvailable=()=>false;
 assert.equal(picker.find()===next,true);
 obstacles.addBox(0,-2.36,2,.16,-.15,0,4,'store wall');
 assert.equal(picker.run(),null,'the visitor does not own the endpoint collider');
});

test('a public service opening rejects oblique approaches from outside the stall',()=>{
 const camera=new PerspectiveCamera(65,16/9,.03,100);
 const counter=new Group();
 counter.userData.interactable={
  proximity:true,reach:3.1,focus:{x:0,y:1.4,z:0,nx:0,nz:-1,halfWidth:.9,halfHeight:.52},directAction:()=> 'Order'
 };
 const picker=createProximityInteractions({camera,targets:[counter]});
 camera.position.set(0,1.7,.68);camera.lookAt(0,1.4,0);assert.equal(picker.find(),null);
 camera.position.set(2.12,1.7,-.36);camera.lookAt(0,1.4,0);assert.equal(picker.find(),null);
 camera.position.set(.89,1.7,-.52);camera.lookAt(0,1.4,0);assert.equal(picker.find()===counter,true);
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

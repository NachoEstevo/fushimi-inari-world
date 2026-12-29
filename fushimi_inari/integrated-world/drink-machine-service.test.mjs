import test from 'node:test';
import assert from 'node:assert/strict';
import {installDrinkMachineService} from './drink-machine-service.mjs';
function fixture(doc=null,announce){
 const sounds=[],state={selected:0,phase:'ready'},events=[],original={directAction(){state.phase='ready';events.push(state.selected);return {event:{type:'drink.collected'}};}};
 const machine={spec:{id:'station',position:[0,0,0]},group:{userData:{interactable:original}},controller:{state,select(){state.selected=(state.selected+1)%4;},dispense(){state.phase='dispensed';}}};
 let blocked=false;const api=installDrinkMachineService({commerce:{machines:[machine]},camera:{position:{x:0,y:1.7,z:1}},walker:{mode:'walk',pause(){}},document:doc,announce,onSound:event=>sounds.push(event),getBlocked:()=>blocked});
 return {api,machine,original,events,sounds,blocked:v=>blocked=v};
}
test('selection dispenses the chosen product only after preparation and collection remains owned by commerce',()=>{
 const f=fixture();assert.equal(f.api.order('station','coffee'),true);assert.equal(f.machine.controller.state.selected,2);assert.equal(f.api.order('station','water'),false);
 f.api.update(20,{blocked:true});assert.equal(f.machine.controller.state.phase,'ready');f.api.update(NaN);f.api.update(20);assert.equal(f.machine.controller.state.phase,'ready');
 for(let i=0;i<18;i++)f.api.update(.1);assert.equal(f.machine.controller.state.phase,'dispensed');assert.equal(f.api.order('station','water'),false);
 const result=f.machine.group.userData.interactable.directAction();assert.equal(result.event.type,'drink.collected');assert.deepEqual(f.events,[2]);assert.equal(f.machine.controller.state.phase,'ready');f.api.dispose();assert.equal(f.machine.group.userData.interactable,f.original);
});
test('blocked and remote selections do not start a vend and disposal never leaves a wrapped owner',()=>{
 const f=fixture();f.blocked(true);assert.equal(f.api.order('station','water'),false);f.blocked(false);assert.equal(f.api.order('station','missing'),false);f.api.dispose();f.api.dispose();assert.equal(f.api.order('station','water'),false);
});

function documentFixture(){
 const nodes=[],doc={body:{append(){}},createElement(tag){const listeners=new Map(),node={tag,children:[],open:false,setAttribute(){},append(...items){this.children.push(...items);},querySelector(){return this.children.find(n=>n.tag==='div')?.children[0];},focus(){},remove(){},addEventListener:(t,f)=>listeners.set(t,f),showModal(){this.open=true;},close(){this.open=false;listeners.get('close')?.();},listeners};nodes.push(node);return node;}};return {doc,nodes};
}
test('closing or cancelling the product menu never dispenses and selection restores walking',()=>{
 const d=documentFixture(),f=fixture(d.doc),dialog=d.nodes.find(n=>n.tag==='dialog');
 assert.equal(f.api.open('station'),true);assert.equal(f.api.active,true);dialog.listeners.get('cancel')({preventDefault(){}});assert.equal(f.api.active,false);assert.equal(f.api.stats.pending,0);assert.equal(f.machine.controller.state.phase,'ready');
 assert.equal(f.api.open('station'),true);d.nodes.find(n=>n.tag==='div').children[1].onclick();assert.equal(f.api.active,false);assert.equal(f.api.stats.pending,1);assert.equal(f.machine.controller.state.selected,1);f.api.dispose();assert.equal(f.machine.group.userData.interactable,f.original);
});

test('physical collection and foley follow accepted actions, never cancelled or repeated ones',()=>{
 const f=fixture();assert.equal(f.api.collect('station'),null);f.blocked(true);f.api.order('station','coffee');assert.equal(f.sounds.length,0);f.blocked(false);
 assert.equal(f.api.order('station','coffee'),true);assert.deepEqual(f.sounds.map(s=>s.type),['vending.select']);f.api.order('station','water');
 f.api.update(.1,{blocked:true});assert.equal(f.sounds.length,1);for(let i=0;i<18;i++)f.api.update(.1);
 assert.deepEqual(f.sounds.map(s=>s.type),['vending.select','vending.dispense']);assert.deepEqual(f.sounds[0].position,[0,0,0]);
 assert.equal(f.api.collect('station').event.type,'drink.collected');assert.equal(f.api.collect('station'),null);f.api.dispose();
});

test('the live walking prompt replaces timed notices and repeated preparation messages',()=>{
 const d=documentFixture(),messages=[];
 d.doc.getElementById=id=>id==='interaction-hint'?{}:null;
 const f=fixture(d.doc,text=>messages.push(text)),data=f.machine.group.userData.interactable;
 assert.equal(data.vending,true);
 assert.equal(f.api.open('station'),true);
 d.nodes.find(n=>n.tag==='div').children[2].onclick();
 assert.equal(data.prompt,'Preparing drink');
 assert.equal(data.directAction(),'');
 for(let i=0;i<18;i++)f.api.update(.1);
 assert.equal(data.prompt,'Collect drink');
 assert.equal(data.directAction().event.type,'drink.collected');
 assert.equal(data.prompt,'Choose a drink');
 assert.deepEqual(messages,[]);
 f.api.dispose();
});

test('a host without walking prompts still hears preparation and collection once',()=>{
 const messages=[],f=fixture(null,text=>messages.push(text));
 assert.equal(f.api.order('station','coffee'),true);
 assert.equal(f.api.order('station','coffee'),false);
 for(let i=0;i<23;i++)f.api.update(.1);
 assert.deepEqual(messages,['Your drink is on its way.','Your drink is ready.']);
 f.api.dispose();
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

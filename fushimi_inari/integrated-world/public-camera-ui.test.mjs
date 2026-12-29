import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installExplorationMenu} from './exploration-menu.mjs';
import {installPhotoMode} from './photo-mode.mjs';
function fixture(){
 const original={document:globalThis.document,addEventListener:globalThis.addEventListener},elements=new Map(),keys=[];
 class Element{
  constructor(id){this.id=id;this.hidden=false;this.disabled=true;this.open=false;this.events={};this.dataset={};this.children=[];this.parentElement=this;this.classList={add(){},remove(){},toggle(){},contains:()=>false};}
  set innerHTML(html){this.html=html;for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],new Element(match[1]));}
  get innerHTML(){return this.html;}
  setAttribute(){} append(...children){this.children.push(...children);for(const child of children)if(child.id)elements.set(child.id,child);} insertAdjacentHTML(){} querySelectorAll(){return [];} before(){} focus(){} blur(){}
  addEventListener(name,fn){this.events[name]=fn;}
  click(){this.onclick?.();} showModal(){this.open=true;} close(){this.open=false;this.events.close?.();}
 }
 const el=id=>{if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id);};
 globalThis.document={body:new Element('body'),getElementById:el,createElement:()=>new Element(),querySelector:selector=>selector==='dialog[open]:not(#exploration-menu)'?[...elements.values()].find(e=>e.open&&e.id!=='exploration-menu')??null:el(selector),pointerLockElement:null,exitPointerLock(){this.pointerLockElement=null;}};
 globalThis.addEventListener=(name,fn)=>{if(name==='keydown')keys.push(fn);};
 const controls={enabled:true},camera=new THREE.PerspectiveCamera(),walker={mode:'orbit',active:false,pace:'slow',setPace(v){this.pace=v;},pause(){},start(){this.mode='walk';this.active=true;},stop(){this.mode='orbit';this.active=false;},fly(){this.mode='fly';}};
 return {el,elements,keys,controls,camera,walker,restore(){Object.assign(globalThis,original);}};
}
for(const debug of [false,true])test(`menu exposes camera and full detail controls only for debug=${debug}`,()=>{
 const f=fixture();try{
 installExplorationMenu({walker:f.walker,controls:f.controls,camera:f.camera,assembly:{spatial:{anchors:[]}},places:f.el('places'),sound:{enabled:false,set(){}},allowDebugCamera:debug});
 assert.equal(f.elements.has('mode-fly'),debug);assert.equal(f.elements.has('mode-orbit'),debug);assert.equal(f.elements.has('detail-distance'),debug);assert.equal(f.el('overview').hidden,!debug);
 f.el('menu-open').click();f.el('menu-close').click();assert.equal(f.controls.enabled,debug);
 document.pointerLockElement={};const event={code:'Escape',preventDefault(){},stopImmediatePropagation(){}};f.keys[0](event);
 assert.equal(document.pointerLockElement,null);assert.equal(f.el('exploration-menu').open,false);
 }finally{f.restore();}
});
test('Escape belongs to the journal dialog instead of opening the exploration menu underneath',()=>{
 const f=fixture();try{
  installExplorationMenu({walker:f.walker,controls:f.controls,camera:f.camera,assembly:{spatial:{anchors:[]}},places:f.el('places'),sound:{enabled:false,set(){}}});
  f.el('journey-journal').showModal();let prevented=false;
  f.keys[0]({code:'Escape',preventDefault(){prevented=true;},stopImmediatePropagation(){}});
  assert.equal(f.el('exploration-menu').open,false);assert.equal(prevented,false);
  f.el('journey-journal').close();
  f.keys[0]({code:'Escape',preventDefault(){prevented=true;},stopImmediatePropagation(){}});
  assert.equal(f.el('exploration-menu').open,true);
 }finally{f.restore();}
});
for(const debugCamera of [false,true])for(const fastTravel of [false,true])test(`menu fast travel=${fastTravel} is independent from debug camera=${debugCamera}`,()=>{
 const f=fixture();try{
 const places=f.el('places');
 installExplorationMenu({walker:f.walker,controls:f.controls,camera:f.camera,assembly:{spatial:{anchors:[]}},places,sound:{enabled:false,set(){}},allowDebugCamera:debugCamera,allowFastTravel:fastTravel});
 assert.equal(places.hidden,!fastTravel);
 assert.equal(f.el('pane-0').innerHTML.includes('Go to a place'),fastTravel);
 for(const id of ['walk','stop','speed'])assert.equal(f.el(id).hidden,!fastTravel);
 assert.equal(document.querySelector('label[for="speed"]').hidden,!fastTravel);
 assert.equal(f.elements.has('mode-fly'),debugCamera);
 assert.ok(f.el('pane-2').innerHTML.includes('<option value="high">High quality</option>'));
 assert.equal(f.el('pane-2').innerHTML.includes('value="ultra"'),false);
 }finally{f.restore();}
});
test('menu disables fast travel by default while retaining route planning',()=>{
 const f=fixture();try{
 const places=f.el('places'),routePlanner=f.el('aside');
 installExplorationMenu({walker:f.walker,controls:f.controls,camera:f.camera,assembly:{spatial:{anchors:[]}},places,sound:{enabled:false,set(){}}});
 assert.equal(places.hidden,true);assert.equal(f.el('pane-0').innerHTML.includes('Go to a place'),false);
 assert.ok(f.el('pane-1').children.includes(routePlanner));assert.equal(routePlanner.hidden,false);
 assert.equal(f.el('route').hidden,false);assert.equal(f.el('itinerary').hidden,false);
 }finally{f.restore();}
});
for(const debug of [false,true])test(`photo restores only permitted controls and mode for debug=${debug}`,()=>{
 const f=fixture();try{
 const renderer={toneMappingExposure:1};f.el('stop').disabled=true;
 installPhotoMode({renderer,scene:{},camera:f.camera,walker:f.walker,controls:f.controls,overlays:()=>[],allowDebugCamera:debug});
 f.el('photo-open').click();assert.equal(f.controls.enabled,false);f.el('photo-close').click();
 assert.equal(f.controls.enabled,debug);assert.equal(f.walker.mode,debug?'orbit':'walk');
 }finally{f.restore();}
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

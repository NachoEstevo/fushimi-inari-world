import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installWelcomeScreen} from './welcome-screen.mjs';

test('the welcome dialog shows the Exhibit B credit before and after loading',()=>{
  const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
  const exhibit=read('../../LICENSE').split('EXHIBIT B. Attribution Information').at(-1);
  const phrase=exhibit.match(/^Attribution Phrase .*?: (.+)$/m)[1];
  const url=exhibit.match(/^Attribution URL: (.+)$/m)[1];
  const dialog=read('index.html').match(/<dialog id="welcome"[\s\S]*?<\/dialog>/)[0];
  const credit=dialog.match(/<p class="welcome-credit">(.+?)<\/p>/)[1];
  assert.equal(credit.replace(/<[^>]+>/g,''),phrase);
  assert.ok(credit.includes('href="'+url+'"'));
  assert.ok(dialog.indexOf('class="welcome-bottom"')<dialog.indexOf(credit));
});

function setup(t,skip=false,reducedMotion=true){
  const classes=()=>{const set=new Set();return {add:v=>set.add(v),remove:v=>set.delete(v),contains:v=>set.has(v)};};
  const body={classList:classes()};body.classList.add('welcome-open');
  const modal={classList:classes(),style:{setProperty(k,v){this[k]=v;}},
    close(){this.closed=true;},remove(){this.removed=true;},
    addEventListener(type,fn){this[`on${type}`]=fn;}};
  const enter={hidden:true,focus(){this.focused=true;}},audio={checked:true},loading={};
  const nodes={welcome:modal,'welcome-enter':enter,'welcome-audio':audio,loading};
  const previous={document:globalThis.document,matchMedia:globalThis.matchMedia};
  globalThis.document={body,getElementById:id=>nodes[id]};globalThis.matchMedia=()=>({matches:reducedMotion});
  t.after(()=>Object.assign(globalThis,previous));
  const cover=installWelcomeScreen({skip});
  return {cover,body,modal,enter,loading,audio};
}

test('loading, focus, and the first render share a single entrance gesture',async t=>{
  const {cover,body,modal,enter,loading,audio}=setup(t);
  const starts=[];
  cover.entered.then(v=>starts.push(v));
  enter.onclick();await Promise.resolve();
  assert.deepEqual(starts,[]);assert.ok(enter.hidden);
  cover.progress('Preparing the station',2);
  cover.progress('Finishing the station');
  assert.equal(loading.textContent,'Finishing the station');assert.equal(modal.style['--stage'],.2);
  const ready=cover.ready();
  assert.equal(ready,cover.ready());
  assert.ok(enter.focused&&!enter.hidden);
  assert.ok(body.classList.contains('welcome-open'));
  await Promise.resolve();assert.deepEqual(starts,[]);
  audio.checked=false;enter.onclick();enter.onclick();
  assert.deepEqual(await ready,{gesture:true});assert.equal(cover.withSound,false);
  assert.deepEqual(starts,[{gesture:true}]);
  assert.ok(enter.disabled&&modal.closed&&modal.removed);
  assert.ok(!body.classList.contains('welcome-open'));
});

test('an intro-free visit releases once without simulating an audio gesture',async t=>{
  const {cover,enter,modal}=setup(t,true);
  assert.deepEqual(await cover.ready(),{gesture:false});
  assert.deepEqual(await cover.entered,{gesture:false});
  assert.ok(enter.hidden&&!enter.focused&&modal.removed);
});

test('a startup failure stays visible, with no entry or hidden renderer',async t=>{
  const {cover,enter,modal,loading}=setup(t);
  cover.fail('Missing terrain');
  assert.equal(loading.textContent,'Missing terrain');assert.ok(modal.classList.contains('error'));
  assert.ok(enter.hidden&&!modal.closed);
});

test('the cover dissolves over the platform, inert, and leaves when the fade ends',async t=>{
  const {cover,body,modal,enter}=setup(t,false,false);
  cover.ready();enter.onclick();
  assert.ok(modal.closed&&modal.inert&&!modal.removed);
  assert.ok(modal.classList.contains('leaving')&&!body.classList.contains('welcome-open'));
  modal.ontransitionend({target:{},propertyName:'opacity'});assert.ok(!modal.removed);
  modal.ontransitionend({target:modal,propertyName:'transform'});assert.ok(!modal.removed);
  modal.ontransitionend({target:modal,propertyName:'opacity'});assert.ok(modal.removed);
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

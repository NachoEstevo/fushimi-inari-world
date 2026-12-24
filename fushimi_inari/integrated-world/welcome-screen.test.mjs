import test from 'node:test';
import assert from 'node:assert/strict';
import {installWelcomeScreen} from './welcome-screen.mjs';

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

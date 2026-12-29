import test from 'node:test';
import assert from 'node:assert/strict';
import {installSceneControls} from './scene-controls.mjs';

// Exercise the bridge to the scene settings without a WebGPU device.
function mount(t,prepare,{missing}={}){
  const nodes=new Map();
  const get=id=>{
    if(missing===id)return null;
    if(!nodes.has(id))nodes.set(id,{
      id,attrs:{},classList:{add(){},toggle(){}},setAttribute(k,v){this.attrs[k]=v;},
      listeners:{},
      addEventListener(name,fn){this.listeners[name]=fn;},
      dispatchEvent(event){this.task=this['on'+event.type]?.(event);this.listeners[event.type]?.(event);}
    });
    return nodes.get(id);
  };
  const props={light:'day','creative-look':'natural',season:'autumn','journey-weather':'clear','render-quality':'balanced'};
  for(const [id,value] of Object.entries(props)){
    if(id!==missing)get(id).value=value;
  }
  const picker=get('scene-picker'),fields=[];
  Object.defineProperty(picker,'innerHTML',{set(html){
    for(const [,id,content] of html.matchAll(/<fieldset[^>]*data-setting="([^"]+)"[^>]*>([\s\S]*?)<\/fieldset>/g)){
      const field=get(id+'-field');
      const inputs=[...content.matchAll(/<input type="radio" name="set-([^"]+)" value="([^"]+)"/g)]
        .map(([,name,value])=>{assert.equal(name,id);return {value,type:'radio'};});
      field.querySelectorAll=()=>inputs;fields.push(field);
      field.choose=value=>field.onchange({target:inputs.find(r=>r.value===value)});
      field.selected=()=>inputs.filter(r=>r.checked).map(r=>r.value);
    }
  }});
  picker.querySelectorAll=()=>fields;
  const before=globalThis.document;
  globalThis.document={getElementById:get,querySelector:get};
  t.after(()=>{if(before===undefined)delete globalThis.document;else globalThis.document=before;});
  return {get,controls:installSceneControls(prepare)};
}

test('scene picker respects the loaded season, alternative lighting controls and native listeners',t=>{
  const {get,controls}=mount(t);
  assert.deepEqual(get('season-field').selected(),['autumn']);
  assert.deepEqual(get('creative-look-field').selected(),['natural']);
  const changes=[];
  get('creative-look').onchange=e=>changes.push([get('creative-look').value,e.bubbles]);
  get('creative-look-field').choose('aozora');
  get('creative-look-field').choose('aozora');
  assert.deepEqual(changes,[['aozora',true]]);
  assert.equal(get('style-name').textContent,'Aozora');
  get('light').value='night';
  controls.sync();
  assert.deepEqual(get('light-field').selected(),['night']);
  get('season').value='spring';
  get('season').dispatchEvent(new Event('change'));
  assert.deepEqual(get('season-field').selected(),['spring']);
});

test('only one quality request runs at a time, focus stays on the requested tier and the status clears',async t=>{
  const {resolve,promise}=Promise.withResolvers(),changes=[];
  const {get}=mount(t,value=>{changes.push(value);return promise;});
  const field=get('render-quality-field'),quality=get('render-quality');
  field.choose('high');
  const ready=quality.task;
  assert.equal(field.attrs['aria-busy'],'true');
  assert.deepEqual(field.querySelectorAll().map(input=>input.disabled),[true,false]);
  assert.match(get('quality-note').textContent,/Preparing/);
  field.choose('balanced');
  quality.value='balanced';quality.dispatchEvent(new Event('change'));
  assert.deepEqual(changes,['high']);
  assert.deepEqual(field.selected(),['high']);
  resolve();await ready;
  assert.equal(field.attrs['aria-busy'],'false');
  assert.ok(field.querySelectorAll().every(input=>!input.disabled));
  assert.doesNotMatch(get('quality-note').textContent,/Preparing/);
});

test('failed preparation uses the mode reported by the renderer, then allows another attempt',async t=>{
  t.mock.method(console,'warn',()=>{});
  let failed=false;
  const {get}=mount(t,async()=>{
    if(failed)return;
    failed=true;
    get('render-quality').value='balanced';
    throw new Error('mock texture failure');
  });
  const field=get('render-quality-field');
  field.choose('high');await get('render-quality').task;
  assert.deepEqual(field.selected(),['balanced']);
  assert.match(get('quality-note').textContent,/Normal is active/);
  field.choose('high');await get('render-quality').task;
  assert.deepEqual(field.selected(),['high']);
  assert.doesNotMatch(get('quality-note').textContent,/Couldn/);
});

test('preserves usable native selectors if a scene owner was not installed',t=>{
  const {get,controls}=mount(t,()=>{},{missing:'season'});
  assert.equal(controls,null);
  assert.equal(get('light').attrs['aria-hidden'],undefined);
});

test('the walking clock cycles the same renderer control, follows the panel and waits for quality changes',async t=>{
  const {resolve,promise}=Promise.withResolvers();
  const {get}=mount(t,()=>promise),clock=get('time-toggle'),events=[];
  get('light').onchange=e=>events.push([get('light').value,e.bubbles]);
  assert.match(clock.attrs['aria-label'],/Day.*sunset/);
  for(const next of ['gold','night','day']){
    const glyph=clock.innerHTML;clock.onclick();
    assert.equal(clock.value,next);assert.notEqual(clock.innerHTML,glyph);
    assert.deepEqual(get('light-field').selected(),[next]);
  }
  get('light-field').choose('gold');
  assert.match(clock.title,/Sunset.*night/);
  get('render-quality-field').choose('high');
  assert.equal(clock.disabled,true);clock.onclick();
  assert.deepEqual(events,[['gold',true],['night',true],['day',true],['gold',true]]);
  resolve();await get('render-quality').task;
  assert.equal(clock.disabled,false);
});

test('drizzle can be selected from the scene and the journal stays operable',t=>{
  const {get}=mount(t),weather=get('journey-weather'),picker=get('journey-weather-field');
  assert.deepEqual(picker.selected(),['clear']);
  assert.equal(weather.attrs['aria-hidden'],undefined);
  let changes=0;
  weather.onchange=()=>changes++;
  picker.choose('drizzle');picker.choose('drizzle');
  assert.equal(weather.value,'drizzle');
  assert.equal(changes,1);
  weather.value='clear';weather.dispatchEvent(new Event('change'));
  assert.deepEqual(picker.selected(),['clear']);
  weather.value='drizzle';weather.dispatchEvent(new Event('input'));
  assert.deepEqual(picker.selected(),['drizzle']);
  assert.equal(changes,2,'a storage refresh must not save the weather again');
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

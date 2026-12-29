import test from 'node:test';
import assert from 'node:assert/strict';
import {addChoice,createEncounterPad,dialogVoice,installChoiceKeys} from './encounter-choices.mjs';

function fixture(){
 const doc={createElement:()=>({
  attributes:{},setAttribute(name,value){this.attributes[name]=value;},
  focus(){doc.activeElement=this;},click(){if(!this.disabled)this.onclick();}
 })};
 const list={children:[],append(b){this.children.push(b);}},chosen=[];
 const dialog={open:true,addEventListener(name,fn){this[name]=fn;},
  querySelector:()=>({click(){dialog.open=false;}}),
  querySelectorAll:()=>list.children.filter(b=>!b.hidden)
 };
 doc.querySelector=()=>dialog.open?dialog:null;
 for(const [i,label]of ['A','B','C','D'].entries()){
  const b=addChoice(doc,list,label,()=>chosen.push(label));
  b.offsetTop=i<2?10:50;
 }
 installChoiceKeys(dialog,list,doc);
 const press=(key,options={})=>{
  const e={key,code:key==='e'?'KeyE':key,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;},...options};
  dialog.keydown(e);return e;
 };
 return {doc,dialog,buttons:list.children,press,chosen};
}

test('dialog choices retain native activation, expose numbered shortcuts and respect focus in a grid',()=>{
 const {doc,dialog,buttons,press,chosen}=fixture();
 assert.deepEqual(buttons.map(b=>b.attributes['aria-keyshortcuts']),['1','2','3','4']);
 assert.equal(press('Enter').prevented,undefined);
 buttons[0].focus();
 press('ArrowRight');assert.equal(doc.activeElement,buttons[1]);
 press('ArrowDown');assert.equal(doc.activeElement,buttons[3]);
 press('ArrowUp');assert.equal(doc.activeElement,buttons[1]);
 press('Home');assert.equal(doc.activeElement,buttons[0]);
 press('End');assert.equal(doc.activeElement,buttons[3]);
 const e=press('e');assert.ok(e.stopped&&e.prevented);
 press('1');press('2',{repeat:true});press('e',{repeat:true});
 assert.ok(press('Enter',{repeat:true}).prevented);
 for(const extra of [{altKey:true},{ctrlKey:true},{metaKey:true},{isComposing:true}])press('2',extra);
 dialog.open=false;press('3');
 assert.deepEqual(chosen,['D','A']);
});

test('a follow-up question cannot be submitted again after it disappears',()=>{
 const {doc,buttons,press,chosen}=fixture();
 buttons[3].hidden=true;buttons[2].focus();
 press('4');press('ArrowRight');assert.equal(doc.activeElement,buttons[0]);
 buttons[1].disabled=true;press('ArrowRight');
 assert.equal(doc.activeElement,buttons[2]);press('e');
 assert.deepEqual(chosen,['C']);
});

test('one push of the stick moves one row, A chooses and B closes without a selection',()=>{
 const {doc,dialog,buttons,chosen}=fixture();
 const poll=createEncounterPad(doc);
 const input=(moveY,extra={})=>poll({poll(choices){assert.ok(choices);return {moveX:0,moveY,...extra};}});
 buttons[0].focus();input(.55);assert.equal(doc.activeElement,buttons[0]);
 input(.81);input(.91);input(.6);input(.95);assert.equal(doc.activeElement,buttons[2]);
 input(0);input(1);assert.equal(doc.activeElement,buttons[0]);
 input(0,{interact:true});input(0,{back:true,interact:true});assert.equal(dialog.open,false);
 input(0,{interact:true});assert.deepEqual(chosen,['A']);
});

test('replay restarts only the current line and closing releases the voice once',()=>{
 const {doc}=fixture(),words={},replay=doc.createElement('button'),calls=[];
 const audio={voicesEnabled:true,speak(line,actor){calls.push([line,actor]);return ()=>calls.push('stop');}};
 const voice=dialogVoice(audio,words,replay);
 voice.say('“Hello!”','Aki');assert.equal(words.textContent,'Hello!');
 assert.equal(replay.hidden,false);replay.click();
 voice.say('Look west.','Aki');voice.stop();voice.stop();
 assert.deepEqual(calls,[['“Hello!”','Aki'],'stop',['“Hello!”','Aki'],'stop',['Look west.','Aki'],'stop']);
 audio.voicesEnabled=false;voice.say('Tea?','Vendor');
 assert.equal(words.textContent,'Tea?');assert.equal(replay.hidden,true);assert.equal(calls.length,6);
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

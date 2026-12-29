import test from 'node:test';
import assert from 'node:assert/strict';
import {installJourneyJournal} from './journey-journal-ui.mjs';

function node(tag='div'){
 const listeners=new Map(),classes=new Set();return {tag,listeners,children:[],dataset:{},hidden:false,disabled:false,open:false,textContent:'',innerHTML:'',
  classList:{contains:v=>classes.has(v),add:v=>classes.add(v),remove:v=>classes.delete(v),toggle(v,on){if(on)classes.add(v);else classes.delete(v);}},
  setAttribute(name,value){this[name]=value;},append(...children){this.children.push(...children);},before(child){this.sibling=child;},replaceChildren(){this.children=[];},focus(){},remove(){},
  addEventListener(type,fn){listeners.set(type,fn);},showModal(){this.open=true;},close(){this.open=false;listeners.get('close')?.();},querySelector(id){return this.elements[id.slice(1)];},querySelectorAll(){return this.tabs??[];}};
}
function fixture(options={}){
 const previous={document:globalThis.document,window:globalThis.window},nodes=[],menu=node(),body=node(),head=node(),listeners=new Map();
 const document={body,head,hidden:false,createElement(tag){const element=node(tag);nodes.push(element);if(tag==='dialog'){
  element.elements=Object.fromEntries(['journal-number','journal-place','journal-note','journal-discoveries','journal-seal','journal-stamp-title','journal-state','journal-collect','journal-prev','journal-next','journal-complete','journal-save','journal-close','journal-map','journal-overview'].map(id=>[id,node()]));
  element.tabs=Array.from({length:5},(_,i)=>({...node('button'),dataset:{page:String(i)}}));}return element;},getElementById:()=>menu,querySelector:()=>null};
 globalThis.document=document;globalThis.window={addEventListener:(type,fn)=>listeners.set(type,fn),removeEventListener:type=>listeners.delete(type)};
 const camera={position:{x:0,y:1.7,z:0}},controls={enabled:true},walker={pause(){},releasePointerLock(){}},anchors={entrance:{target:[0,0,0]},yotsu:{target:[100,20,40]}};
 const ui=installJourneyJournal({camera,controls,walker,assembly:{spatial:{byId:anchors}},storage:null,...options});
 return {ui,camera,document,controls,button:menu.sibling,book:nodes.find(n=>n.tag==='dialog'),notice:body.children[1],cleanup(){ui.dispose();globalThis.document=previous.document;globalThis.window=previous.window;}};
}

test('ready notice is once per session and the open book shows progress and direct distance',()=>{
 const f=fixture();try{
  f.ui.update(0);assert.equal(f.notice.hidden,false);assert.match(f.notice.textContent,/press J/i);
  f.ui.update(3000);assert.equal(f.notice.hidden,true);f.ui.update(3500);assert.equal(f.notice.hidden,true);
  f.button.onclick();assert.match(f.book.elements['journal-overview'].textContent,/0 of 5.*0 of 4/i);assert.match(f.book.elements['journal-state'].textContent,/here/i);
  f.book.elements['journal-collect'].onclick();f.book.tabs[3].onclick();assert.match(f.book.elements['journal-state'].textContent,/straight.line/i);
 }finally{f.cleanup();}
});

test('seal page arrows stay inside the pager and the ready indicator clears on collecting',()=>{
 const f=fixture();
 try{
  f.button.onclick();assert.equal(f.book.dataset.sealReady,'true');
  f.book.elements['journal-collect'].onclick();assert.equal(f.book.dataset.sealReady,'false');
  const key=(key,inside=true)=>f.book.listeners.get('keydown')({key,target:{closest:s=>inside&&s==='.journal-bottom'},preventDefault(){}});
  const page=()=>f.book.tabs.findIndex(tab=>tab['aria-current']==='page');
  key('ArrowRight',false);assert.equal(page(),0);
  key('ArrowRight');assert.equal(page(),1);
  key('End');key('ArrowRight');assert.equal(page(),4);
  key('ArrowLeft');assert.equal(page(),3);
  key('Home');assert.equal(page(),0);
 }finally{f.cleanup();}
});

test('only a captured and correctly oriented viewpoint photo adds the optional note',()=>{
 const f=fixture();try{
  f.button.onclick();f.book.elements['journal-collect'].onclick();f.book.close();
  const photo={position:[100,21.7,40],direction:[-900,0,-340],width:1920,height:1080};
  assert.equal(f.ui.recordPhoto({...photo,direction:[900,0,340]}),false);assert.equal(f.ui.recordPhoto(photo),true);assert.equal(f.ui.recordPhoto(photo),false);
  f.button.onclick();assert.match(f.book.elements['journal-overview'].textContent,/1 of 4/i);
 }finally{f.cleanup();}
});

test('journal may open while seated and closing preserves the existing camera owner',()=>{const pauses=[],f=fixture({walker:{pause:value=>pauses.push(value),releasePointerLock(){}},cameraOwned:()=>true});try{f.button.onclick();assert.equal(f.book.open,true);f.book.close();assert.equal(pauses.at(-1),true);}finally{f.cleanup();}});

test('the first mark also belongs to the shrine approach and clears when leaving it',()=>{
 const f=fixture();try{
  f.ui.update(0);assert.equal(f.notice.hidden,false);assert.doesNotMatch(f.notice.textContent,/Keihan/);
  f.camera.position.z=200;f.ui.update(501);assert.equal(f.notice.hidden,true);
 }finally{f.cleanup();}
});

test('the illustrated guide keeps the journal and walking controls intact through zoom, key and pointer navigation',()=>{
 const pauses=[],f=fixture({walker:{pause:on=>pauses.push(on),releasePointerLock(){}}});
 try{
  const pages=new Map(),guide=node(),doc=f.document;
  doc.createElement=()=>guide;
  guide.remove=()=>{guide.removed=true;};
  guide.querySelector=id=>{
   if(!pages.has(id)){
    const p=node();
    p.focus=()=>{doc.activeElement=p;};
    p.style={};pages.set(id,p);
   }
   return pages.get(id);
  };
  const find=guide.querySelector;
  const frame=find('.guide-frame'),image=find('img');
  frame.clientWidth=400;frame.clientHeight=600;image.clientWidth=900;image.clientHeight=1350;
  image.getBoundingClientRect=()=>({left:85,top:65,width:450,height:675});
  f.ui.recordInteraction({userData:{inariGuide:true}});
  assert.equal(f.book.open,true);assert.equal(f.controls.enabled,false);
  assert.equal(f.book['aria-labelledby'],'guide-title');assert.equal(pauses.at(-1),true);
  assert.equal(doc.activeElement,find('.guide-close'));
  assert.equal(find('.guide-prev').disabled,true);
  assert.equal(find('.guide-page').textContent,'1 / 5');
  find('.stop-4').onclick();
  assert.equal(find('.stop-4')['aria-current'],'step');
  assert.equal(find('.pin-4').classList.contains('selected'),true);
  find('.stop-0').onclick();assert.equal(find('.stop-4')['aria-current'],'false');
  assert.match(image.src,/textures\/inari-guide-v1\.webp$/);
  image.onerror();assert.match(image.src,/textures\/balanced\/inari-guide-v1\.webp$/);
  assert.equal(image.onerror,null);
  find('.guide-zoom').onclick();assert.equal(find('.guide-zoom')['aria-pressed'],'true');
  assert.ok(Math.abs(frame.scrollTop-589)<.01);
  const key=guide.listeners.get('keydown');
  key({key:'ArrowRight',altKey:true});
  assert.equal(find('.guide-page').textContent,'1 / 5');
  key({key:'ArrowRight',preventDefault(){}});
  assert.equal(find('h3').textContent,'Senbon Torii');
  image.listeners.get('click')({clientX:200,clientY:388});
  assert.equal(find('h3').textContent,'Shin-ike');
  find('.guide-next').focus();
  find('.guide-next').onclick();find('.guide-next').onclick();
  assert.equal(find('.guide-next').disabled,true);
  assert.equal(doc.activeElement,find('.guide-prev'));
  assert.equal(find('h3').textContent,'Ichinomine');
  find('.guide-zoom').onclick();assert.equal(frame.classList.contains('is-zoomed'),false);
  find('.guide-close').onclick();
  assert.equal(guide.removed,true);assert.equal(f.book.open,false);
  assert.equal(f.book['aria-labelledby'],'journal-title');
  assert.equal(f.controls.enabled,true);assert.equal(pauses.at(-1),false);
  // The legacy wooden trail sign and kiosk supply the same callback twice.
  f.ui.openGuide();f.ui.openGuide();
  assert.equal(f.book.open,true);assert.equal(f.book['aria-labelledby'],'guide-title');
  assert.deepEqual(pauses,[true,false,true]);
  find('.guide-close').onclick();assert.equal(f.book.open,false);
  f.button.onclick();assert.equal(f.book.open,true);
  assert.match(f.book.elements['journal-overview'].textContent,/0 of 5.*0 of 4/i);
  // The foldout also opens from inside the book. Return to the selected
  // page and keep walking paused until the entire dialog closes.
  f.book.tabs[2].onclick();
  const map=f.book.elements['journal-map'];
  map.focus=()=>{doc.activeElement=map;};
  for(const dismiss of [()=>find('.guide-close').onclick(),()=>f.book.listeners.get('cancel')({preventDefault(){}})]){
   map.onclick();
   assert.equal(f.book['aria-labelledby'],'guide-title');
   dismiss();
   assert.equal(f.book.open,true);
   assert.equal(f.book['aria-labelledby'],'journal-title');
   assert.equal(f.book.elements['journal-place'].textContent,'Okusha');
   assert.equal(doc.activeElement,map);
   assert.equal(f.controls.enabled,false);
  }
  f.book.elements['journal-close'].onclick();
  assert.equal(f.controls.enabled,true);
 }finally{f.cleanup();}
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

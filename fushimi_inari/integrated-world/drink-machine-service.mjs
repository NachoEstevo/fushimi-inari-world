import {sceneGlyph} from './scene-illustrations.mjs';
import {DRINK_PRODUCTS} from './drink-vessels.mjs';
import {addChoice,installChoiceKeys} from './encounter-choices.mjs';
import {illustrateChoice} from './counter-art.mjs';

// A local selection UI over the existing machine controller. Commerce remains
// the only owner of stock state, dispensed models and collection events.
export function installDrinkMachineService({commerce,camera,walker,getBlocked=()=>false,announce=()=>{},onSound=()=>{},document:doc=globalThis.document}){
 // Walking already exposes preparation and collection as live prompts.
 // Keep a fallback for hosts without that region, not a second timed toast.
 const hasPrompt=()=>!!doc?.getElementById?.('interaction-hint');
 const machines=commerce?.machines??[],entries=new Map(),dialog=doc?.createElement('dialog');let menu=null,disposed=false;
 if(dialog){dialog.id='drink-machine-menu';dialog.className='encounter';dialog.setAttribute('aria-label','Choose a drink');const heading=doc.createElement('h2');heading.textContent='Choose a drink';const close=doc.createElement('button');close.type='button';close.innerHTML=sceneGlyph('close');close.setAttribute('aria-label','Close drinks');close.onclick=closeMenu;
  close.className='zen-close';
  const choices=doc.createElement('div');choices.className='street-food-choices';
  for(const product of DRINK_PRODUCTS){
   const button=addChoice(doc,choices,product.name,()=>{if(menu&&order(menu,product.id))closeMenu();});
   illustrateChoice(doc,button,product);
  }
  dialog.append(heading,close,choices);doc.body.append(dialog);installChoiceKeys(dialog,choices,doc);
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeMenu();});dialog.addEventListener('close',()=>{if(!dialog.open){menu=null;walker.pause(getBlocked());}});
 }
 function near(entry){const [x,y,z]=entry.machine.spec.position;return Math.hypot(camera.position.x-x,camera.position.z-z)<=3.3&&Math.abs(camera.position.y-y-1.7)<1.2;}
 function closeMenu(){menu=null;if(dialog?.open)dialog.close();walker.pause(getBlocked());}
 function open(id){const entry=entries.get(id);if(disposed||!entry||!dialog||getBlocked()||walker.mode!=='walk'||entry.pending>0||entry.machine.controller.state.phase!=='ready'||!near(entry))return false;menu=id;walker.pause(true);dialog.showModal();dialog.querySelector('div button')?.focus();return true;}
 function collect(id){const entry=entries.get(id);if(disposed||!entry||getBlocked()||walker.mode!=='walk'||!near(entry)||entry.machine.controller.state.phase!=='dispensed')return null;return entry.original.directAction();}
 function order(id,productId){const entry=entries.get(id),index=DRINK_PRODUCTS.findIndex(p=>p.id===productId);if(disposed||!entry||index<0||entry.pending>0||getBlocked()||walker.mode!=='walk'||!near(entry)||entry.machine.controller.state.phase!=='ready')return false;
  const controller=entry.machine.controller;if(controller.selectIndex)controller.selectIndex(index);else for(let n=0;n<DRINK_PRODUCTS.length&&controller.state.selected!==index;n++)controller.select();entry.pending=1.75;entry.mechanism=false;onSound({type:'vending.select',position:entry.machine.spec.position,productId});if(!hasPrompt())announce('Your drink is on its way.');return true;
 }
 for(const machine of machines){const id=machine.spec.id??machine.group.name,original=machine.group.userData.interactable,entry={machine,original,pending:0};entries.set(id,entry);
  const data={...original,vending:true,get preparing(){return entry.pending>0;},directAction:()=>{if(disposed||getBlocked()||!near(entry))return '';if(entry.pending>0)return hasPrompt()?'':'Your drink is on its way.';if(machine.controller.state.phase==='dispensed')return collect(id);open(id);return '';}};
  Object.defineProperty(data,'prompt',{enumerable:true,get:()=>entry.pending>0?'Preparing drink':machine.controller.state.phase==='dispensed'?'Collect drink':'Choose a drink'});machine.group.userData.interactable=data;
 }
 return {open,order,collect,get active(){return !!dialog?.open;},update(dt,{blocked=false}={}){if(disposed||blocked||dialog?.open||!Number.isFinite(dt)||dt<=0)return;for(const entry of entries.values())if(entry.pending>0){entry.pending=Math.max(0,entry.pending-Math.min(.1,dt));if(!entry.mechanism&&entry.pending<=1.6){entry.mechanism=true;onSound({type:'vending.dispense',position:entry.machine.spec.position});}if(entry.pending<1e-8){entry.pending=0;entry.machine.controller.dispense();if(near(entry)&&!hasPrompt())announce('Your drink is ready.');}}},
  get stats(){return {menuOpen:!!dialog?.open,machines:entries.size,pending:[...entries.values()].filter(e=>e.pending>0).length};},
  dispose(){if(disposed)return;disposed=true;if(dialog?.open)dialog.close();dialog?.remove();for(const {machine,original}of entries.values())machine.group.userData.interactable=original;entries.clear();}
 };
}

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

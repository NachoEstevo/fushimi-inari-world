import {sceneGlyph} from './scene-illustrations.mjs';
import * as THREE from 'three';
import {addChoice,dialogVoice,installChoiceKeys} from './encounter-choices.mjs';
import {illustrateChoice} from './counter-art.mjs';
import {createStreetFoodOrder} from './street-food-state.mjs';
import {createStreetHeldFood} from './street-held-food.mjs';

export const COUNTER_LINES={
 ina:['Welcome! How about a Uji matcha soft serve?','What does it taste like?','The first taste is sweet. The slight bitterness of the tea comes through at the end.'],
 'soft-serve':['Tofu or matcha? I’ll swirl it for you.','Which would you pick?','For something light, I’d go with tofu. For a stronger flavor, try the matcha.'],
 grill:['The dango are just off the grill. Would you like a skewer?','How do you make them?','I brush on the sauce twice. The second coat caramelizes along the edges.'],
 yatai:['Welcome! Would you like a grilled beef skewer?','How do you grill it?','I turn the skewer a little at a time so the edges brown evenly.'],
 senbei:['A fox cracker for your walk?','Why a fox?','Foxes are Inari’s messengers. I like to start with the crunchy ears.']
};
const shopName=site=>site.kind==='grill'?'Dango stall':site.name;

export function installStreetFoodService({scene,camera,assembly,commerce,walker,audio,getBlocked=()=>false,onCollected=()=>{},onSound=()=>{},announce=()=>{},document:doc=globalThis.document}){
 const held=createStreetHeldFood({scene,camera,commerce,document:doc,
  onFan:open=>onSound({type:open?'fan.open':'fan.fold',position:camera.position.toArray()}),
  onConsume:event=>onSound({type:'food.bite',position:camera.position.toArray(),...event})});
 const entries=new Map(),detailGroups=[],preparationRoots=[...held.preparationRoots];
 const dialog=doc?.createElement('dialog');let title,list,voice,closeButton,menuSite=null,disposed=false;
 if(dialog){
  dialog.id='street-food-menu';dialog.className='encounter';dialog.setAttribute('aria-labelledby','street-food-title');
  title=doc.createElement('h2');title.id='street-food-title';closeButton=doc.createElement('button');closeButton.type='button';closeButton.innerHTML=sceneGlyph('close');closeButton.setAttribute('aria-label','Close menu');
  const words=doc.createElement('p'),replay=doc.createElement('button');
  words.className='dialogue';words.setAttribute('aria-live','polite');
  replay.className='replay';replay.type='button';closeButton.className='zen-close';
  voice=dialogVoice(audio,words,replay);
  list=doc.createElement('div');list.className='street-food-choices';
  dialog.append(title,replay,closeButton,words,list);doc.body.append(dialog);installChoiceKeys(dialog,list,doc);
  closeButton.onclick=()=>closeMenu();dialog.addEventListener('cancel',event=>{event.preventDefault();closeMenu();});
  dialog.addEventListener('close',()=>{if(!dialog.open){voice.stop();menuSite=null;walker.pause(getBlocked());}});
 }
 // Walking already announces the live prompt with role=status. Keep
 // alternate hosts without that region accessible via their own announcer.
 const progress=text=>{if(!doc?.getElementById?.('interaction-hint'))announce(text);};
 function closeMenu(){voice?.stop();menuSite=null;if(dialog?.open)dialog.close();walker.pause(getBlocked());}
 function inReach(entry){entry.owner.getWorldPosition(point);return Math.hypot(camera.position.x-point.x,camera.position.z-point.z)<3.4&&Math.abs(camera.position.y-point.y-1.7)<1.2;}
 const point=new THREE.Vector3();
 // From the end of a counter a narrow phone can show only the display
 // case. Turn just enough to include the seller before the handoff.
 const gaze=new THREE.Euler(0,0,0,'YXZ'),goal=new THREE.Quaternion();
 let lastAspect=0,turning=false;
 function frameSeller(dt){
  if(lastAspect!==camera.aspect){
   lastAspect=camera.aspect;turning=false;
   const seller=entries.get(menuSite)?.vendor;
   if(!seller?.visible||!camera.isPerspectiveCamera)return;
   seller.getWorldPosition(point);point.y+=1.43;
   const dx=point.x-camera.position.x,dy=point.y-camera.position.y,dz=point.z-camera.position.z;
   point.project(camera);
   dialog.setAttribute('data-side',point.x>.03?'left':'right');
   if(Math.abs(point.x)<.56&&point.y>-.12&&point.y<.68)return;
   if(doc?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
   const pitch=Math.atan2(dy,Math.hypot(dx,dz))-Math.atan(.26/camera.projectionMatrix.elements[5]);
   goal.setFromEuler(gaze.set(pitch,Math.atan2(-dx,-dz),0));
   turning=true;
  }
  if(!turning)return;
  const angle=camera.quaternion.angleTo(goal);
  if(angle<.002){camera.quaternion.copy(goal);turning=false;}
  else camera.quaternion.rotateTowards(goal,Math.min(2.4,angle*14)*Math.min(.05,dt));
 }
 function open(id){
  const entry=entries.get(id);if(disposed||!dialog||!entry||entry.state.phase!=='ready'||getBlocked()||walker.mode!=='walk'||!inReach(entry))return false;
  const [welcome,question,reply]=entry.site.lines??COUNTER_LINES[entry.site.kind];
  menuSite=id;lastAspect=0;title.textContent=shopName(entry.site);list.replaceChildren();
  for(const item of entry.state.menu){
   const button=addChoice(doc,list,item.name,()=>{
    if(order(id,item.id)){closeMenu();progress(entry.site.preparing??'Preparing your order.');}
   });
   illustrateChoice(doc,button,item);
  }
  const ask=addChoice(doc,list,question,()=>{
   voice.say(reply,entry.vendor);
   ask.hidden=true;list.querySelector('button')?.focus();
  });
  ask.className='ask';
  walker.pause(true);dialog.showModal();list.querySelector('button')?.focus();
  voice.say(welcome,entry.vendor);return true;
 }
 function order(id,itemId){
  const entry=entries.get(id);if(disposed||!entry||getBlocked()||!inReach(entry)||!entry.models.has(itemId))return false;
  if(!entry.state.order(itemId))return false;
  for(const model of entry.models.values())model.visible=false;
  if(entry.present)entry.present(entry.state,entry.models.get(itemId),entry.site.stockPosition);
  else entry.greet?.();
  return true;
 }
 function interact(id){
  const entry=entries.get(id);if(disposed||!entry||getBlocked()||!inReach(entry))return '';
  if(entry.state.phase==='ready'){open(id);return '';}
  if(entry.state.phase==='preparing')return '';
  const item=entry.state.collect();if(!item)return '';
  for(const model of entry.models.values())model.visible=false;
  const response=entry.present&&entry.greet?.(item);
  const farewell=entry.site.farewell?.(item.id)??response;
  return {message:typeof farewell==='string'?farewell:'Enjoy your walk.',event:{type:'food.collected',siteId:id,kind:entry.site.kind,itemId:item.id,name:item.name}};
 }
 function place(model,site){
  const [x,y,z]=site.counterPosition;
  model.position.set(x-site.position[0],y-site.position[1],z-site.position[2]);
 }
 function mount(site,vendor){
  if(disposed||entries.has(site.id)||!site.position?.every(Number.isFinite)||!site.counterPosition?.every(Number.isFinite))return;
  const state=createStreetFoodOrder(site.kind,site.menu),owner=new THREE.Group(),models=new Map();
  owner.name='Street food service · '+site.id;owner.position.fromArray(site.position);
  for(const item of state.menu){
   const model=site.createServing?site.createServing(item.id):commerce.createServing(site.kind,item.id);
   if(!model)continue;
   place(model,site);
   model.rotation.y=Math.atan2(site.position[0]-site.counterPosition[0],site.position[2]-site.counterPosition[2]);
   model.visible=false;owner.add(model);models.set(item.id,model);
   if(!site.createServing)preparationRoots.push(...(model.userData.preparationRoots??[model]));
  }
  if(!models.size)return;
  const data={language:'en',title:shopName(site),proximity:true,
   get preparing(){return state.phase==='preparing';},openingLine:()=>(site.lines??COUNTER_LINES[site.kind])[0],
   focus:site.focus,reach:site.reach??3.1,cooldownMs:450,directAction:()=>interact(site.id)};
  Object.defineProperty(data,'prompt',{enumerable:true,get:()=>{
   if(state.phase==='preparing')return site.preparing??'Preparing your snack';
   const carrying=held.group.visible;
   if(state.phase==='served')return (carrying?'Swap for ':'Take ')+state.item.name;
   return carrying?(site.again??'Order another snack'):site.prompt??'Order a snack';
  }});
  owner.userData.interactable=data;owner.userData.detailRadius=30;
  assembly.root.add(owner);assembly.legacy.interactables.push(owner);
  if(!site.createServing)detailGroups.push(owner);
  const entry={site,state,owner,models,vendor,original:vendor?.userData.interactable};
  entries.set(site.id,entry);
  if(vendor){
   data.speaker=()=>vendor;
   entry.greet=entry.original?.directAction;entry.present=vendor.userData.presentServing;
   vendor.userData.interactable=data;
  }
  owner.updateMatrixWorld(true);
  return ()=>unmount(entry);
 }
 function unmount(entry){
  const {owner,vendor,original,models,site}=entry;
  if(entries.get(site.id)!==entry)return;
  if(menuSite===site.id)closeMenu();
  if(vendor)vendor.userData.interactable=original;
  owner.removeFromParent();
  const index=assembly.legacy.interactables.indexOf(owner);
  if(index!==-1)assembly.legacy.interactables.splice(index,1);
  if(site.createServing)for(const model of models.values())model.userData.dispose?.();
  owner.clear();entries.delete(site.id);
 }
 for(const site of commerce?.sites??[])mount(site,assembly.root.getObjectByName('Food attendant · '+site.id));
 assembly.mountStreetCounter=mount;
 assembly.root.updateMatrixWorld(true);
 return {detailGroups,preparationRoots,held,get active(){return !!dialog?.open;},open,order,interact,
  collect(event){
   if(disposed)return false;
   const entry=entries.get(event.siteId);
   // A carried portion survives the street tile that supplied it.
   const dish=entry&&entry.site.kind===event.kind&&entry.models.has(event.itemId)?entry.site.createServing?.(event.itemId):null;
   if(!held.collect(event,dish))return false;
   onCollected(event);onSound({...event,type:'food.collect',position:camera.position.toArray()});
   return true;
  },stow:()=>held.stow(),
  update(dt,{blocked=false}={}){
   if(disposed)return;
   if(menuSite&&dialog.open&&!blocked)frameSeller(dt);
   for(const entry of entries.values()){
    const before=entry.state.phase;entry.state.update(dt,{paused:blocked||!!dialog?.open});
    if(before==='preparing'&&entry.state.phase==='served'){
     // The counter owns the final placement, even when an attendant is
     // off screen or its model did not load during the preparation.
     const model=entry.models.get(entry.state.item.id);
     place(model,entry.site);model.visible=true;
     if(inReach(entry))progress(entry.state.item.name+' is ready.');
    }
   }
  },afterCamera(dt,{blocked=false}={}){held.update(dt,{blocked:blocked||!!dialog?.open});},
  get stats(){return {sites:entries.size,boundVendors:[...entries.values()].filter(e=>e.vendor).length,menuOpen:!!dialog?.open,menuSite,held:held.stats,orders:[...entries].map(([id,e])=>({id,phase:e.state.phase,item:e.state.item?.id??null,collected:e.state.collected}))};},
  dispose(){if(disposed)return;disposed=true;voice?.stop();if(dialog?.open)dialog.close();dialog?.remove();held.dispose();
   if(assembly.mountStreetCounter===mount)delete assembly.mountStreetCounter;
   for(const entry of entries.values())unmount(entry);
   preparationRoots.length=0;
  }};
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

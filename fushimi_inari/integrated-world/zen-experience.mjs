import {createEncounterPad} from './encounter-choices.mjs';
import {installDrinkMachineService} from './drink-machine-service.mjs';
import {installVendingPointerInput} from './vending-pointer-input.mjs';
import {createVendingOcclusion} from './vending-occlusion.mjs';
import {installHeldPropInput} from './held-prop-input.mjs';
import {installStreetFoodService} from './street-food-service.mjs';
import * as THREE from 'three';
import {createZenJourney} from './zen-journey-state.mjs';
import {createZenPhotoAlbum} from './zen-photo-album.mjs';
import {installZenJourneyUI} from './zen-journey-ui.mjs';
import {createZenWorldMoments} from './zen-world-moments.mjs';
import {createZenWeather} from './zen-weather.mjs';
import {createZenReturnTrain} from './zen-return-train.mjs';
import {createZenSeatedCamera} from './zen-seated-camera.mjs';
import {installZenSeatedLook} from './zen-seated-look.mjs';
import {createZenHeldDrink} from './zen-held-drink.mjs';

import {zenJourneyLocations} from './zen-locations.mjs';
import {FIELD_OBSERVATIONS} from './field-notes.mjs';
import {planFieldNoteSites} from './zen-field-notes.mjs';

// Connect optional activities through explicit completions. Existing walking,
// journal and route owners retain their responsibilities and their data.
export function installZenExperience({scene,camera,cameraElement,walker,controls,assembly,shop,visitors,streetCommerce,audio,onPhoto,openJournal,onIntention,onTimeOfDay,getTimeOfDay,getQuality,audit=false,getBlocked=()=>false}){
 const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./zen-experience.css?v=encounters-1',import.meta.url).href;document.head.append(style);
 let storage=null;try{storage=localStorage;}catch{}
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const fieldNoteSites=planFieldNoteSites(assembly);
 const locations=zenJourneyLocations(assembly,shop,streetCommerce);
 for(const [id,site]of Object.entries(fieldNoteSites))locations[id]=site.point;
 const journey=createZenJourney({storage,locations}),album=createZenPhotoAlbum();
 let ui,world,boardingContext=null,disposed=false,lastObserve=-Infinity,worldWasActive=false,autoDay=true,lastMode=getTimeOfDay(),rested=false,departurePhase=null;
 let journeyState=journey.snapshot();
 const weather=createZenWeather({scene,camera,assembly,shop,getQuality});
 const seat=createZenSeatedCamera({camera,walker,controls,reducedMotion:()=>reducedMotion.matches});
 const commerceSound=event=>audio.commerce?.(event);
 const drink=createZenHeldDrink({scene,camera,commerce:streetCommerce,onOpen:event=>commerceSound({type:'drink.open',position:camera.position.toArray(),...event}),onConsume:event=>commerceSound({type:'drink.sip',position:camera.position.toArray(),...event})});
 const direction=new THREE.Vector3();
 const context=()=>({position:camera.position.toArray(),direction:camera.getWorldDirection(direction).toArray(),mode:walker.mode,fov:camera.fov,weather:journeyState.weather,light:getTimeOfDay(),createdAt:Date.now()});
 const prompts=document.getElementById('interaction-stack')??document.body;
 const notice=document.createElement('p');notice.id='zen-experience-notice';notice.className='zen-experience-notice';notice.hidden=true;notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');prompts.append(notice);let noticeUntil=0;
 const announce=text=>{notice.textContent=text;notice.hidden=false;noticeUntil=performance.now()+4200;};
 function applyTime(mode){if(getTimeOfDay()===mode)return;onTimeOfDay(mode);lastMode=mode;}
 const returning=createZenReturnTrain({station:assembly.keihanStation??assembly.inariStation,camera,walker,controls,reducedMotion:()=>reducedMotion.matches,
  onBegin(){boardingContext={...context(),mode:'walk',intent:'interact'};world?.cancelFieldNote();seat.stand();world?.setSeated(false);drink.stow();food.stow();setUmbrella(false);if(autoDay&&rested&&getTimeOfDay()==='gold')applyTime('night');},
  onComplete(){if(boardingContext){journey.recordMoment('return',boardingContext);journey.finishVisit();boardingContext=null;}ui.showEnding();},
  onCancel(){boardingContext=null;announce('Back on the platform.');}
 });
 const roots=assembly.legacy.interactables;if(returning.stats.available)roots.push(returning.interactionRoot);
 function startReturn(){
  if(world?.active||getBlocked()){announce('Close the current activity before boarding.');return false;}
  if(walker.mode!=='walk'){announce('Return to walking on the platform to board.');return false;}
  const result=returning.start();if(!result.ok)announce(result.reason);return result.ok;
 }
 function action(event){
  if(!event?.completed)return;
  if(FIELD_OBSERVATIONS.some(({id})=>id===event.type))return journey.recordMoment(event.type,{...context(),intent:'interact'});
  const id=event.type==='meetstation'||event.type==='meetreturn'?'aki':event.type;
  if(['tea','cat','map','postcard','aki'].includes(id))journey.recordMoment(id,{...context(),intent:'interact'});
  if(id==='tea')audio?.effect?.('porcelain');
  if(id==='cat.pet')weather.purr?.();
  if(id==='tea'){rested=true;if(autoDay&&getTimeOfDay()==='day')applyTime('gold');announce('Warm tea.');}
 }
 world=createZenWorldMoments({scene,camera,assembly,shop,visitors,journey,audio,fieldNoteSites,fieldNotesBlocked:()=>getBlocked()||document.hidden||walker.paused||world.active||seat.active||returning.cameraOwned||food.active||vending.active,onAction:action,onSeat:payload=>{
  if(payload.leave){seat.stand();world.setSeated(false);return;}
  const accepted=!returning.cameraOwned&&!getBlocked()&&seat.sit({...payload,onLeave(){world?.setSeated(false);payload.onLeave?.();}});world.setSeated(!!accepted);
 },onReturn:startReturn});
 walker.setCancelInteraction?.(world.cancelFieldNote);
 const onVisibility=()=>{if(document.hidden)world.cancelFieldNote();};
 document.addEventListener('visibilitychange',onVisibility);
 window.addEventListener('pagehide',world.cancelFieldNote);
 const food=installStreetFoodService({scene,camera,assembly,audio,commerce:streetCommerce,walker,announce,onSound:commerceSound,getBlocked:()=>getBlocked()||world.active||seat.active||returning.cameraOwned||vending.active,onCollected:()=>drink.stow()});
 const vending=installDrinkMachineService({commerce:streetCommerce,camera,walker,announce,onSound:commerceSound,getBlocked:()=>getBlocked()||world.active||seat.active||returning.cameraOwned||food.active});
 const heldFood={group:food.held.group,canConsume:()=>food.held.stats.bites>0,consume:()=>food.held.eat()},heldDrink={group:drink.group,canConsume:()=>drink.stats.sips>0,consume:()=>drink.sip()};
 const heldLook=new THREE.Euler(0,0,0,'YXZ');
 const dragHeld=(dx,dy)=>{heldLook.setFromQuaternion(camera.quaternion);heldLook.y-=dx*.003;heldLook.x=THREE.MathUtils.clamp(heldLook.x-dy*.003,-1.45,1.45);camera.quaternion.setFromEuler(heldLook);};
 const canvasActionsEnabled=()=>walker.mode==='walk'&&!walker.paused&&!getBlocked()&&!world.active&&!seat.active&&!returning.cameraOwned&&!food.active&&!vending.active&&!document.hidden;
 const vendingInput=installVendingPointerInput({element:cameraElement,camera,machines:streetCommerce?.machines??[],document,enabled:canvasActionsEnabled,onDrag:dragHeld,onClaimUnlocked:()=>walker.releasePointerLock(),isOccluded:createVendingOcclusion(assembly.colliders,streetCommerce?.machines??[]),onSelect:(machine,productId)=>vending.order(machine.spec.id??machine.group.name,productId),onCollect:machine=>{const result=vending.collect(machine.spec.id??machine.group.name);if(result?.event&&runtime.collectDrink(result.event))announce(result.message);}});
 const heldInput=installHeldPropInput({element:cameraElement,camera,document,onClaimUnlocked:()=>walker.releasePointerLock(),onDrag:dragHeld,getItem:()=>food.held.group.visible?heldFood:drink.group.visible?heldDrink:null,enabled:canvasActionsEnabled});
 let inputBlocked=false;
 const seatedLook=installZenSeatedLook({element:cameraElement,document,seat,enabled:()=>seat.active&&!inputBlocked&&!getBlocked()&&!world.active&&!returning.cameraOwned&&!food.active&&!vending.active});
 ui=installZenJourneyUI({journey,album,onPhoto,onReturn:startReturn,onContinueWalking:()=>returning.continueWalking(),getContext:context,onOpen:openJournal,onIntention:id=>onIntention(id),onWeather:mode=>weather.setMode(mode)});
 weather.setMode(journeyState.weather);
 const unsubscribe=journey.subscribe(state=>{journeyState=state;weather.setMode(state.weather);});
 const extras=document.createElement('div');extras.className='zen-visit-extras';
 const umbrella=document.createElement('button');umbrella.type='button';umbrella.textContent='Open umbrella · U';umbrella.setAttribute('aria-pressed','false');
 let umbrellaOpen=false;function setUmbrella(value){umbrellaOpen=!!value;weather.setUmbrella(umbrellaOpen);umbrella.textContent=umbrellaOpen?'Close umbrella · U':'Open umbrella · U';umbrella.setAttribute('aria-pressed',String(umbrellaOpen));}
 function toggleUmbrella(){setUmbrella(!umbrellaOpen);}
 umbrella.onclick=toggleUmbrella;
 const label=document.createElement('label'),day=document.createElement('input');day.type='checkbox';day.checked=autoDay;day.onchange=()=>{autoDay=day.checked;};label.append(day,document.createTextNode(' Follow the afternoon'));
 extras.append(umbrella,label);document.getElementById('zen-visit').querySelector('.zen-weather').after(extras);
 const departure=document.createElement('section');departure.id='zen-departure';departure.hidden=true;departure.setAttribute('aria-label','Return train journey');
 const departureText=document.createElement('p'),cancel=document.createElement('button'),skip=document.createElement('button');cancel.textContent='Stay';skip.textContent='Skip';departure.append(departureText,cancel,skip);document.body.append(departure);
 cancel.onclick=()=>{if(!getBlocked())returning.cancel();};skip.onclick=()=>returning.skip({paused:getBlocked()});
 const unlock=event=>weather.setAudioEnabled(audio.enabled,{gesture:!event.repeat});
 document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 const onKey=event=>{
  if(event.repeat||event.ctrlKey||event.metaKey||event.target?.closest?.('input,select,textarea,button,a,[contenteditable="true"]'))return;
  if(event.code==='KeyU'&&!getBlocked()&&!world.active&&!returning.cameraOwned&&!food.active&&!vending.active){event.preventDefault();toggleUmbrella();}
 };
 document.addEventListener('keydown',onKey,true);
 const volume=document.getElementById('ambient-volume');
 const pollEncounter=createEncounterPad(document);
 const returnState={paused:false},seatState={paused:false},worldState={blocked:false,mode:walker.mode,weather:journeyState.weather},weatherState={blocked:false,animateWeather:false},drinkState={blocked:false};
 let capturedPrompt=null,lastDepartureHidden=true,lastDepartureDisabled=false;
 const runtime={journey,album,weather,world,returning,seat,get active(){return seat.active||world.active||returning.cameraOwned||food.active||vending.active;},get cameraOwned(){return seat.active||returning.cameraOwned;},
  get preparationRoots(){return [...world.interactionRoots,...world.interactionRoots.map(root=>root.userData.teaSurface).filter(Boolean),...(streetCommerce?.machines??[]).flatMap(machine=>machine.can.children.length?machine.can.children:[machine.can]),returning.interactionRoot,...drink.preparationRoots,...food.preparationRoots,visitors?.contactMesh,weather.group].filter(Boolean);},
  async prepare(compile){await world.ready;if(disposed)return;world.update(0,performance.now()/1000,{blocked:true,mode:walker.mode,weather:journeyState.weather});await compile(runtime.preparationRoots.filter(root=>root!==weather.group));await weather.prepare(()=>compile([weather.group]));},
  async recordPhoto(details){
   if(disposed)return '';if(!journey.canRecordPhoto(details))return 'This view cannot be kept in the journal.';let thumbnail=null;try{thumbnail=await album.save(details.blob);}catch(error){announce(error.message);}
   const record=journey.recordPhoto({...details,thumbnailId:thumbnail?.id,promptId:capturedPrompt});capturedPrompt=null;
   if(!record)return 'This view cannot be kept in the journal.';
   return thumbnail?(thumbnail.persistent?'Kept in your journal.':'Kept for this visit · browser photo storage unavailable.'):'The memory is noted; the image preview could not be kept.';
  },selectPhotoPrompt(id){capturedPrompt=id;},collectFood(event){return food.collect(event);},get food(){return food;},get vending(){return vending;},collectDrink(event){if(!drink.collect(event))return false;food.stow();commerceSound({type:'drink.collect',position:camera.position.toArray(),productId:event.productId});journey.recordMoment('drink',{...context(),intent:'interact'});return true;},
  cancelActivity(){world.cancelFieldNote();seat.stand();world.setSeated(false);returning.cancel();},
  update(dt,time,{blocked=false}={}){
   if(disposed)return;
   const external=blocked||document.hidden;inputBlocked=external;
   if(!external&&walker.gamepad?.connected&&(world.active||food.active||vending.active||seat.active))
    pollEncounter(walker.gamepad);
   returnState.paused=external||food.active||vending.active;seatState.paused=external||world.active||returning.cameraOwned||food.active||vending.active;returning.update(dt,returnState);seatedLook.update(dt);seat.update(dt,seatState);
   food.update(dt,{blocked:external||world.active||seat.active||returning.cameraOwned||vending.active});vending.update(dt,{blocked:external||world.active||seat.active||returning.cameraOwned||food.active});
   worldState.light=getTimeOfDay();
   worldState.blocked=external||returning.cameraOwned||food.active||vending.active;worldState.mode=walker.mode;worldState.weather=journeyState.weather;world.update(dt,time/1000,worldState);
   if(world.active!==worldWasActive){worldWasActive=world.active;walker.pause(world.active||external||seat.active||returning.cameraOwned);if(world.active)controls.enabled=false;}

   ui.update(time);const hideDeparture=!returning.active||external;if(lastDepartureHidden!==hideDeparture){lastDepartureHidden=hideDeparture;departure.hidden=hideDeparture;}if(lastDepartureDisabled!==external){lastDepartureDisabled=external;cancel.disabled=skip.disabled=external;}if(departurePhase!==returning.stats.phase){departurePhase=returning.stats.phase;departureText.textContent=returning.active?({opening:'Doors opening',boarding:'Boarding',aisle:'Inside the train',turning:'Take a seat',seating:'Take a seat',closing:'Doors closing',departing:'Leaving Fushimi-Inari'}[returning.stats.phase]??'Your return journey'):'';}
   if(time-lastObserve>=500){lastObserve=time;weather.setAudioEnabled(audio.enabled);weather.setVolume(Number(volume?.value??55)/100);if(!external&&!returning.cameraOwned)journey.observe(camera.position.toArray(),{mode:walker.mode});
    const mode=getTimeOfDay();if(mode!==lastMode){autoDay=false;day.checked=false;lastMode=mode;}
    if(audit)document.body.dataset.zenExperience=JSON.stringify({activity:{seated:seat.active,modal:world.active,returning:returning.active,trainSeated:returning.stats.seated},weather:weather.stats,returnTrain:returning.stats,world:world.stats,carriedDrink:drink.stats,streetFood:food.stats,vending:vending.stats,story:journeyState.story});
   }
   if(!notice.hidden&&time>noticeUntil)notice.hidden=true;
  },afterCamera(dt,time,{blocked=false,animateWeather=false}={}){
   if(disposed)return;
   weatherState.blocked=blocked||document.hidden;
   weatherState.animateWeather=animateWeather&&!document.hidden;
   drinkState.blocked=weatherState.blocked||world.active||seat.active||returning.cameraOwned||food.active||vending.active;
   weather.update(dt,time/1000,weatherState);drink.update(dt,drinkState);food.afterCamera(dt,drinkState);
  },dispose(){if(disposed)return;disposed=true;unsubscribe();vendingInput.dispose();heldInput.dispose();vending.dispose();food.dispose();seatedLook.dispose();seat.dispose();world.dispose();returning.dispose();weather.dispose();drink.dispose();ui.dispose();album.dispose();journey.dispose();
   const i=roots.indexOf(returning.interactionRoot);if(i>=0)roots.splice(i,1);extras.remove();notice.remove();departure.remove();style.remove();document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock);document.removeEventListener('keydown',onKey,true);
   walker.setCancelInteraction?.(null);document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('pagehide',world.cancelFieldNote);
  }};
 return runtime;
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

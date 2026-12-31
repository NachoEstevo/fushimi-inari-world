import * as THREE from 'three';
import {heldMapSpace} from './held-map-space.mjs';
import {STREET_FOOD_MENUS} from './street-food-state.mjs';

// Local snacks switch prebuilt clones. A distant vendor passes an independent
// portion that can outlive its sector. Eating never allocates geometry.
export function createStreetHeldFood({scene,camera,commerce,document:doc=globalThis.document,onConsume=()=>{},onFan=()=>{}}){
 const group=new THREE.Group();group.name='A snack for the walk';group.visible=false;scene.add(group);
 const models=new Map();
 for(const [kind,menu]of Object.entries(STREET_FOOD_MENUS))for(const item of menu){
  const model=commerce?.createServing?.(kind,item.id);if(!model)continue;model.visible=false;
  model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});group.add(model);models.set(kind+'/'+item.id,model);
 }
 const space=heldMapSpace(doc,false);
 const offset=new THREE.Vector3();let carrying=false,eating=false,elapsed=0,bites=0,disposed=false,currentModel=null,currentEvent=null,consumed=0;
 const panel=doc?.createElement('div'),eat=doc?.createElement('button'),stow=doc?.createElement('button');
 if(panel){panel.id='street-held-food';panel.className='zen-pocket-actions';panel.hidden=true;eat.textContent='Eat';stow.textContent='Put away';panel.append(eat,stow);doc.body.append(panel);eat.onclick=()=>{api.eat();eat.blur();};stow.onclick=()=>{api.stow();stow.blur();};}
 const onKey=event=>{if(event.code==='KeyB'&&!event.repeat&&!event.ctrlKey&&!event.metaKey&&!doc?.querySelector('dialog[open]')&&!event.target?.closest?.('input,select,textarea,button,a,[contenteditable="true"]')&&group.visible){event.preventDefault();api.eat();}};
 doc?.defaultView?.addEventListener('keydown',onKey);
 let dish;
 function releaseDish(){
  if(!dish)return;
  dish.removeFromParent();dish.userData.dispose?.();dish=null;currentModel=null;
 }
 const api={group,preparationRoots:[...models.values()].flatMap(model=>model.userData.preparationRoots??[model]),collect(event,serving){
  if(disposed)return false;
  const model=serving??models.get(event.kind+'/'+event.itemId);if(!model)return false;
  releaseDish();
  if(serving){dish=serving;group.add(dish);}
  if(eat)eat.textContent=model.userData.verb??'Eat';
  space?.reset();
  for(const value of models.values())value.visible=value===model;
  currentModel=model;currentEvent={kind:event.kind,itemId:event.itemId,name:event.name};carrying=true;eating=false;elapsed=0;bites=model.userData.fan?0:model.userData.bites??2;model.userData.setBitesRemaining?.(bites);if(eat)eat.disabled=false;group.visible=true;if(panel)panel.hidden=false;return true;
 },eat(){
  if(disposed||!group.visible||!carrying||eating)return false;
  const fan=dish?.userData.fan;
  if(fan){
   const verb=fan.toggle();
   if(eat)eat.textContent=verb;
   onFan(fan.open);return true;
  }
  if(bites<=0)return false;
  eating=true;elapsed=0;if(eat)eat.disabled=true;return true;
 },
 stow(){carrying=false;eating=false;group.visible=false;if(panel)panel.hidden=true;if(eat)eat.disabled=false;releaseDish();},
 update(dt,{blocked=false}={}){
  if(disposed||!carrying)return;group.visible=!blocked;if(panel)panel.hidden=blocked;if(blocked)return;
  const fan=dish?.userData.fan;
  fan?.update(dt,camera.aspect);
  if(eating){elapsed+=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;if(elapsed>=1.1){bites--;consumed++;currentModel?.userData.setBitesRemaining?.(bites);eating=false;elapsed=0;if(eat)eat.disabled=false;const event={...currentEvent,remaining:bites};if(!bites)api.stow();onConsume(event);if(!carrying)return;}}
  const lift=eating?Math.sin(Math.PI*Math.min(1,elapsed/1.1)):0;
  // On a narrow phone, hold the cone to the right of the vendor, above
  // the pickup hint. A shallower lift keeps the tip in the frame.
  const radius=dish?.userData.radius??0,wide=radius>.08;
  const portrait=camera.aspect<1,depth=portrait ? .82 : wide?.64:.54;
  const scale=2*Math.tan(camera.fov*Math.PI/360),edge=scale*depth*camera.aspect*.5;
  const x=Math.min(portrait ? .27 : .18,edge-(wide?.133:portrait?.075:.08));
  const tall=currentEvent.kind==='ina'||currentEvent.kind==='yatai';
  const raisedDepth=wide?(portrait?.67:.49):portrait ? .53 : tall ? .48 : .38;
  const raisedY=portrait||tall||wide ? -.09 : -.062;
  offset.set(
   THREE.MathUtils.lerp(x,portrait ? wide?0:.018 : x-(wide?.12:.14),lift),
   THREE.MathUtils.lerp(portrait ? -.11 : wide?-.183:dish?-.153:-.19,raisedY,lift),
   THREE.MathUtils.lerp(-depth,-raisedDepth,lift)
  );
  if(fan){
   const span=portrait?Math.max(1,.416/camera.aspect):.787;
   offset.z=-span/scale;
   offset.x=span*camera.aspect*(portrait?.194:camera.aspect>1.92?.321:.249);
   offset.y=-span*(portrait?.154:camera.aspect>1.92?.227:.338);
  }
  space?.place(offset,scale,lift,dt,radius);
  if(fan){
   const frame=-offset.z*scale;
   const limit=frame*camera.aspect*.5-(portrait?.121:.144);
   offset.x=THREE.MathUtils.clamp(offset.x,-limit,limit);
  }
  if(dish?.userData.tray){
   // Reserve both sides of the 228 mm tray at its nearest corner. The
   // curved lip of a bowl never reaches this far forward at full width.
   const lens=scale*camera.aspect;
   if(portrait)offset.z=Math.min(offset.z,-.09-.36/lens);
   const limit=Math.max(0,(-offset.z-.09)*lens*.5-.123);
   offset.x=THREE.MathUtils.clamp(offset.x,-limit,limit);
   if(portrait)offset.y=Math.max(offset.y,.14*scale*offset.z);
  }
  offset.applyQuaternion(camera.quaternion);
  group.position.copy(camera.position).add(offset);group.quaternion.copy(camera.quaternion);
  group.rotateX(dish?.userData.bowl ? .22+.17*lift : .06+lift*.35);
 },get stats(){return {carrying,eating,bites,consumed};},dispose(){if(disposed)return;api.stow();space?.dispose();disposed=true;group.removeFromParent();group.clear();models.clear();api.preparationRoots.length=0;panel?.remove();doc?.defaultView?.removeEventListener('keydown',onKey);}};
 return api;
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

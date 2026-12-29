import * as THREE from 'three';
import {heldMapSpace} from './held-map-space.mjs';
import {createDrinkVesselResources,DRINK_PRODUCTS} from './drink-vessels.mjs';

export function createZenHeldDrink({scene,camera,commerce,document:doc=globalThis.document,onConsume=()=>{},onOpen=()=>{}}){
 const group=new THREE.Group();group.name='A drink for the walk';group.visible=false;scene.add(group);
 const owned=commerce?.createDrink?null:createDrinkVesselResources(),models=new Map();
 for(const product of DRINK_PRODUCTS){const model=commerce?.createDrink?.(product.id)??owned?.create(product.id);if(!model)continue;
  model.position.y=-.065;model.visible=false;model.traverse(object=>{if(object.isMesh){object.castShadow=false;object.receiveShadow=false;}});group.add(model);models.set(product.id,model);
 }
 const space=heldMapSpace(doc,true);
 const offset=new THREE.Vector3();let sips=0,elapsed=0,sipping=false,disposed=false,carrying=false,productId=null,consumed=0,opened=false;
 const motion=doc?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
 let previousX,previousZ,age=0,travel=0,pace=0;

 function positionDrink(dt){
  const {x,z}=camera.position;
  const step=Math.hypot(x-previousX,z-previousZ);
  previousX=x;previousZ=z;
  // Suit the sway to distance walked. Camera turns, teleports and the
  // first frame after an overlay do not count as steps.
  const walking=dt>0&&step>0&&step<dt*6;
  if(walking)travel+=step*4.55;
  pace=THREE.MathUtils.damp(pace,walking?Math.min(1,step/dt):0,8,dt);
  age+=dt;
  const still=motion?.matches;
  const entry=still?0:1-THREE.MathUtils.smoothstep(age,0,.31);
  const up=THREE.MathUtils.smoothstep(elapsed,sips===3?.09:0,.69);
  const down=THREE.MathUtils.smoothstep(elapsed,.81,1.40);
  const lift=sipping&&!still?up-down:0;
  const sway=still?0:pace*(1-lift)*(1-entry);
  // Leave the cap clear of the touch controls and the pickup hint.
  const portrait=camera.aspect<1,depth=portrait ? .72 : .51;
  const scale=2*Math.tan(camera.fov*Math.PI/360),edge=scale*depth*camera.aspect*.5;
  const side=Math.min(portrait ? .245 : .20,edge-(portrait ? .067 : .05));
  const reach=entry*(1-lift);
  offset.set(
   THREE.MathUtils.lerp(side,portrait ? .012 : side-.15,lift)+.004*sway*Math.sin(travel),
   THREE.MathUtils.lerp(portrait ? -.044 : -.12,-.02,lift)-(portrait ? .011 : .025)*reach+.0026*sway*Math.sin(travel*2),
   THREE.MathUtils.lerp(-depth,-.35,lift)-.115*reach
  );
  space?.place(offset,scale,lift,dt);
  offset.applyQuaternion(camera.quaternion);
  group.position.copy(camera.position).add(offset);
  group.quaternion.copy(camera.quaternion);
  group.rotateX(.1+.95*lift);
  group.rotateZ(.038+.095*reach+.019*sway*Math.cos(travel)-.084*lift);
 }
 function advanceSip(dt){
  elapsed+=dt;
  if(!opened){
   const progress=THREE.MathUtils.smoothstep(elapsed,0,.35);
   models.get(productId).userData.setOpenProgress?.(progress);
   if(progress===1){
    opened=true;
    onOpen({productId,kind:DRINK_PRODUCTS.find(p=>p.id===productId)?.vessel});
   }
  }
  if(elapsed>=1.4-1e-9){
   sipping=false;sips--;consumed++;label();
   onConsume({productId,remaining:sips});
  }
 }
 const panel=doc?.createElement('div');let sipButton,stowButton;
 if(panel){panel.id='zen-held-drink';panel.className='zen-pocket-actions';panel.hidden=true;sipButton=doc.createElement('button');stowButton=doc.createElement('button');stowButton.textContent='Put away';panel.append(sipButton,stowButton);doc.body.append(panel);sipButton.onclick=()=>{api.sip();sipButton.blur();};stowButton.onclick=()=>{api.stow();stowButton.blur();};}
 function label(){if(sipButton){sipButton.textContent=sips?'Drink':'Empty';sipButton.disabled=!sips||sipping;}}
 const onKey=event=>{if(event.code!=='KeyB'||event.repeat||event.ctrlKey||event.metaKey||event.target?.closest?.('input,select,textarea,button,a,[contenteditable="true"]')||doc?.querySelector('dialog[open]'))return;if(group.visible){event.preventDefault();api.sip();}};
 doc?.defaultView?.addEventListener('keydown',onKey);
 const api={group,preparationRoots:[...models.values()],collect(value){
  if(disposed)return false;
  const product=DRINK_PRODUCTS.find(p=>p.id===value.productId)??DRINK_PRODUCTS.find(p=>p.name===value.drink)??DRINK_PRODUCTS[0];
  if(!models.has(product.id))return false;productId=product.id;
  space?.reset();
  for(const [id,model]of models)model.visible=id===productId;
  previousX=camera.position.x;previousZ=camera.position.z;
  age=travel=pace=0;
  sips=3;elapsed=0;sipping=false;opened=false;models.get(productId).userData.setOpenProgress?.(0);carrying=true;group.visible=true;if(panel)panel.hidden=false;label();return true;
 },sip(){if(disposed||!group.visible||!sips||sipping)return false;sipping=true;elapsed=0;label();return true;},
 stow(){carrying=false;group.visible=false;sipping=false;if(panel)panel.hidden=true;},update(dt,{blocked=false}={}){
  if(disposed||!carrying)return;if(panel)panel.hidden=blocked;group.visible=!blocked;
  if(blocked){previousX=camera.position.x;previousZ=camera.position.z;return;}
  dt=Number.isFinite(dt)?THREE.MathUtils.clamp(dt,0,.1):0;
  if(sipping)advanceSip(dt);
  positionDrink(dt);
 },get stats(){return {sips,sipping,visible:carrying,productId,consumed,opened};},dispose(){if(disposed)return;api.stow();space?.dispose();disposed=true;group.removeFromParent();group.clear();models.clear();api.preparationRoots.length=0;owned?.dispose();panel?.remove();doc?.defaultView?.removeEventListener('keydown',onKey);}};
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

import {sceneGlyph} from './scene-illustrations.mjs';
import * as THREE from 'three';
import {paperArt} from './zen-paper-art.mjs';
import {withinZenInteractionReach} from './zen-interaction-reach.mjs';

export function createPaperMomentState(onAction=()=>{}){
 let kind=null,unfoldAt=null,stampAt=null,automaticStamp=false,mapDone=false,postcardDone=false;
 function finishStamp(time){const ready=kind==='postcard'&&!postcardDone&&stampAt!==null&&time-stampAt>=.65;stampAt=null;automaticStamp=false;if(!ready)return false;postcardDone=true;onAction({type:'postcard',site:'station',completed:true});return true;}
 return {get active(){return kind!==null;},get kind(){return kind;},get stamped(){return postcardDone;},get unfolded(){return mapDone;},
  get stamping(){return stampAt!==null;},
  get automaticStamp(){return automaticStamp;},
  seedJourney(state={}){mapDone||=!!state.moments?.map;postcardDone||=!!state.moments?.postcard;},
  open(value){kind=value;unfoldAt=null;stampAt=null;automaticStamp=false;},close(){kind=null;unfoldAt=null;stampAt=null;automaticStamp=false;},
  unfold(time){if(kind!=='map'||mapDone||unfoldAt!==null)return false;unfoldAt=time;return true;},
  beginStamp(time){if(kind!=='postcard'||postcardDone||stampAt!==null)return false;stampAt=time;automaticStamp=false;return true;},
  activateStamp(time){if(kind!=='postcard'||postcardDone||stampAt!==null)return false;stampAt=time;automaticStamp=true;return true;},
  cancelStamp(){stampAt=null;automaticStamp=false;},
  stampProgress(time){return stampAt===null?0:Math.max(0,Math.min(1,(time-stampAt)/.65));},
  finishStamp,
  update(time){if(kind==='map'&&!mapDone&&unfoldAt!==null&&time-unfoldAt>=.55){mapDone=true;onAction({type:'map',site:'station',completed:true});}if(automaticStamp&&stampAt!==null&&time-stampAt>=.65)finishStamp(time);}
 };
}

function paperTexture(kind,doc){
 if(!doc?.createElement)return new THREE.DataTexture(new Uint8Array([229,220,194,255]),1,1);
 const canvas=doc.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');
 if(!c)return new THREE.DataTexture(new Uint8Array([229,220,194,255]),1,1);
 c.fillStyle='#e7ddc4';c.fillRect(0,0,512,512);c.strokeStyle='#c6b99d';c.lineWidth=2;c.strokeRect(16,16,480,480);
 c.fillStyle='#514b3d';c.textAlign='center';c.font='22px serif';c.fillText('稲荷山 · Inariyama',256,54);
 if(kind==='map'){
  c.strokeStyle='#ac4f3f';c.lineWidth=7;c.beginPath();c.moveTo(92,430);c.bezierCurveTo(440,385,95,175,380,100);c.stroke();
  for(const [x,y,name]of [[92,430,'Keihan'],[180,370,'Rōmon'],[240,290,'Okusha'],[240,210,'Yotsutsuji'],[380,100,'Ichinomine']]){c.fillStyle='#81694e';c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();c.font='18px serif';c.fillText(name,x,y-15);}
 }else{
  c.fillStyle='#a64e3d';c.fillRect(86,155,340,16);c.fillRect(106,190,300,12);c.fillRect(131,205,18,184);c.fillRect(362,205,18,184);
  c.strokeStyle='#8d9975';c.lineWidth=5;for(let i=0;i<5;i++){c.beginPath();c.moveTo(60+i*89,390);c.lineTo(130+i*63,270);c.lineTo(215+i*54,390);c.stroke();}
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=2;return texture;
}

export function createZenPaperMoments({assembly,camera,journey,audio,onAction=()=>{},document:doc=globalThis.document}){
 const group=new THREE.Group();group.name='Trail paper keepsakes';assembly.root.add(group);
 const interactionRoots=[],geometries=[],materials=[],textures=[];let time=0,blocked=false,disposed=false,lastStampPressure=null;
 const state=createPaperMomentState(event=>{
  if(event.type==='postcard')audio?.effect?.('seal');
  onAction(event);
 }),stats={paperProps:0,batches:0,triangles:0,textures:0,lights:0};
 state.seedJourney(journey?.snapshot?.());const unsubscribe=journey?.subscribe?.(value=>{state.seedJourney(value);if(state.active)render();});
 const dialog=doc?.createElement?.('dialog');
 if(dialog){
  dialog.id='zen-paper';dialog.className='zen-moment';dialog.setAttribute('aria-labelledby','zen-paper-title');
  dialog.innerHTML=`<button class="zen-close" type="button" aria-label="Put away keepsake">${sceneGlyph('close')}</button>
   <h2 id="zen-paper-title" class="zen-sr-only"></h2>
   <div class="zen-paper-object" data-paper-object>${paperArt}</div>
   <button type="button" data-paper-action aria-keyshortcuts="E"></button>
   <p class="zen-sr-only" data-paper-status role="status" aria-live="polite"></p>`;
  doc.body.append(dialog);
 }
 const $=selector=>dialog?.querySelector(selector),button=$('[data-paper-action]'),paper=$('[data-paper-object]');
 function clearPressing(){lastStampPressure=null;paper?.classList.remove('is-pressing');paper?.classList.remove('is-unfolding');paper?.style.removeProperty('--stamp-pressure');}
 function close(){state.close();clearPressing();if(dialog?.open)dialog.close();}
 // A disabled control loses keyboard focus to the document. Keep it
 // inside the dialog so the same shortcut can put the paper away.
 function disableAction(value){
  if(value&&dialog.open&&doc.activeElement===button)$('.zen-close').focus();
  button.disabled=value;
 }
 function render(){
  if(!dialog)return;const map=state.kind==='map';
  $('#zen-paper-title').textContent=map?'Trail map':'Postcard';
  paper.classList.toggle('is-map',map);paper.classList.toggle('is-unfolded',map&&state.unfolded);paper.classList.toggle('is-stamped',!map&&state.stamped);
  button.textContent=map?(state.unfolded?'Map unfolded':'Unfold the map'):(state.stamped?'Postcard stamped':state.stamping?'Pressing the stamp…':'Stamp postcard');
  disableAction(map?state.unfolded:state.stamped||state.automaticStamp);
  $('[data-paper-status]').textContent=map?(state.unfolded?'Map unfolded.':''):(state.stamped?'Postcard stamped.':'');
 }
 function open(kind,owner){
  if(disposed||blocked||state.active||!dialog||!withinZenInteractionReach(camera,owner))return 'Come closer to the keepsake.';
  state.open(kind,time);audio?.effect?.('paper');render();dialog.showModal();(button.disabled?$('.zen-close'):button).focus();return kind==='map'?'Trail map.':'Postcard.';
 }
 if(dialog){
  dialog.addEventListener('keydown',event=>{
   if(!dialog.open||event.repeat||event.code!=='KeyE'||event.metaKey||event.altKey||event.ctrlKey)return;
   event.preventDefault();event.stopPropagation();
   if(!button.disabled)button.click();
   else if(state.kind==='map'?state.unfolded:state.stamped)close();
  });
  $('.zen-close').onclick=close;dialog.addEventListener('cancel',event=>{event.preventDefault();close();});dialog.addEventListener('close',()=>{if(!dialog.open){state.close();clearPressing();}});
  button.onclick=event=>{if(state.kind==='map'&&state.unfold(time)){audio?.effect?.('unfold');paper.classList.add('is-unfolding');disableAction(true);}else if(state.kind==='postcard'&&(event?.detail??0)===0&&state.activateStamp(time)){paper.classList.add('is-pressing');render();}};
  const begin=event=>{if(state.kind!=='postcard')return;event.preventDefault();if(state.beginStamp(time))paper.classList.add('is-pressing');};
  const finish=event=>{if(state.kind!=='postcard')return;event.preventDefault();const stamped=state.finishStamp(time);clearPressing();if(!stamped&&state.activateStamp(time))paper.classList.add('is-pressing');render();};
  button.addEventListener('pointerdown',event=>{button.setPointerCapture?.(event.pointerId);begin(event);});button.addEventListener('pointerup',finish);button.addEventListener('pointercancel',()=>{state.cancelStamp();clearPressing();render();});
 }
 function addPaper(kind,position,yaw){
  const owner=new THREE.Group();owner.name=kind==='map'?'Folded trail map on station seat':'Unsent postcard on station seat';owner.position.set(...position);owner.rotation.y=yaw;owner.userData.zenMoment=kind;group.add(owner);
  const texture=paperTexture(kind,doc),material=new THREE.MeshStandardMaterial({map:texture,roughness:.98,side:THREE.DoubleSide}),geometry=new THREE.PlaneGeometry(kind==='map'?.24:.22,.17,2,1);
  const p=geometry.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<.001)p.setZ(i,.012);geometry.computeVertexNormals();geometry.rotateX(-Math.PI/2);
  const mesh=new THREE.Mesh(geometry,material);mesh.receiveShadow=true;owner.add(mesh);textures.push(texture);materials.push(material);geometries.push(geometry);
  owner.userData.interactable={language:'en',cue:'paper',title:kind==='map'?'Folded trail map':'A postcard from Inariyama',proximity:true,reach:2.5,cooldownMs:900,
   // The papers sit on the last row, whose open edge faces +Z.
   focus:{x:position[0],y:position[1],z:position[2]+.34,halfWidth:.13,halfHeight:.15},
   prompt:kind==='map'?'Unfold the trail map':'Pick up a postcard',directAction:()=>open(kind,owner)};
  assembly.legacy.interactables.push(owner);interactionRoots.push(owner);stats.paperProps++;stats.batches++;stats.triangles+=4;stats.textures++;
 }
 const floor=assembly.keihanStation?.spec?.platformFloor;if(Number.isFinite(floor))addPaper('map',[-301.1,floor+.55,-193],0);
 if(Number.isFinite(floor))addPaper('postcard',[-300.4,floor+.55,-193],0);
 return {group,interactionRoots,stats,get active(){return !!dialog?.open;},update(dt,now,{blocked:hold=false}={}){
  if(disposed)return;time=now;blocked=hold;const unfolded=state.unfolded,stamped=state.stamped;state.update(time);if(unfolded!==state.unfolded||stamped!==state.stamped){if(state.stamped)clearPressing();render();}
  if(dialog?.open&&state.stamping){const pressure=state.stampProgress(time);if(pressure!==lastStampPressure){paper.style.setProperty('--stamp-pressure',pressure);lastStampPressure=pressure;}}
 },dispose(){if(disposed)return;disposed=true;unsubscribe?.();close();dialog?.remove();for(const owner of interactionRoots){const i=assembly.legacy.interactables.indexOf(owner);if(i>=0)assembly.legacy.interactables.splice(i,1);}group.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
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

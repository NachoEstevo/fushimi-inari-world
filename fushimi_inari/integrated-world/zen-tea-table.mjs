import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {teaCup,appendTeaPot} from './tea-ware.mjs';
import {withinZenInteractionReach} from './zen-interaction-reach.mjs';

export function createZenTeaTable({assembly,shop,camera,audio,onAction=()=>{},onSeat=()=>{},document:doc=globalThis.document}){
 const group=new THREE.Group();group.name='Suehiro-ya · quiet tea setting';
 const interactionRoots=[],borrowed=[],geometries=[],materials=[];
 let disposed=false,seated=false,pending=false,blocked=false,phase='empty',elapsed=0,recorded=false,cancelPour=null,currentSite='suehiro';
 const stats={teaTables:0,benchSeats:0,batches:0,triangles:0,lights:0,textures:0};
 const mat=color=>{const m=new THREE.MeshStandardMaterial({color,roughness:.88});materials.push(m);return m;};
 const wood=mat('#65503a'),ceramic=mat('#ffffff'),tea=mat('#9a9147'),metal=mat('#4d5147');
 ceramic.name='Quiet tea · glazed ceramic';ceramic.vertexColors=true;ceramic.roughness=.34;ceramic.envMapIntensity=.65;tea.roughness=.28;
 const front=shop?.stats?.front,floor=shop?.stats?.floor;
 let cup=null,teapot=null,stream=null,tableSite=null;
 const tip=new THREE.Vector3(),streamEnd=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0);
 function pourPose(progress){
  if(!teapot)return;
  const reach=Math.sin(Math.PI*progress),tilt=.52*reach;
  teapot.position.set(.13-.06*reach,.735+.10*reach,.055*(1-reach));
  teapot.rotation.z=tilt;
  stream.visible=progress>.20&&progress<.82;
  if(stream.visible){
   tip.set(-.150,.140,0).applyQuaternion(teapot.quaternion).add(teapot.position);
   streamEnd.set(cup.position.x,cup.position.y+group.userData.teaSurface.position.y,cup.position.z);
   stream.position.copy(tip).lerp(streamEnd,.5);
   streamEnd.sub(tip);
   stream.scale.set(1,streamEnd.length(),1);stream.quaternion.setFromUnitVectors(down,streamEnd.normalize());
  }
 }
 function fillTea(fraction){
  const surface=group.userData.teaSurface;if(!surface)return;
  surface.visible=fraction>0;surface.position.y=.021+.044*fraction;
  surface.scale.setScalar(.76+.24*fraction);
 }
 function requestSeat(owner,position,target,site){
  if(disposed||blocked||pending||seated||!withinZenInteractionReach(camera,owner))return 'Come closer to take a seat.';
  pending=true;currentSite=site;onSeat({position,target,onLeave:()=>setSeated(false),site});return 'Take a seat. A quiet cup of tea can wait for you here.';
 }
 if(front&&Number.isFinite(floor)){
  const dx=front.b[0]-front.a[0],dz=front.b[2]-front.a[2],length=Math.hypot(dx,dz),t=[dx/length,dz/length],n=front.outward;
  const u=Math.max(.6,Math.min(length-.6,length*.70));
  group.position.set(front.a[0]+t[0]*u-n[0]*.20,floor,front.a[2]+t[1]*u-n[1]*.20);group.rotation.y=-Math.atan2(t[1],t[0]);
  const grain=assembly.architecturalSurfaces?.getMaps('timber');
  if(grain){
   wood.map=grain.map;wood.bumpMap=grain.bumpMap;wood.bumpScale=.0006;
   wood.color.set('#dac7ad');wood.roughness=.67;
  }
  const p=staticParts(group);p.put(new THREE.CylinderGeometry(.33,.34,.055,24).translate(0,.70,0),wood);p.put(new THREE.CylinderGeometry(.045,.075,.65,10).translate(0,.35,0),metal);
  p.put(new THREE.CylinderGeometry(.22,.26,.045,16).translate(0,.025,0),metal);
  // The small stool stays on the shop side of the existing two-metre trail.
  p.put(new THREE.CylinderGeometry(.21,.21,.055,18).translate(0,.43,-.75),wood);
  for(const [x,z]of [[-.13,-.64],[.13,-.64],[0,-.90]])p.beam([x,.405,z],[x*1.15,.025,-.75+(z+.75)*1.15],.018,metal,.018,6);
  // Thin turned coasters seat the vessels at their existing lift anchors.
  for(const [x,z,r] of [[-.11,0,.064],[.13,.055,.080]]){
   const profile=[[0,0],[r*.90,0],[r,.0045],[r*.96,.0075],[0,.0075]].map(([u,v])=>new THREE.Vector2(u,v));
   p.put(new THREE.LatheGeometry(profile,24).translate(x,.7275,z),wood);
  }
  p.flush();
  cup=new THREE.Group();cup.name='Tea cup · lift and return';cup.position.set(-.11,.735,0);group.add(cup);
  // One continuous cross-section closes the underside, curves over the rim,
  // and returns down the inward-facing wall to the visible ceramic floor.
  const c=staticParts(cup);c.put(teaCup(.059,.082,'#365c70',32),ceramic,false);c.flush();
  const surface=new THREE.Mesh(new THREE.CircleGeometry(.050,32),tea);surface.rotation.x=-Math.PI/2;surface.position.y=.065;surface.visible=false;cup.add(surface);
  teapot=new THREE.Group();teapot.name='Small ceramic tea pot';teapot.position.set(.13,.735,.055);group.add(teapot);
  const pot=staticParts(teapot);appendTeaPot(pot,ceramic);pot.flush();
  stream=new THREE.Mesh(new THREE.CylinderGeometry(.0021,.0013,1,7,1,true),tea);
  stream.name='Pour from the spout';stream.visible=false;group.add(stream);
  tableSite={position:[group.position.x+n[0]*.75,floor+1.22,group.position.z+n[1]*.75],target:[group.position.x,floor+.80,group.position.z]};
  group.userData.zenMoment='tea';group.userData.interactable={language:'en',title:'Suehiro-ya · a cup of tea',cue:'ladle',proximity:true,reach:2.5,cooldownMs:900,prompt:'Sit for a cup of tea',directAction:()=>requestSeat(group,tableSite.position,tableSite.target,'suehiro')};
  assembly.root.add(group);assembly.legacy.interactables.push(group);interactionRoots.push(group);stats.teaTables=1;
  group.traverse(o=>{if(o.isMesh){geometries.push(o.geometry);stats.batches++;stats.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  group.userData.teaSurface=surface;
 }
 // The accepted benches retain their original geometry, materials and collision.
 for(const owner of assembly.legacy.interactables){
  let zone=null;for(let parent=owner;parent;parent=parent.parent)if(['chaya_s','chaya_n'].includes(parent.userData.zone)){zone=parent.userData.zone;break;}
  if(!zone||!owner.isMesh||owner.geometry?.parameters?.width!==1.25)continue;
  owner.updateWorldMatrix(true,false);const bounds=new THREE.Box3().setFromObject(owner),center=bounds.getCenter(new THREE.Vector3());
  const previous=owner.userData.interactable;borrowed.push({owner,previous});
  owner.userData.interactable={...previous,language:'en',title:zone==='chaya_s'?'Nishimura-tei · rest a while':'Okumura-tei · rest a while',proximity:true,reach:2.5,cooldownMs:900,prompt:'Sit and look over Kyoto',directAction:()=>requestSeat(owner,[center.x,bounds.max.y+.82,center.z],[center.x-1000,70,center.z+150],zone)};
  owner.userData.zenMoment='seat';interactionRoots.push(owner);stats.benchSeats++;
 }
 const overlay=doc?.createElement?.('section');
 if(overlay){overlay.id='zen-tea';overlay.className='zen-tea';overlay.hidden=true;overlay.setAttribute('aria-label','A quiet rest');overlay.innerHTML='<p class="zen-kicker">A SMALL PAUSE</p><p data-tea-note role="status">A warm cup, the mountain around you.</p><div><button type="button" data-tea-action>Pour tea · E</button><button type="button" data-tea-leave>Stand up</button></div>';doc.body.append(overlay);overlay.querySelector('[data-tea-action]').onclick=performTeaAction;overlay.querySelector('[data-tea-leave]').onclick=()=>onSeat({leave:true});}
 const note=overlay?.querySelector('[data-tea-note]'),actionButton=overlay?.querySelector('[data-tea-action]');
 const leaveButton=overlay?.querySelector('[data-tea-leave]');
 const labels={empty:'Pour tea · E',pouring:'Pouring…',ready:'Lift your cup · E',lifting:'Taking a sip…',done:'Enjoy the view'};
 const notes={
  empty:'Take your time. Pour a little tea.',pouring:'The tea settles into the cup.',
  ready:'A small warm cup, ready to lift.',lifting:'A slow sip. The mountain can wait.',
  done:'The cup returns to the table. Stay as long as you like.'
 };
 const resting=()=>currentSite!=='suehiro'||phase==='done';
 function render(){
  if(!overlay)return;
  overlay.hidden=!seated;
  actionButton.hidden=resting();
  actionButton.disabled=phase==='pouring'||phase==='lifting';
  actionButton.textContent=labels[phase];
  leaveButton.textContent=resting()?'Stand up · E':'Stand up';
  note.textContent=currentSite!=='suehiro'?'Let your eyes follow the roofs of Kyoto. Stay as long as you like.':notes[phase];
 }
 function setSeated(value){seated=!!value;pending=false;if(!seated){cancelPour?.();cancelPour=null;if(phase==='lifting')phase='ready';if(phase==='pouring')phase='empty';if(cup){cup.position.y=.735;cup.rotation.z=0;}pourPose(0);fillTea(phase==='ready'?1:0);elapsed=0;if(overlay?.contains(doc.activeElement))doc.activeElement.blur();}render();}
 function performTeaAction(){
  if(disposed||!seated||blocked||currentSite!=='suehiro')return 'Take a seat beside the tea first.';
  if(phase==='pouring'||phase==='lifting')return phase==='pouring'?'Let the tea settle into the cup.':'A slow sip, then return the cup.';
  if(phase==='empty'){phase='pouring';elapsed=0;cancelPour=audio?.effect?.('pour');render();return 'Pouring a little tea into the cup.';}
  if(phase==='ready'){phase='lifting';elapsed=0;audio?.prepareEncounter?.({cue:'porcelain'});render();return 'Lift the cup for a quiet sip.';}
  return 'Stay a little longer, if you like.';
 }
 const key=event=>{
  if(!seated||blocked||event.code!=='KeyE'||event.repeat||event.altKey||event.ctrlKey||event.metaKey||
     event.target?.closest?.('input,textarea,select'))return;
  event.preventDefault();
  if(resting())onSeat({leave:true});else performTeaAction();
 };doc?.addEventListener?.('keydown',key);
 render();
 return {group,interactionRoots,stats,setSeated,performTeaAction,update(dt,now,{blocked:hold=false}={}){
  if(disposed)return;blocked=hold;if(hold||!seated)return;
  elapsed+=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
  if(phase==='pouring'){
   const progress=Math.min(1,elapsed/1.5);fillTea(THREE.MathUtils.smoothstep(progress,.20,.82));pourPose(progress);
   if(progress===1){phase='ready';render();}
  }
  if(phase==='lifting'){
   const progress=Math.min(1,elapsed/2.1),lift=Math.sin(progress*Math.PI);
   if(cup){cup.position.y=.735+lift*.30;cup.rotation.z=lift*.18;}
   fillTea(1-THREE.MathUtils.smoothstep(progress,.42,.70));
   if(progress===1){phase='done';if(!recorded){recorded=true;onAction({type:'tea',site:'suehiro',completed:true});}render();}
  }
 },dispose(){if(disposed)return;disposed=true;cancelPour?.();for(const {owner,previous}of borrowed){owner.userData.interactable=previous;delete owner.userData.zenMoment;}const i=assembly.legacy.interactables.indexOf(group);if(i>=0)assembly.legacy.interactables.splice(i,1);group.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();doc?.removeEventListener?.('keydown',key);overlay?.remove();}};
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

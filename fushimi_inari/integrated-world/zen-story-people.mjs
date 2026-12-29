import {sceneGlyph} from './scene-illustrations.mjs';
import * as THREE from 'three';
import {addChoice,dialogVoice,installChoiceKeys} from './encounter-choices.mjs';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {visitorClearance} from './visitor-navigation.mjs';
import {withinZenInteractionReach} from './zen-interaction-reach.mjs';
import {animateAki} from './zen-story-people-motion.mjs';
import {dressVisitor} from './visitor-wardrobe.mjs';
import {FIELD_OBSERVATIONS} from './field-notes.mjs';

function storyClearance(assembly){
 const spec=assembly.keihanStation?.spec,view=assembly.spatial?.byId?.yotsu;
 const station=spec?.route?.turn??spec?.route?.platformDoor??spec?.publicExit?.position;
 const lookout=view?.checkpoint??view?.target;
 return visitorClearance(assembly,(x,z)=>
  station&&Math.abs(station[0]-x)<32&&Math.abs(station[2]-z)<32||
  lookout&&Math.abs(lookout[0]-x)<32&&Math.abs(lookout[2]-z)<32);
}

export function planZenStorySites(assembly,clear=storyClearance(assembly)){
 const spec=assembly.keihanStation?.spec,view=assembly.spatial?.byId?.yotsu;
 const supported=(x,z)=>(assembly.isWalkable?.(x,z)??!!assembly.surfaces?.sample?.(x,z))||!!assembly.isPublicWalkSupport?.(x,z);
 function choose(point,offsets=[[1.38,0],[.7,0],[-.7,0],[0,.7],[0,-.7],[0,0],[1.2,0],[-1.2,0]],avoid=null){
  if(!point)return null;
  for(const [dx,dz]of offsets){
   const x=point[0]+dx,z=point[2]+dz;if(avoid&&Math.hypot(x-avoid[0],z-avoid[2])<3)continue;if(!supported(x,z))continue;const y=assembly.walkHeight(x,z);if(!Number.isFinite(y))continue;
   if(clear(x,z,.30,y))return [x,y,z];
  }return null;
 }
 const station=choose(spec?.route?.turn??spec?.route?.platformDoor??spec?.publicExit?.position);
 let viewPoint=view?.checkpoint??view?.target;
 if(viewPoint&&assembly.spatial.main?.length){let closest=assembly.spatial.main[0],d=Infinity;for(const p of assembly.spatial.main){const q=(p[0]-viewPoint[0])**2+(p[2]-viewPoint[2])**2;if(q<d){closest=p;d=q;}}viewPoint=closest;}
 // Kyoto is west of this lookout. Keep Aki behind or beside its camera,
 // on a supported public surface, rather than in the centre of the outlook.
 const viewOffsets=[[1.24,-1.67],[3.2,0],[3.2,1.6],[3.2,-1.6],[4.2,0],[2.6,2],[2.6,-2],[0,3.4],[0,-3.4],[5.5,0],[6.5,1.5],[6.5,-1.5]];
 return {station,view:choose(viewPoint,viewOffsets,view?.checkpoint??view?.target),return:station};
}

const CONVERSATIONS={
 station:{title:'Aki',again:'“Still here! I’m choosing a setting for the light under those gates.”',followUp:['What are you looking for?','“That first patch of sun after the shade. It makes the next gate glow.”'],intro:'“I’m heading to Yotsutsuji. I want a photo of Kyoto for this postcard.”',choices:[['Which way?','“Through the torii, then uphill to Yotsutsuji. Look west for the rooftops.”'],['A good photo spot?','“Try one gate inside another on the way up. At Yotsutsuji, leave room for the hills.”']],farewell:'See you there.'},
 view:{title:'Aki',again:'“I’ve taken three photos from here. Help me pick one for the postcard?”',
  intro:'“Help me pick a photo before I go for tea at Suehiro-ya?”',
  followUp:['Which one do you like?','“The rooftops fading into the hills. That one.”'],
  choices:[
   ['What should I frame?','“Face west. Keep the roofs low and leave some sky.”'],
   ['Keep the rooftops.','“All those roofs! Let’s fill the card with them.”','roofs'],
   ['Leave room for the hills.','“That light on the ridge! Let’s keep the sky.”','hills']
  ],farewell:'See you on the way down.'},
 return:{title:'Aki',again:'“I’ve left just enough room on the postcard for a few words.”',followUp:['What will you write?','“Next time, come with me. I know a place where you can see across Kyoto.”'],intro:'“I’m taking the next train. The photo from Yotsutsuji is on my postcard.”',choices:[['Who is it for?','“My sister. She asked what Kyoto looks like from up there.”'],['Did you stop for tea?','“At Suehiro-ya, near the summit. I needed the rest.”']],farewell:'Have a good trip.'}
};

function conversationAt(site,light,passed){
 const story=CONVERSATIONS[site],night=light==='night';
 if(site==='station'&&passed)return {...story,
  again:'“We missed each other at the lookout. I’m still choosing a picture.”',
  followUp:['Will you go back?','“I’d like one more look at the rooftops. My sister would love that view.”']};
 if(!story||!night&&light!=='gold')return story;
 if(site==='station')return {...story,
  intro:night?'“I want to get the lights of Kyoto on a postcard. I’m going up to Yotsutsuji.”':story.intro,
  followUp:[story.followUp[0],night?'“A lantern between two gates. I want to catch its reflection on the wood.”':
   '“The last streak of sun on a gate. It slips down the posts as I watch.”']};
 if(site==='view')return {...story,
  intro:night?'“Kyoto looks so different after dark. Help me pick a photo for my postcard?”':story.intro,
  choices:[story.choices[0],story.choices[1],[story.choices[2][0],
   night?'“See the hills just above the lights? Let’s keep the sky.”':'“Look at that last bit of gold over the hills. Let’s keep the sky.”','hills']]};
 if(site==='return'&&night)return {...story,choices:[story.choices[0],['Where did you rest?','“By Suehiro-ya, near the summit. I sat there until my legs felt like mine again.”']]};
 return story;
}

const postcards={
 roofs:'“I picked the rooftops for the postcard. I tried to count them and lost my place at fifty.”',
 hills:'“I kept the hills on the postcard, just like you said. Look how much sky we got.”'
};

export function createAkiConversation(onAction=()=>{}){
 const met=new Set();
 let stage=null,story=null,responded=false,choices=[],pending=null,postcard=null;
 function greeting(site,chapter){
  if(site==='return'&&postcard)return postcards[postcard];
  return met.has(site)?chapter?.again:chapter?.intro;
 }
 return {
  open(site,extraChoices=[],light='day',passed=false){
   const chapter=conversationAt(site,light,passed&&met.has('station'));if(!chapter)return false;
   story=chapter;
   stage=site;pending=null;responded=false;
   choices=met.has(site)?[...extraChoices,story.followUp,...story.choices]:[...story.choices,...extraChoices];
   return true;
  },
  get choices(){return choices;},
  get intro(){return greeting(stage,story);},
  preview(site,light,passed){return greeting(site,conversationAt(site,light,passed&&met.has('station')));},
  respond(index){
   if(!stage||!Number.isInteger(index)||!choices[index])return false;
   responded=true;pending=choices[index][2];return true;
  },
  seedJourney(state={}){if(state.moments?.aki)met.add('station');if(state.photoPrompts?.['kyoto-view'])met.add('view');if(state.moments?.return)met.add('return');},
  hasMet:site=>met.has(site),
  finish(){
   if(!stage||!responded)return false;
   // A framing choice belongs to this walk. It survives a second visit
   // but neither cancels nor creates a saved encounter.
   if(stage==='view'&&pending)postcard=pending;
   if(stage==='return')postcard=null;
   if(met.has(stage))return false;
   met.add(stage);onAction({type:`meet${stage}`,site:stage,completed:true});return true;
  }
 };
}

export function createZenStoryPeople({assembly,camera,visitors,journey,audio,onAction=()=>{},document:doc=globalThis.document}){
 const group=new THREE.Group();group.name='Aki · fictional fellow traveler';group.userData.zenMoment='aki';assembly.root.add(group);
 const sites=planZenStorySites(assembly),interactionRoots=[],ownedMaterials=new Set(),skeletons=new Set(),conversation=createAkiConversation(onAction);
 let fieldChoices=[],opener=null,placed=null,light='day',passed=false;
 function syncJourney(state){
  conversation.seedJourney(state);
  fieldChoices=FIELD_OBSERVATIONS.filter(({id})=>state?.moments?.[id]).map(({share,reply})=>[share,reply]);
 }
 syncJourney(journey?.snapshot?.());const unsubscribe=journey?.subscribe?.(syncJourney);
 let disposed=false,blocked=false,stage=sites.station?'station':'view',dialogStage=null,motion=null,model=null;
 const stats={storyPeople:0,loadedModels:0,batches:0,triangles:0,assetRequests:0,sites:Object.keys(sites).filter(key=>sites[key]),positions:sites,fictional:true,get stage(){return stage;}};
 const dialog=doc?.createElement?.('dialog');
 if(dialog){
  dialog.id='zen-aki';dialog.className='encounter';dialog.setAttribute('aria-labelledby','zen-aki-title');
  dialog.innerHTML='<h2 id="zen-aki-title"></h2><button class="replay" type="button"></button><button class="zen-close" type="button" aria-label="Continue your walk">'+sceneGlyph('close')+'</button><p data-aki-words class="dialogue" aria-live="polite"></p><div class="zen-aki-choices" data-aki-choices></div>';
  doc.body.append(dialog);
 }
 const $=selector=>dialog?.querySelector(selector);
 const choices=$('[data-aki-choices]'),voice=dialog&&dialogVoice(audio,$('[data-aki-words]'),$('.replay'));
 if(dialog)installChoiceKeys(dialog,choices,doc);
 function close(){voice?.stop();if(dialog?.open)dialog.close();dialogStage=null;}
 if(dialog){$('.zen-close').onclick=close;dialog.addEventListener('cancel',event=>{event.preventDefault();close();});dialog.addEventListener('close',()=>{
   if(dialog.open)return;
   dialogStage=null;voice.stop();
   if(!disposed&&doc.activeElement===doc.body){
    const focus=opener&&opener!==doc.body?opener:doc.querySelector?.('#world canvas');
    focus?.focus?.({preventScroll:true});
   }
   opener=null;
  });
 }
 function render(){
  $('#zen-aki-title').textContent=CONVERSATIONS[dialogStage].title;
  choices.replaceChildren();
  voice.say(conversation.intro,group);
  for(const [index,[label,reply]]of conversation.choices.entries()){
   addChoice(doc,choices,label,()=>{
    if(!conversation.respond(index))return;
    motion?.react(dialogStage==='view'?'camera':'reply');
    voice.say(reply,group);
    choices.replaceChildren();
    const done=addChoice(doc,choices,CONVERSATIONS[dialogStage].farewell,()=>{
     conversation.finish();motion?.react('wave');close();
    });
    done.focus();
   });
  }
 }
 const action=()=>{
  if(disposed||blocked||!model||!dialog||dialog.open||!withinZenInteractionReach(camera,group))return 'Aki is nearby.';
  opener=doc.activeElement;
  const face=group.getWorldPosition(new THREE.Vector3());
  face.y+=1.54;face.project(camera);
  dialog.setAttribute('data-side',face.x>.04?'left':'right');
  dialog.setAttribute('data-edge',face.y<(stage==='view'?.285:0)?'top':'bottom');
  dialog.setAttribute('data-site',stage);
  dialogStage=stage;conversation.open(stage,stage==='return'?fieldChoices:[],light,passed);motion?.react(conversation.hasMet(stage)?'again':'greet');render();dialog.showModal();$('[data-aki-choices] button')?.focus();return 'Talking with Aki.';
 };
 group.userData.interactable={language:'en',title:'Aki',proximity:true,visibleVisitor:true,reach:2.5,cooldownMs:900,openingLine:()=>conversation.preview(stage,light,passed),get prompt(){return conversation.hasMet(stage)?'Talk with Aki again':'Talk with Aki';},directAction:action};
 if(sites[stage]){group.position.set(...sites[stage]);assembly.legacy.interactables.push(group);interactionRoots.push(group);}
 group.visible=false;
 const ready=Promise.resolve(visitors?.ready).then(()=>{
  if(disposed)return;
  const person=visitors?.people?.find(p=>p.root?.children?.[0]);
  if(!person){stats.loadError='Prepared visitor model unavailable';return;}
  model=clone(person.root.children[0]);model.name='Aki · shared prepared visitor model';group.add(model);
  dressVisitor(model,'aki',ownedMaterials);
  model.traverse(o=>{
   if(o.isSkinnedMesh)skeletons.add(o.skeleton);
   if(!o.isMesh||!o.visible)return;
   stats.batches++;stats.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;o.frustumCulled=false;
  });
  if(person.idle)motion=animateAki(group,model,person.idle,assembly);
  stats.loadedModels=1;stats.storyPeople=sites[stage]?1:0;
 }).catch(error=>{stats.loadError=error.message;});
 return {group,interactionRoots,stats,ready,get active(){return !!dialog?.open;},update(dt,now,{blocked:hold=false,light:timeOfDay='day'}={}){
  if(disposed)return;blocked=hold;light=timeOfDay;
  if(!dialogStage){
   const remote=camera.position.distanceToSquared(group.position)>2500;
   if(sites.view&&Math.hypot(camera.position.x-sites.view[0],camera.position.z-sites.view[2])<38&&(remote||sites[stage]===sites.view))stage='view';
   else if(sites.return&&(remote||sites[stage]===sites.return)&&Math.hypot(camera.position.x-sites.return[0],camera.position.z-sites.return[2])<65){
    // Merely passing the lookout must not strand Aki there or complete a visit.
    const reunited=conversation.hasMet('station')&&conversation.hasMet('view');
    if(stage==='view')passed=true;
    stage=reunited||fieldChoices.length?'return':'station';
   }
  }
  const p=sites[stage];
  if(p&&placed!==p){group.position.set(...p);placed=p;}
  if(!p||!model){group.visible=false;return;}
  const d=camera.position.distanceToSquared(group.position);group.visible=d<3600;if(!group.visible||hold)return;
  motion?.update(dt,camera,stage,!!dialogStage);
 },dispose(){
  if(disposed)return;
  disposed=true;unsubscribe?.();close();dialog?.remove();motion?.dispose();
  const index=assembly.legacy.interactables.indexOf(group);if(index>=0)assembly.legacy.interactables.splice(index,1);
  group.removeFromParent();
  for(const skeleton of skeletons)skeleton.dispose();
  for(const material of ownedMaterials)material.dispose();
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

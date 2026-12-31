import {installKeihanStreetLife} from './keihan-street-life.mjs?v=immersion-20261025c';
import {stalls} from './kyoto-shop-stalls.mjs';
import {createFan,fanMenu} from './kyoto-fan.mjs';
import {ekibenMenu} from './kyoto-ekiben.mjs';
import {createServing} from './kyoto-serving.mjs';

// These lines already have matching Japanese performances in the local
// encounter catalogue. The menus themselves are specific to these stalls.
const menus={
 ekiben:{
  name:'Kyoto ekiben',prompt:'Choose a bento',preparing:'Packing your bento',again:'Choose another bento',
  menu:ekibenMenu,
  lines:['Welcome. Take your time.','What’s your favorite part?','I like the crisp edges best.'],
  farewell:()=> 'I can hear the train between batches.'
 },
 fan:{
  name:'Kyoto folding fans',prompt:'Choose a fan',preparing:'Wrapping your fan',again:'Choose another fan',
  menu:fanMenu,createServing:createFan,
  lines:['Welcome. Take your time.','Any tips for visiting Yasaka Shrine?','On the way out, I like seeing the street through the gate.'],
  farewell:()=> 'Look back at the lights along the approach.'
 },
 dashimaki:{
  name:'Dashimaki',prompt:'Choose an omelette',preparing:'Rolling your omelette',again:'Order dashimaki',
  menu:[{id:'tamago',name:'Dashi omelette'},{id:'negi',name:'Scallion omelette'}],
  lines:['A little snack for the walk?','What’s your favorite part?','I like the crisp edges best.'],
  farewell:()=> 'Give it a moment. It’s hot off the grill.'
 },
 uji_tea:{
  name:'Uji tea',prompt:'Choose a tea',preparing:'Making your tea',again:'Order tea',
  menu:[{id:'usucha',name:'Uji matcha'},{id:'sencha',name:'Sencha'},{id:'roast',name:'Hōjicha'}],
  lines:['Welcome. Take your time.','What do you drink at home?','At home? This Uji tea, right here on the end.'],
  farewell:()=> 'After the last cup, I keep the tin for buttons.'
 },
 ramen:{
  name:'Ramen',prompt:'See the menu',preparing:'Preparing your order',again:'See the menu',
  menu:[{id:'shoyu',name:'Shōyu ramen'},{id:'gyoza',name:'Yaki gyōza'}],
  lines:['A warm bite under the lanterns.','How do you know the gyōza are ready?','The edges get crisp first. Try one.'],
  farewell:id=>id==='gyoza'?'Give it a moment. It’s hot off the grill.':'I can hear the train between batches.'
 }
};

export function counterSites(points=stalls){
 return points.map(({id,counter,point,yaw},slot)=>{
  // Stand a forearm behind the lip with both feet on the floorboards.
  const nx=Math.sin(yaw),nz=Math.cos(yaw),[u,h,v]=counter,y=point[1];
  const x=u-.534*nx,z=v-.534*nz;
  const vendor={id,slot,kind:id,x,y,z,yaw,counterHeight:h-y};
  const site={createServing,...menus[id],id,kind:id,position:[x,y,z],counterPosition:[u,h+.004,v],
   stockPosition:[u+.304*nz-.146*nx,h+.004,v-.304*nx-.146*nz],
   focus:{x:u,y:h+.3,z:v,nx,nz,halfWidth:1.03,halfHeight:.55},reach:3.22};
  return {site,vendor};
 });
}

export function installStalls(assembly,loadAsset,points=stalls){
 if(!assembly.mountStreetCounter||!assembly.root||!assembly.legacy?.interactables)return;
 const sites=counterSites(points);
 const plan={routes:[],vendors:sites.map(row=>row.vendor),omitted:[]};
 const life=installKeihanStreetLife(assembly,{plan,loadAsset});
 life.group.name='Kyoto · '+sites.map(({site})=>site.name).join(' / ');
 const releases=sites.map(({site},i)=>assembly.mountStreetCounter(site,life.people[i].root));
 return {update:life.update,get ready(){return life.ready;},dispose(){
  for(const release of releases)release?.();
  life.dispose();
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

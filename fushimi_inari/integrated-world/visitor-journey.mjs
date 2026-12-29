import {Vector3} from 'three';
import {apronHeight} from './visitor-navigation.mjs';

// Two quiet spots off the through route. Neither is at a prayer stair,
// shop counter or interactable plaque. Omit a stop if the apron changes.
function sketchStops(assembly,clear){
 const stops=[];
 function place(site,x,z,landmark){
  const y=assembly.walkHeight(x,z);
  if(!clear(x,z,.52,y))return;
  for(const [u,v] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){
   if(!assembly.isPublicWalkSupport(x+u,z+v)&&!assembly.isWalkable(x+u,z+v))return;
   const floor=assembly.walkHeight(x+u,z+v);
   if(!Number.isFinite(floor)||Math.abs(floor-y)>.026)return;
  }
  stops.push({site,x,y,z,landmark});
 }
 const court=assembly.spatial.byId.okusha?.target;
 if(court){
  const x=court[0]-5.45,z=court[2]-5.2;
  let nearest=Infinity,target;
  for(const plaque of assembly.legacy.interactables){
   if(!plaque.userData.interactable?.title?.startsWith('Kitsune Ema'))continue;
   const p=plaque.getWorldPosition(new Vector3());
   const distance=Math.hypot(p.x-x,p.z-z);
   if(distance<nearest){target=p.toArray();nearest=distance;}
  }
  if(nearest<7)place('okusha',x,z,target);
 }
 const summit=assembly.spatial.byId.summit?.target;
 if(summit)place('summit',summit[0]+2.83,summit[2]+6.51,[summit[0],summit[1]+3.02,summit[2]-1.2]);
 return stops;
}

export function planNotebookJourney(person,assembly,clear){
 if(!assembly.isPublicWalkSupport||!assembly.isWalkable)return;
 const {state:s,stop,landmark,paving}=person;
 const home={site:'reception',x:s.x,y:s.y,z:s.z,landmark};
 const sites=[home,...sketchStops(assembly,clear)];
 const apron=(x,z)=>apronHeight(assembly,x,z),met=new Set();
 let here=home,turn=0;
 function line(){
  const {site}=here;
  const returned=met.has(site);
  met.add(site);
  turn++;
  if(site==='reception'){
   if(met.has('summit'))return ['I filled the last page on the mountain. Time to start a new book.','I’ll keep that last sketch as it is. My hand was shaking from the climb.','Next time I’ll bring a few more pencils.'][(turn-1)%3];
   if(turn===1&&met.has('okusha'))return 'I put my favorite little fox right here beside the stamp.';
   return;
  }
  if(site==='okusha'){
   if(turn===1&&!returned&&met.has('reception'))return 'Remember that blank space? I think a little fox will fit.';
   return ['I start with the ears. Each fox here has a different face.','I drew this one with his eyes closed.','Maybe he’s dreaming of something to eat.'][(turn-1)%3];
  }
  if(met.has('okusha')){
   if(turn===1&&!returned)return 'A whole page of foxes! I counted them while I caught my breath.';
   return ['One for each time I stopped on the way up.','Even the foxes look tired.','I might draw one more for the walk down.'][(turn+1)%3];
  }
  return ['I put a dot on this page for every time I stopped to rest.','See that cluster of dots? Those were the steep steps.','I’m saving the other side for the walk down.'][(turn-1)%3];
 }
 function travel(eye){
  if((eye.x-here.x)**2+(eye.z-here.z)**2<70**2)return;
  for(const place of sites){
   const {x,y,z}=place;
   if((eye.x-x)**2+(eye.z-z)**2>68**2||Math.abs(eye.y-y-1.7)>26)continue;
   here=place;turn=0;
   const back=here===home,[u,,v]=s.route.points[1];
   const yaw=back?Math.atan2(u-x,v-z):Math.atan2(place.landmark[0]-x,place.landmark[2]-z);
   Object.assign(s,{x,y,z,yaw,phase:0,target:1,direction:1,pause:back?1:Infinity,state:'pause',travel:0,turnRate:0});
   person.rest=back?undefined:yaw;
   person.stop=back?stop:null;
   if(stop)stop.landing=null;
   person.landmark=place.landmark;
   person.paving=back?paving:apron;
   person.steps=null;
   person.gait=person.gaze=person.pitch=person.torsoTurn=person.animationDebt=0;
   person.engagement=person.attention=0;
   person.looking=false;
   break;
  }
 }
 return {line,travel,get greeting(){return turn;}};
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

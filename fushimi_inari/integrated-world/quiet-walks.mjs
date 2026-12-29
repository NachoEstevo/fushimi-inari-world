import {FIELD_WALK_ID, FIELD_WALK_TITLE, hasFieldObservation} from './field-notes.mjs';

// Walks are invitations over memories the journal already owns; they keep no
// separate counters or completion flags.
export const ZEN_QUIET_WALKS=Object.freeze([
 {id:'station',title:'First pause',finished:'A pause by the canal.',steps:[
  {text:'Meet Aki at the station.',done:s=>!!s.moments.aki},
  {text:'Pick up a drink for the walk.',done:s=>!!s.moments.drink},
  {text:'Photograph the canal and both banks.',done:s=>!!s.photoPrompts['canal-light']}
 ]},
 {id:'gates',title:'Torii rhythm',finished:'The space between the gates.',steps:[
  {text:'Photograph the gates at Senbon Torii.',done:s=>!!s.photoPrompts['gate-rhythm']},
  {text:'Make a sketch among the gates.',done:s=>!!s.sketches['sketch-gates']}
 ]},
 {id:'mountain',title:'Mountain day',finished:'A day on the mountain.',steps:[
  {text:'Photograph Kyoto from Yotsutsuji.',done:s=>!!s.photoPrompts['kyoto-view']},
  {text:'Pause for tea at Suehiro-ya.',done:s=>!!s.moments.tea},
  {text:'Return by train.',done:s=>{
   const returned=s.moments.return??0,visit=s.visit;
   return returned>Math.max(visit.startedAt,s.moments.tea??0,s.photoPrompts['kyoto-view']??0)&&visit.finishedAt>=returned;
  }}
 ]},
 {id:FIELD_WALK_ID,title:FIELD_WALK_TITLE,finished:'Your field note is in the journal.',steps:[
  {text:'Stop by the pond, or follow the stone steps to the landing.',done:s=>hasFieldObservation(s.moments)}
 ]}
]);

export function describeQuietWalks(state){
 return ZEN_QUIET_WALKS.map(({id,title,finished,steps})=>{
  const next=steps.find(step=>!step.done(state));
  return {id,title,finished,complete:!next,next:next?.text??null};
 });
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

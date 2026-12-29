import {createZenCat} from './zen-cat.mjs';
import {createZenTeaTable} from './zen-tea-table.mjs';
import {createZenPaperMoments} from './zen-paper-moments.mjs';
import {createZenStoryPeople} from './zen-story-people.mjs';
import {createZenFieldNotes} from './zen-field-notes.mjs';

// All construction happens before the viewer's preparation snapshot. Update
// uses a fixed list of owners; no scene traversal, requests or mesh creation.
export function createZenWorldMoments({scene,camera,assembly,shop,visitors,journey,audio,fieldNoteSites,fieldNotesBlocked,loadCatAsset,onAction=()=>{},onSeat=()=>{},onReturn=()=>{},document:doc=globalThis.document}){
 const existing=assembly.root.userData.zenWorldMoments;if(existing)return existing;
 let disposed=false;
 const tea=createZenTeaTable({assembly,shop,camera,audio,onAction,onSeat,document:doc});
 const cat=createZenCat({assembly,camera,journey,onAction,loadAsset:loadCatAsset});
 const paper=createZenPaperMoments({assembly,camera,journey,audio,onAction,document:doc});
 const people=createZenStoryPeople({assembly,camera,visitors,journey,audio,onAction,document:doc});
 const fieldNotes=createZenFieldNotes({assembly,camera,journey,sites:fieldNoteSites,onAction,isBlocked:fieldNotesBlocked});
 const owners=[tea,cat,paper,people,fieldNotes],interactionRoots=owners.flatMap(owner=>owner.interactionRoots);
 const stats={tea:tea.stats,cat:cat.stats,paper:paper.stats,people:people.stats,fieldNotes:fieldNotes.stats,interactionRoots:interactionRoots.length,extraLights:0,get loadedModels(){return people.stats.loadedModels+cat.stats.loadedModels;}};
 const style=doc?.createElement?.('link');if(style){style.rel='stylesheet';style.href=new URL('./zen-world-moments.css?v=encounters-1',import.meta.url).href;doc.head.append(style);}
 const runtime={interactionRoots,stats,ready:Promise.all([people.ready,cat.ready]),get active(){return paper.active||people.active;},setSeated:value=>tea.setSeated(value),performTeaAction:()=>tea.performTeaAction(),cancelFieldNote:fieldNotes.cancel,
  update(dt,time,state={}){if(disposed)return;for(const owner of owners)owner.update(dt,time,state);},
  dispose(){if(disposed)return;disposed=true;for(const owner of owners)owner.dispose();style?.remove();if(assembly.root.userData.zenWorldMoments===runtime)delete assembly.root.userData.zenWorldMoments;}
 };
 assembly.root.userData.zenWorldMoments=runtime;return runtime;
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

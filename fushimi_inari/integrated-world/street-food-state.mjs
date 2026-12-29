export const STREET_FOOD_MENUS=Object.freeze({
 senbei:Object.freeze([{id:'fox-senbei',name:'Fox senbei'}]),
 'soft-serve':Object.freeze([{id:'tofu',name:'Tofu soft serve'},{id:'matcha',name:'Matcha soft serve'}]),
 ina:Object.freeze([{id:'matcha',name:'Uji matcha soft serve'}]),
 grill:Object.freeze([{id:'dango',name:'Grilled dango'}]),
 yatai:Object.freeze([{id:'beef-skewer',name:'Grilled beef skewer'}])
});
export function createStreetFoodOrder(kind){
 const duration=1.1,menu=STREET_FOOD_MENUS[kind]??[];let phase='ready',item=null,elapsed=0,collected=0;
 return {menu,get phase(){return phase;},get item(){return item;},get elapsed(){return elapsed;},get progress(){return elapsed/duration;},get collected(){return collected;},
  order(id){const next=menu.find(value=>value.id===id);if(phase!=='ready'||!next)return false;item=next;elapsed=0;phase='preparing';return true;},
  update(dt,{paused=false}={}){if(paused||phase!=='preparing'||!Number.isFinite(dt)||dt<=0)return;elapsed=Math.min(duration,elapsed+Math.min(.1,dt));if(elapsed>=duration-1e-9){elapsed=duration;phase='served';}},
  collect(){if(phase!=='served')return null;const value=item;item=null;phase='ready';elapsed=0;collected++;return value;}
 };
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

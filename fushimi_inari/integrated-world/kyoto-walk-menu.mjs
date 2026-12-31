import {itineraries} from './kyoto-central.mjs';
import {paceSpeed} from './walking-motion.mjs?v=walk-feel-1';

// The route picker includes long approaches from Fushimi as well as
// independent local walks. It does not offer the diagnostic camera tour.
const areas={
 keihan:'From Keihan Fushimi-Inari',central:'Kyoto Station & Shichijō',west:'Tō-ji & Umekōji',
 gojo:'Downtown & Gion',higashiyama:'Higashiyama',sanjo:'Sanjō & Oike',
 okazaki:'Okazaki',nijo:'Nijō & Ōmiya',gyoen:'Kamo River & Demachi'
};

export function addCityWalks(select){
 const groups=new Map();
 for(const [id,label]of Object.entries(areas)){
  const group=document.createElement('optgroup');
  group.label=label;groups.set(id,group);
 }
 for(const [key,route]of Object.entries(itineraries)){
  const start=route.stops?route.districts?.[0]??route.area??'central':'keihan';
  groups.get(start).append(new Option(route.label,key));
 }
 select.querySelector('option[value="jr"]').before(...groups.values());
}

export function walkSummary(metres,name){
 const seconds=Math.ceil(metres/paceSpeed('slow','walk'));
 const walk=(seconds>=60?Math.floor(seconds/60)+' min ':'')+(seconds%60?seconds%60+' s':'');
 const distance=metres<1000?Math.round(metres)+' m':(metres/1000).toFixed(2)+' km';
 return name+' · '+distance+' · '+walk.trim()+' at slow pace';
}

export function cityDeparture(id,points){
 if(!Object.hasOwn(itineraries,id)||points.length<2)return;
 const route=itineraries[id];
 if(!route.stops)return {stop:'keihan_platform'};
 // Follow the first straight, even when the first edge is only a few cm.
 // Choose the orientation using the same coordinates as the trail guide.
 const [x,,z]=points[0];
 const target=points.find(([a,,b])=>Math.hypot(a-x,b-z)>=1.25)??points[1];
 return {id:'route_start',label:route.name,point:points[0],target};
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

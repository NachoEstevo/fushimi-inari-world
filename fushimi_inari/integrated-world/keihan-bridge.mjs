import {merchantDisplay} from './keihan-merchant-display.mjs';
import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {ribbon} from './keihan-merchant-crossing.mjs';
import {pico,honke,omiya} from './keihan-bridge-shops.mjs';
import {hto,bridgeRentals,bridgeRestroom} from './keihan-bridge-office.mjs';
import {bridgeHouse} from './keihan-bridge-houses.mjs';

// First and opposite survey vertices, count, body height and observed finish.
// MLIT CityGML measured heights include roof plant and parapets. The portal
// photograph sets the lower eaves and the raised enclosure at the crossing.
const parcels={
 'way/305213532':[-160.208,-92.584,-187.438,-98.662,16,5.84,'house','#d1ccbf'],
 'way/305218188':[-190.175,-98.718,-194.526,-102.458,4,5.37,'house','#bec1bb'],
 'way/305218196':[-162.032,-111.743,-193.915,-111.653,6,9.61,'house','#c5bcb3'],
 'way/305218198':[-193.915,-111.653,-185.742,-122.251,6,6.16,'house','#b7ae9e'],
 'way/305218193':[-183.616,-128.396,-197.592,-123.353,4,5.97,'house','#d2cfc9'],
 'way/776230251':[-267.396,-72.959,-253.594,-75.096,6,5.87,'house','#c8b99e'],
 'way/777222943':[-267.779,-83.478,-259.533,-74.963,4,9.19,'house','#908f8c'],
 'way/831207431':[-232.111,-59.901,-229.848,-55.894,4,5.97,'house','#525858'],
 'way/831207432':[-233.981,-55.593,-231.135,-50.906,4,5.97,'house','#d6cfbd'],
 'way/831207433':[-239.345,-56.472,-235.203,-56.55,12,5.96,'house','#b9b09e'],
 'way/831207434':[-244.773,-60.558,-243.149,-57.63,8,6.01,'house','#bfa58d'],
 'way/952687117':[-244.682,-122.173,-234.273,-122.496,5,6.28,'canal'],
 'way/952687118':[-236.49,-126.359,-244.682,-122.173,5,6.09,'canal'],
 'way/952687119':[-244.545,-131.346,-235.504,-126.392,5,6.14,'canal'],
 'way/952687120':[-244.682,-135.999,-234.711,-131.658,5,6.16,'canal'],
 'way/952687121':[-245.42,-142.055,-234.775,-137.468,4,5.76,'canal'],
 'way/952687122':[-245.238,-147.009,-236.179,-143.213,4,6.37,'canal'],
 'way/952687123':[-244.809,-151.595,-235.751,-148.723,4,6.13,'canal'],
 'way/952687124':[-245.539,-156.549,-235.45,-152.953,4,6.13,'canal'],
 'way/305213531':[-243.112,-102.225,-232.7,-110.6,13,9.23,'rentals','#d0c7b9'],
 'way/305213546':[-192.191,-78.914,-195.6,-68.4,4,9.54,'honke','#ebe2cd'],
 'way/305213547':[-245.129,-88.577,-238.7,-88.2,4,2.96,'wc','#b8b0a0'],
 'way/305213551':[-196.971,-94.165,-193.7,-93.5,5,5.92,'pico','#e7e1d7'],
 'way/305213557':[-186.216,-67.549,-192.2,-80.4,7,6.90,'omiya','#ded3be'],
 'way/305214832':[-182.074,-54.747,-194.9,-66.5,4,4.91,'south','#c1beb1'],
 'way/776238684':[-246.533,-75.096,-232.3,-71.5,6,9,'hto','#a4a5ac'],
 'way/1051323250':[-210.828,-77.668,-209.7,-76,4,2.51,'hut','#d8dcdd']
};

export function bridgeParcel(id,points){
 const record=parcels[id];
 if(!matchesStreetSurvey(points,record,true))return null;
 const [,,,,,height,kind,tint]=record;
 return {height,kind,tint};
}

function trackHut(d,w,i){
 d.panel(0,1.143,.068,w,2.703,'board','#d7d9da');
 d.block(0,2.42,.11,w+.11,.127,.218,'#9b9990','paper','rail');
 d.block(0,-.093,.086,w,.289,.119,'#85867c','tile','rail');
 for(const x of [-1,1])d.block(x*(w/2-.032),1.19,.104,.048,2.46,.093,'#c8cccd','paper','post');
 if(i===1)ribbon(d,0,1.379,w-.228,.951,2,true);
 if(i===3){
  // The canal-facing return stays inside the cabinet footprint.
  d.panel(0,1.83,.072,.802,.479,'paper','#484944');
  d.panel(0,1.83,.078,.747,.427,'shutter','#8b948e');
  d.panel(0,2.07,.082,.834,.041,'paper','#d5d5ca');
 }
 if(i===0){
  d.block(0,1.107,.106,w-.201,2.17,.056,'#b7b9b7','linen','post');
  d.block(.306,1.089,.156,.051,.152,.053,'#5b6069');
 }
}

export function bridgeFacade(s,edge,mid,normal,w,emitters,terraceReturn=false){
 const kind=s.bridgeFinish;
 if(!kind)return null;
 // These two source rings run in the opposite direction.
 const n=kind==='omiya'||s.id==='way/305218198'?normal.map(v=>-v):normal;
 const d=merchantDisplay(mid,n,s.floor);
 const front=s.frontages.some(f=>f.edge===edge&&f.merchant?.kind===kind);
 if(front&&(kind==='pico'||kind==='omiya'))emitters.push([mid[0]+n[0]*.63,s.floor+2.157,mid[1]+n[1]*.63]);
 if(kind==='pico'&&(front||edge===4))pico(d,w,s.height,!front);
 else if(kind==='honke'&&(front||edge===2))honke(d,w,s.height,!front);
 else if(kind==='omiya'&&front)omiya(d,w);
 else if(kind==='hto'&&edge<4)hto(d,w,s.height,edge);
 else if(kind==='rentals'&&[7,9,10].includes(edge))bridgeRentals(d,w,edge);
 else if(kind==='wc')bridgeRestroom(d,w,edge);
 else if(kind==='hut')trackHut(d,w,edge);
 else if(terraceReturn){
  if(edge===6)bridgeHouse(d,s,5,w);
 }else bridgeHouse(d,s,edge,w);
 return d.finish();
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

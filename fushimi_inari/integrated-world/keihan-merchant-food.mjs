import {dangoCounter} from './keihan-grill-counter.mjs';
import {teaCurtain} from './keihan-merchant-print.mjs';
import {dessertCounter} from './keihan-dessert-counter.mjs';
import {boxedStock,lacquerTray} from './keihan-merchant-display.mjs';

const cream='#ffe7bc',ink='#3b2c27',cedar='#a26538',red='#b2392f',tea='#658056';

// The bar overlaps the top of the cloth. Seat both hangers against
// the actual lower face of the counter roof, behind the fascia.
function hangingBar(d,width,y,z,ceiling){
 const height=ceiling-y;
 d.block(0,y+.007,z,width+.117,.032,.034,cedar,'board');
 for(const side of [-1,1]){
  const x=side*(width/2+.023);
  d.block(x,y+height/2,z,.016,height,.018,ink,'paper','post');
  d.block(x,y+.008,z,.026,.044,.046,'#c19754','paper');
 }
}

// Each row has one broad serving counter plus a narrow bay beside the
// separately interactive drink machine. Keep fittings on the case axis.
export function serviceCounter(d,bw,caseX,caseW,green,wide){
 const food=green?(wide?'sushi':'matcha'):(wide?'cake':'takeout');
 const base=.928,stock=green?[cream,'#889563',tea,cream]:['#edb290','#ad5550',cream,'#d4a554'];
 d.panel(0,1.38,-1.286,bw-.11,2.45,wide?'lattice':'board',green?'#dfa467':'#bb8355');
 d.block(0,2.585,-.661,bw,.08,1.28,ink,'wall','rail');
 for(const s of [-1,1])d.block(s*(bw/2-.083),1.28,-.637,.102,2.543,1.27,green?ink:cedar,'wall','post');
 d.block(caseX,.449,-.208,caseW,.836,.039,green?red:'#d9b17d',green?'linen':'wall');
 d.panel(caseX,.51,-.184,1.01,.357,food);
 if(wide){
  for(let j=0;j<2;j++){
   const z=-.396-j*.314;
   if(j)d.block(caseX,base+.078,z,caseW-.09,.156,.29,cedar,'board');
   if(green){
    lacquerTray(d,caseX-.56,base+.156*j,z,.98,4,j?cream:ink,j?'#e69444':'#e7d4a4');
    lacquerTray(d,caseX+.56,base+.156*j,z,.98,4,red,j?'#dfd4b2':'#85aa4f','riceBowl');
   }else boxedStock(d,caseX,base+.05+.156*j,z,caseW-.26,9,stock,j?'floral':null);
  }
  hangingBar(d,bw-.35,2.423,-.39,2.545);
  d.noren(0,2.423,-.39,bw-.35,.462,5,green?'#ede0be':'#914752');
  for(let j=0;j<2;j++)boxedStock(d,0,1.56+j*.37,-1.075,bw-.37,9,stock,green?'teaWrap':null);
 }else{
  d.block(caseX+.27,base+.24,-.66,.54,.48,.35,'#b9b7a9','board');
  d.panel(caseX+.27,1.22,-.48,.43,.185,food);
  d.block(caseX+.27,1.10,-.44,.34,.051,.154,ink);
  lacquerTray(d,caseX-.28,base,-.392,.79,3,cream,green?tea:ink,'teaFoam');
  d.block(caseX-.48,1.782,-1.15,.35,.928,.146,cedar);
  d.panel(caseX-.48,1.782,-1.073,.297,.875,green?'teaBag':'teahouse');
  boxedStock(d,caseX+.26,1.637,-1.07,.94,4,stock,green?'teaWrap':null);
 }
}

export function foodFront(d,w,kind){
 d.block(0,2.606,-.738,w-.24,.066,1.27,ink,'wall','rail');
 if(kind==='senbei'){
  d.blade(w/2-.35,4.29,'sweetSide',1.66,.46);
  d.panel(0,4.756,.027,1.767,1.063,'window');
  for(const x of [-.88,0,.88])d.block(x,4.756,.05,.06,1.114,.082,ink,'board','post');
  for(const y of [4.215,5.29])d.block(0,y,.044,1.87,.074,.082,ink,'board','rail');
  for(const x of [-w/2+.35,w/2-.35]){
   d.panel(x,1.98,-.01,.193,.386,x<0?'fox':'sweetSide');
   d.panel(x*.738,.43,-.08,1.3,.56,'board','#875433');
  }
 }else if(kind==='soft-serve'){
  dessertCounter(d,w);
  d.blade(w/2-.2,4.53,'soy',1.37,.47);
  for(const x of [-w*.286,w*.286])d.panel(x,4.64,.027,1.434,.912,'screen','#86634a');
  hangingBar(d,1.391,2.237,-.818,2.573);
  d.noren(0,2.237,-.818,1.391,.326,teaCurtain.length,'#fffbe9',teaCurtain);
 }else{
  dangoCounter(d,w);
  d.blade(w/2-.174,4.16,'dango',1.507,.405);
  d.panel(0,4.43,-.01,1.49,1.17,'window');
  d.panel(0,1.423,-1.34,w-.33,2.11,'tile','#947156');
  d.block(0,1.857,-1.139,w-.62,.095,.418,ink,'board');
  d.block(0,2.099,-1.146,1.657,.392,.358,'#a3a395','shutter');
  d.block(0,2.438,-1.158,.41,.367,.31,'#8f8e84');
  for(const u of [-.805,0,.805]){
   d.block(u,2.484,.121,.017,.51,.018,ink,'paper','post');
  }
 }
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

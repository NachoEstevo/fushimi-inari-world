import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';

// Three occupied storeys in OSM and PLATEAU. The 2024 photograph facing
// south shows a brown tiled wall, dark end balconies and a lighter setback.
// Retain the measured height including the small enclosure on the roof.
const steel='#4a4846',tile='#a79379',cream='#dfd9ce';

function balcony(d,x,y){
 d.block(x,y-.922,.337,2.768,.193,.697,'#7b746b','board');
 d.block(x,y-.511,.623,2.729,.783,.118,steel,'paper','post');
 for(const side of [-1,1]){
  d.panel(x+side*.662,y-.521,.692,1.244,.666,'glass','#cbcdcb');
  d.block(x+side*1.332,y-.524,.329,.059,.824,.618,steel,'paper','post');
 }
 d.block(x,y-.089,.636,2.799,.067,.164,steel,'paper','rail');
 d.block(x-.879,y-.551,.424,.811,.574,.387,cream);
 d.panel(x-.879,y-.551,.619,.683,.472,'blinds');
}

function rooftop(d,y,h){
 const x=5.324,z=-5.588,r=3.03,b=2.162;
 d.block(x,(y+h)/2,z,r*2,h-y,b*2,cream,'tile');
 d.quad([x+r,y,z-b],[x-r,y,z-b],[x-r,h,z-b],[x+r,h,z-b],cream,'tile');
 d.quad([x-r,h,z+b],[x+r,h,z+b],[x+r,h,z-b],[x-r,h,z-b],steel);
 d.block(x,h-.061,z,r*2+.105,.122,b*2+.117,steel,'board');
 d.panel(x-.984,h-1.379,z+b+.009,2.846,1.034,'blinds');
}

export function stationApartment(d,w,h,eave,i){
 const side=i===6,half=w/2,s=eave/3;
 d.panel(0,eave/2,.068,w+.011,eave-.07,'linen',side?'#bfb2a2':tile);
 d.panel(0,.053,.085,w,.951,'board','#77746d');
 d.block(0,eave-.219,.193,w+.037,.242,.412,cream,'board');
 for(const y of [s,s*2])d.block(0,y,.119,w,.102,.204,'#856f5f','board','rail');
 if(side){
  // The lower projecting volume and upper side lights sit on the oblique
  // cadastral edge, leaving the entrance recesses exclusive to the shops.
  d.block(0,2.01,.281,w-.406,4.496,.482,'#89745d','slats');
  d.block(0,4.239,.354,w-.214,.244,.753,cream,'board');
  d.panel(-.607,2.569,.53,3.45,.814,'blinds','#ddd6cd');
  d.block(-.607,2.082,.561,3.66,.118,.221,steel,'board','rail');
  for(const y of [1.598*s,2.581*s])ribbon(d,-.427,y,w*.561,1.361,3,true);
  return;
 }
 rooftop(d,eave,h);
 for(let j=0;j<3;j++){
  const y=(j+.492)*s;
  for(let k=0;k<5;k++){
   if(!j&&k===1)continue;
   const x=half-2.738-k*5.722;
   ribbon(d,x,y,k===0?2.102:2.637,k===0&&j?2.271:1.618,2,k%2===1||!j);
   if(j&&k%2===0)balcony(d,x,y-(k===0?.29:0));
   if(k!==0&&k!==2)continue;
   d.block(x-2.112,y+.653,.112,.444,.338,.176,steel,'board');
   d.panel(x-2.112,y+.659,.208,.382,.269,'blinds');
  }
 }
 d.block(half-7.21,1.285,.222,4.761,2.871,.308,'#715442','board');
 d.panel(half-7.21,1.286,.386,4.721,2.568,'slats','#74563f');
 d.block(half-7.21,2.676,.302,4.873,.166,.611,steel,'board','rail');
 serviceRun(d,half-.218,eave-.268);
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

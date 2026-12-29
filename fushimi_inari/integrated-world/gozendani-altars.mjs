import {valleyCurtain} from './valley-textiles.mjs';
import {turnedBands} from './peak-worship.mjs';

const wood=0x73503d,edge=0xb18a65,shade=0x49352c,dark=0x342923;
const stone=0xaaa595,gray=0x68675a,red=0xbd3524,brass=0xddb477,paper=0xeee8d5;

// The photographs show two low timber fronts with raised stone bases.
// Only Okumura has a large gilded nameboard and a pair of coloured ties.
// https://www.zero-position.com/entry/2021/01/29/180000
export function sideAltar(group,panels,atlas,oku){
 const {face,box}=panels;
 box(0,-.232,0,2.261,.787,1.524,gray);
 box(0,.18,0,2.321,.133,1.591,stone);
 box(0,-.202,.858,1.917,.915,.398,gray);
 box(0,-.327,1.146,1.848,.695,.321,stone);
 box(0,-.488,1.445,1.81,.676,.321,gray);
 box(0,.396,.148,1.404,.328,.744,gray);
 box(0,.449,.239,1.458,.121,.781,stone);
 box(0,.788,.419,.599,.456,.33,red);
 box(0,.787,.592,.074,.074,.021,brass);
 box(0,1.098,-.016,1.576,.746,.477,dark);
 box(0,1.191,.237,1.462,.186,.035,0x241f1d);
 box(0,1.312,.263,1.443,.039,.033,edge);
 box(0,1.624,-.639,1.88,1.351,.146,gray);
 box(0,.593,-.642,1.981,.969,.205,stone);
 for(const s of [-1,1]){
  box(1.021*s,1.475,.589,.16,2.455,.157,wood);
  box(1.021*s,.319,.589,.199,.181,.198,gray);
  box(1.021*s,2.539,.589,.331,.183,.308,edge);
  box(1.021*s,1.497,-.66,.151,2.46,.157,wood);
  box(1.026*s,2.595,-.06,.124,.133,1.773,shade);
  box(.679*s,.713,.191,.105,.477,.297,stone);
  box(.669*s,.979,.204,.19,.105,.326,edge);
  const p=(i,y,z)=>[i*s,y,z];
  face([p(0,2.543,.931),p(1.394,2.543,.931),p(0,3.213,.931)],shade);
  face([p(0,3.298,-1.209),p(1.438,2.629,-1.209),p(1.438,2.629,1.147),p(0,3.298,1.147)],0x4f5350);
  face([p(0,3.155,-1.209),p(1.438,2.486,-1.209),p(1.438,2.486,1.147),p(0,3.155,1.147)],wood);
  for(const v of [-1.209,1.147]){
   face([p(0,3.3,v),p(1.438,2.633,v),p(1.438,2.477,v),p(0,3.144,v)],edge);
   face([p(0,3.304,v+.004),p(1.44,2.636,v+.004),p(1.44,2.587,v+.004),p(0,3.255,v+.004)],0x46514b);
  }
  box(s*1.438,2.559,-.031,.079,.174,2.371,shade);
  for(let j=0;j<5;j++)box(s*(.32+j*.216),2.985-.101*j,1.054,.088,.106,.19,edge);
  // Black bronze pendants flank the maku.
  turnedBands(face,s*.947,.914,[[2.102,.074,dark],[2.156,.117,0xe5c79e],[2.338,.097,dark],[2.341,.151,dark],[2.444,.022,wood],[2.556,.015]],6);
  if(oku||s<0){
   for(let i=0;i<5;i++){
    const x=s*.932+(i-2)*.027;
    face([[x-.017,1.91,.717],[x+.015,1.91,.717],[x+.037,.72,.792],[x-.016,.72,.792]],
     [red,paper,brass,0x875d7d,0x56825f][i]);
   }
  }
  // Gilded side lobes on the nameboard and a pair of paper notices.
  for(const y of [2.872,2.638,2.339]){
   face([p(.159,y+.072,.997),p(.208,y+.026,.997),p(.191,y-.079,.997),p(.167,y-.091,.997)],brass);
  }
  box(.683*s,2.401,.817,.141,.251,.055,0xd6bc91);
  // Votive torii behind the prayer front.
  const x=s*.383;
  for(const k of [-1,1])box(x+k*.12,1.53,-.124,.035,.352,.04,red);
  box(x,1.638,-.124,.336,.036,.049,red);
  box(x,1.706,-.124,.428,.051,.065,dark);
  const shide=(i,j)=>[s*(.379+(i%2)*.052+j*.042),2.183-.087*i,.921];
  for(let k=0;k<4;k++)face([shide(k,-1),shide(k,1),shide(k+1,1),shide(k+1,-1)],paper);
 }
 box(0,3.309,-.031,.152,.124,2.423,dark);
 box(0,2.469,.681,2.598,.143,.245,wood);
 box(0,2.248,.793,2.357,.084,.179,edge);
 box(0,2.597,.939,.372,.738,.137,brass);
 box(0,2.593,1.015,.307,.647,.038,shade);
 return atlas?valleyCurtain(group,atlas,oku?3:1,{width:1.998,top:2.255,height:.68,z:.835,pull:.23,plaque:[.267,.601,2.598,1.04]}):0;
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

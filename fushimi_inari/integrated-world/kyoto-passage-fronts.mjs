import {axisAt,branchZ} from './kyoto-passage.mjs';
import {ekibenStall} from './kyoto-shop-stalls.mjs';
import {ekibenShop,teaShop,touristDesk} from './kyoto-passage-cases.mjs';
import {concourseY} from './kyoto-station-stairs.mjs';
import {lightBox} from './kyoto-deck-stairs.mjs';

const silver='#bfc4be',dark='#223037',steel='#637175',white='#fff5d5';

// The fare gates are on the edge of the free passage. Only the paid side
// is recessed. Hardware stays behind the walking line on both sides.
function bay(p,side,z,offset){
 const x=axisAt(z)+side*offset,yaw=-side*Math.PI/2;
 const at=(u,h,d)=>[x-side*d,concourseY+h,z+side*u];
 const box=(u,h,d,a,b,c,t)=>p.box(...at(u,h,d),a,b,c,t,yaw);
 const panel=(u,h,d,a,b,id,t)=>p.panel(...at(u,h,d),a,b,id,t,yaw);
 function casing(w,base=dark){
  box(0,1.96,-2.04,w,3.91,.2,base);
  box(0,-.038,-.81,w,.073,2.21,'#b9b7aa');
  box(0,3.863,-.81,w,.399,2.37,steel);
  box(0,3.61,-1,w*.91,.072,.45,white);
  for(const s of [-1,1]){
   box(s*(w*.5-.08),1.87,-.85,.19,3.74,2.21,steel);
   box(s*(w*.5-.16),1.87,.34,.064,3.74,.09,silver);
  }
 }
 const quad=(a,b,c,d,tint,key='paper')=>p.quad(at(...a),at(...b),at(...c),at(...d),tint,key);
 return {at,yaw,box,panel,quad,casing};
}

function gates(p,side,z,id,tint){
 const {at,yaw,box,panel,casing}=bay(p,side,z,6.6);
 casing(11.64);
 lightBox(p,...at(0,3.18,.35),4.46,id,yaw);
 box(0,2.58,.17,11.82,.104,.55,tint);
 for(const s of [-1,1]){
  panel(4.12*s,3.12,.29,3.16,1.06,id==='westGate'?'board':id+'Board');
  box(s*5.27,1.29,.06,.65,2.47,.68,silver);
  panel(s*5.27,1.64,.41,.58,.83,s>0?'inari':'spring');
 }
 for(let j=0;j<8;j++){
  const u=(j-3.5)*1.27,open=j===1||j===2||j===5||j===6;
  const light=open?'#64df9a':'#e95446';
  box(u,.496,-.51,.43,.98,1.72,'#939e9e');
  box(u,.085,-.51,.44,.17,1.74,dark);
  box(u,1,-.51,.45,.11,1.75,dark);
  box(u,.72,.367,.37,.145,.035,tint);
  box(u,1.075,.077,.226,.049,.274,'#247299');
  panel(u,.39,.38,.28,.23,'paper',dark);
  panel(u,.4,.397,.17,open?.118:.06,'lamp',light);
  if(!open&&j<7)box(u+.613,.6,-.77,.91,.42,.06,'#ce6f49');
  panel(u,1.31,-1.91,1.21,2.46,'glass','#84908e');
 }
}

function ticketBank(p,side,z){
 const {at,yaw,box,panel,casing}=bay(p,side,z,6.62);
 casing(6.53,'#404c49');
 lightBox(p,...at(0,3.16,.12),3.77,'tickets',yaw);
 for(let j=0;j<4;j++){
  const u=(j-1.5)*1.28;
  box(u,1.15,-.59,1.23,2.3,.97,'#c8cdc3');
  box(u,1.36,-.005,.96,.78,.22,dark);
  panel(u,1.38,.119,.87,.586,'machine');
  box(u,.92,.012,1.12,.12,.41,steel);
  panel(u,.68,-.085,.37,.09,'paper',dark);
  panel(u,2.02,-.08,1.22,.27,'paper','#287563');
  panel(u,2.24,-.08,1.17,.042,'lamp','#d3ffc1');
 }
}

// Shallow banks stay inside the shadow of the wall and beyond the
// maximum reach of a pedestrian, even at the bend in the passage.
function lockers(p,side,z,edge,n){
 const {box,panel}=bay(p,side,z,edge);
 const w=n*.393+.515;
 box(0,1.026,0,w,2.076,.341,steel);
 for(let i=0;i<n;i++){
  const u=(i-(n-1)/2)*.393+(i>=n/2?.201:-.201);
  for(let j=0;j<3;j++){
   panel(u,.421+.642*j,.178,.387,.634,'lockerDoor',j===2?'#ddeee9':'#fff');
  }
 }
 panel(0,1.249,.182,.356,.693,'paper',dark);
 panel(0,1.342,.193,.308,.222,'machine');
 panel(0,1.117,.198,.206,.045,'lamp','#bfe5eb');
 box(0,2.115,.039,w+.068,.088,.443,silver);
 panel(0,2.012,.183,w,.027,'lamp',white);
 box(0,2.393,-.019,1.884,.522,.191,dark);
 panel(0,2.393,.089,1.823,.453,'lockerHead');
}

function railGuide(p,side,z,edge){
 const {box,panel}=bay(p,side,z,edge);
 box(0,1.682,0,2.294,1.579,.157,dark);
 panel(0,1.679,.083,2.218,1.493,'railMap');
 panel(0,2.444,.088,2.211,.022,'lamp',white);
}

export function passageFronts(p){
 // West Gate opens east, Kintetsu opens west, and the Shinkansen
 // entrance is across the public walk. The shop fit-outs are illustrative.
 gates(p,1,-2068.4,'westGate','#3a83ad');
 gates(p,-1,-1950.3,'kintetsu','#944548');
 gates(p,1,-1942.3,'bullet','#db7e3c');
 ticketBank(p,-1,-2068.7);ticketBank(p,1,-1954.3);
 ekibenShop(p,bay(p,-1,ekibenStall.point[2],6.62));
 teaShop(p,bay(p,1,-1921.9,6.62),true);
 teaShop(p,bay(p,-1,-2115.9,5.65),false);
 touristDesk(p,bay(p,-1,branchZ-.52,5.61));
 lockers(p,1,-2107.97,5.233,10);
 lockers(p,-1,-1915.67,6.278,12);
 railGuide(p,1,-2093.74,5.204);
 railGuide(p,-1,-1964.61,6.322);
 railGuide(p,1,-1934.58,6.316);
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

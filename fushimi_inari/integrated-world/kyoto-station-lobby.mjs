import {carryOn,flowers} from './kyoto-station-fittings.mjs';

const floor=30.11,iron='#36454b',bronze='#98724b',silver='#b8b9b4';
const gold='#ffce5a';

// Continue the Karasuma strip from the porte-cochère to the stairs and
// the directory. Warning tiles are inset at the turn and stair foot.
function guide(p){
 function mat(x,z,w,d,y,t,key='paper'){
  const a=w/2,b=d/2;
  p.quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],t,key,1);
 }
 const x=-1255.64;
 function branch(end,z){
  const u=(end+x)/2,w=x-end;
  mat(u,z,w,.429,30.159,'#dba43c');
  for(let j=-1.5;j<2;j++)mat(u,z+j*.102,w,.046,30.173,gold);
  for(const at of [x,end])mat(at,z,.575,.574,30.193,'#fff8e6','tactile');
 }
 branch(-1278.41,-2096);
 branch(-1263.76,-2107.6);
 for(let j=-1.5;j<2;j++)for(const [v,w]of [[-2113.96,-2107.93],[-2107.27,-2096.32],[-2095.69,-2088.66]]){
  mat(x+j*.104,(v+w)/2,.045,w-v,30.189,gold);
 }
 for(const u of [-6,-3,0,3])for(let j=0;j<6;j++){
  mat(-1278.523,-2096+u+j*.493+.245,.452,.468,30.202,'#fff7de','tactile');
 }
}

function cabinet(p,block){
 const x=-1263.76,z=-2105.84;
 const at=(u,h,d)=>[x+u,floor+h,z+d];
 const box=(u,h,d,w,b,l,t)=>p.box(...at(u,h,d),w,b,l,t);
 // No graphics through the reverse face. The same map can be read by
 // someone leaving the gates or arriving from the bus terminal.
 box(0,1.324,0,5.06,2.608,.327,iron);
 box(0,.16,0,5.198,.237,.79,'#777673');
 box(0,2.68,0,5.232,.156,.727,silver);
 box(0,2.81,0,5.085,.099,.514,iron);
 for(const s of [-1,1]){
  const sign=(u,h,d,w,b,key,t='#fff')=>p.panel(...at(s*u,h,s*d),w,b,key,t,s>0?0:Math.PI);
  sign(-1.613,1.431,.171,1.404,2.003,'directory');
  sign(.781,1.942,.171,2.984,s>0?.631:.748,s>0?'station':'entrance');
  sign(.781,1.328,.172,3.024,.361,'departures');
  sign(0,2.576,.189,4.891,.044,'lamp');
  sign(.798,.641,.168,3.145,.641,'shutter','#b9c6be');
  for(const u of [-2.413,-.811,2.414])box(s*u,1.42,s*.196,.061,2.218,.073,silver);
  // Sloping brochure trays with bilingual guide covers.
  for(let i=0;i<9;i++){
   const u=(i-4)*.337+.785;
   const a=(du,h,v)=>at(s*(u+du),h,s*v);
   const left=a(-.148,.72,.242),right=a(.148,.72,.242);
   p.quad(left,right,a(.148,1.126,.186),a(-.148,1.126,.186),'#fff','directory');
   sign(u,.814,.259,.287,.041,'paper',['#396c71','#e88a3a','#b45c58'][i%3]);
  }
  box(.784*s,.704,.271*s,3.089,.114,.198,bronze);
  box(.784*s,.771,.334*s,3.12,.026,.073,silver);
  box(0,.374,.213*s,4.936,.04,.028,bronze);
 }
 for(const side of [-1,1]){
  const u=side*3.551;
  flowers(p,x+u,floor,z,1.81,side+1);
 }
 block(x,z,9.047,.849);
}

function tickets(p,block){
 for(let k=0;k<4;k++){
  const x=-1221.05+2.1*k;
  p.box(x,floor+.956,-2093.114,1.736,.149,.422,silver);
  p.box(x+.348,floor+1.111,-2093.118,.393,.136,.285,iron);
  p.box(x-.512,floor+1.057,-2093.118,.196,.041,.182,'#2771ab');
  p.panel(x,floor+.724,-2092.877,.651,.136,'paper',iron,Math.PI);
  p.panel(x,floor+.762,-2092.889,.571,.042,'lamp','#a3dfb6',Math.PI);
 }
 // A waiting spot between the walking lines to the gates and clock.
 const x=-1233.794,z=-2105.79;
 p.box(x,floor+.223,z,3.362,.409,.367,'#807f75');
 for(let j=0;j<4;j++)p.box(x,floor+.449,z+(j-1.5)*.166,3.6,.078,.147,j%2?bronze:'#ae875b');
 for(const u of [-1.45,0,1.45]){
  p.box(x+u,floor+.548,z,.043,.339,.06,iron);
  p.box(x+u,floor+.724,z,.061,.051,.44,silver);
 }
 flowers(p,x-2.59,floor,z,1.376,3);
 carryOn(p,x+2.101,floor,z,'#865544',-1);
 block(x-.476,z,5.642,.797);
}

export function stationLobby(p,block){
 guide(p);
 cabinet(p,block);
 tickets(p,block);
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

import {shopFrame,vessel} from './kyoto-shop-wares.mjs';

const cedar='#673828',dark='#361f18',red='#932718',cream='#e6dbbf',roof='#525657';
const lamp='#ffe2a2',brass='#c58f45',bracket='#6b3420';

function smallLantern(f,u,v,h,wide=false){
 const tint=wide?'#fff4d7':'#fc9852';
 f.shaft([u,h+1.031,v],[u,h+.593,v],.017,dark,4);
 vessel(f,u,h,v,[[.005,.116],[.051,.129,dark],[.157,.201,'#d6b693','lamp'],
  [.513,.201,tint,'lamp'],[.612,.129,'#e8c89b','lamp'],[.65,.115,dark]],dark,8);
 f.panel(u,h+.329,v+.195,.24,.24,wide?'crest':'badge');
}

// The west wall turns inward at the back of the neighbouring PLATEAU
// house. Follow that bend in two pieces instead of covering the altar.
function precinct(f,full){
 const {p,pt,face,box,panel,shelf,shaft}=f;
 const center=-.774;
 face(center,1.71,-9.594,3.229,4.191,dark);
 panel(center,1.345,-9.519,2.957,2.687,'lattice');
 for(const side of [-1,1]){
  const bends=side===1?[[2.063,-.51],[1.62,-3.291],[.68,-4.365],[.68,-8.648]]:
   [[-2.089,-.51],[-2.174,-4.419],[-2.092,-8.648]];
  for(let j=1;j<bends.length;j++){
   const [x,z]=bends[j-1],[u,v]=bends[j];
   const strip=(a,b,c)=>p.quad(pt(x,a,z),pt(u,a,v),pt(u,b,v),pt(x,b,z),c,'room',.74,1);
   strip(.003,1.053,dark);strip(1.053,3.167,cream);strip(3.167,3.301,cedar);
   if(full)for(const k of [0,.5])box(x+(u-x)*k-side*.035,1.624,z+(v-z)*k,.082,3.339,.085,cedar);
  }
  const u=center+side*1.28;
  box(u,1.426,-8.74,.18,3.046,.208,red);
  box(u,2.091,-8.74,.273,.093,.286,brass);
  if(full)smallLantern(f,center+side*.962,-8.209,1.138,false);
 }
 box(center,2.327,-8.818,3.401,.303,1.697,cedar);
 box(center,2.579,-8.818,3.64,.163,1.944,roof);
 panel(center,2.309,-7.943,.786,.245,'tablet');
 box(center,.481,-7.636,1.738,.692,.907,cedar);
 panel(center,.513,-7.169,.338,.338,'crest');
 if(full){
  for(let i=-3;i<=3;i++)box(center+i*.237,.855,-7.635,.07,.105,.863,dark);
  shaft([center,2.169,-8.076],[center,1.036,-8.076],.056,cream,6);
  shelf(center,2.128,-8.086,2.479,.221,lamp,'lamp');
  for(let i=0;i<4;i++)box(center,.071-i*.015,-6.854+i*.437,2.531,.128,.408,'#817f79');
 }
}

function templeBoard(p,ground,full){
 const x=53.764,z=-4072.399,f=shopFrame(p,{x,z,a:3.08146},ground(x,z)+.134);
 const {face,panel,shelf}=f;
 face(0,1.693,.103,2.835,3.513,dark);
 panel(0,1.179,.139,2.653,2.398,'lattice');
 face(0,1.633,.185,2.383,1.616,cedar);
 face(0,1.637,.226,2.199,1.448,'#a78761','room');
 panel(0,2.731,.217,1.386,.42,'tablet');
 if(!full)return;
 for(let i=-2;i<=2;i++){
  const u=.411*i;
  face(u,1.656,.247,.369,1.13,cream,'room');
  for(let j=0;j<6;j++)face(u+.047*(j-2),1.749,.253,.013,.439+(i+j)%3*.064,'#6e5240');
  face(u+.085,1.241,.256,.078,.087,red,'room');
 }
 shelf(0,2.44,.224,2.548,.372,roof);
 shelf(0,2.417,.365,1.754,.067,lamp,'lamp');
}

// Me-yami Jizō, Chūgen-ji, tucked in a five-metre opening between lots.
// https://www.gion.or.jp/around/目疾地蔵（仲源寺）
// The street is walkable, the short forecourt behind the gate is scenery.
export function jizoGate(p,ground,full){
 templeBoard(p,ground,full);
 const x=57.83,z=-4072.41,a=Math.PI-.022,y=ground(x,z)+.135;
 const f=shopFrame(p,{x,z,a},y);
 const {pt,box,panel,shelf,shaft}=f;
 shelf(0,.031,-4.21,5.669,10.4,'#e1d9c9','floor');
 precinct(f,full);
 for(const k of [-1,1]){
  box(k*1.771,1.39,-.121,.28,3.154,.42,cedar);
  box(k*1.771,.184,-.121,.416,.48,.568,'#787568');
  box(k*1.771,2.528,-.121,.452,.189,.58,red);
  box(k*2.17,1.24,-.207,.579,2.658,.207,dark);
  panel(k*2.17,1.274,-.089,.455,1.975,'jizo');
  if(!full)continue;
  smallLantern(f,k*1.297,-.287,1.617,true);
  box(k*1.549,.34,-2.275,.47,.691,.368,'#766454');
  vessel(f,k*1.549,.677,-2.28,[[.003,.138],[.15,.192,'#769176'],[.217,.191,brass]],dark,6);
  for(let i=-1;i<=1;i++){
   const top=[k*1.549+i*.122,1.271+Math.sin(i*3.91)*.122,-2.313];
   shaft([k*1.549,.857,-2.28],top,.015,'#517240',4);
   vessel(f,...top,[[.002,.056],[.067,.081,i?'#c45a4c':'#ecce96'],[.089,.032,'#f1bf94']],lamp,5);
  }
 }
 box(0,2.655,-.137,5.016,.232,.521,cedar);
 box(0,2.895,-.116,5.312,.191,.623,dark);
 box(0,2.766,.194,1.248,.315,.046,dark);
 panel(0,2.776,.228,1.146,.339,'tablet');
 for(const k of [-1,1]){
  const b=k*.81;
  p.quad(pt(-2.681,2.976,b),pt(2.681,2.976,b),pt(2.681,3.355,0),pt(-2.681,3.355,0),roof);
  box(0,2.971,b,5.411,.1,.107,'#383837');
  if(full)for(let i=-10;i<=10;i++)shaft([i*.251,2.982,b],[i*.251,3.39,0],.049,'#686968',4);
 }
 box(0,3.351,0,5.289,.113,.137,'#414449');
 if(full){
  for(let i=-2;i<=2;i++){
   shaft([i*.339,2.559,-.139],[i*.339,2.467,-.139],.022,brass,4);
   for(let j=0;j<3;j++){
    const left=i*.339-(j%2)*.048,h=2.472-j*.083;
    p.quad(pt(left,h,-.139),pt(left+.061,h,-.139),pt(left+.009,h-.094,-.143),pt(left-.056,h-.094,-.143),cream,'room');
   }
  }
 }
}

// Exit numbers and locations from the station diagram and mapped entrances
// 1456794880 / 1456794885. No excavated stair or underground collision.
// https://www.keihan.co.jp/traffic/station/assets/pdf/info/station-162.pdf
export function keihanSigns(p,ground,full){
 for(const [x,z,n,a,d]of [[-28.845,-4072.022,6,Math.PI,1.326],[-23.965,-4095.956,7,0,2.182]]){
  const f=shopFrame(p,{x,z,a},ground(x,z)+.095);
  const {face,panel,box,jamb,shelf,shaft,pt}=f;
  const frame='#41443b',line='#396457',metal='#c3c7ba';
  face(0,1.172,-d,3.067,2.481,'#403a31','room',.36,.682);
  panel(0,2.53,.148,3.039,.831,'k'+n);
  box(0,2.531,.057,3.209,.931,.134,frame);
  for(const s of [-1,1]){
   const u=s*1.478;
   box(u,1.101,0,.131,2.332,.153,frame);
   jamb(u,1.09,-d*.5,2.283,d,'#bfbcb0');
   box(u,.447,-d*.5,.219,.982,d,line);
   if(full){
    shaft([u*.911,.937,0],[u*.911,.208,-d*.89],.043,metal,6);
    for(let j=0;j<6;j++)jamb(u*.987,1.116+j*.154,-d*.5,.011,d,'#7e7a6c');
   }
  }
  shelf(0,2.913,-d*.418,3.138,d+.207,frame);
  shelf(0,2.103,-d*.484,3.087,d+.032,bracket);
  shelf(0,2.071,-.159,2.493,.126,'#f5f4da','lamp');
  if(!full)continue;
  // Receding tiled walls and ceiling continue past the entrance rail.
  const v=-d+.024;
  for(const s of [-1,1]){
   p.quad(pt(s*1.512,0,v),pt(s*.692,.501,v),pt(s*.692,1.25,v),pt(s*1.512,2.121,v),'#9f9b8f','room',.49,.91);
   p.quad(pt(s*1.512,.224,v+.002),pt(s*.692,.519,v+.002),pt(s*.692,.707,v+.002),pt(s*1.512,.734,v+.002),line,'room');
  }
  for(let j=0;j<3;j++)face(0,1.976-j*.314,v+.01,2.326-j*.51,.067-j*.014,'#e1e1ce','lamp');
  panel(0,.99,v+.015,1.222,.214,'subway');
  for(let j=0;j<6;j++){
   const w=2.804-j*.242,y=.038+j*.076;
   face(0,y,v+.009,w,.083,'#615e59','room');
   face(0,y+.012,v+.013,w,.021,'#a59473','room');
   shelf(0,.015+j*.012,-d*(.926-j*.162),2.711,d*.151,['#403e3d','#4c4742','#6d6961','#95938d','#a09e95','#918c7f'][j]);
  }
  shaft([0,.913,-.331],[0,.297,-d*.787],.028,metal,5);
  shaft([0,.913,-.331],[0,.007,-.331],.037,metal,5);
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

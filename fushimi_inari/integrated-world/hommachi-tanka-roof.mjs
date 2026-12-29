import {eaveFigures} from './hommachi-tanka-clay.mjs';

// Kyoto City, selection 1–043. A low loft with a row of mushikomado
// openings, a smoke hood and the little band of roof sculptures.
// https://kyoto-irodoru.city.kyoto.lg.jp/higashiyama/tanka.html
const timber='#4b3027',lead='#65666a',slate='#94999c';

function kawara(d,z,top,run,rise){
 const half=4.135;
 // The rolled lip and the shadow under each pan are geometry. The courses
 // above them reuse the painted Kyoto tile. Keep the grain across strips.
 for(let i=0;i<30;i++){
  const px=f=>half*((i+f)/15-1);
  const u=f=>(i%6+f)/6;
  const crest=[[0,.008],[.174,.054],[.46,.002],[1,.008]];
  const at=([f,h],t,dy=0)=>[px(f),top+t*rise+h+dy,z-t*run];
  for(let k=1;k<crest.length;k++){
   const a=crest[k-1],b=crest[k];
   d.quad(at(a,0),at(b,0),at(b,1),at(a,1),'#fff','kyotoTile',1.02,1.18,'#fff',u(a[0]),u(b[0]));
   d.quad(at(a,0,-.047),at(b,0,-.047),at(b,0),at(a,0),k===1?lead:slate,'paper',.42,1.06);
  }
  if(i%2===0)d.block(px(.5),top-.113,z-.179,.077,.083,.325,'#6d4d36','board');
 }
 d.block(0,top-.07,z-.102,8.27,.086,.155,timber,'board');
 d.block(0,top-.167,z-.074,8.299,.077,.119,'#514845');
 d.quad([-half,top-.056,z],[half,top-.056,z],[half,top+rise-.056,z-run],[-half,top+rise-.056,z-run],'#422e21','wall',.74,.35);
 for(const s of [-1,1]){
  const v=(h,r,k)=>[s*(half+k),top+h+rise*r,z-run*r];
  d.quad(v(-.135,0,0),v(-.135,1,0),v(.055,1,0),v(.055,0,0),'#817d79','board',.85,.73);
  d.quad(v(.055,0,0),v(.055,1,0),v(.071,1,-.135),v(.071,0,-.135),slate);
  d.quad(v(.071,0,-.135),v(.071,1,-.135),v(0,1,-.18),v(0,0,-.18),lead);
 }
}

function ridge(d){
 const z=-4.135;
 d.block(0,6.219,z,8.291,.194,.276,lead,'board');
 d.block(0,6.316,z,8.33,.067,.338,slate,'board');
 d.block(0,6.190,z+.142,8.304,.025,.059,'#999591','paper','rail');
 // Smoke outlet set towards the south gable, open below its tiled hood.
 d.block(-2.249,6.297,z+.36,1.143,.518,.748,'#3a2720','slats');
 for(const s of [-1,1])d.block(-2.249+s*.547,6.302,z+.366,.09,.521,.787,timber,'board');
 d.block(-2.249,6.539,z+.36,1.283,.068,.898,'#42332c');
 for(const s of [-1,1]){
  const p=(x,y,v)=>[-2.249+x,y,z+.36+s*v];
  d.quad(p(-.691,6.585,.502),p(.691,6.585,.502),p(.691,6.731,0),p(-.691,6.731,0),'#fff','kyotoTile');
  const end=s*.691;
  d.triangle(p(end,6.574,-.502),p(end,6.574,.502),p(end,6.733,0),lead);
 }
 d.block(-2.249,6.731,z+.36,1.479,.068,.111,slate);
}

export function tankaRoof(d){
 kawara(d,.531,2.75,1.721,.56);
 kawara(d,-.449,4.221,3.686,1.968);
 ridge(d);
 for(const s of [-1,1]){
  const x=s*4.033;
  d.block(x,3.545,-1.122,.113,1.814,.139,timber,'board','post');
  const side=(y,z)=>[x,y,z];
  d.triangle(side(4.075,-8.126),side(4.075,-.456),side(6.170,-4.135),'#e9e7dc');
  d.triangle(side(2.61,-1.193),side(2.61,.53),side(3.252,-1.193),'#d3cdbc');
  d.quad(side(4.065,-.45),side(4.182,-.45),side(6.209,-4.135),side(6.148,-4.135),timber);
  d.quad(side(6.148,-4.135),side(6.208,-4.135),side(4.155,-8.136),side(4.008,-8.136),timber);
 }
 for(let j=0;j<4;j++){
  const a=(j-2)*2.068,b=a+2.068;
  d.quad([a,6.188,-4.135],[b,6.188,-4.135],[b,4.154,-8.131],[a,4.154,-8.131],'#eee','kyotoTile');
 }
 d.block(0,4.101,-8.119,8.24,.116,.113,lead);
 d.block(0,3.868,-1.257,8.06,1.402,.19,'#efece2','limewash');
 d.block(0,3.664,-1.14,4.43,.418,.073,'#291f1b','wall');
 for(let j=-11;j<=11;j++){
  const x=.194*j;
  d.block(x,3.664,-1.065,.114,.453,.116,'#efe8d9','limewash','post');
 }
 for(const h of [3.441,3.887])d.block(0,h,-1.064,4.426,.069,.121,'#eae6de','limewash','rail');
 for(const h of [3.325,4.027])d.block(0,h,-1.12,8.092,.122,.123,timber,'board');
 d.block(-2.374,3.657,-1.103,.093,.663,.162,timber,'board','post');
 d.block(0,3.25,-.581,3.199,.09,.56,'#624437','board');
 for(const x of [-1.337,-.379,.379,1.337])d.block(x,3.144,-.58,.117,.144,.372,'#3d2c24');
 eaveFigures(d);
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

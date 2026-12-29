import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {appendEmaTablet} from './heritage-goods.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {amulets} from './reception-lettering.mjs';
import {receptionBounds} from './reception-finishes.mjs';
import {receptionCounters} from './reception-layout.mjs';

const wood='#bd8046',red='#d23615',paper='#fff6e4';
function tray(d,x,s,w,deep=.252){
 const {z,sill:y}=s,front=z+(s.legacy?.291:.39);
 const center=front-deep/2;
 // All racks meet the same surface. Give each foot a dark contact edge.
 d.block(x,y+.0012,center,w+.035,.0024,deep+.038,'#653c25');
 d.block(x,y+.012,center,w,.024,deep,'#48291c','cedar');
 d.block(x,y+.024,center,w-.022,.009,deep-.016,'#efd59d','cedar');
 d.block(x,y+.025,front,.984*w,.05,.017,'#af5e32','cedar');
 for(const u of [x-w/2,x+w/2]){
  d.block(u,y+.025,center,.014,.05,deep,wood);
  d.block(u,y+.026,front,.019,.052,.024,'#725029');
  d.panel(u,y+.026,front+.013,.01,.029,'paper','#dbb96b');
 }
 d.block(x,y+.051,front,.986*w,.005,.02,'#e9b469','cedar','rail');
 return {z:center,y:y+.0285};
}

// The shrine's 7.5 × 5 cm cloth charms lean against linen-lined racks.
// Angled and bevelled faces keep the coloured tops distinct at eye level.
function charmCase(d,x,s,variation){
 const w=.721,{z,y}=tray(d,x,s,w);
 const front=z+.07,at=(u,h,f=0)=>[u,y+h,front-h*.355+f];
 d.quad(at(x-.344,0),at(x+.344,0),at(x+.344,.203),at(x-.344,.203),'#3e282c','cedar',.62,.97);
 for(const side of [-1,1]){
  const u=x+side*.344;
  d.triangle(at(u,0),at(u,.203),[u,y,z-.088],wood);
 }
 d.block(x,y+.109,z-.047,.67,.225,.044,'#a36131','cedar');
 for(let row=0;row<2;row++){
  const base=.009+row*.096;
  d.block(x,y+base-.005,front-base*.355+.003,.69,.014,.036,'#a46832','cedar');
  d.panel(x,y+base-.004,front-base*.355+.022,.683,.003,'paper','#fce0a6');
  for(let i=0;i<8;i++){
   const p=(variation*3+i+row*2)%amulets.length,id=amulets[p][0];
   const u=x+(i-3.5)*.081,r=id==='gold'?.026:.025;
   const top=base+(id==='gold'?.087:.073);
   const corner=(k,h,f)=>at(u+k*r,h,f);
   const tone=amulets[p][1],knot=top-(top-base)*.149;
   d.quad(corner(-.92,base,.014),corner(.92,base,.014),corner(.84,top,.014),corner(-.84,top,.014),paper,id,.91,1.23);
   d.quad(corner(-.84,top,.014),corner(.84,top,.014),corner(.71,top+.004,.006),corner(-.71,top+.004,.006),tone);
   for(const sign of [-1,1]){
    d.quad(corner(sign,base,.006),corner(sign*.92,base,.014),corner(sign*.84,top,.014),corner(sign,top-.008,.006),tone);
    d.quad(corner(sign,base,0),corner(sign,base,.006),corner(sign,top-.008,.006),corner(sign,top-.008,0),tone);
    // Two fine loops rise above the shoulders, then return to the knot.
    d.quad(corner(0,knot,.015),corner(sign*.076,knot,.015),corner(sign*.232,top+.011,.008),corner(sign*.152,top+.011,.008),paper);
    d.quad(corner(sign*.152,top+.011,.008),corner(sign*.232,top+.011,.008),corner(sign*.082,top,.002),corner(0,top,.002),paper);
   }
  }
 }
 return 16;
}

function talismans(d,x,s){
 const {z,y}=tray(d,x,s,.58);
 d.block(x,y+.095,z-.076,.548,.19,.055,wood,'cedar');
 for(let j=0;j<5;j++){
  const h=j%2?.20:.26,width=j%2?.065:.075,u=x+.102*(j-2);
  d.block(u,y+h/2,z,width,h,.044,paper,'ofuda');
  d.block(u,y+.013,z,width+.016,.026,.092,'#754529','cedar');
  d.block(u,y+.027,z,width+.021,.005,.096,'#c69854');
 }
}

function ema(d,parts,x,s,m){
 const {z,y}=tray(d,x,s,.639);
 for(let j=-1;j<=1;j++){
  const u=x+j*.19,h=.151;
  appendEmaTablet(parts,{position:[u,y+s.rise,z],width:.165,height:h,depth:.013,wood:m.wood,cord:m.paper});
  d.panel(u,y+.054,z+.0074,.152,.094,'ema');
  d.block(u,y+.008,z+.015,.141,.016,.012,'#874925','cedar');
  d.panel(u,y+.009,z+.022,.104,.004,'paper','#e4ae5b');
 }
 return 3;
}

// Inward rake above a dark foot, with a gently lifted eave and brass
// centre tablet. The opening stays clear through to the display stand.
export function votiveGate(d,x,y,z,h){
 const p=(u,v,w=0)=>[x+u*h,y+v*h,z+w*h];
 const dark='#34211e',gold='#f7bf54';
 d.block(x,y+h*.046,z,h*.81,h*.092,h*.48,'#74361e','cedar');
 for(const s of [-1,1]){
  const foot=s*.268,neck=s*.223;
  for(const edge of [-1,1]){
   const a=foot+edge*.046,b=neck+edge*.046;
   d.quad(p(a,.084,-.046),p(a,.084,.046),p(b,.949,.046),p(b,.949,-.046),red,'cedar',.64,1);
  }
  d.quad(p(foot-.046,.084,.046),p(foot+.046,.084,.046),p(neck+.046,.949,.046),p(neck-.046,.949,.046),red,'cedar',.71,1.1);
  d.block(x+h*foot,y+h*.164,z,h*.106,h*.15,h*.111,dark);
  d.block(x+h*foot,y+h*.235,z,h*.114,h*.018,h*.119,gold);
  // Two continuous spans meet over the centre. End faces close the cap.
  for(const [w,b,t,v,tint]of [[.465,.927,1.035,.079,red],[.511,1.035,1.081,.099,dark]]){
   const e=s*w;
   d.quad(p(0,b,v),p(e,b+.039,v),p(e,t+.039,v),p(0,t,v),tint,'cedar',.7,1);
   d.quad(p(0,t,v),p(e,t+.039,v),p(e,t+.039,-v),p(0,t,-v),tint,'cedar');
   d.quad(p(e,b+.039,v),p(e,b+.039,-v),p(e,t+.039,-v),p(e,t+.039,v),tint);
  }
 }
 d.block(x,y+h*.746,z,h*.792,h*.073,h*.071,red,'cedar');
 d.block(x,y+h*.851,z,h*.099,h*.186,h*.076,red);
 d.panel(x,y+h*.856,z+h*.043,h*.117,h*.187,'paper',gold);
 d.panel(x,y+h*.855,z+h*.051,h*.087,h*.158,'paper',dark);
}

function votiveGates(d,x,s){
 const {z,y}=tray(d,x,s,.651);
 for(let i=-1;i<=1;i++)votiveGate(d,x+i*.201,y,z,i?.146:.201);
}

function forms(d,x,s){
 const y=s.sill,v=s.z+.123;
 d.block(x,y+.02,v,.44,.04,.30,'#803519','cedar');
 for(const offset of [-.091,.091]){
  const u=x+offset,w=.079;
  d.block(u,y+.063,v,w*2,.046,.235,'#f7e6ce');
  d.quad([u-w,y+.087,v+.117],[u+w,y+.087,v+.117],[u+w,y+.087,v-.117],[u-w,y+.087,v-.117],paper,'form');
  d.block(u+w+.011,y+.044,v,.011,.014,.149,'#1d2122');
 }
}

function counterGoods(host,m,counters){
 const group=new THREE.Group();group.name='Reception amulets and votive tablets';host.add(group);
 const parts=staticParts(group);let pouches=0,tablets=0;
 for(const s of counters){
  const d=merchantDisplay([0,0],[0,1],s.rise,receptionBounds);
  const slots=s.legacy?
   [[-3.04,'tablet'],[-1.44,'pouches'],[-.629,'gates'],[.62,'ofuda'],[1.369,'pouches'],[3.035,'tablet']]:
   s.upper?
   [[13.2,'gates'],[15.45,'forms'],[16.4,'forms'],[18.83,'tablet'],[21.32,'ofuda'],[22.07,'ofuda'],
    [24.15,'pouches'],[25.01,'gates'],[26.75,'forms']]:
   [[4.02,'pouches'],[4.904,'tablet'],[6.72,'pouches'],[7.58,'ofuda'],[9.46,'gates'],[10.363,'tablet']];
  for(const [i,[x,kind]]of slots.entries()){
   if(kind==='tablet')tablets+=ema(d,parts,x,s,m);
   else if(kind==='pouches')pouches+=charmCase(d,x,s,i);
   else if(kind==='ofuda')talismans(d,x,s);
   else if(kind==='forms')forms(d,x,s);
   else votiveGates(d,x,s);
  }
  parts.put(d.finish(),m.cloth,false);
 }
 const stats={...parts.flush(),pouches,tablets,extraLights:0};
 for(const mesh of group.children){mesh.castShadow=false;mesh.name=group.name;}
 group.userData={...stats,reference:'https://inari.jp/grace/omamori/',placement:'Inferred display on existing service counters'};
 return stats;
}

export function buildReceptionCounterGoods(host,m){
 return counterGoods(host,m,receptionCounters(m.levels));
}

export function buildWestCounterGoods(host,m,s){
 return counterGoods(host,m,[s]);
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

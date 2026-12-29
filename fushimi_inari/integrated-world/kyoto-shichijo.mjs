import {bridgeZ,deckElevation} from './kyoto-central.mjs';

const bronze='#354a43',stone='#a49c8d',soot='#635e54',copper='#6a8071';
const start=-539.46,span=16.4;
const surface=(x,d=0,h=0)=>[x,deckElevation(x,bridgeZ(x))+h,bridgeZ(x)+d];

// Five 15.2 m openings with a rise of 1.5 m. Sweep the concrete soffits
// under the deck, then carry the spandrel faces up to the cornice.
function arches(p){
 for(let i=0;i<=5;i++){
  const x=start+span*i,[,y,z]=surface(x);
  p.box(x,y-3.37,z,1.2,5.39,17.64,stone,.0061);
  for(const s of [-1,1]){
   p.box(x,y-3.81,z+s*8.78,1.61,4.49,.86,'#8c8373');
   p.box(x,y-1.64,z+s*8.74,1.83,.26,1.14,'#b6b0a1');
  }
  if(i===5)break;
  for(let j=0;j<16;j++){
   const at=(k,d,h)=>surface(x+.6+k*15.2/16,d,h??(-.82-1.5*((k-8)/8)**2));
   p.quad(at(j,-8.71),at(j+1,-8.71),at(j+1,8.71),at(j,8.71),'#666057');
   for(const s of [-1,1]){
    const d=8.71*s,b=8.74*s;
    const h=t=>-.82-1.5*((t-8)/8)**2+.34;
    p.quad(at(j,d),at(j+1,d),at(j+1,d,-.23),at(j,d,-.23),stone);
    p.quad(at(j,b),at(j+1,b),at(j+1,b,h(j+1)),at(j,b,h(j)),'#c5bbab');
   }
  }
 }
}

// The cast panels carry a radial arrow-wheel motif. Flat arrowheads and
// fletching keep all 60 panels, both faces and the lanterns in a single mesh.
function railing(p,s){
 const d=s*8.72;
 for(let i=0;i<=30;i++){
  const x=start+82*i/30,[,y,z]=surface(x,d);
  const end=i===0||i===30,main=i%6===0;
  const w=end?.72:main?.42:.16,h=end?1.67:main?1.29:1.13;
  p.box(x,y+h*.5,z,w,h,w,main?stone:bronze);
  p.box(x,y+h,z,w+.115,.13,w+.115,main?'#c5b9a3':copper);
  if(end){
   p.box(x,y+h+.13,z,w-.11,.15,w-.11,'#b4a58d');
   p.box(x,y+h+.26,z,w-.28,.14,w-.28,'#9c917e');
   p.panel(x,y+.91,z-s*(w*.5+.01),.59,.19,s>0?'stone':'name','#fff',s>0?Math.PI:0);
  }
  if(main){
   p.box(x,y+h+.39,z,.24,.56,.24,bronze);
   p.box(x,y+h+1.37,z,.146,1.66,.146,copper);
   p.box(x,y+h+2.14,z,.47,.114,.47,bronze);
   for(let j=0;j<4;j++){
    const a=j*Math.PI*.5;
    p.panel(x+Math.sin(a)*.163,y+h+2.48,z+Math.cos(a)*.163,.30,.58,'lamp','#fff',a);
    p.box(x+Math.sign(Math.sin(a+.6))*.17,y+h+2.48,z+Math.sign(Math.cos(a+.6))*.17,.028,.64,.028,bronze);
   }
   p.box(x,y+h+2.82,z,.51,.11,.51,bronze);
   p.box(x,y+h+2.91,z,.35,.095,.35,copper);
   p.box(x,y+h+3.01,z,.13,.13,.13,bronze);
  }
  if(i===30)break;
  const u=x+82/30;
  for(const h of [.29,1.13])p.beam(surface(x,d,h),surface(u,d,h),.063,bronze,6);
  const cx=(x+u)/2;
  for(const side of [-1,1]){
   for(let j=1;j<5;j++){
    const v=cx+side*(.32+.18*j);
    p.quad(surface(v-.013,d,.28),surface(v+.013,d,.28),surface(v+.013,d,1.12),surface(v-.013,d,1.12),bronze);
   }
  }
  for(let j=0;j<12;j++){
   const q=(a,r,b=0)=>surface(cx+Math.cos(a)*r+Math.sin(a)*b,d,.71+Math.sin(a)*r-Math.cos(a)*b);
   const a=j*Math.PI/6,b=a+Math.PI/6;
   p.quad(q(a,.39),q(b,.39),q(b,.43),q(a,.43),copper);
   p.quad(q(a,0,-.022),q(a,.38,-.018),q(a,.38,.018),q(a,0,.022),bronze);
   p.tri(q(a,.37),q(a,.21,.065),q(a,.21,-.064),bronze);
  }
 }
}

export function shichijoBridge(p){
 arches(p);
 for(let j=0;j<42;j++){
  const x=-540.43+83.94*j/42,u=-540.43+83.94*(j+1)/42;
  function strip(a,b,h,tint,h2=h,end=u){
   p.quad(surface(x,a,h),surface(end,a,h),surface(end,b,h2),surface(x,b,h2),tint);
  }
  strip(-6.42,6.42,-.045,'#71787b');
  strip(-.065,.065,-.022,'#ecc261');
  for(const s of [-1,1]){
   strip(s*6.32,s*8.99,.086,j%2?'#c3b9a6':'#c5bbaa');
   strip(s*6.32,s*6.32,-.14,'#968f85',.086);
   strip(s*6.32,s*6.53,.098,'#e0d9c9');
   strip(s*8.63,s*9.04,.17,'#b2a790');
   strip(s*9.04,s*9.04,-.39,stone,.17);
   strip(s*8.70,s*9.04,-.39,soot);
   strip(s*5.94,s*6.08,-.02,'#ede8df');
   if(j%3===1)strip(s*3.05,s*3.18,-.02,'#efeee2');
  }
 }
 for(const s of [-1,1])railing(p,s);
}

const portals=[
 // PLATEAU envelopes at the four corners of Kawabata and Shichijō.
 [-442.88,-2437.11,-1,4.08,12.58],[-417.92,-2439.88,-1,3.77,13.7],
 [-447.12,-2491.03,1,4.38,11.96],[-424.45,-2493.7,1,4.69,14.1]
];
export function shichijoEntrances(p,ground,block){
 for(const [x,z,s,w,l] of portals){
  const y=ground(x,z)+.08,front=z+s*l*.5,angle=s===1?0:Math.PI;
  const at=(u,h,v)=>[x+s*u,y+h,front-s*v];
  const box=(u,h,v,a,b,d,tint)=>p.box(...at(u,h,v),a,b,d,tint);
  const panel=(u,h,v,a,b,id)=>p.panel(...at(u,h,v),a,b,id,'#fff',angle);
  block(x,z,w-.32,l-.2);
  box(0,.061,l*.5,w-.4,.124,l-.21,'#181e20');
  for(const sign of [-1,1]){
   const u=sign*(w*.5-.22);
   box(u,.42,l/2,.24,.98,l-.33,'#b4a992');
   box(u,.92,l/2,.31,.095,l-.28,'#e1d8c6');
   box(u,2.03,l/2,.06,1.99,l-.64,'#537779');
   for(let k=0;k<8;k++){
    const v=.31+(l-.62)*k/7;
    box(u,1.99,v,.16,2.09,.112,bronze);
    if(k===0||k===7)box(u,1.45,v,.24,3.25,.23,'#726d60');
   }
   box(u,2.94,l/2,.32,.19,l-.19,copper);
   p.beam(at(u*.83,1.02,.24),at(u*.83,.19,3.97),.042,'#ddd3bb',6);
  }
  for(let k=0;k<10;k++)box(0,.139-k*.003,.61+k*.325,w-.74,.022,.034,k%3?'#6f736e':'#aeaa8e');
  box(0,1.54,l-.19,w-.54,3.1,.18,'#253332');
  box(0,3.06,l/2,w,.22,l,'#443e33');
  box(0,3.23,l/2,w+.16,.21,l+.15,'#48625d');
  box(0,3.37,l/2,w-.32,.09,l-.36,copper);
  box(0,2.87,.07,w-.16,.83,.23,bronze);
  panel(0,2.88,-.062,2.89,.744,'shichijo');
  box(0,2.25,1.1,2.28,.054,.105,'#fff4cb');
  box(-1.44,1.73,.06,.12,3.6,.17,bronze);
  box(-1.44,3.85,.06,.78,.8,.28,'#374641');
  panel(-1.44,3.85,-.092,.71,.71,'kh');
  panel(.72,1.54,l-.3,.98,1.42,'directory');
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

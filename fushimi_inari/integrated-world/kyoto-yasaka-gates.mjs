import {frame,hips,red,deep,ink,oak,white,gold,lamp} from './kyoto-kiyomizu-timber.mjs';
import {shopRoof} from './kyoto-seiryuen-shops.mjs';
import {vestibule,hallLevel} from './kyoto-yasaka-access.mjs';
import {courtYaw} from './kyoto-yasaka-heart.mjs';

const granite='#a39e91',trim='#c9bfa9',bronze='#4a685e',verm='#e4532c',dark='#42504d';
export const westYaw=-Math.PI/2-.1059;
const signs=[-1,1];

// The west tower has a through ridge with broad open gables. The
// larger ceremonial gate at the end of the south axis has hips.
function kirizuma(p,full){
 const w=6.292,d=5.054,h=9.244,rise=3.028;
 const n=full?6:4;
 for(const side of signs){
  const at=(x,k,y=0)=>[x*w,h+rise*k*(.44+.56*k)+.573*x**4*(1-k)+y,d*(1-k)*side];
  const g=(s,k,y)=>at(s,k,y);
  for(let j=0;j<n;j++){
   const a=2*j/n-1,b=a+2/n;
   for(let i=0;i<3;i++){
    const k=i/3,t=k+1/3;
    p.quad(at(a,k),at(b,k),at(b,t),at(a,t),'#eeeee8','kawara');
   }
   p.quad(at(a,0,-.397),at(b,0,-.397),at(b,0),at(a,0),white,'endTiles');
   p.quad(at(a*.741,.482,-1.435),at(b*.741,.482,-1.435),at(b,0,-.397),at(a,0,-.397),'#f98b57','soffit');
  }
  for(const s of signs){
   for(let i=0;i<3;i++){
    const a=i/3,b=a+1/3;
    p.beam(g(s,a),g(s,b),.147,dark);
    p.beam(g(s,a,-.245),g(s,b,-.245),.143,white);
    const low=t=>[s*(w-.895),8.677,d*(1-t)*side];
    p.quad(low(a),low(b),g(s,b,-.296),g(s,a,-.296),deep);
   }
   if(full)p.beam(g(s,.306,-1.11),g(s,.917,-.24),.116,verm);
  }
  p.box(w*side,h+rise+.38,0,.581,.895,.843,dark);
 }
 p.box(0,h+rise+.19,0,2*w+.63,.414,.586,dark);
 p.box(0,h+rise+.417,0,2*w+1.061,.14,.716,'#737778');
}

function komainu(p,x,z,s,full){
 const stone='#8e897b';
 p.box(x,.206,z,1.536,.412,1.593,stone);
 p.box(x,.827,z,1.289,1.038,1.371,granite);
 p.box(x,1.388,z,1.581,.174,1.646,trim);
 p.box(x,1.518,z,1.258,.132,1.336,dark);
 // Seated haunches, upright chest, forepaws, muzzle and a curled tail.
 const q=frame(p,x,1.579,z,-s*.806);
 q.beam([0,.182,-.127],[0,1.141,.17],.369,bronze,7,true);
 q.beam([0,1.18,.036],[0,1.23,.486],.331,dark,7,true);
 q.beam([0,1.179,.352],[0,1.137,.713],.209,bronze,6,true);
 if(!full)return;
 for(const a of signs){
  q.beam([a*.202,.036,.452],[a*.227,.707,.167],.119,bronze,5,true);
  q.beam([a*.251,.045,-.221],[a*.251,.517,-.134],.225,bronze,6,true);
  q.beam([a*.191,1.34,.182],[a*.246,1.569,.116],.096,bronze);
  q.beam([a*.158,1.283,.458],[a*.158,1.304,.495],.048,gold,5,true);
 }
 q.beam([0,.28,-.316],[0,.567,-.669],.145,bronze,5);
 q.beam([0,.567,-.669],[0,1.002,-.562],.179,bronze,5,true);
}
function guardian(p,x,z,s,full){
 p.box(x,1.148,z,2.037,1.968,1.861,deep);
 p.box(x,1.831,z+.991,2.246,.207,.281,verm);
 p.panel(x,1.05,z+.957,1.948,1.246,'lattice');
 p.box(x,2.658,z-.33,2.09,2.349,2.36,ink);
 if(!full)return;
 const q=frame(p,x,1.981,z+.887,-s*.154);
 q.beam([0,.141,0],[0,1.093,0],.46,s===1?'#7b5946':'#726454',7);
 q.beam([0,1.016,0],[0,1.51,0],.249,'#d5996c',7,true);
 q.box(0,1.59,0,.415,.36,.366,ink);
 q.beam([s*.4,.092,.408],[s*.684,1.924,.412],.047,gold);
 for(let i=-6;i<=6;i++)p.beam([x+i*.156,1.89,z+1.324],[x+i*.156,3.814,z+1.324],.028,oak);
}

function tower(q,west,full){
 const span=west?5.071:6.549,depth=west?2.727:3.876,opening=west?2.494:2.893;
 for(const s of signs){
  const x=s*(span+opening)*.5;
  q.box(x,2.113,0,span-opening,4.235,2*depth-.56,deep);
  q.panel(x,2.056,-depth+.192,span-opening-.232,3.623,'door',white,Math.PI);
  guardian(q,x,depth-1.027,s,full);
  q.box(x,4.226,0,span-opening+.354,.368,2*depth+.66,red);
  for(const u of [s*span,s*opening])for(const v of [-depth,depth]){
   q.box(u,.167,v,.752,.333,.766,granite);
   q.beam([u,.23,v],[u,4.692,v],.293,verm,full?10:6);
   q.box(u,4.301,v,.982,.497,.968,deep);
   q.box(u,4.675,v,1.473,.262,1.574,verm);
   if(full)q.beam([u,.307,v],[u,.659,v],.306,dark,9,true);
  }
  q.box(s*opening,2.304,0,.17,4.136,2*depth-.451,red);
  if(full)for(let j=-1;j<=1;j++)q.panel(s*(opening-.107),2.348,j*depth*.546,depth*.443,2.576,'lattice',white,-s*Math.PI/2);
 }
 q.box(0,4.919,0,2*span+1.326,.444,2*depth+1.243,deep);
 q.box(0,6.608,0,2*span-.32,3.021,2*depth-.582,white);
 q.box(0,8.272,0,2*span+.891,.559,2*depth+1.099,red);
 for(const end of signs){
  const b=frame(q,0,0,0,end===1?0:Math.PI);
  b.box(0,4.217,depth,2*span+.672,.593,.38,red);
  b.panel(0,4.324,depth+.216,2.489,.717,'gate');
  b.panel(0,7.928,depth+.022,2*span+.717,.988,'bracket');
  b.box(0,5.843,depth+.517,2*span+1.372,.226,.187,verm);
  for(const h of [5.128,5.478,7.219,8.499])b.box(0,h,depth+.285,2*span+.911,.167,.51,red);
  for(let i=-2;i<=2;i++){
   const x=i*span*.468;
   b.box(x,6.687,depth-.121,.269,3.254,.423,verm);
   if(full)b.box(x,8.141,depth+.114,.977,.263,1.181,deep);
   if(i<2)b.panel(x+.234*span,6.219,depth-.271,span*.406,1.892,'door');
  }
  if(full)for(let j=-7;j<=7;j++)b.beam([j*span/7,5.169,depth+.522],[j*span/7,6.137,depth+.522],.072,red);
  for(const s of signs)lamp(b,s*1.837,3.49,depth-.282,.33);
 }
 if(west)kirizuma(q,full);
 else hips(q,16.37,13.533,9.446,4.436,full);
}
export function westGate(p,{plots},full){
 const {x,z}=plots.get(105449683);
 const q=frame(p,x,vestibule,z,westYaw);
 tower(q,true,full);
 for(const s of signs){
  const w=frame(q,s*10.584,0,2.362,0);
  w.box(0,.292,0,10.915,.587,3.771,granite);
  w.box(0,2.416,0,10.915,3.764,2.991,white);
  for(const y of [.717,1.276,3.797,4.043])w.box(0,y,0,10.974,.201,3.114,red);
  for(let i=-2;i<=2;i++)w.box(i*2.643,2.33,0,.237,3.977,3.161,red);
  w.panel(0,4.052,1.604,10.759,.74,'bracket');
  shopRoof(w,11.434,5.036,4.716);
  komainu(q,s*5.51,5.219,s,full);
  if(full){
   const x=s*7.727;
   q.box(x,.21,4.555,1.257,.511,1.311,granite);
   q.box(x,2.589,4.555,.881,4.342,.811,trim);
   q.panel(x,2.512,4.974,.734,2.337,'chochin1');
  }
 }
}

export function southGate(p,grade,full){
 tower(frame(p,532.698,hallLevel,-4002.359,courtYaw),false,full);
 // Tiled boundary walls shelter the last thirty metres of the stone path.
 for(const x of [525.94,537.339]){
  for(let i=0;i<6;i++){
   const z=-3993.337+i*4.381,y=grade(x,z);
   p.box(x,y+.386,z,.451,1.414,4.404,'#827d6e');
   p.box(x,y+1.253,z,.319,1.447,4.393,'#d8c5a2');
   p.box(x,y+1.984,z,.63,.173,4.405,'#514945');
   if(full){
    p.box(x,y+1.06,z+2.158,.425,1.92,.167,oak);
    const a=x<529?1:-1;
    p.panel(x+.186*a,y+1.295,z,4.132,1.164,'lattice','#be966f',a*Math.PI*.5);
   }
  }
 }
 const z=-3965.835;
 const q=frame(p,531.801,grade(531.801,z),z,-.012);
 for(const s of signs){
  const x=s*3.68;
  q.box(x,.146,0,1.94,.532,1.823,granite);
  q.box(x,.417,0,1.846,.106,1.789,trim);
  q.beam([x,.327,0],[x,1.129,0],.83,'#807c71',9,true);
  q.beam([x,.993,0],[x*.887,8.587,0],.597,trim,full?13:7);
  q.beam([x*.887,8.313,0],[x*.887,8.671,0],.784,granite,8,true);
  const fragments=full?6:2;
  for(let j=0;j<fragments;j++){
   const path=t=>[s*6.024*t,9.098+.416*t**3,0];
   q.beam(path(j/fragments),path((j+1)/fragments),.575,trim);
  }
 }
 q.box(0,6.927,0,10.335,.679,.52,granite);
 q.box(0,7.884,0,.897,1.766,.621,trim);
 q.panel(0,7.862,.334,.748,1.565,'chochin1');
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

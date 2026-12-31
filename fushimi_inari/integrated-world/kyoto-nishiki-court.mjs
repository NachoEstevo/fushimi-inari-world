import {shopFrame,vessel} from './kyoto-shop-wares.mjs';

const gold='#c7964a',metal='#645d4b',bright='#8c795b',dark='#383932',vermilion='#ad3024';
const stone='#a49e91',granite='#827d74',wood='#b98a50';

// Cross sections of the little reclining Nade-ushi in the inner court.
// The polished forehead turns towards the approach. The front legs are
// folded beneath the breast, with the red votive bib between them.
function bronze(f,rows){
 const {p,pt}=f;
 const ring=([x,y,z,h,r],j)=>pt(x,y+Math.cos(j*Math.PI*.25)*h,z+Math.sin(j*Math.PI*.25)*r);
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let j=0;j<8;j++){
   const c=j===0||j===7?bright:j===3||j===4?dark:metal;
   p.quad(ring(a,j),ring(a,j+1),ring(b,j+1),ring(b,j),c,'room',.79,1);
   if(i===1||i===rows.length-1){
    const end=i===1?a:b;
    p.tri(pt(end[0],end[1],end[2]),ring(end,j),ring(end,j+1),metal,'room');
   }
  }
 }
}

function ox(p,ground){
 const x=-489.712,z=-4218.682;
 const f=shopFrame(p,{x,z,a:.126},ground(x,z)+.085);
 const {box,shaft,pt}=f;
 box(0,.286,0,1.911,.688,.927,granite);
 box(0,.64,0,2.013,.102,1.056,stone);
 box(0,.701,0,1.891,.031,.986,dark);
 bronze(f,[[.753,.98,-.08,.138,.173],[.586,1.019,-.063,.306,.326],[.212,1.061,-.036,.314,.357],
  [-.139,1.04,-.026,.325,.333],[-.341,1.101,.041,.372,.321],[-.454,1.322,.073,.213,.239],
  [-.588,1.396,.09,.186,.211],[-.735,1.342,.151,.139,.155],[-.906,1.284,.212,.099,.13]]);
 for(const s of [-1,1]){
  const eye=.099+s*.175;
  shaft([-.635,1.418,eye],[-.672,1.424,eye+s*.025],.036,dark,5);
  shaft([-.482,1.53,.053+s*.122],[-.525,1.615,.081+s*.25],.053,metal,5);
  shaft([-.525,1.615,.081+s*.25],[-.592,1.698,.105+s*.271],.024,bright,4);
  p.tri(pt(-.43,1.51,.04+s*.152),pt(-.381,1.469,.062+s*.388),pt(-.389,1.399,.046+s*.192),metal,'room');
  shaft([-.238,.797,.265*s],[-.594,.779,.299*s],.096,metal,6);
  shaft([.429,.839,.217*s],[.018,.807,.309*s],.112,metal,6);
  shaft([.074,.807,.313*s],[-.073,.802,.329*s],.076,dark,4);
  p.quad(pt(-.401,1.27,.064+s*.262),pt(-.313,1.041,.02+s*.34),
   pt(-.574,.944,.085+s*.239),pt(-.625,1.228,.111+s*.136),vermilion,'room');
 }
 shaft([.659,1.138,.127],[.716,.863,.224],.035,metal,4);
 p.quad(pt(-.625,1.228,-.025),pt(-.625,1.228,.247),pt(-.574,.944,.324),pt(-.574,.944,-.154),vermilion,'room');
 f.face(-.404,.389,.473,.632,.174,gold);
 f.face(-.404,.393,.479,.57,.12,metal);
 for(let j=-2;j<=2;j++)f.face(-.404+j*.075,.383,.487,.041,.052,gold);
}

function spring(p,ground){
 const x=-489.623,z=-4214.67;
 const f=shopFrame(p,{x,z,a:Math.PI},ground(x,z)+.08);
 const {box,shaft,shelf}=f;
 box(0,.298,0,1.298,.76,.811,granite);
 box(0,.711,0,1.433,.124,.898,stone);
 shelf(0,.778,0,1.247,.692,'#315453','room');
 for(let i=-1;i<=1;i++){
  box(i*.312,.816,.045,.049,.05,.825,wood);
  vessel(f,i*.314,.843,.179,[[0,.052],[.084,.066,'#ceaa6e'],[.093,.068,gold]],metal,6);
  shaft([i*.314,.891,.145],[i*.314-.048,.878,-.359],.014,wood,4);
 }
 for(const u of [-.491,.491])shaft([u,.652,-.291],[u,1.367,-.299],.047,metal,5);
 shaft([-.632,1.273,-.291],[.632,1.273,-.291],.073,'#628373',8);
 shaft([.215,1.269,-.302],[.216,1.183,-.021],.052,'#879e79',6);
 shaft([.216,1.181,-.021],[.216,.779,-.021],.015,'#a9d8da',3);
 shelf(.223,.782,-.029,.131,.049,'#b2d8d5','room');
}

// A rack of five-sided votive plaques behind the ox, and the bamboo
// screen behind the water basin. Raised grain catches light at the edge.
function screen(p,ground,water){
 const x=-489.56,z=water?-4213.867:-4219.667;
 const f=shopFrame(p,{x,z,a:water?Math.PI:0},ground(x,z));
 const {face,box,pt}=f,w=4.183;
 const cedar='#704328',slate='#343b39';
 box(0,1.024,0,w,2.408,.132,water?'#7c754a':cedar);
 box(0,2.297,0,w+.235,.178,.595,slate);
 face(0,2.413,.181,w+.142,.065,metal);
 for(const u of [-1.976,1.976])box(u,1.097,0,.119,2.313,.257,wood);
 if(water){
  for(let i=-15;i<=15;i++)face(i*.126,.996,.084,.101,2.197,i%3?'#a39e70':'#80855d');
  for(const y of [.524,1.551,2.068])box(0,y,.135,4.107,.064,.081,cedar);
  return;
 }
 for(let j=0;j<2;j++){
  const h=1.392+j*.404;
  box(0,h+.317,.114,w,.054,.087,wood);
  for(let i=-6;i<=6;i++){
   const x=i*.266,y=h+.041*Math.sin(i*73+j);
   const c=i%2?wood:'#dba66e';
   face(x,y,.176,.233,.153,c,'room');
   p.tri(pt(x-.1165,y+.076,.176),pt(x+.1165,y+.076,.176),pt(x,y+.159,.176),c,'room');
   face(x,y+.231,.187,.017,.193,vermilion,'room');
   face(x,y,.19,.084,.039,cedar);
  }
 }
}

export function nishikiCourt(p,ground){
 ox(p,ground);
 spring(p,ground);
 screen(p,ground,false);screen(p,ground,true);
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

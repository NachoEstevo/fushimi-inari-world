import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mountainDisplay} from './mountain-stall-finishes.mjs';
import {counterCase,wainscot} from './mountain-stall-fittings.mjs';

const wood='#a47a56';
const pale='#d7b787';

// The 2019 view and the second photograph both put a sales table opposite
// the shrine, in front of joinery and a glazed room. Face it to the shrine.
// The counter datum follows the lower landing, not the climbing side path.
function facingShrine(a,b,court,roofY){
 const len=Math.hypot(b[0]-a[0],b[2]-a[2]);
 const d=mountainDisplay([a[0],a[2]],[(a[2]-b[2])/len,(b[0]-a[0])/len],court);
 const high=roofY(a[0],a[2])-court,low=roofY(b[0],b[2])-court;
 d.quad([0,0,0],[len,0,0],[len,0,-1.16],[0,0,-1.16],'#b49978','boards');
 d.quad([0,2.45,-.026],[len,2.45,-.026],[len,low-.128,-.026],[0,high-.128,-.026],'#916647','boards',.8,.49);
 d.quad([0,2.44,0],[len,2.44,0],[len,2.44,-1.16],[0,2.44,-1.16],pale,'boards');
 d.block(len/2,2.451,-.114,len-.032,.149,.211,wood,'timber','rail');
 for(let i=0;i<18;i++)d.block((i+.5)*len/18,2.354,-.561,.067,.082,1.093,wood,'timber');
 for(const x of [.075,2.49,4.72,6.92,len-.101])d.block(x,1.21,-.189,.144,2.42,.141,'#91644a','timber','post');
 d.panel(1.291,1.2,-.714,2.493,2.35,'lattice');
 d.panel(3.601,1.249,-.765,2.29,2.356,'glass');
 wainscot(d,3.61,0,-.32,2.064,.453);
 d.block(3.602,1.391,-.666,.042,1.946,.172,wood);
 d.block(3.602,2.114,-.666,2.114,.067,.172,wood);
 d.block(1.243,.474,-.307,2.264,.87,.528,'#eedbc3','timber');
 d.block(1.243,.954,-.321,2.312,.098,.562,'#d8a572','timber');
 for(const u of [.185,1.243,2.302])d.block(u,.474,-.034,.019,.87,.017,'#9a7857');
 for(const u of [1.187,1.299])d.block(u,.633,-.021,.027,.115,.026,'#756d62');
 // Small printed notices lean against a shared board resting on the chest.
 d.block(1.33,1.166,-.488,1.958,.394,.055,wood);
 for(let i=0;i<6;i++){
  const x=.517+.295*i,y=i%2?1.175:1.145;
  d.panel(x,y,-.367,.246,2*(y-.993),i%3===1?'stock':'torii','#ffeed1',.082);
 }
 d.panel((4.62+len)/2,1.25,-1.113,len-4.712,2.401,'boards','#8c684b');
 d.panel(6.364,1.661,-1.098,2.959,.808,'lattice');
 counterCase(d,3.975,.035,-.119,1.27,.858,'case');
 // The visible bay contains a white sales table and a lower bare bench.
 d.block(5.839,.843,-.474,1.986,.067,.79,'#fcf5e4');
 d.panel(5.842,.654,-.076,1.983,.366,'plain','#f7f3eb');
 d.block(7.725,.483,-.531,1.464,.083,.64,wood,'timber');
 for(const x of [5.02,6.662,7.131,8.271]){
  const h=x>7?.441:.817;
  for(const z of [-.217,-.793])d.block(x,h/2,z,.063,h,.061,wood,'timber','post');
 }
 for(let j=0;j<4;j++){
  const x=5.161+j*.437;
  d.block(x,.921,-.36,.376,.076,.36,'#734c34','timber');
  d.panel(x,1.119,-.528,.259,.33,j%2?'torii':'dedication','#f5e3b8',.077);
  for(let i=0;i<3;i++){
   const u=x+(i-1)*.104,h=.119+.012*((i+j)%3);
   const tone=['#d33127','#587e9c','#e6a23e','#ea9286','#5f9669'][(i+j*2)%5];
   d.block(u,.959+h*.5,-.277,.086,h,.054,tone,'brocade');
   d.panel(u,.952+h,-.248,.082,.009,'paper','#fbe0a2');
  }
 }
 d.panel(7.758,1.45,-.957,1.494,1.857,'lattice');
 d.block(6.621,2.141,-.254,.286,.494,.179,'#664025');
 d.panel(6.621,2.141,-.159,.246,.442,'stop');
 return d.finish();
}

// Narrow uphill side. Keep the six posts and the gap between them in front
// of the timber platform. The rear sliding screens are an inferred return.
function upperSide(b,len,nx,nz,floor){
 const d=mountainDisplay([b[0],b[2]],[-nx,-nz],floor);
 const step=.88*len/5;
 d.block((len+1.42)/2,-.081,-.675,len-1.46,.147,1.317,'#8d674f','boards');
 for(let j=1;j<5;j++){
  const x=.06*len+(j+.5)*step;
  d.panel(x,1.156,-1.187,step,2.343,j===2||j===3?'glass':'lattice');
  wainscot(d,x,.011,-1.084,step,.618);
  d.block(x,2.365,-.549,step,.277,.885,wood,'boards');
  d.block(x-step/2,1.171,-1.081,.084,2.326,.144,wood,'timber','post');
  d.block(x,.455,-.632,step-.119,.075,.471,wood,'timber');
  for(const u of [-.552,.552])d.block(x+u,.209,-.637,.066,.423,.389,wood);
 }
 d.quad([1.498,.01,-.054],[1.498,.01,-1.205],[1.498,2.355,-1.205],[1.498,2.355,-.054],wood,'boards');
 d.panel(len-.246,1.21,-1.18,.473,2.42,'boards',wood);
 return d.finish();
}

export function mitsurugiyaFittings({ring,floor,court,roofY,length,nx,nz}){
 const [,b,c]=ring;
 const parts=[facingShrine(c,b,court,roofY),upperSide(b,length,nx,nz,floor)];
 const all=mergeGeometries(parts);parts.forEach(p=>p.dispose());
 return all;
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

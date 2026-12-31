import {carryOn,flowers} from './kyoto-station-fittings.mjs';

// The G bays are across the crossing, the taxi queue is on the JR side.
// Positions follow the four surveyed shelter roofs. The station guide
// gives the sequence and the airport bay at the east end of this row.
// https://www.kyoto-station-building.co.jp/app/themes/kyoto-station-building/guidemap/pdf/station.pdf
export const southShelters=[
 {x:-1361.72,z:-1874.74,length:15.8},
 {x:-1272.37,z:-1867.21,length:12.8,bay:'g1'},
 {x:-1239.53,z:-1867.6,length:12.8,bay:'g2'},
 {x:-1213.76,z:-1870.57,length:12.8,bay:'g3'}
];

const iron='#383d3d',bronze='#927457',stone='#b2a797';

function bench(p,ground,block,x,z,d){
 const y=ground(x,z)+(d>0?.14:.092);
 // Set back the feet and give the four slats separate highlights with
 // contact shading. The street side faces the waiting vehicle.
 const pt=(u,h,v)=>[x+u,y+h,z+d*v];
 const strip=(h,v,a,b,tint,key='paper',lo=.7,hi=1)=>{
  p.quad(pt(-1.237,h,v),pt(1.237,h,v),pt(1.237,a,b),pt(-1.237,a,b),tint,key,lo,hi);
 };
 strip(.002,.398,.002,-.358,'#827668');
 strip(.35,.283,.411,.283,'#6a452c');
 strip(.35,.283,.35,-.256,iron);
 for(let i=0;i<4;i++){
  const v=i*.135-.254;
  strip(.413,v,.413,v+.124,i%2?'#bd9065':'#ac7b4c','paper',.92,1);
 }
 strip(.471,-.208,.673,-.282,bronze);
 strip(.687,-.287,.813,-.335,'#c59c6a');
 for(const s of [-1,1]){
  const u=.988*s;
  p.box(x+u,y+.177,z,.105,.417,.432,iron);
  p.quad(pt(u-.046,.32,-.163),pt(u+.046,.32,-.163),pt(u+.046,.832,-.358),pt(u-.046,.832,-.358),iron);
  p.quad(pt(u,.353,-.17),pt(u,.353,.218),pt(u,.619,.18),pt(u,.619,-.234),bronze);
  p.quad(pt(u-.051,.619,.18),pt(u+.051,.619,.18),pt(u+.051,.619,-.234),pt(u-.051,.619,-.234),'#ba9d73');
 }
 block(x,z,2.493,.718);
}

function boxSign(p,ground,block,x,z,key,facing=1){
 const floor=ground(x,z)+.103,body=key==='directory'?1.127:1.071;
 block(x,z,body+.13,.422);
 p.box(x,floor+1.205,z,body+.109,2.453,.227,iron);
 p.box(x,floor+.112,z,body+.151,.26,.398,stone);
 for(const s of [-1,1]){
  const a=s>0?0:Math.PI;
  p.panel(x,floor+1.286,z+s*.123,body,1.628,s===facing?key:'directory','#fff',a);
  p.panel(x,floor+2.26,z+s*.124,body-.097,.056,'lamp','#ffedba',a);
 }
}

function taxi(p,ground,block){
 // The clock and the rank sign are bolted onto the same terrace post.
 const x=-1298.51,z=-1894.631,y=ground(x,z);
 p.box(x,y+2.762,z,1.564,.816,.194,iron);
 p.panel(x,y+2.762,z+.106,1.467,.702,'taxi');
 p.box(x,y+3.653,z,.873,.873,.185,iron);
 p.panel(x,y+3.653,z+.105,.816,.816,'clock');
 for(const off of [-1,1]){
  const u=-1297.247+off*.716;
  block(u,-1893.811,.184,.18);
  p.box(u,y+.648,-1893.811,.134,1.121,.137,bronze);
  p.box(u,y+1.152,-1893.811,.151,.157,.154,iron);
 }
 p.panel(-1297.247,y+.994,-1893.811,1.45,.079,'paper','#2c7561');
}

// Hand-set granite collars keep the root openings off the guide strips.
// Their dark cast-iron grilles reuse the perforation print.
export function treeGrate(p,ground,x,z){
 const y=ground(x,z)+(z> -1880?.128:.176);
 p.box(x,y-.059,z,1.651,.133,1.577,stone);
 p.quad([x-.701,y+.011,z+.686],[x+.701,y+.011,z+.686],[x+.701,y+.011,z-.686],
  [x-.701,y+.011,z-.686],'#635e58','vent');
}

// Both curb ramps have tactile warnings on the sidewalk side only.
function crossings(p,ground){
 for(const x of [-1303.397,-1327.406])for(const z of [-1889.793,-1871.952,-1865.853]){
  const h=z< -1880?.172:.158;
  const at=(u,v)=>[x+u,ground(x+u,z+v)+h,z+v];
  const n=z> -1866?1:3;
  for(let i=-n;i<=n;i++){
   const u=i*.446;
   p.quad(at(u-.22,.217),at(u+.22,.217),at(u+.22,-.217),at(u-.22,-.217),'#ffe5a3','tactile');
  }
 }
}

function fittings(p,ground,block){
 for(const [x,z]of [[-1294.9,-1893.946],[-1322.17,-1893.819],[-1331.01,-1893.725],
  [-1280.02,-1894.21],[-1241.29,-1898.41]]){
  bench(p,ground,block,x,z,1);
 }
 for(const [x,z]of [[-1340.46,-1868.603],[-1286.925,-1868.132],[-1272.11,-1867.648],[-1238.91,-1868.011]]){
  bench(p,ground,block,x,z,-1);
 }
 boxSign(p,ground,block,-1346.765,-1893.877,'timetable');
 boxSign(p,ground,block,-1265.454,-1890.104,'directory');
 boxSign(p,ground,block,-1298.947,-1868.349,'timetable',-1);
 boxSign(p,ground,block,-1330.768,-1868.371,'directory',-1);
}

// G3 is the airport bus for Osaka Itami. The operator locates the ticket
// machines behind the stop. Lettering and the machine layout are original.
// https://www.hankyu-kankobus.co.jp/limousine/busstop/12453/
function airportTickets(p,ground,block){
 const x=-1211.427,z=-1869.297,y=ground(x,z)+.09;
 p.box(x,y+1.173,z,2.849,2.354,.556,iron);
 p.box(x,y+2.417,z,2.959,.137,.839,'#2c4954');
 p.panel(x,y+2.351,z+.359,2.718,.034,'lamp');
 p.panel(x-1.014,y+1.297,z+.285,.688,1.04,'timetable');
 for(const u of [x-.161,x+.834]){
  p.box(u,y+.97,z+.23,.949,1.898,.414,'#acc2c4');
  p.box(u,y+1.429,z+.446,.829,.759,.087,iron);
  p.panel(u,y+1.433,z+.496,.77,.663,'paper','#cedbc9');
  p.panel(u,y+1.671,z+.501,.711,.127,'paper','#254969');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   p.panel(u+(i-1)*.224,y+1.204+j*.142,z+.503,.194,.109,'paper',i===0?'#d28e5a':'#538779');
  }
  p.box(u,y+.956,z+.492,.954,.141,.266,iron);
  p.box(u-.259,y+1.041,z+.532,.179,.023,.127,'#2375aa');
  p.panel(u,y+.663,z+.451,.517,.135,'paper',iron);
  p.panel(u,y+.695,z+.461,.438,.026,'lamp','#adf0aa');
  p.panel(u,y+2.112,z+.292,.932,.301,'ticket');
  p.panel(u,y+.257,z+.443,.543,.153,'vent');
 }
 block(x,z+.165,2.967,.961);
}

function queues(p,ground,block){
 for(const {x,bay}of southShelters){
  if(!bay)continue;
  const u=x-3.832,v=bay==='g3'?-1872.412:-1871.58;
  const at=(a,b,h=.097)=>[u+a,ground(u+a,v+b)+h,v+b];
  for(const side of [-1,1]){
   const a=side*.546;
   p.quad(at(a,.041),at(a+.065,.041),at(a+.065,2.96),at(a,2.96),'#f8f1dc');
  }
  for(const d of [.138,1.92,2.911]){
   p.quad(at(-.51,d),at(.563,d),at(.563,d+.063),at(-.51,d+.063),'#f5eedb');
  }
  p.tri(at(-.296,.683),at(.334,.683),at(.021,.318),'#f2ede2');
  p.quad(at(-.095,.686),at(.138,.686),at(.138,1.055),at(-.095,1.055),'#f1e8cf');
 }
 const x=-1300.911,z=-1892.993;
 const pt=(u,v)=>[x+u,ground(x+u,z+v)+.158,z+v];
 p.quad(pt(-.901,.422),pt(.901,.422),pt(.901,-.422),pt(-.901,-.422),'#eaf7d5','taxi');
 for(const s of [-1,1]){
  const v=.53*s;
  p.quad(pt(-1.416,v),pt(2.423,v),pt(2.423,v+.08),pt(-1.416,v+.08),'#fdf2d0');
 }
 for(const [u,v,c]of [[-1277.339,-1868.509,'#684c43'],[-1293.132,-1893.665,'#a85b39'],
  [-1216.039,-1869.862,'#3d495b']]){
  carryOn(p,u,ground(u,v)+(v< -1880?.14:.09),v,c,v< -1880?1:-1);
  block(u,v,.449,.273);
 }
 for(const [u,v,w,i]of [[-1274.454,-1867.583,1.412,0],[-1236.052,-1868.183,2.003,1],
  [-1291.536,-1893.958,2.472,2],[-1318.985,-1893.875,2.157,1]]){
  flowers(p,u,ground(u,v)+(v< -1880?.133:.069),v,w,i);
  block(u,v,w+.063,.765);
 }
}

export function hachijoWaiting(p,ground,block){
 crossings(p,ground);
 fittings(p,ground,block);
 taxi(p,ground,block);
 queues(p,ground,block);
 airportTickets(p,ground,block);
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

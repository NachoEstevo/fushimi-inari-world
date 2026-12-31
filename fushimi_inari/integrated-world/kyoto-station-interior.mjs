import {lastStep,squareX,stairHeight,terraceHeight} from './kyoto-station-stairs.mjs';
import {stationLobby} from './kyoto-station-lobby.mjs';

const metal='#788185',aluminum='#c2c5c1',graphite='#26313b',trim='#3b484d';
const glazing=['#587583','#496270','#3a555f','#687d89'];

// Set the terraces back one bay per flight. Passing the square reveals
// the upper flights, light strips and shop fronts under the structural grid.
function terraces(p,side){
 const z=side===1?-2085.3:-2106.7,angle=side===1?Math.PI:0;
 const pz=u=>z-side*u,ledges=new Map();
 for(let j=0;j<19;j++){
  const x=-1290.21-j*5.75;
  const floor=stairHeight(x,-2096)??terraceHeight;
  const opening=(j>=3&&j<=5)||(side===1&&j<=2);
  const start=30.12+4.32*Math.max(opening?3:0,Math.floor((floor-36)/4.32));
  const top=side===1?86.16:81.84;
  p.box(x,start+(top-start)*.5,z,5.75,top-start,.55,graphite);
  for(let y=start;y<top-.5;y+=4.32){
   const tint=glazing[(j+Math.round(y*3))%4];
   p.panel(x,y+1.91,pz(.312),5.59,3.49,'window',tint,angle);
   const light=(j*13+Math.floor(y))%7;
   if(light<2)p.panel(x,y+2.8,pz(.347),5.21,.143,'lamp','#f9deaf',angle);
   if(y<floor-1)continue;
   // One continuous run for each level, split only at real openings.
   // Adjacent five-metre bays had duplicate faces inside the balcony.
   const courses=ledges.get(y.toFixed(2))??[];
   if(!courses.length)ledges.set(y.toFixed(2),courses);
   const last=courses.at(-1);
   if(last&&last.left-x<2.88)last.left=x-2.875;
   else courses.push({left:x-2.875,right:x+2.875,y});
   p.beam([x-2.83,y+.15,pz(1.35)],[x-2.83,y+1.04,pz(1.35)],.062,metal);
   if(light===3)p.panel(x,y+2.51,pz(.37),3.11,1.25,side>0?'cafe':'tea','#fff',angle);
  }
  p.box(x-2.85,(start+top)*.5,pz(.38),.155,top-start,.34,metal);
  p.box(x,top,pz(.74),5.77,.35,2.2,aluminum);
  // Warm linear lighting underneath the terrace nosing.
  if((j%2===0||j===1)&&x<squareX+11.8){
   const h=stairHeight(x,-2096);
   p.box(x,h+1.13,pz(2.4),4.56,.42,.31,'#55585b');
   p.panel(x,h+1.14,pz(2.57),4.41,.19,'lamp','#ffeece',angle);
  }
 }
 for(const courses of ledges.values())for(const {left,right,y}of courses){
  const x=(left+right)*.5,w=right-left;
  p.box(x,y,pz(.73),w,.33,1.54,'#939598');
  p.box(x,y-.21,pz(1.42),w,.08,.14,trim);
  p.box(x,y+1.04,pz(1.35),w,.072,.083,aluminum);
  p.beam([right-.045,y+.15,pz(1.35)],[right-.045,y+1.04,pz(1.35)],.062,metal);
 }
}

function arrivals(p){
 const bottom=30.11;
 // Recess the barrier line and expose the ticket hall behind it.
 for(let j=0;j<12;j++){
  const x=-1283.2+j*5.63;
  p.box(x,bottom+2.82,-2082.6,5.52,5.5,.17,glazing[j%4]);
  p.panel(x,bottom+2.14,-2082.7,5.38,3.86,'window','#c3d6d0',Math.PI);
  p.box(x-2.74,bottom+3.09,-2082.84,.16,6.12,.39,metal);
  p.box(x,bottom+5.31,-2083.12,5.5,.17,.77,ivory(j));
  p.panel(x,bottom+5.23,-2083.54,4.39,.113,'lamp','#fff',Math.PI);
 }
 // Track information grouped above the gates.
 for(const x of [-1266.34,-1238.86]){
  p.box(x,bottom+8.69,-2086.91,17.8,2.31,.58,graphite);
  p.panel(x,bottom+8.68,-2087.221,17.55,2.16,'departures','#fff',Math.PI);
  p.box(x,bottom+9.93,-2086.93,18.03,.13,.8,metal);
 }
 for(let j=0;j<16;j++){
  const x=-1296.6+j*5.75;
  p.box(x,43.17,-2080.99,5.7,.32,1.35,metal);
  p.box(x,44.36,-2081.48,5.7,.076,.08,aluminum);
  p.box(x,43.79,-2081.49,.12,1.16,.094,aluminum);
  p.panel(x,48.32,-2080.53,5.23,1.38,'window','#c2a88a',Math.PI);
  p.panel(x,43.05,-2081.73,5.38,.073,'lamp','#f8e3bf',Math.PI);
 }
 for(let j=0;j<18;j++){
  const x=-1297+j*5.2;
  p.panel(x,35.89,-2112.06,3.85,.127,'lamp','#ffe2aa',Math.PI);
  p.box(x,35.98,-2111.99,4.15,.28,.11,trim);
  p.box(x,36.77,-2112.02,.074,1.69,.088,aluminum);
 }
}
function ivory(index){return index%2?'#acb5b5':'#e1ddd1';}

// The east end closes the long view from the upper terrace. Split the
// window ribbons at every structural bay and wrap the connecting decks.
function eastCourt(p){
 for(let j=0;j<6;j++){
  const z=-2108.45+5.04*j;
  p.box(-1206.53,54.8,z,1.32,46.43,5.04,graphite);
  for(let k=0;k<10;k++){
   const y=32.78+k*4.32;
   p.panel(-1207.23,y,z,4.89,3.76,'window',glazing[(j+k)%4],-Math.PI/2);
   if((j*3+k)%5===0)p.panel(-1207.253,y+1.41,z,4.72,.139,'lamp','#ffdf9c',-Math.PI/2);
   p.box(-1207.41,y+2.04,z,.56,.31,5.13,metal);
  }
  p.box(-1207.41,54.41,z-2.52,.66,46.62,.176,aluminum);
 }
 for(let k=0;k<4;k++){
  const y=44.26+6.06*k,end=-1230.32+k*2.04;
  p.box(end+10.38,y,-2095,20.88,.59,31.2,'#49525a');
  p.box(end,y+.16,-2095,.28,1.19,31.25,metal);
  p.box(end-.066,y+1.39,-2095,.19,.091,31.23,aluminum);
  for(let j=0;j<13;j++){
   const z=-2110.43+2.57*j;
   p.box(end-.023,y+.61,z,.13,1.53,.094,aluminum);
   if(j<12)p.panel(end-.172,y-.17,z+1.29,2.31,.107,'lamp','#ffecd9',-Math.PI/2);
  }
 }
 p.box(-1224.47,65.11,-2095.32,.73,5.54,5.54,graphite);
 p.panel(-1224.86,65.11,-2095.32,5.42,5.42,'clock','#fff',-Math.PI/2);
}

function rooftop(p){
 const y=stairHeight(lastStep+.68,-2096);
 // Granite headers on the broad upper pavement.
 for(let i=0;i<9;i++)p.box(lastStep+1.12*i,y+.003,-2096,.018,.007,16,'#666969');
 for(let i=-6;i<=6;i++)p.box(lastStep+5,y+.004,-2096+i*1.18,9.98,.009,.021,'#767777');
 for(let i=0;i<2;i++)p.box(lastStep+9.21+i*.47,y+.009,-2096,.067,.018,15.62,'#ccab63');
 // End screen and deep roof reveal behind the street-level sightline.
 for(let j=0;j<8;j++){
  const z=-2103+2*j;
  p.box(lastStep-2.5,y+1.32,z,.56,2.71,1.95,'#325160');
  p.box(lastStep-2.17,y+1.22,z-.92,.15,2.96,.15,aluminum);
  p.panel(lastStep-2.18,y+1.33,z,1.74,2.08,'window','#fff',Math.PI/2);
 }
 p.box(lastStep-2.25,y+2.72,-2096,.85,.11,16,'#9c9287');
 for(const s of [-1,1]){
  const z=-2096+s*8;
  for(const x of [lastStep+1.5,lastStep+5.8,squareX+4,squareX+10]){
   const a=stairHeight(x,-2096);
   p.box(x,a+.25,z,2.75,.55,.99,'#867a6a');
   for(let i=0;i<9;i++)p.box(x+i*.29-1.15,a+.66,z,.37,.36+Math.sin(x+3*i)*.11,.77,i%2?'#5f7c47':'#56734a');
  }
 }
}

export function finishStation(p,block){
 terraces(p,-1);terraces(p,1);arrivals(p);rooftop(p);eastCourt(p);
 stationLobby(p,block);
 // Gallery and handrails looking back down the valley.
 const x=-1269.98;
 for(const side of [-1,1]){
  const u=x+side*3.12;
  for(let j=0;j<14;j++){
   const z=-2110.8+j*2.42;
   p.box(u,40.6,z,.24,.27,2.39,metal);
   p.panel(u+side*.14,40.65,z,2.19,.105,'lamp','#ffeecc',side*Math.PI/2);
  }
 }
 for(const side of [-1,1]){
  const z=-2096+side*8.89;
  p.beam([-1350,77.5,z],[-1213,77.5,z],.14,metal,6);
  for(let j=0;j<12;j++){
   const u=-1343+j*11.49;
   p.beam([u,77.5,z],[u,76.27,z],.05,metal);
   p.box(u,76.23,z,.79,.27,.67,trim);
   for(const s of [-1,1])p.panel(u+s*.42,76.13,z,.62,.236,'lamp','#fff',s*Math.PI/2);
  }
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

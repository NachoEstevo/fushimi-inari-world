import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {crossingMaterial,crossingUV} from './nara-crossing-deck.mjs';
import {crossingPost} from './nara-crossing-signals.mjs';

// The photographed south crossing has a concrete infill, ochre edge
// paint, dark flangeways and diagonal hatching outside the traffic lane.
// The painted seams below run along the skew road, not across the rails.
function skewDeck(p,spec,track){
 const point=(u,d,y)=>spec.section(track,track.cross+d-1.08*u)(u,y);
 const band=(a,b,l,r,y,t,print='paper')=>{
  p.quad(point(l,a,y),point(l,b,y),point(r,b,y),point(r,a,y),t,print);
 };
 for(let i=0;i<14;i++){
  const start=-4.9+i*.7,stop=start+.7;
  const paint=i%3?'#bbb3a5':'#afa597';
  band(start,stop,-.424,.424,-.005,paint);
  for(const s of [-1,1]){
   const strip=(lo,hi,y,t)=>s>0?band(start,stop,lo,hi,y,t):band(start,stop,-hi,-lo,y,t);
   strip(.424,.498,-.009,'#31291f');
   strip(.571,.62,-.009,'#3e382f');
   strip(.62,1.08,-.005,paint);
   strip(1.08,1.17,-.004,'#9e917c');
  }
  if(i%2)band(start,start+.014,-.42,.42,-.003,'#635c4f');
 }
 for(const [u,v]of [[-.412,.412],[-1.17,-.63],[.63,1.17]]){
  for(const end of [-1,1]){
   band(end<0?-4.85:4.68,end<0?-4.68:4.85,u,v,-.001,'#d79a44');
   for(let k=0;k<3;k++){
    const a=end*(4.63-k*.22),b=end*(4.36-k*.22);
    const q=[point(u,a,-.001),point(u,a-end*.105,-.001),
        point(v,b-end*.105,-.001),point(v,b,-.001)];
    if(end>0)q.reverse();
    p.quad(...q,'#e4a74b');
   }
  }
  band(-2.76,-2.62,u,v,-.001,'#efe8d4');
  band(2.54,2.68,u,v,-.001,'#d79a44');
 }
 for(const s of [-1,1]){
  for(const [u,v]of [[-1.17,-.61],[-.45,.45],[.61,1.17]]){
   const a=point(u,4.9*s,-.006),b=point(v,4.9*s,-.006);
   const q=[a,[a[0],a[1]-.31,a[2]],[b[0],b[1]-.31,b[2]],b];
   if(s<0)q.reverse();
   p.quad(...q,'#746655');
  }
 }
}

// The tracks intersect the lane obliquely. Sample both inner edges at
// the same road offset so the filler and drainage channel share vertices
// with the two approach decks, even where their grades differ.
function middleDeck(p,spec){
 const edge=(i,d,h)=>{
  const track=spec.tracks[i],u=i?-1.17:1.17;
  return spec.section(track,track.cross+d-1.08*u)(u,h);
 };
 const span=(a,b,h,k,color,print='paper')=>p.quad(
  edge(0,a,h),edge(0,b,k),edge(1,b,k),edge(1,a,h),color,print);
 for(let i=0;i<14;i++){
  const a=-4.9+i*.7;
  span(a,a+.7,-.004,-.004,i%2?'#9b9488':'#928d84');
  if(i%2)span(a,a+.018,0,0,'#554e48');
 }
 for(const [lo,hi,col]of [[-2.76,-2.62,'#efe8d4'],[2.54,2.68,'#d79a44']]){
  span(lo,hi,0,0,col);
 }
 for(const s of [-1,1]){
  span(s*4.765-.085,s*4.765+.085,.001,.001,'#d79a44');
  span(s*5.042-.142,s*5.042+.142,-.013,-.013,'#b5afa2','half');
  const a=s*5.184,l=edge(0,a,-.013),r=edge(1,a,-.013);
  const face=[l,r,edge(1,a,-.314),edge(0,a,-.314)];
  if(s>0)face.reverse();
  p.quad(...face,'#524b41');
  // Angular returns cover the earth just outside the lane.
  span(a-.045,a+.045,-.009,-.009,'#353839');
 }
}

function serviceCase(p,x,y,z){
 const angle=-1.171,ca=Math.cos(angle),sa=Math.sin(angle);
 const point=(u,h,v)=>[x+u*ca+v*sa,y+h,z+v*ca-u*sa];
 p.box(...point(0,.075,0),.645,.288,.456,'#908677',angle);
 p.box(...point(0,.613,0),.585,.814,.389,'#bdbcb2',angle);
 p.box(...point(0,1.041,0),.637,.069,.449,'#797972',angle);
 p.panel(...point(0,.672,.201),.53,.258,'stripe','#d4caaa',angle);
 for(const h of [.292,.33,.368])p.panel(...point(0,h,.201),.32,.018,'paper','#60594d',angle);
 p.box(...point(-.213,.49,.21),.039,.124,.063,'#615d51',angle);
}

function gate(group,material,x,y,z,yaw){
 const p=railParts(crossingUV);
 const glass={beam:(a,b,r,_,n)=>p.beam(a,b,r,'#4c1b12',n,true)};
 crossingPost(p,[glass,glass],0,0,0,1);
 for(let i=0;i<17;i++){
  const point=k=>[-.36,1.05+k*.34,.032*k];
  p.beam(point(i),point(i+1),.056-.0018*i,i%2?'#222421':'#e2ac35',6,i===16);
 }
 p.box(-.36,1.01,0,.15,.53,.224,'#222421');
 const mesh=p.flush(group,material,'Inari · south gate');
 mesh.position.set(x,y,z);mesh.rotation.y=yaw;
}

function repeater(p,x,y,z){
 for(let i=0;i<12;i++){
  p.beam([x,y+i*.31,z],[x,y+.31+i*.31,z],.067,i%2?'#24241f':'#eeaf47',8);
 }
 for(const s of [-1,1]){
  p.beam([x+s*.36,y+2.9,z],[x-s*.36,y+3.68,z],.082,'#e6b844',4,true);
 }
 p.box(x,y+.15,z,.41,.34,.41,'#84786e');
 p.beam([x,y+.8,z-.13],[x,y+2.87,z-.13],.015,'#383534');
 for(let i=0;i<9;i++)p.beam([x-.17,y+1.12+.19*i,z-.13],[x+.17,y+1.12+.19*i,z-.13],.016,'#383534');
 p.box(x,y+.52,z,.24,.4,.39,'#827e71');
}

export function buildJizoCrossing(parent,spec,colliders){
 const group=new THREE.Group();group.name='Inari · Jizo crossing';parent.add(group);
 const material=crossingMaterial(),p=railParts(crossingUV);
 for(const track of spec.tracks)skewDeck(p,spec,track);
 middleDeck(p,spec);
 for(const [x,z]of [[-137.95,151.498],[-137.657,152.192]]){
  const y=spec.ground(x,z);
  serviceCase(p,x,y,z);
  colliders.push({type:'box',args:[x,z,.322,.228,-1.171,y-.12,y+1.08,'inari_south_case']});
 }
 // This gate is static. The animated Kyoto service starts north of it.
 for(const [x,z,angle]of [[-142.05,141.55,1.217],[-146.329,155.237,1.217+Math.PI],[-137.88,150.75,null]]){
  const y=spec.ground(x,z);
  if(angle===null)repeater(p,x,y,z);
  else gate(group,material,x,y,z,angle);
  colliders.push({type:'cylinder',args:[x,z,.26,y,y+3.78,'inari_south_gate']});
 }
 p.flush(group,material,'Inari · south crossing flangeways');
 const stats={batches:0,triangles:0};
 for(const mesh of group.children){
  stats.triangles+=mesh.geometry.index.count/3;stats.batches++;
 }
 return stats;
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

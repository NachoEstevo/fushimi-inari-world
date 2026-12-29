import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {buildCrossingDeck,crossingMaterial,crossingUV} from './nara-crossing-deck.mjs';

const black='#191b1a',yellow='#e7b332',steel='#747974',orange='#da792b';

export function crossingPost(p,banks,x,y,z,face){
 const yaw=face*Math.PI/2;
 const pos=(u,h,v)=>[x+face*u,y+h,z+face*v];
 p.box(x,y+.1,z,.52,.29,.55,'#797369');
 for(let i=0;i<11;i++)p.beam(pos(0,.14+i*.296,0),pos(0,.14+(i+1)*.296,0),.081,i%2?black:yellow,8);
 for(const u of [-.14,.14]){
  p.beam(pos(-.13,1.04,u),pos(-.13,2.97,u),.017,black);
 }
 for(let i=0;i<8;i++)p.beam(pos(-.13,1.09+i*.24,-.14),pos(-.13,1.09+i*.24,.14),.013,black);
 // Crossing boards lie in the vertical plane facing people on the road.
 for(const s of [-1,1]){
  const mark=t=>pos(.136+s*.037,3.195+t*.445,s*t*.445);
  p.beam(mark(-1),mark(1),.097,yellow,4,true);
  for(const t of [-.66,.36])p.beam(mark(t),mark(t+.3),.099,black);
 }
 p.beam(pos(0,3.43,0),pos(0,3.77,0),.046,black);
 p.beam(pos(-.07,3.632,0),pos(.166,3.632,0),.105,black,8,true);
 // One pair of signal banks for both approaches. Only the emission changes.
 for(const side of [-1,1]){
  const h=2.238+side*.244,v=-.332;
  p.beam(pos(0,h,0),pos(0,h,v),.049,black);
  p.box(...pos(.043,h,v),.145,.399,.394,black);
  p.beam(pos(.115,h,v),pos(.175,h,v),.17,'#393832',12);
  p.box(...pos(.204,h+.174,v),.213,.032,.341,black);
  for(const s of [-1,1])p.box(...pos(.186,h+.124,v+.167*s),.14,.098,.024,black);
  banks[side<0?0:1].beam(pos(.169,h,v),pos(.179,h,v),.134,'#fff',12,true);
 }
 p.box(...pos(.108,1.413,0),.058,.42,.56,'#544f46');
 p.panel(...pos(.14,1.413,0),.527,.39,'warning','#fff',yaw);
 p.box(...pos(0,.638,0),.429,.86,.476,orange);
 p.panel(...pos(.219,.778,0),.47,.27,'stripe','#e3d6c1',yaw);
 p.box(...pos(.224,.42,0),.064,.235,.364,steel);
 p.box(...pos(0,1.077,0),.467,.078,.51,'#484742');
 p.box(...pos(-.185,.849,0),.24,.476,.35,black);
 p.beam(pos(-.46,1.05,0),pos(.115,1.05,0),.143,steel,8,true);
 p.panel(...pos(.151,1.042,0),.158,.185,'stop','#fff',yaw);
}

function crossingArm(p){
 const length=8.2;
 for(let i=0;i<20;i++){
  const at=k=>[0,length*k/20,0];
  p.beam(at(i),at(i+1),.055-.021*i/20,i%2?black:yellow,6,i===19);
 }
 p.box(0,-.049,0,.174,.41,.221,black);
 p.box(0,-.268,0,.211,.232,.205,orange);
 p.box(0,.755,0,.067,.632,.118,'#ad3020');
 for(const sign of [-1,1])p.panel(sign*.045,.749,0,.098,.151,'stop','#fff',sign*Math.PI/2);
}

export function buildNaraSignals(group,spec,surfaces,profile,pending){
 const p=railParts(crossingUV),material=crossingMaterial(),arms=[],lights=[];
 const banks=[railParts(),railParts()];
 buildCrossingDeck(group,spec,profile,material);
 for(const [i,[x,z]]of [[-210.65,-89.65],[-199.2,-81.0]].entries()){
  const y=surfaces.height(x,z),sign=i?-1:1;
  crossingPost(p,banks,x,y,z,-sign);
  const hinge=new THREE.Group();hinge.name='Inari · gate '+(i?'east':'west');
  hinge.position.set(x+sign*.36,y+1.05,z);hinge.userData.dynamic=true;
  group.add(hinge);
  const arm=railParts(crossingUV);crossingArm(arm);
  arm.flush(hinge,material,'Inari · striped arm');arms.push({group:hinge,sign});
  pending.push({type:'cylinder',args:[x,z,.3,y,y+3.76,'inari_crossing_device']});
 }
 p.flush(group,material,'Inari · signal heads and gate motors');
 for(const [i,bank]of banks.entries()){
  const lamp=new THREE.MeshStandardMaterial({color:'#641b13',emissive:'#ff1f11',emissiveIntensity:0,roughness:.43});
  const mesh=bank.flush(group,lamp,'Inari · paired red lenses '+i);
  mesh.castShadow=false;lights.push({material:lamp,side:i?1:-1});
 }
 const stats={batches:0,triangles:0};
 group.traverse(o=>{if(o.isMesh){stats.batches++;stats.triangles+=o.geometry.index.count/3;}});
 return {arms,lights,stats};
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

import {frame} from './kyoto-kiyomizu-timber.mjs';
import {roof,cedar,ash,plaster,charcoal,ridge,cappedWall} from './kyoto-kenninji-timber.mjs';
import {lantern} from './kyoto-kenninji-halls.mjs';
import {taxi} from './kyoto-cab.mjs';
import {axis} from './kyoto-kodaiji-access.mjs';
import {lamps,steps} from './kyoto-kodaiji-grounds.mjs';

export function sideGate(p,w,d,h,full,title){
 for(const s of [-1,1]){
  const u=(w*.313)*s;
  for(const z of [-d*.278,d*.278]){
   p.box(u,.077,z,.527,.391,.53,ash);
   p.beam([u,.113,z],[u,h-.097,z],.194,cedar,full?7:4);
   p.box(u,.509,z,.345,.52,.328,charcoal);
  }
  p.box(u,h-.409,0,.31,.217,d-.387,cedar);
  p.box(u,h*.354,0,.157,h*.858,d*.589,charcoal);
  p.panel(u-.086*s,h*.361,0,d*.573,h*.842,'door','#eee2d3',Math.PI/2*s);
 }
 p.box(0,h-.538,.27*d,w*.727,.212,.236,cedar);
 p.box(0,h-.328,0,w*.799,.311,d*.721,charcoal);
 roof(p,w,d,h,d*.421,full,'gable');
 if(title)p.panel(0,h-.737,d*.291,1.311,.597,title);
}

function wallClimb(p,grade,side,full){
 const n=full?26:13;
 function vertex(i,w,h){
  const x=665.97+58.719*i/n,z=-3718.62+3.032*i/n+side*(w+2.548);
  return [x,grade(x,z)+h,z];
 }
 for(let i=0;i<n;i++){
  const a=(w,h)=>vertex(i,w,h),b=(w,h)=>vertex(i+1,w,h);
  const h=side<0?1.867:1.441;
  p.quad(a(-.216,-.374),b(-.216,-.374),b(-.216,.535),a(-.216,.535),'#8a8372','stone',.297,.846);
  p.quad(a(-.188,.491),b(-.188,.491),b(-.188,h),a(-.188,h),plaster,'paper',.834,.872);
  p.quad(a(.192,-.119),b(.192,-.119),b(.192,h),a(.192,h),'#bcb19f');
  for(const s of [-1,1])p.quad(a(.357*s,h),b(.357*s,h),b(0,h+.21),a(0,h+.21),'#cdcfc9','kawara');
  p.quad(a(-.348,h-.163),b(-.348,h-.163),b(-.357,h),a(-.357,h),'#eee9d9','endTiles');
  if(full)p.beam(a(0,h+.235),b(0,h+.235),.068,ridge);
 }
}
function smallHall(p,w,d,h,full){
 p.box(0,h*.384,0,w*.811,h*1.152,d*.769,plaster);
 p.box(0,-.019,0,w*.861,.811,d*.806,'#726355');
 const n=Math.round(w*.235)+1;
 for(let j=0;j<n;j++){
  const x=(j+.5)*w*.77/n-w*.385;
  p.panel(x,h*.5,d*.387,w*.739/n,h*.893,'lattice');
  if(full)p.box(x-w*.381/n,h*.476,d*.411,.154,h*.968,.191,cedar);
 }
 roof(p,w,d,h,d*.354,false,'gable');
}

export function approach(parts,plots,grade,paths,full){
 steps(parts,paths,grade,true);
 for(const side of [-1,1])wallClimb(parts,grade,side,full);
 const gate=frame(parts,729.309,grade(729.309,-3715.229),-3715.229,-Math.PI/2-.081);
 sideGate(gate,7.031,6.524,3.711,full,'gate');
 for(const s of [-1,1])cappedWall(gate,6.02*s,0,6.933,2.227,full);
 const p=frame(parts,664.318,grade(664.318,-3715.87),-3715.87,-Math.PI/2-.041);
 p.box(0,.147,0,.851,.531,.877,ash);
 p.box(0,1.39,0,.517,2.168,.531,'#aba493');
 p.panel(0,1.416,.282,.469,1.992,'stele');
 p.box(1.971,1.176,0,2.434,2.909,1.723,plaster);
 p.panel(1.971,1.453,.881,1.831,.841,'lantern');
 roof(frame(p,1.971,0,0,0),3.244,2.682,2.881,.953,false,'gable');
 const west=plots.get(522959940);
 sideGate(frame(parts,west.x,grade(west.x,west.z),west.z,-Math.PI/2),4.356,3.411,2.948,false);
 for(const id of [522959941,522959942,522959932,186984801]){
  const {x,z,w,d}=plots.get(id);
  if(id===522959932)smallHall(frame(parts,x-.612,grade(x,z),z,-.037),w*.89,d,3.581,false);
  else smallHall(frame(parts,x,grade(x,z),z,axis),w,d,id===186984801?5.137:3.468,false);
 }
 const tower=frame(parts,716.456,grade(716.456,-3704.46),-3704.46,axis);
 tower.box(0,.014,0,6.492,.863,6.481,ash);
 for(const u of [-2.226,2.226])for(const v of [-2.226,2.226]){
  tower.beam([u,.383,v],[u*.85,4.168,v*.85],.237,cedar,6);
  tower.box(u*.881,3.891,v*.888,1.286,.334,1.132,charcoal);
 }
 tower.box(0,3.817,0,4.423,.367,.557,charcoal);
 tower.beam([0,1.087,0],[0,3.492,0],.828,'#555949',9,true);
 for(const h of [1.143,1.311,2.826,3.167])tower.beam([0,h,0],[0,h+.12,0],.912,'#383b30',9);
 roof(tower,7.114,7.322,4.615,3.017,false);
 if(full)for(const [x,z] of lamps.slice(0,5))lantern(parts,x,z,grade(x,z),.853);
}

export function quarters(parts,plots,grade,full){
 for(const id of [191037928,541086554,541086546,653725966,653725967,527257253,527257255]){
  const {x,z,w,d}=plots.get(id);
  const kuri=id===191037928;
  const q=frame(parts,x,grade(x,z),z,kuri?axis+Math.PI/2:axis);
  const span=kuri?d:w,depth=kuri?w:d;
  const h=kuri?4.681:id===541086546?3.921:id===527257255?3.056:2.773;
  smallHall(q,span,depth,h,full);
  if(kuri){
   const a=frame(q,0,0,0,-Math.PI/2);
   a.box(0,4.208,10.304,18.117,.433,.366,charcoal);
   for(let i=-3;i<=3;i++){
    const y=6.77-1.86*Math.abs(i);
    a.box(i*2.286,4.423+y*.5,10.339,.211,y,.199,cedar);
   }
   for(const y of [5.192,6.685,8.161,9.663])a.box(0,y,10.383,(11.924-y)*2.628,.201,.227,charcoal);
  }
  if(id===541086554)q.panel(0,1.742,d*.419,2.551,.84,'lantern');
  if(id===527257253)q.panel(0,2.065,d*.406,2.903,.683,'frieze');
 }
 const screen=frame(parts,820.416,75.241,-3782.521,-.081);
 cappedWall(screen,0,0,47.691,2.338,false);
 const row=frame(parts,752.912,73.931,-3735.428,axis);
 cappedWall(row,-9.726,0,7.159,1.888,full);
 cappedWall(row,5.395,0,15.826,1.888,full);
 const back=frame(parts,767.939,75.301,-3742.65,axis);
 cappedWall(back,0,0,16.69,1.736,full,true);
 const hut=frame(parts,822.761,grade(822.761,-3709.94),-3709.94,axis);
 smallHall(hut,11.892,8.934,3.774,full);
}
export function forecourt(parts,grade,full){
 const p=frame(parts,744.912,grade(744.912,-3667.348),-3667.348,axis);
 if(full){
  for(const [x,z,s] of [[751.139,-3653.17,1],[755.162,-3652.696,-1],[728.113,-3682.53,0]]){
   taxi(frame(parts,x,grade(x,z),z,Math.PI/2+axis),0,0,0,s,!s);
  }
 }
 for(let i=0;i<8;i++){
  const a=748.982+i*3.752,b=-3656.602+i*.421;
  const x=a-.652,z=b+5.21;
  parts.beam([a,grade(a,b)+.047,b],[x,grade(x,z)+.037,z],.049,'#fbf7ed');
 }
 // Short blocks around the memorial forecourt preserve the long view
 // across the city and leave the public crossing through the lot clear.
 for(const u of [-14,-9,9,14]){
  p.box(u,.117,13.747,.227,.764,.233,'#7d7f72');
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

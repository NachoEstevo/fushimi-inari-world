import {shopFrame} from './kyoto-shop-wares.mjs';
import {aspect} from './kyoto-underground-prints.mjs';
import {prints} from './kyoto-underground-art.mjs';
import {passageFloor as y} from './kyoto-underground-access.mjs';

// The street gallery uses 35 glass-fronted 1.75 × .93 × .40 m cases.
// The north bank has 11 openings opposite six. Locations and dimensions
// follow the operator's gallery plan, with original Kyoto-themed displays.
// https://kyoto-ekimaeshinko.com/wp-content/uploads/2023/09/a9fab2da96fef91974eef0e82396d978.pdf
const galleries=[
 [4,1,6.821,5],[8,1,10.23,7],[8,-1,26.67,6],
 [11,1,13.746,11],[11,-1,22.785,6]
];
const ink='#343938',chrome='#b7b5aa',paper='#fff4d6',cedar='#764831',gold='#e6b95c';
export const recessed=i=>i>=4&&i<=11?.406:0;

function wallFrame(p,s,t,d){
 // The axis meets the wall on a diagonal near a miter. Align cases
 // to the wall tangent, or a frame can vanish into the tile at a bend.
 const edge=t=>s.point(t,d*(s.width(t)+recessed(s.i)));
 const [x,z]=edge(t),[u,v]=edge(t+.5);
 return shopFrame(p,{x,z,a:Math.atan2(d*(v-z),d*(x-u))},y);
}

function fan({pt,p,face},u,h,w,color){
 const hinge=pt(u,h,.213);
 const at=(i,r)=>pt(u+w*r*Math.sin((i-4)*.291),h+w*r*Math.cos((i-4)*.291),.216+.011*(i%2));
 for(let i=0;i<8;i++){
  p.tri(hinge,at(i,.523),at(i+1,.523),i%2?cedar:gold);
  p.quad(at(i,.521),at(i+1,.521),at(i+1,1),at(i,1),i%2?color:paper);
 }
 face(u,h,.217,.046,.033,'#c5923b');
}

function feature(p,s,t,d,j){
 const f=wallFrame(p,s,t,d),{face,shelf,jamb,panel}=f;
 const id=prints[(j*7+s.i)%prints.length][0];
 face(0,1.435,.05,1.872,1.064,ink);
 face(0,1.435,.061,1.748,.929,paper);
 for(const side of [-1,1]){
  jamb(side*.875,1.435,.216,.93,.4,chrome);
  shelf(0,1.435+side*.465,.216,1.75,.4,chrome);
  face(side*.894,1.435,.421,.042,1.012,chrome);
  face(0,1.435+side*.485,.421,1.832,.044,chrome);
 }
 shelf(0,1.886,.221,1.655,.151,'#fffce1','lamp',1.69,1.52);
 if(j%7===4){
  fan(f,-.347,1.163,.441,'#b23a23');fan(f,.341,1.223,.37,'#256256');
  face(0,1.094,.089,.569,.057,cedar);
 }else if(j%5===1){
  for(const side of [-1,1]){
   const key=side<0?id:prints[(j+3)%prints.length][0];
   face(side*.418,1.479,.117,.807,.503,cedar);
   panel(side*.418,1.479,.128,.746,.746/aspect(key),key);
   face(side*.418,1.149,.144,.314,.046,ink);
  }
 }else panel(0,1.434,.13,1.654,1.654/aspect(id),id);
 face(0,1.437,.419,.014,.922,'#e5e4db');
 face(.039,1.057,.426,.073,.068,ink);
}

function frontage(p,s,t,d,id){
 const {face,panel,shelf,jamb}=wallFrame(p,s,t,d);
 const large=id==='camera'||id==='hotel'||id==='tower';
 const width=large?4.593:2.714;
 face(0,1.323,.05,width,2.729,ink);
 panel(0,1.075,.079,2.627,2.627/aspect('doorway'),'doorway');
 for(const k of [-1,1]){
  jamb(k*(width*.5-.022),1.308,.21,2.664,.403,chrome);
  if(large){
   face(k*1.805,.532,.095,.91,.985,cedar);
   panel(k*1.805,1.532,.091,.91,1.041,'kiosk');
  }
 }
 shelf(0,2.713,.215,width,.41,chrome);
 shelf(0,2.692,.263,width-.083,.125,'#fff5dc','lamp',1.38,1.38);
 const w=large?1.49:1.89;
 panel(0,2.399,.278,w,w/aspect(id),id);
}

function billboard(p,s,t,d,id,w){
 const {face,panel,shelf}=wallFrame(p,s,t,d);
 const h=w/aspect(id);
 face(0,1.441,.061,w+.151,h+.138,ink);
 face(0,1.441,.076,w+.087,h+.078,chrome);
 panel(0,1.441,.091,w,h,id);
 shelf(0,1.491+h*.5,.143,w+.049,.226,chrome);
}

export function passageCases(p,sections){
 let displays=0;
 for(const [i,d,start,n]of galleries){
  for(let j=0;j<n;j++)feature(p,sections[i],start+j*2.107,d,displays++);
 }
 // Side entrances face their mapped OSM branches. Glazed tenant doors
 // sit behind the wall line and do not open into fictitious passages.
 for(const [i,t,d,id]of [
  [4,24.184,-1,'tower'],[7,3.614,-1,'camera'],[7,21.515,-1,'camera'],
  [8,49.327,1,'gallery'],[10,10.168,-1,'hotel']
 ])frontage(p,sections[i],t,d,id);
 for(const [i,t,d,id,w]of [
  [4,8.776,-1,'tower',2.629],[4,16.295,-1,'rail',1.754],[4,22.516,1,'name',3.18],
  [5,4.27,-1,'camera',2.63],[5,7.97,-1,'camera',2.63],[5,9.19,1,'lake',1.75],
  [6,5.297,1,'bridge',1.75],[6,8.21,-1,'gallery',3.2],[6,11.48,1,'rail',1.75],
  [7,7.116,1,'fire',2.63],[7,13.07,-1,'torii',1.75],[7,17.35,1,'spire',1.75],
  [8,5.531,-1,'camera',2.63],[8,16.725,-1,'spring',1.75],[8,27.73,1,'rail',1.75],
  [8,33.28,1,'gallery',3.11],[8,43.643,-1,'hotel',2.63],[9,6.174,1,'lake',1.75],
  [9,7.261,-1,'red',1.75],[10,3.225,-1,'rail',1.75],[10,5.864,1,'fire',2.63],
  [11,6.178,-1,'hotel',2.63],[11,9.233,1,'gallery',3.116],[11,17.53,-1,'fire',2.63]
 ])billboard(p,sections[i],t,d,id,w);
 return displays;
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

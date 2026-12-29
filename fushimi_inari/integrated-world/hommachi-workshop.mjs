import {houseFrame} from './hommachi-shell.mjs';
import {gardenPot} from './hommachi-stock.mjs';

const wood='#513a2d',metal='#676461',wall='#d2cabd';
const roofId='4676fcc4-1208-402c-b43e-54aab7f27c71';

// Tanka and a lower, shuttered neighbour occupy a single PLATEAU roof.
// Use the remaining north strip only when it is still vacant in OSM.
export function shutteredAnnex(features,trace,ground){
 const match=features.buildings.find(b=>b.id==='way/626177626');
 if(match?.points.length!==7||Math.hypot(match.points[0][0]+162.99,match.points[0][2]+367.922)>.02)return;
 const ring=[[-163.409,-374.127],[-162.963,-368.174],[-179.442,-368.213],[-179.903,-372.821]];
 if(features.buildings.some(({points:p})=>p?.some(q=>q[0]>-179.91)&&p.some(q=>q[0]<-162.96)&&
    p.some(q=>q[2]>-374.13)&&p.some(q=>q[2]<-368.17)))return;
 return houseFrame('bldg_'+roofId+'_annex',ring,0,4.17,'storehouse','#b7a590',trace,ground);
}

function tiles(d,w,y,depth,rise){
 const p=i=>[i*w/4,y+.026,depth],top=i=>[i*w/4,y+rise,-.062];
 for(let i=-2;i<2;i++)d.quad(p(i),p(i+1),top(i+1),top(i),'#a6a9ad','kyotoTile',.83,1);
 d.block(0,y-.081,depth-.021,w,.158,.189,wood,'board');
 d.block(0,y-.028,depth+.084,w,.103,.09,'#5f6264','board');
 for(const s of [-1,1])d.triangle(p(s*2),top(s*2),[s*w/2,y,-.052],wood);
}

export function annexFront(d,w){
 d.panel(0,1.811,.017,w,4.777,'limewash',wood);
 for(const u of [-.248*w,.248*w]){
  d.block(u,1.191,.057,.473*w,2.426,.119,'#443733','board');
  d.panel(u,1.193,.124,.449*w,2.282,'shutter','#434653');
  d.block(u,.083,.168,.445*w,.056,.118,metal,'board');
  d.panel(u,.752,.133,.221,.048,'paper','#151615');
  d.panel(u,3.224,.043,.434*w,.646,'lattice',wood);
 }
 d.block(0,2.496,.284,w,.112,.603,'#302525','board');
 for(const x of [-w*.491,w*.491]){
  d.block(x,1.968,.136,.106,3.958,.207,wood,'board','post');
  d.block(x*.943,1.247,.181,.067,2.535,.096,metal);
 }
 tiles(d,w,2.596,.673,.311);tiles(d,w,3.657,.479,.547);
}

// Service yard on the other side of Hommachi. The ochre lean-to and
// the partly visible, unfinished wooden stock refer to the 2013 walk.
// The use of the yard and the precise parcel are interpretive.
export function workshopCourt(d){
 d.block(0,1.347,-2.894,8.425,3.404,.182,'#a39783','limewash');
 d.block(1.632,1.374,-.021,4.928,3.525,.252,'#c0bab0','limewash');
 d.block(1.057,1.133,.158,1.151,2.291,.089,'#555451','board');
 d.panel(1.057,1.113,.213,1.019,2.176,'shutter','#938f86');
 d.block(1.431,1.019,.243,.039,.272,.037,wood);
 d.panel(2.849,1.942,.112,1.632,1.117,'slats',wood);
 d.block(2.85,2.583,.177,1.993,.072,.522,metal);
 d.block(-3.864,1.175,.042,.821,2.925,.217,'#afa69d','tile');
 for(const u of [-3.559,-.784]){
  d.block(u,1.332,.137,.429,3.413,.443,wall,'tile');
  for(const [y,w,h]of [[.169,.491,.389],[2.991,.497,.107],[3.109,.67,.092],[3.243,.342,.183],[3.364,.419,.064]]){
   d.block(u,y,.132,w,h,w,metal,'tile');
  }
 }
 for(const s of [1,-1])d.block(1.609,3.03,s*.118,5.133,.237,.106,'#78756c','brickField');
 // Four real bends give the sheet a curved profile and a real silhouette.
 const fold=(i,z)=>[-2.193-Math.cos(i*Math.PI/6)*1.445,1.847+Math.sin(i*Math.PI/6)*.672,z];
 for(let i=0;i<6;i++){
  d.quad(fold(i+1,-2.809),fold(i,-2.809),fold(i,-.122),fold(i+1,-.122),'#cca764','linen');
  for(const z of [-2.504,-1.319,-.114])d.quad(fold(i,z),fold(i+1,z),fold(i+1,z+.047),fold(i,z+.047),metal);
 }
 for(let j=0;j<7;j++){
  const x=-3.211+j*.131,v=-.948-.031*(j%3),h=1.245+j%4*.307;
  const at=(s,y)=>[x+s-.167*y,y,v-.189*y];
  d.quad(at(-.056,0),at(.056,0),at(.056,h),at(-.056,h),j%3?'#ab4428':'#c38d62','board');
 }
 for(const y of [.134,.274,.415])d.block(-2.092,y,-1.828,1.941,.115,.152,'#ba5135','board');
 d.block(-3.512,1.042,-1.37,.114,2.239,2.98,wall,'tile');
 d.block(-.862,1.042,-1.37,.114,2.239,2.98,wall,'tile');
 gardenPot(d,3.218,.022,.477,.301,'#855638');
}

export function rearHouse(d,w,h){
 // Timber lattice, plaster gable and projecting eave by the barber.
 const u=w/2;
 d.quad([-u,-.58,0],[u,-.58,0],[u,h,0],[-u,h,0],wall,'limewash',.34,1);
 d.block(0,.234,.051,w,.463,.174,'#8c8476','brickField');
 for(let j=-2;j<=2;j++){
  const x=w*.187*j;
  d.block(x,1.418,.114,w*.184,1.976,.135,wood,'board');
  d.panel(x,1.532,.192,w*.158,1.528,'lattice','#917757');
  d.panel(x,3.854,.086,w*.163,1.652,'slats','#735749');
 }
 for(let j=-1;j<=1;j++)d.block(j*(u-.051),h*.489,.096,.119,h,.231,wood,'board','post');
 d.block(0,3.008,.052,w,.269,.233,wood,'board');
 tiles(d,w,2.56,.883,.431);tiles(d,w,h-.738,1.077,.802);
 gardenPot(d,-u+.441,.017,.418,.339,'#965837');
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

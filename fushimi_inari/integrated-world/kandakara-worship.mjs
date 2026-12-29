import {precinctPanels} from './precinct-timber-panels.mjs';
import {finishOffering,sakakiVase,sakeBottle,saltDish,waterJar} from './shrine-offering-set.mjs';

// Relative to the offering table, facing out of the hall. The slats close
// the old sight line through the rear floor into the terrain. All of the
// furnishings, including the water offering, share one vertex-colour pass.
export function kandakaraWorship(group,materials,origin,yaw,targets,effect,eave){
 const p=precinctPanels(group),{box,face}=p;
 const brass=0xd2a455,oak=0x805135,lacquer=0x8d291e,ink=0x30211b;
 box(0,.08,-1.6,5.26,3.1,.12,0x241b19);
 for(let i=-14;i<=14;i++){
  const h=.15+.04*Math.cos(i*.39);
  box(i*.176,h,-1.525,.167,2.95,.05,i%3===0?0x59301f:0x533425);
 }
 // Continue the upper lintel into the sides and pick out the roof boss.
 for(const s of [-1,1]){
  for(const y of [-.58,.64,eave-.26])box(2.35*s,y,-.09,.112,.117,2.71,oak);
  for(const z of [.9,-.32,-1.40])box(2.33*s,(eave-1)/2,z,.115,eave+1,.112,oak);
  box(s*2.271,eave-.294,1.991,.098,.076,.018,brass);
 }
 box(0,eave+.424,1.66,.314,.634,.142,ink);
 box(0,eave+.424,1.738,.253,.592,.021,brass);
 box(0,eave+.424,1.754,.217,.56,.018,0x272923);
 // Recessed paired doors, metalwork and a narrow transom.
 for(const s of [-1,1]){
  box(.335*s,.27,-1.466,.647,1.48,.07,0x713720);
  for(let i=0;i<5;i++)box(s*(.086+.123*i),.29,-1.407,.1,1.36,.045,0x894729);
  for(const y of [-.38,.2,.91]){
   box(.343*s,y,-1.376,.665,.094,.049,oak);
   box(.572*s,y,-1.341,.214,.052,.032,brass);
  }
  box(.056*s,.2,-1.335,.068,.227,.034,brass);
  box(.057*s,.21,-1.307,.028,.058,.026,ink);
  for(let i=0;i<8;i++)box(s*(.864+i*.087),.14,-1.31,.026,2.01,.051,oak);
  box(.85*s,-.39,-.96,.113,.99,.124,ink);
 }
 for(const y of [1,1.18])box(0,y,-1.394,3.12,.077,.135,ink);
 for(let i=-11;i<=11;i++)box(i*.114,1.09,-1.388,.034,.132,.06,oak);
 // Lacquered shelf and paired stands in front of the grille.
 box(0,.016,-.967,2.03,.217,.475,lacquer);
 box(0,.138,-.965,2.12,.047,.524,ink);
 box(0,.106,-.691,2.01,.018,.02,brass);
 for(const s of [-1,1]){
  sakakiVase(face,.838*s,.162,-.97,3+s,1.42);
  sakeBottle(face,.563*s,.162,-1.02,s>0);
  saltDish(face,.351*s,.162,-.92);
  box(s*.585,.007,-.012,.23,.014,.246,ink);
  sakakiVase(face,s*.585,.014,-.012,4+s,1.07);
 }
 box(0,-.077,.25,1.54,.057,.049,0x654129);
 box(0,.019,0,.396,.038,.28,0x926445);
 box(0,.044,0,.422,.018,.31,0xdeae78);
 const {mesh,triangles}=finishOffering(p,group,materials,targets,{
  title:'Kandakara · water offering',prompt:'Offer water',reach:1.92,
  description:'A porcelain jar on a cypress tray.',sound:'porcelain',effect,
  message:'You set a jar of water on the tray.'
 },()=>waterJar((vertices,...rest)=>{
  face(vertices.map(([x,y,z])=>[x*1.78,.053+y*1.78,z*1.78]),...rest);
 },0,0,0));
 mesh.position.set(...origin);mesh.rotation.y=yaw+Math.PI;
 return triangles;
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

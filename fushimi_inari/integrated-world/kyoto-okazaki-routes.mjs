import {wayLine} from './kyoto-aeon-walk.mjs';

// The west bank of Jingū-michi gives the first unobstructed view above
// the canal. Leave by the opposite footway past the Kyocera Museum.
export function toriiRoute(paths){
 const line=wayLine(paths,[[542775402,0,9],-477208143,-477208141,-477208140,477208135,
  1571276785,477208138,1571276786,[-477208130,0,3],-550606852,-550606853,-267446931]);
 // Keep the outside shoulder clear of the projecting shop corner as
 // the walk turns onto the crossing at Higashiōji.
 line[8][0]+=.209;
 return line;
}
export function heianRoute(paths){
 return wayLine(paths,[-267446909,-432878477,-267446934,-593337089,-432825137,
  [-435150748,21,23],-593337093,-1574219234,-593337091]);
}

// These gravel plazas are mapped as pedestrian areas with no centre
// line. Cross their interior to the marked stair on each side of the
// Ryūbi-dan terrace. The parapet along its central bay is continuous.
const approach=[896.123,-5332.226],centre=[889.6,-5463.8];
export function heianCourtRoute(paths){
 return [approach,[894.924,-5336.49],[891.753,-5358.32],
  ...wayLine(paths,[427050665,427050673,427050663]),
  [891.753,-5409.921],[864.158,-5435.241],
  ...wayLine(paths,[426372162]),[864.158,-5451.612],centre];
}
export function keageRoute(paths){
 return [centre,[918.883,-5451.642],...wayLine(paths,[-426372163]),
  [918.883,-5434.957],[891.753,-5408.581],
  ...wayLine(paths,[-427050663,-427050673,-427050665]),[891.753,-5358.32],[894.924,-5336.49],
  ...wayLine(paths,[593337091,1574219234,593337093,[-435150748,20,22],-593337108,-593337104,
   -307712878,-432878486,-267446932,477208124,-306349256,[433050409,6],733871271,433050392,
   267446892,[733871272,0,3],-316672209,[267446905,1],267446911,267446894,267446899,[267446912,0,3]])];
}

// Back out via the public steps. The bridge crossing the incline is a
// different level, never a shortcut from the disused tracks underneath.
export function nanzenjiRoute(paths){
 const approach=wayLine(paths,[[-267446912,0,3],-267446899,-267446894,-267446911,
  -267446905,[733871272,10],267446901,[267446925,0,2],732000946,267446895]);
 const street=wayLine(paths,[25146508]);
 const edge=street.slice(2,-1).map(([x,z],i)=>{
  const [u,v]=street[i+1],[s,t]=street[i+3],scale=2.27/Math.hypot(s-u,t-v);
  return [x+(t-v)*scale,z-(s-u)*scale];
 });
 return [...approach,...edge,...wayLine(paths,[316390213,316390204,[482601723,0,2],190876249])];
}
export function suirokakuRoute(paths){
 return wayLine(paths,[759332765,759332764,836842179,316390209,837293816,[732000955,0,2],
  [-755376927,0,2],[81676938,6,9],-837513939,-316390219]);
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

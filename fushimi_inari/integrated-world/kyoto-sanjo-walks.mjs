import {wayLine} from './kyoto-aeon-walk.mjs';

// Two northbound walks from the ends of the covered Nishiki aisles.
// The clipped pieces of Shinkyōgoku meet at z -4622.
export function shinkyogokuRoute(gojo,sanjo){
 const north=wayLine(gojo,[[-1568699671,0,6],-1568699672,-37278116]);
 const east=wayLine(sanjo,[-37278116,[-465069400,0,2],-465069402]);
 return [...north,...east.slice(1)];
}

export function teramachiRoute(gojo){
 return wayLine(gojo,[[481603641,6],625917363,625917359,1563083304]);
}

// From the Kawaramachi end of Sanjō Meitengai back to the junction of
// Teramachi and the westward road to the Museum of Kyoto.
export function sanjoEastRoute(gojo,sanjo){
 const arcade=wayLine(sanjo,[465069402,465069400,481603640]);
 return [...arcade,...wayLine(gojo,[481603640]).slice(1)];
}

// Branch from castle_approach at the southwest corner of Karasuma
// and Oike. The gate and lawn use the forecourt of the former school.
export function mangaRoute(sanjo){
 const approach=wayLine(sanjo,[-267676703,476097629]);
 return [...approach,[-1198.683,-4974.285],[-1213.27,-4974.285],[-1213.27,-4961.31],
  [-1216.86,-4951.93],[-1227.18,-4951.93]];
}

// Rokkaku has two small stairways and a stone footbridge. At the
// east end cross the Shinkyōgoku aisle to the gate of Seigan-ji.
export function seiganjiRoute(gojo){
 const park=wayLine(gojo,[[-66705749,1],-547209761,-547209760,547209768,-547209767,
  547209769,-547209763,-547209762,[37278127,1],[1148854936,0,2]]);
 return [...park,...wayLine(gojo,[862874100,862874101]),[-464.212,-4477.317]];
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

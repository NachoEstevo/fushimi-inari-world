// Estimate from two supplied June 2012 courtyard views, anchored to the mapped
// reception frontage. These are not surveyed dimensions or present-day claims.
export function northCourtPlantingLayout(features){
  const hall=features.buildings.find(b=>b.id==='way/105449708');
  const shops=features.buildings.find(b=>b.id==='way/305214356');
  const stairs=features.paths.find(p=>p.id==='way/1106589424');
  if(!hall||!shops||!stairs)return null;
  const west=Math.min(...hall.points.map(p=>p[0]));
  const front=hall.points.filter(p=>p[0]<west+.8);
  const midZ=(Math.min(...front.map(p=>p[2]))+Math.max(...front.map(p=>p[2])))/2;
  return {center:[west-5.6,midZ+.36],radii:[2.5,2.1],curbHeight:.22,
    hallId:hall.id,shopId:shops.id,stairsId:stairs.id,estimated:true};
}
export function ellipseBoundary(spec,angle){return [spec.center[0]+Math.cos(angle)*spec.radii[0],spec.center[1]+Math.sin(angle)*spec.radii[1]];}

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

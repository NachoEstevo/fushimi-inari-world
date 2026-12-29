// © OpenStreetMap contributors. Ordered N → S in the viewer's local X/Z.
// Use the two crossing nodes as common anchors for the ground and rails.
// Preserve the short ground-mask envelope and its shader's segment budget.
export const railTraces=[
 {id:'way/30430501',points:[[-311.750,-128.329],[-312.406,-97.137],[-312.826,-63.775]]},
 {id:'way/335685468',points:[[-314.815,-130.322],[-315.234,-108.581],[-315.909,-80.996],[-316.028,-63.931]]}
];
const curve=[
 [[-311.996,-44.606],[-310.007,-26.260],[-307.435,-9.585],[-303.795,9.228],[-298.777,28.253]],
 [[-315.234,-43.993],[-310.646,-6.980],[-306.002,14.371],[-302.080,29.299]]
];

export function railEdgeX(nodes){
 return z=>{
  let n=1;
  while(n<nodes.length-1&&nodes[n][1]<z)n++;
  const [a,b]=nodes[n-1],[c,d]=nodes[n];
  return a+(z-b)*(c-a)/(d-b);
 };
}

export const southCurveX=railTraces.map(({points},i)=>railEdgeX([points.at(-1),...curve[i]]));

export function keihanTracks({track}){
 return railTraces.map(({id,points},i)=>{
  const u=-i*track.trackSpacing,start=track.local(u,25);
  const nodes=[start,...points,...curve[i]],xAt=railEdgeX(nodes);
  return {id,u,start,nodes,xAt,crossingZ:[points[0][1],points.at(-1)[1]]};
 });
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

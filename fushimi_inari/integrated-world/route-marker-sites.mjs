// Small setbacks from the sampled route markers at six fixed locations.
// Apply after thinning, so moving one stone shoe cannot move the next lamp.
// Last column is the gravel or court finish above the ground sampler.
const sites=[
  [164.369,7.665,163.947,7.789,.16],       // Myōbu torii footing
  [188.518,20.623,189.090,20.991,0],       // Senbon south guardian
  [250.209,72.341,249.764,72.855,.14],     // Okusha approach paving
  [265.004,-17.906,265.187,-18.306,0],     // Standing stone lantern
  [1203.751,-177.464,1204.191,-177.464,0], // Mitsurugi crossing
  [949.565,-213.122,949.628,-212.686,0]    // Cedar trunk
];

export function seatRouteMarkers(positions,ground){
  for(const [x,z,u,v,lift] of sites){
    const marker=positions.find(([a,,b])=>Math.abs(a-x)<.002&&Math.abs(b-z)<.002);
    if(!marker)continue;
    const y=ground(u,v);
    if(!Number.isFinite(y)||Math.abs(y+lift-marker[1])>.45)continue;
    marker[0]=u;marker[1]=y+lift;marker[2]=v;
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

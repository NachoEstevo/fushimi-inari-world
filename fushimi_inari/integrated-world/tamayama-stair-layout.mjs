// Continuous rail joints follow the already-resolved tread profile. Averaging
// incident tread tops avoids little horizontal rail steps at every riser.
export function tamayamaStairRailLayout(network){
  return flightRailLayout(network,'way/105449693');
}

// OSM 626313768 explicitly records handrail:center=yes and joins the 6 m
// Okumiya upper landing 1392716577. Video 06:05 confirms the brown twin-tube
// dividing assembly on this flight; its tube spacing/height are inferred.
export function okumiyaStairRailLayout(network){
  return flightRailLayout(network,'way/626313768');
}

function flightRailLayout(network,id){
  const flight=network.segments.filter(s=>s.id===id&&s.stair);
  if(!flight.length)return null;
  const joints=flight.map((s,i)=>[s.a[0],(s.ya+(flight[i-1]?.yb??s.ya))/2+.84,s.a[2]]);
  const last=flight.at(-1);joints.push([last.b[0],last.yb+.84,last.b[2]]);
  return {flight,joints};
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

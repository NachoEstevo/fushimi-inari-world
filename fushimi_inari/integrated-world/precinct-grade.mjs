// Architectural source levels, independent of the old procedural mountain.
// Sideways extension is intentional: the mapped court is wider than the old 44 m strip.
export function precinctLevel(z){
  if(z>=6.5)return 0;
  if(z>=2.5)return 1.6*(6.5-z)/4;
  if(z>=-19.6)return 1.6;
  if(z>=-22.2)return 1.6+1.6*(-19.6-z)/2.6;
  return 3.2;
}

// Video shows one connected lower courtyard, not an independent DEM mound
// beneath each building. Keep a broad level interior and release at its edges.
export function lowerCourtBlend(x,z,existing,level){
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  const side=1-smooth((Math.abs(x)-28)/5);
  const front=smooth((-z-2.5)/3);
  const rear=1-smooth((-z-33)/7);
  const weight=side*front*rear;
  return existing+(level-existing)*weight;
}

// Local coordinates of the preserved Naihaiden stair flight. Nine authored
// steps rise from 1.6 to 3.2 m between z=-19.6 and -22.2.
export function sanctuaryCourtBlend(x,z,existing,datum){
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  const weight=(1-smooth((Math.abs(x)-26)/14))*smooth((-z-7)/4)*(1-smooth((-z-58)/12));
  const level=z>=-19.6?1.6:z>=-22.2?1.6+1.6*(-19.6-z)/2.6:3.2;
  return existing+(datum+level-existing)*weight;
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

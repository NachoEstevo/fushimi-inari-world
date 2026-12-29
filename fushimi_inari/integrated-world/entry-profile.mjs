// Local metres in the preserved GLB. Counts and dimensions describe the
// adapted podium, not a measured OSM step_count.
export const entryFlights=[
  {count:11,width:9.2,start:6.5,end:3.4,bottom:0,rise:2.1},
  {count:4,width:3.6,start:-5,end:-3.4,bottom:1.6,rise:.5}
];
export function entryHeight(x,z,base){
  for(const f of entryFlights){
    const t=(z-f.start)/(f.end-f.start);
    if(Math.abs(x)<=f.width/2&&t>=0&&t<=1)return f.bottom+f.rise*t;
  }
  if(Math.abs(x)<=1.85&&z>=-3.4&&z<=3.4)return 2.1;
  return base;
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

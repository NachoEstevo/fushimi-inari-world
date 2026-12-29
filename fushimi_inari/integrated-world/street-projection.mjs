export function projectedHeight(segments,x,z){
 let closest=Infinity,y;
 for(const s of segments){
  const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],u=x-s.a[0],v=z-s.a[2];
  const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz)));
  const distance=Math.hypot(u-dx*t,v-dz*t);
  if(distance<closest){closest=distance;y=s.ya+(s.yb-s.ya)*t;}
 }
 return y;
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

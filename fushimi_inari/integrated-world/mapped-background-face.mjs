// Metres along the OSM edge from a to b. Depth > 0 goes toward (dz, -dx).
// Colours are linear bytes multiplied by the shared mineral surface.
// Panels and sills occupy only the street side of the original geometry.
export function backgroundFace(a,b,y,append){
 const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz),ux=dx/w,uz=dz/w;
 function quad(p,q,r,s,color,top=color){
  const points=[p,q,r,s];
  for(const i of [0,2,1,0,3,2]){
   const [u,v,d]=points[i];
   append('mineral',[a[0]+u*ux+d*uz,y+v,a[2]+u*uz-d*ux],[u/3,(v+d)/3],i<2?color:top);
  }
 }
 function panel(x,bottom,z,width,h,color,top=color){
  const l=x-width/2,r=x+width/2,t=bottom+h;
  quad([l,bottom,z],[r,bottom,z],[r,t,z],[l,t,z],color,top);
 }
 function band(x,bottom,z,width,h,color){
  const l=x-width/2,r=x+width/2;
  panel(x,bottom,z,width,h,color);
  quad([l,bottom,0],[r,bottom,0],[r,bottom,z],[l,bottom,z],[47,42,39],[105,98,87]);
 }
 return {w,quad,panel,band};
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

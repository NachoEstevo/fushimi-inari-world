// The two centre lines converge to less than the full width of two torii
// near Okusha. Fit the gate to its own half without moving the walk line.
export function fittedPortal(path,d,yaw,other,index){
  const point=path.at(d/path.total).point;
  let gap=Infinity;
  for(let i=1;i<other.length;i++){
    const a=other[i-1],b=other[i],dx=b[0]-a[0],dz=b[2]-a[2];
    if(Math.abs(point[0]-a[0])>4||Math.abs(point[2]-a[2])>4)continue;
    const t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[2]-a[2])*dz)/(dx*dx+dz*dz||1)));
    gap=Math.min(gap,Math.hypot(point[0]-a[0]-dx*t,point[2]-a[2]-dz*t));
  }
  const inner=index===0?1:-1;
  const shift=Math.max(0,Math.min(.25,(2.22-gap)*.5));
  const center=[point[0]-inner*shift*Math.cos(yaw),point[1],point[2]+inner*shift*Math.sin(yaw)];
  return {point:center,yaw,inner,shift,reach:gap*.5+shift-.044};
}

// Compress just the inner overhang, beyond the post. The outer end, mortises,
// clear span and inscription meshes stay where the artist placed them. TSL
// applies these local-root offsets after the instance transform.
export function headerTrim(portal,yaw,sx,halfWidth){
  const reach=Math.max(.995,Math.min(halfWidth,portal.reach/sx));
  const k=portal.inner*sx*(reach-halfWidth)/(halfWidth-.98);
  return [k*Math.cos(yaw),-k*Math.sin(yaw),portal.inner];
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

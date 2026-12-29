import * as THREE from 'three';
import {wallX,wallYaw} from './keihan-station-platform.mjs';

// P2 looks across the tracks to P1. The roof and the row of round columns
// follow the slightly oblique east wall. Set out between the door openings.
// https://www.keihan.co.jp/location/traffic/02.html
// https://note.com/newdays_auroras/n/n82f34b5389ee
export const postLines=[-199.41,-193.58,-187.82,-184.74,-179.03,-173.56,-167.98,-162.31,-155.89];
export const canopy={width:9.13,length:50,yaw:wallYaw+Math.PI/2,z:-176.695};
export const canopyX=z=>wallX(z)-canopy.width/2+.135;
export const postX=z=>wallX(z)-5.69;
export function roofOutline(){
 const {width,length,z,yaw}=canopy,c=Math.cos(yaw),s=Math.sin(yaw);
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
  const x=i*(width/2-.08),d=j*(length/2-.08);
  return [canopyX(z)+c*x+s*d,0,z+c*d-s*x];
 });
}

// A closed section terminating inside other beams needs no caps. The lights
// are viewed from below, including through the windows of a moving car.
export function section(parts,material,width,height,length,x,y,z){
 const g=new THREE.BoxGeometry(width,height,length);
 const index=g.index.array;
 g.setIndex(new THREE.BufferAttribute(new Uint16Array([...index.slice(0,12),...index.slice(18,24)]),1));
 parts.put(g.translate(x,y,z),material);
}

export function stationCanopy(parts,p,floor,collider){
 const {width,length,yaw,z}=canopy;
 const beam=(w,h,d,x,y,Z,m)=>parts.put(new THREE.BoxGeometry(w,h,d).rotateY(yaw).translate(x,floor+y,Z),m);
 beam(width,.13,length,canopyX(z),3.24,z,p.dark);
 for(const Z of postLines){
   const x=postX(Z);
   parts.put(new THREE.CylinderGeometry(.155,.155,3.18,20,1,true).translate(x,floor+1.59,Z),p.red);
   collider(x,Z,.31,.31,yaw,floor,floor+3.18,'keihan-canopy-post');
 }
 for(let Z=-200;Z<=-154;Z+=3.2){
  const x=wallX(Z);
  beam(.055,3.18,.075,x-.095,1.59,Z,p.dark);
  beam(width-.05,.11,.10,canopyX(Z),3.11,Z,p.wallBand);
  parts.box(.34,.07,1.34,-302.4,floor+3.035,Z,p.metal);
  for(const sign of [-1,1]){
    section(parts,p.light,.065,.025,1.22,-302.4+sign*.10,floor+2.99,Z);
    const strip=new THREE.PlaneGeometry(.058,1.8).rotateX(Math.PI/2).rotateY(yaw);
    parts.put(strip.translate(x-8.186+sign*.071,floor+2.974,Z),p.light);
  }
 }
}

// Broad, fixed sky bounce from the open rail side and the pale inner wall.
// Narrow reflections and direct illumination still follow the moving eye
// and sun. Shared vertex colours cost no extra material or per-frame work.
export function columnFinish(color,i,nx,nz,h,tint){
 const window=Math.max(0,-nx*.86+nz*.51);
 const wall=Math.max(0,nx*.73-nz*.68);
 const bounce=.79-.16*nx+.68*window**3+.38*wall**3;
 const sheen=.71*window**20+.42*wall**15;
 const k=bounce*(h<.25?.71:h>2.93?.91:1);
 color[i]=(tint?.r??1)*(k+sheen);
 color[i+1]=(tint?.g??1)*(k+sheen*3.25);
 color[i+2]=(tint?.b??1)*(k+sheen*5.72);
}
export function shadeLacquer(group,red,floor){
 const mesh=group.children.find(o=>o.material===red);
 if(!mesh)return;
 const {position:p,normal:n}=mesh.geometry.attributes;
 const color=new Float32Array(3*p.count);
 for(let i=0;i<p.count;i++){
  if(Math.abs(n.getY(i))>.05)color.fill(1,3*i,3*i+3);
  else columnFinish(color,3*i,n.getX(i),n.getZ(i),p.getY(i)-floor);
 }
 mesh.geometry.setAttribute('color',new THREE.BufferAttribute(color,3));
 red.vertexColors=true;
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

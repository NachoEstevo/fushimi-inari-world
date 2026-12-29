import * as THREE from 'three';
import {gehaidenPanels} from './gehaiden-context-r96.mjs?v=96-release';

// Single repeating woven motif. Its own mip chain keeps the far border
// continuous rather than flickering white dashes between each reed.
function brocade(){
  const n=96,bytes=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=(x+.5)/n-.5,v=(y+.5)/n-.5;
    const a=Math.atan2(u,v),r=Math.hypot(u,v);
    const flower=.28+.063*Math.cos(4*a);
    const stroke=Math.abs(r-flower)<.024||Math.abs(r-.144)<.019||r<.048;
    const weave=((((x>>1)+y)&1)?9:0)+5*Math.sin(x*17+y*3);
    const i=(y*n+x)*4;
    bytes[i]=(stroke?25:55)+weave;bytes[i+1]=(stroke?35:73)+weave;bytes[i+2]=(stroke?59:111)+weave;bytes[i+3]=255;
  }
  const map=new THREE.DataTexture(bytes,n,n);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipMapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;map.name='Gehaiden · woven quatrefoil';
  return map;
}

function pattern(mesh){
  const {uv,position:p}=mesh.geometry.attributes;
  mesh.material.map=brocade();mesh.material.color.set(0xffffff);
  for(let i=0;i<p.count;i+=3){
    // Each of the previously merged boxes has its own unit UVs.
    const panel=Array.from({length:3},(_,k)=>p.getY(i+k));
    const isBorder=Math.max(...panel)-Math.min(...panel)<.2;
    for(let j=i;j<i+3;j++)uv.setXY(j,uv.getX(j)*(isBorder?14:1),uv.getY(j)*(isBorder?1:21));
  }
}

export function dressGehaidenBlinds(scene,{sheet,beam,put},m){
  const group=scene.getObjectByName('gehaiden source-referenced architectural completion R95');
  const paper=group?.children.find(o=>o.geometry.attributes.position.count===6720*3);
  const indigo=scene.getObjectByName('Gehaiden R96 timber stage soffit and indigo woven borders')
    ?.children.find(o=>o.material.name==='R96 Gehaiden indigo woven border');
  const reeds=group?.children.find(o=>o.geometry.attributes.position.count===9024*3);
  if(!paper||!indigo||!reeds)return 0;
  pattern(indigo);reeds.material.color.set('#c59049');paper.material.color.set('#f9f2df');
  paper.removeFromParent();paper.geometry.dispose();
  const sheets=[],panels=gehaidenPanels();
  for(const {x,z,width,yaw} of panels){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const at=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d];
    // A thin cord, short ties and two genuine zig-zag folded streamers.
    beam(at(-width*.55,5.47,.176),at(width*.55,5.47,.176),.009,paper.material,.009,5);
    for(const side of [-1,1]){
      const u=side*width*.353;
      for(const sign of [-1,1])for(let i=0;i<4;i++){
        const a=i*.082,b=a+.085,t=i%2===0?1:-1;
        const section=(v,q)=>at(u+sign*(.052+t*(v-.042)*.77+q),5.47-a-v,.177+.13*(a+v)+.017*(i%2));
        const a0=section(0,-.026),a1=section(0,.026),b0=section(b-a,-.026),b1=section(b-a,.026);
        sheets.push(...a0,...b0,...b1,...a0,...b1,...a1);
      }
      const start=at(u,4.19,.015);
      const tassel=new THREE.CylinderGeometry(.025,.052,.183,7,1,true).translate(0,-.094,0);
      put(tassel.translate(...start),m.blackNemakiMat);
      beam(at(u,4.118,.015),at(u,4.154,.015),.038,m.vermilionMat,.032,8);
    }
  }
  sheet(sheets,paper.material);
  return panels.length;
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

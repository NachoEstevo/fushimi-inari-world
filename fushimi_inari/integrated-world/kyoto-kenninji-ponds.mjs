import * as THREE from 'three';
import {frame} from './kyoto-kiyomizu-timber.mjs';
import {cobble} from './kyoto-maruyama-shore.mjs';
import {tilt} from './kyoto-kenninji-access.mjs';

const ponds=[[356692070,39.721],[356692895,40.372]];
export function pondSurface(root,plots,material){
 const pos=[],index=[],geometry=new THREE.BufferGeometry();
 for(const [id,level] of ponds){
  const outline=plots.get(id).points.slice(0,-1).map(([x,,z])=>new THREE.Vector2(x,z));
  const first=pos.length/3;
  for(const {x,y} of outline)pos.push(x,level,y);
  for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(outline,[]))index.push(c+first,b+first,a+first);
 }
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geometry.setIndex(index);
 geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Kyoto · Hōjō and Senpatsu ponds';mesh.matrixAutoUpdate=false;
 root.add(mesh);return mesh;
}
export function pondBridge(parts,plots,full){
 const p=frame(parts,93.414,0,-3738.331,tilt);
 for(const [id,y] of ponds){
  const {outline}=plots.get(id);
  for(let j=1;j<outline.length;j++){
   const [x,z]=outline[j-1],[u,v]=outline[j];
   const n=Math.ceil(Math.hypot(x-u,z-v)/(full?1.574:5.141));
   const at=(i,h)=>[x+(u-x)*i/n,y+h,z+(v-z)*i/n];
   for(let i=0;i<n;i++){
    p.quad(at(i,-.972),at(i+1,-.972),at(i+1,.077),at(i,.077),'#857560','rock',.412,.609);
    if(full){
     const [a,,b]=at(i,0),r=.917+.197*Math.sin(i*3+j);
     cobble(p,a,y-.127,b,r,.427+.144*Math.cos(i+j),i*167+j*338,i%3!==1);
     if(i%2===0)for(let k=0;k<9;k++){
      const angle=k*2.39996+i,dx=Math.sin(angle),dz=Math.cos(angle),t=r*.53;
      p.tri([a+dx*t+.043,y-.143,b+dz*t],[a+dx*t-.041,y-.113,b+dz*t],
       [a+dx*r,y+.19+.4*Math.sin(k*.47),b+dz*r],k%2?'#9ba758':'#687438');
     }
    }
   }
  }
 }
 // The bridge spans only the narrow neck of Hōjō-ike. The high
 // stone parapets are visible on axis from the outer south lane.
 const n=full?14:8;
 const point=(i,u,h=0)=>[u,39.93+Math.sin(i/n*Math.PI)*.754+h,135.856+11.192*i/n];
 for(let j=0;j<n;j++){
  p.quad(point(j,-1.716),point(j+1,-1.716),point(j+1,1.716),point(j,1.716),'#b9af98','stone');
  for(const sign of [-1,1]){
   const x=1.736*sign;
   p.quad(point(j,x,-.472),point(j+1,x,-.472),point(j+1,x),point(j,x),'#958c7b','stone',.451,1);
   p.beam(point(j,x,.819),point(j+1,x,.819),.118,'#aaa58f');
   if(full)p.beam(point(j,x,.398),point(j+1,x,.398),.082,'#a39e8d');
   if(j%2===0)p.beam(point(j,x,-.164),point(j,x,1.067),.161,'#999688',4,true);
  }
 }
 for(const sign of [-1,1]){
  const z=141.45+6.68*sign;
  p.box(0,39.436,z,3.489,1.003,2.248,'#ada891');
  for(const x of [-1.741,1.741])p.box(x,40.41,z,.414,1.279,.413,'#a19b89');
 }
 if(full)for(let i=0;i<43;i++){
  const a=i*2.39996,x=(i%3?-7.154:8.672)+2.781*Math.sin(a),z=144.62+4.873*Math.cos(1.7*a);
  const r=.153+.107*Math.sin(i*.679);
  const edge=j=>[x+r*Math.cos(j*.933+i),39.763+.012*Math.cos(j*2.178),z+r*Math.sin(j*.933+i)];
  for(let j=0;j<6;j++)p.tri([x,39.752,z],edge(j),edge(j+1),j%3?'#66903f':'#76994b');
  if(i%7===4)for(let j=0;j<8;j++){
   const a=j*2.39996,b=j%2?.165:.117;
   p.tri([x-.061,39.752,z-.026],[x+.059,39.763,z+.031],
    [x+b*Math.cos(a),39.938+.049*Math.cos(j),z+b*Math.sin(a)],j%3?'#f4cbcc':'#fff0d5');
  }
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

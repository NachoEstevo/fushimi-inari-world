import * as THREE from 'three';
import {channel,pondY} from './kyoto-maruyama-access.mjs';
import {cobble} from './kyoto-maruyama-shore.mjs';

// One wet surface runs from the hidden lip of the fall to Hyōtan-ike.
export function gardenWater(root,plan,material){
 const edge=plan.areas.get(536115197);
 const pond=[...plan.pond,plan.north[0],plan.south[0],edge[1],edge[2]];
 const shape=pond.map(([x,z])=>new THREE.Vector2(x,z));
 const points=pond.flatMap(([x,z])=>[x,pondY,z]);
 const index=THREE.ShapeUtils.triangulateShape(shape,[]).flatMap(([a,b,c])=>[c,b,a]);
 for(const [i,[x,z,y,w]] of channel.entries()){
  const n=points.length/3;
  points.push(x,y,z-w,x,y,z+w);
  if(i)index.push(n-2,n-1,n,n-1,n+1,n);
 }
 const mask=new Float32Array(points.length/3+26*7);
 for(let j=0;j<=25;j++){
  const k=j/25-.5;
  for(let i=0;i<7;i++){
   const n=points.length/3,t=i/6,run=1.453*t+.483*Math.sin(Math.PI*t);
   points.push(858.04-run+.121*Math.cos(31*k),66.743-3.334*t*t+.178*Math.sin(6.2*k),-4046.07+(3.449-.596*t)*k);
   mask[n]=1;
   if(j&&i&&Math.abs(k+.208)>.057)index.push(n-8,n-7,n,n-8,n,n-1);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('cascade',new THREE.BufferAttribute(mask,1));
 geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 geo.setIndex(index);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,material);
 mesh.name='Kyoto · Hyōtan-ike and stream';mesh.matrixAutoUpdate=false;
 root.add(mesh);return mesh;
}

// The rock channel deliberately breaks into unequal cataracts, with
// a shallow pool before its first short spill downstream.
export function cascade(p,full){
 const z=-4046.07,level=63.614;
 for(let j=0;j<5;j++)for(let i=0;i<4;i++){
  const s=j*4+i;
  const x=859.142+i*1.136+.393*Math.sin(s);
  const h=2.708+.346*i+.654*Math.cos(.337*s);
  cobble(p,x,level-.21,z+(j-2)*1.583,1.633+.419*Math.cos(s),h,s,full);
 }
 for(const s of [-1,1]){
  cobble(p,857.408,level-.045,z+s*2.664,1.647,3.449+s*.456,51+s,full);
  cobble(p,856.231,level-.098,z+s*2.839,1.371,2.09-s*.473,60+s,full);
  cobble(p,855.334,level-.138,z+s*2.478,.953,1.161,74+s,full);
  cobble(p,853.761,level-.194,z+s*2.734,.779,.929,88+s,full);
 }
 for(let i=0;i<6;i++){
  cobble(p,855.835+.687*Math.sin(i*3.1),level-.161,z-1.482+.523*i,.379+.142*Math.cos(i),.356,79+i);
 }
}
export function spray(p){
 for(let j=0;j<92;j++){
  const x=856.536+.177*Math.cos(j*.77)-.0121*j,y=63.689+.317*Math.sin(j*1.613)**2;
  const z=-4046.08+1.626*Math.sin(j*2.137),w=.024+.016*Math.cos(j*.271);
  p.tri([x,y,z-w],[x,y,z+w],[x+.069,y+2.37*w,z],'#e9f4ed');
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

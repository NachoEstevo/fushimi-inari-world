import * as THREE from 'three';
import {clamp} from './kyoto-gojo-kamo-profile.mjs';
import {kamoWater} from './kyoto-kamo-water.mjs';
const eastOffset=460.923781;

// The Shirakawa turns twice through nearly ninety degrees. Match both
// surveyed edges at the elbows, then merge their distance marks within
// each reach. Every original shore vertex remains on the water mesh.
function bankPart(wet,i,j){
 const pts=[wet[i]],run=[0],step=i<j?1:-1;
 for(;i!==j;i+=step){
  const [x,z]=wet[i],[u,v]=wet[i+step];
  run.push(run.at(-1)+Math.hypot(u-x,v-z));pts.push(wet[i+step]);
 }
 const marks=run.map(s=>s/run.at(-1));
 function at(t){
  const i=marks.findIndex(v=>v>=t);
  if(!i)return pts[0];
  const k=(t-marks[i-1])/(marks[i]-marks[i-1]);
  const [x,z]=pts[i-1],[u,v]=pts[i];
  return [x+(u-x)*k,z+(v-z)*k];
 }
 return {marks,at,len:run.at(-1)};
}

export function streamRows({wet,bridges,bends},ground){
 const rows=[];
 for(let j=1;j<bends.length;j++){
  const [i,k]=bends[j-1],[a,c]=bends[j];
  const left=bankPart(wet,i,a),right=bankPart(wet,k,c);
  const n=Math.ceil((left.len+right.len)/2.67),marks=[...left.marks,...right.marks];
  for(let h=1;h<n;h++)marks.push(h/n);
  let last=-1;
  for(const t of marks.sort((a,b)=>a-b)){
   if(t-last<.00001||j>1&&t===0)continue;
   last=t;
   const l=left.at(t),r=right.at(t);
   const x=(l[0]+r[0])*.5,z=(l[1]+r[1])*.5;
   const prev=rows.at(-1),s=prev?prev.s+Math.hypot(x-prev.x,z-prev.z):0;
   const y=ground(x,z)-1.137;
   let shadow=1;
   for(const b of bridges){
    if(Math.abs(b.x-x)>23||Math.abs(b.z-z)>19)continue;
    shadow=Math.min(shadow,.31+.69*clamp(Math.abs(b.t(x,z))-b.width*.5+.08));
   }
   rows.push({x,z,s,l,r,y,shadow});
  }
 }
 for(const [i,q] of rows.entries()){
  const a=rows[i-1]??q,b=rows[i+1]??q,d=Math.hypot(b.x-a.x,b.z-a.z);
  q.dx=(b.x-a.x)/d;q.dz=(b.z-a.z)/d;
  if(q.x===324){
   // Both clips have the same end vertices. Use the mean tangent and
   // avoid extrapolating the first eastern bridge's shade into Gojo.
   q.dx=.9964803;q.dz=.0838276;q.shadow=1;
  }
  q.w=Math.hypot(q.r[0]-q.l[0],q.r[1]-q.l[1]);
 }
 return rows;
}

export function nearRow(rows,x,z){
 let best=Infinity,result;
 for(const q of rows){
  const d=(q.x-x)**2+(q.z-z)**2;
  if(d<best){best=d;result=q;}
 }
 return result;
}
function silhouette(rows,trees){
 return trees.map(t=>{
  const q=nearRow(rows,t.x,t.z);
  const bank=q.dx*(t.z-q.z)-q.dz*(t.x-q.x)>0?1:-1;
  return {...t,bank,z:q.s,kind:'tree'};
 });
}

export function streamWater(root,rows,trees,lake,east=false){
 const positions=[],distances=[],shade=[],run=[],faces=[];
 const bank=silhouette(rows,trees);
 for(const {l,r,s,w,y,shadow,dx,dz} of rows){
  const index=positions.length/3;
  let west=1,eastEdge=1;
  for(const t of bank){
   const shade=.49+.51*clamp(Math.abs(s-t.z)/t.r);
   if(t.bank>0)eastEdge=Math.min(eastEdge,shade);
   else west=Math.min(west,shade);
  }
  positions.push(l[0],y,l[1],r[0],y,r[1]);
  distances.push(0,w,w,0);shade.push(shadow*west,shadow*.889*eastEdge);
  const distance=s+(east?eastOffset:0);
  run.push(distance,dx,dz,distance,dx,dz);
  if(index)faces.push(index-2,index-1,index+1,index-2,index+1,index);
 }
 const g=new THREE.BufferGeometry();
 for(const [key,size,data] of [['position',3,positions],['uv',2,distances],['canalShade',1,shade],['canalRun',3,run]]){
  g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
 }
 g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere();
 if(east)for(const t of bank)t.z+=eastOffset;
 const finish=kamoWater(lake,bank,{canal:true,winding:true,start:0,end:982});
 const mesh=new THREE.Mesh(g,finish.material);
 mesh.name='Shirakawa · current';
 mesh.matrixAutoUpdate=false;root.add(mesh);
 return {mesh,finish};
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

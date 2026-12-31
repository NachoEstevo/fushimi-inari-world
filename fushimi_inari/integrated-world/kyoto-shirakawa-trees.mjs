import * as THREE from 'three';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {blossom,trunks} from './kyoto-takase-life.mjs';
import {nearRow} from './kyoto-shirakawa-current.mjs';

// Preserve surveyed trees where the public pavements still have room.
// Complete the riverside row with alternating cherries and weeping willows.
// https://www.city.kyoto.lg.jp/tokei/page/0000281763.html
export function shoreTrees(source,rows){
 const plan=[];
 const surveyed=new Set([158.18,174.15,152.86,158.06,163.08,180.36,188.95,192.5,184.18,
  196.91,197.7,191.59,248.06,309.28]);
 for(const [x,z]of source.trees){
  if(!surveyed.has(x)||z> -4240||z< -4409)continue;
  const willow=x===158.18||x===188.95||x===163.08||x===191.59||x===248.06;
  const r=x===158.18?3.73:x===174.15?3.869:x===152.86?3.25:3.169+.207*Math.sin(z);
  plan.push({x,z,r,willow});
 }
 for(const [j,u]of [33.91,43.16,51.28,66.71,76.46,85.7,94.5,103.62,112.8,121.6,129.72,143.12,160.67].entries()){
  const q=nearRow(rows,u,-4241.39-u*.223);
  const willow=j%3===0||j===11;
  plan.push({x:q.l[0],z:q.l[1]-.647,r:3.663+.569*Math.sin(j*1.48),willow});
 }
 for(const t of plan)t.s=nearRow(rows,t.x,t.z).s;
 return plan;
}

const turn=([u,y,v])=>[v,y,-u];
const local=trees=>trees.map(({x,z,r,clear,lean})=>({x:-z,z:x,r,lean,clear:clear||x===152.86||x===309.28}));
const across=ground=>(u,v)=>ground(v,-u);

export function stems(p,trees,ground){
 // The Kiyamachi trees lean west, these lean south over the water.
 trunks({
  quad:(a,b,c,d)=>p.quad(turn(a),turn(d),turn(c),turn(b),'#6a584a','wood',.72,1),
  beam:(a,b,...q)=>p.beam(turn(a),turn(b),...q)
 },local(trees),across(ground));
 // Flush-footed stone tree wells on the narrow public bank.
 for(const {x,z,r} of trees){
  if(x<29||x>163||z< -4280.2)continue;
  for(let k=0;k<8;k++){
   const pt=i=>{
    const t=i*Math.PI/4,u=x+.612*Math.cos(t),v=z+.481*Math.sin(t);
    return [u,ground(u,v)+.067,v];
   };
   p.tri([x,ground(x,z)+.079,z],pt(k),pt(k+1),'#63533b','grit');
   p.beam(pt(k),pt(k+1),.057,'#aea994',4);
  }
  for(let i=0;i<8;i++){
   const u=x+(i-4)*.192,v=z+.146*Math.sin(i);
   p.beam([u,ground(u,v)+.117,v],[u+.084,ground(u,v)+.092,v],.035+r*.009,'#767746',4);
  }
 }
}

export function cherryRow(root,trees,ground){
 const result=blossom(root,local(trees),across(ground));
 result.group.rotation.y=Math.PI*.5;
 const mesh=result.group.children[0];
 mesh.name='Shirakawa · spring and autumn';
 return result;
}

export function willowRow(root,trees,ground,plan,rows){
 const gardens=[];
 for(const {x,z,r,clear,lean=1}of trees){
  const y=ground(x,z),clusters=[];
  const q=nearRow(rows,x,z);
  const side=q.dx*(z-q.z)-q.dz*(x-q.x)>0?1:-1;
  const [u,v]=side<0?q.l:q.r;
  const bridges=plan.bridges.filter(b=>Math.hypot(x-b.x,z-b.z)<27);
  function overWater(a,b){
   if(((a-u)*q.dz-(b-v)*q.dx)*side<.813)return false;
   return bridges.every(span=>Math.abs(span.t(a,b))>span.width*.5+.643);
  }
  for(let j=0;j<5;j++){
   const t=j*2.39996+x,c=Math.cos(t),s=Math.sin(t);
   const u=x+r*.529*s,v=z+r*lean*(.269-.494*c);
   clusters.push([u,y+Math.max(r*(1.026+j*.082),2.241+.438*r),v,r*.523,r*.342]);
  }
  clusters.push([x,y+1.413*r,z+.173*lean*r,.638*r,.355*r]);
  gardens.push({kind:'willow',s:Math.round(x*238.91),clusters,clear,overWater});
 }
 const asset=buildNorthGardens({gardens,ground});
 root.add(asset.group);
 const mesh=asset.group.children[0];mesh.name='Shirakawa · willow trails';
 mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
 const {position,normal}=mesh.geometry.attributes;
 const v=new THREE.Vector3();
 for(let i=0;i<position.count;i++){
  v.fromBufferAttribute(normal,i);
  v.y+=.46;v.normalize();
  normal.setXYZ(i,v.x,v.y,v.z);
 }
 return {group:asset.group,clear:asset.dispose};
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

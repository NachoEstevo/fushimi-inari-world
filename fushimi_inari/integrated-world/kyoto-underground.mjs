import {railParts} from './keihan-rail-parts.mjs';
import {passageFloor} from './kyoto-underground-access.mjs';
import {galleryFinish,galleryUV} from './kyoto-underground-prints.mjs';
import {passageHall} from './kyoto-underground-hall.mjs';

function rainCover(cover,plan){
 // The roof over B1 is paved ground. Consolidate adjoining bays into
 // three subgrade weather volumes so masks remain available to bus stops.
 const add=(id,points,roofY)=>cover.push({id:'karasuma-underground-'+id,floor:passageFloor-.09,
  roofY,points:points.map(([x,z])=>[x,roofY,z])});
 const ceiling=(id,l,t,r,b)=>add(id,[[l,t],[r,t],[r,b],[l,b]],29.747);
 ceiling('porta',-1207.92,-2217.34,-1172.52,-2209.77);
 ceiling('spine',-1180.39,-2442.93,-1172.54,-2210.44);
 ceiling('shichijo',-1197.02,-2487.48,-1172.62,-2435.34);
 for(const {id,r,point,L,level}of plan.wells){
  const a=r+.14;
  add(id,[point(-.103,-a),point(L+.087,-a),point(L+.087,a),point(-.103,a)],level+2.928);
 }
}

export function undergroundGallery(group,plan,cover){
 const stats={draws:0,triangles:0,bytes:0,cases:0,columns:0};
 group.visible=false;
 if(!plan?.wells.length)return {stats,remaining:0,update(){},dispose(){}};
 rainCover(cover,plan);
 let paint,mesh;
 function build(){
  const p=railParts(galleryUV);
  Object.assign(stats,passageHall(p,plan));
  paint=galleryFinish();
  mesh=p.flush(group,paint.material,'Kyoto · Karasuma underground street gallery');
  mesh.receiveShadow=false;mesh.castShadow=false;
  const g=mesh.geometry;
  stats.triangles=g.index.count/3;
  stats.bytes=Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index.array.byteLength);
 }
 function dispose(){
  if(!mesh)return;
  mesh.removeFromParent();mesh.geometry.dispose();paint.dispose();
  mesh=null;paint=null;stats.draws=0;group.visible=false;
 }
 // Entrances and their complete flights remain in their own street
 // batches. Warm the gallery only near a mouth. A walk along the avenue
 // above the ceiling has no reason to draw or retain the whole interior.
 function update({position:{x,y,z}}){
  const underground=y<30.72&&x> -1210&&x< -1168&&z> -2490&&z< -2208;
  let distance=Infinity;
  for(const well of plan.wells){
   const dx=x-well.x,dz=z-well.z;
   distance=Math.min(distance,dx*dx+dz*dz);
  }
  if(!mesh&&(underground||distance<26*26))build();
  if(!mesh)return;
  if(!underground&&distance>62*62)return dispose();
  group.visible=underground||distance<13*13;
  stats.draws=group.visible?1:0;
 }
 return {stats,remaining:0,update,dispose};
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

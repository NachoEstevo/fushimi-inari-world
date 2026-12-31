import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';
import {turnX,turnZ,walkGrade} from './kyoto-umekoji-access.mjs';
import {parkUV,bakePark} from './kyoto-umekoji-prints.mjs';
import {engine} from './kyoto-umekoji-stock.mjs';

const floor=26.89,slate='#48575c',steel='#9da39e',dark='#293337',bone='#d5d4c8';
const radial=(t,r,h)=>[turnX+r*Math.cos(t),floor+h,turnZ+r*Math.sin(t)];
const tau=Math.PI*2;

export function bayAngles(plan){
 // Each of the twenty standard fan tracks has a separate surveyed
 // centreline. Two of the numbers in the OSM series are not present.
 const bays=plan.rail.filter(({id})=>+id.slice(4)>=284120391&&+id.slice(4)<=284120412);
 return bays.map(({points})=>{
  const [x,,z]=points[1];
  const a=Math.atan2(z-turnZ,x-turnX);
  return a<0?a+tau:a;
 }).sort((a,b)=>a-b);
}

function house(p,angles){
 for(let i=0;i<angles.length;i++){
  const t=angles[i],l=(t+(angles[i-1]??t-.148))/2,r=(t+(angles[i+1]??t+.148))/2;
  const outside=i<10?52.13:57.84;
  const a=(d,h)=>radial(l,d,h),b=(d,h)=>radial(r,d,h);
  function band(d,h,u,v,c,tile='paper'){
   p.quad(a(d,h),b(d,h),b(u,v),a(u,v),c,tile);
  }
  band(30,0,outside,-.02,'#756f64','grit');
  band(29.67,5.11,29.67,6.49,bone,'pane');
  band(29.54,6.49,29.54,6.95,steel);
  band(29.51,6.95,39.62,8.21,'#777e7e','slat');
  band(39.62,8.21,39.62,9.32,bone,'pane');
  band(39.43,9.32,43,9.44,slate,'slat');
  band(43,9.44,43,8.26,bone,'pane');
  band(43,8.26,outside,7.11,steel,'slat');
  band(outside,-.62,outside,2.61,'#ac9482');
  band(outside,2.61,outside,5.8,bone,'pane');
  band(outside,5.8,outside,7.11,'#8f8075');
  band(52,.1,52,4.71,dark);
  p.beam(a(29.92,-.132),a(29.92,6.846),.206,bone,5);
  p.beam(a(29.94,4.23),radial(t,29.93,5.946),.131,slate,3);
  p.beam(a(29.93,6.62),a(43,8.53),.104,slate,3);
  p.beam(a(outside,-.89),a(outside,7.12),.25,'#988f81',4);
  p.beam(a(outside,5.999),b(outside,5.999),.129,bone,3);
  const yaw=-t-Math.PI/2;
  p.panel(...radial(t,29.37,5.98),.945,.82,'paper',dark,yaw);
  const label=String(20-i);
  for(let j=0;j<label.length;j++){
   const angle=t+(j-(label.length-1)*.5)*.0142;
   p.panel(...radial(angle,29.33,5.99),.42,.483,'digit'+label[j],'#fff',yaw);
  }
  p.panel(...radial(t,48,4.58),1.19,.16,'lamp','#b9a886',yaw);
  if(i%2===0){
   const [x,,z]=radial(t,36.14,0);
   p.box(x,floor+8.54,z,2.32,2.29,1.32,slate,-t);
   p.box(x,floor+9.92,z,2.55,.42,1.69,steel,-t);
  }
  if(i===0||i===angles.length-1){
   const q=i===0?a:b;
   for(let j=30;j<outside;j+=3.5){
    const d=Math.min(j+3.5,outside);
    p.quad(q(j,-.43),q(d,-.43),q(d,6.89),q(j,6.89),bone,'pane');
   }
  }
  // The stationary sidings meet the pit rim. Their upper surface is
  // flush with the public apron, as it is in the exhibit yard.
  for(const s of [-1,1]){
   const at=(d,w)=>[turnX+d*Math.cos(t)-Math.sin(t)*w,floor+.019,turnZ+d*Math.sin(t)+Math.cos(t)*w];
   const k=s*.534;
   p.quad(at(10.11,k-.052),at(51,k-.052),at(51,k+.052),at(10.11,k+.052),'#646966');
  }
 }
}

function pit(p){
 const n=48;
 for(let i=0;i<n;i++){
  const a=(r,h)=>radial(i*tau/n,r,h),b=(r,h)=>radial((i+1)*tau/n,r,h);
  p.tri([turnX,floor-.294,turnZ],a(7.23,-.294),b(7.23,-.294),'#4a443c');
  p.quad(a(7.23,-.294),b(7.23,-.294),b(10,-.294),a(10,-.294),'#373430');
  p.quad(a(9.99,-.297),b(9.99,-.297),b(9.99,0),a(9.99,0),dark);
  p.quad(a(9.53,-.212),b(9.53,-.212),b(9.53,-.126),a(9.53,-.126),dark);
  p.quad(a(9.53,-.126),b(9.53,-.126),b(9.63,-.126),a(9.63,-.126),steel);
  p.quad(a(9.26,-.242),a(9.877,-.242),b(9.87,-.271),b(9.26,-.271),'#554f46');
  p.quad(a(9.96,.009),b(9.96,.009),b(10.4,.01),a(10.4,.01),steel);
  // Short anti-slip concrete panels keep the joint pitch comparable in both
  // directions even near the inner pit where the radial spans narrow.
  for(let j=0;j<8;j++){
   const lo=10+j*2.5,hi=lo+2.5;
   const c=j===1?'#b6afa2':(i+j)%3?'#aaa59b':'#a49f94';
   p.quad(a(lo,0),b(lo,0),b(hi,0),a(hi,0),c,'grit');
  }
  const edge=j=>{
   const [x,,z]=radial(j*tau/n,34,0);return [x,floor-.72,z];
  };
  p.quad(a(30,0),b(30,0),edge(i+1),edge(i),'#938e80');
 }
 for(let i=0;i<24;i++){
  const t=2.95+.146*i;
  p.beam(radial(t,13.46,.01),radial(t,13.46,1.116),.047,slate,4);
  for(const h of [.54,1.038])p.beam(radial(t,13.46,h),radial(t+.146,13.46,h),.044,steel,3);
 }
 const f=shopFrame(p,{x:turnX,z:turnZ,a:-.446},floor+.131);
 f.box(0,-.026,0,19.92,.387,2.88,dark);
 f.box(0,-.391,0,18.84,.052,3.41,'#272725');
 for(let i=-13;i<=13;i++){
  f.box(i*.697,.172,0,.258,.099,1.84,'#786b59');
 }
 for(const s of [-1,1]){
  f.box(0,-.041,s*1.451,19.77,.321,.061,'#605e53');
  f.box(0,-.196,s*1.453,19.78,.071,.129,dark);
  f.box(0,.124,s*1.455,19.83,.061,.118,steel);
  for(let j=0;j<9;j++){
   const u=-9.82+j*2.18;
   f.face(u+1.09,-.043,s*1.488,2.16,.25,'#6c6961','slat');
   f.box(u,-.029,s*1.508,.102,.29,.082,dark);
   f.shelf(u+1.09,.213,s*1.15,2.134,.582,'#848883','slat');
  }
 }
 f.box(8.61,.387,-1.13,1.63,.301,.601,'#585854');
 for(const s of [-1,1]){
  f.box(0,.219,s*.534,19.98,.133,.119,steel);
  f.box(0,.146,s*1.16,19.88,.14,.63,steel);
  for(const h of [.682,1.176])f.box(0,h,s*1.396,19.93,.061,.064,'#a75234');
  for(let i=-6;i<=6;i++)f.box(i*1.62,.707,s*1.396,.073,1.067,.079,'#b75f3b');
 }
 f.box(-7.31,.176,1.95,2.44,.191,1.76,steel);
 f.box(-7.31,.92,1.95,2.15,1.69,1.58,'#805b43');
 f.box(-7.31,1.971,1.95,2.12,1.62,1.54,'#605f56');
 f.box(-7.31,2.807,1.95,2.63,.2,1.98,slate);
 for(const s of [-1,1]){
  f.face(-7.31,2.11,1.95+s*.78,1.96,.969,bone,'pane');
  f.face(-7.31,1.03,1.95+s*.799,2.09,.995,'#b89d7e','wood');
  f.jamb(-7.31+s*1.083,2.11,1.95,.989,1.439,bone,'pane');
 }
 f.box(-7.31,3.049,1.95,.29,.312,.29,'#db7c41');
}

export function roundhouse(p,plan){
 pit(p);house(p,bayAngles(plan));
}

export function storedEngines(root,plan,material){
 const p=railParts(parkUV);
 engine({...shopFrame(p,{x:0,z:0,a:0},0),angle:0},true);
 const mesh=p.flush(new THREE.Group(),material,'prototype');
 bakePark(mesh.geometry);
 const angles=bayAngles(plan).filter((_,i)=>i!==0&&i%5!==1);
 const batch=new THREE.InstancedMesh(mesh.geometry,material,angles.length),q=new THREE.Object3D();
 for(const [i,t] of angles.entries()){
  q.position.set(...radial(t,34.48+(i%4)*.94,.018));
  q.rotation.y=Math.PI-t;q.updateMatrix();
  batch.setMatrixAt(i,q.matrix);
 }
 batch.name='Umekōji · locomotives';batch.matrixAutoUpdate=false;
 batch.computeBoundingSphere();root.add(batch);
 return batch;
}

export function arcade(p,plan,ground){
 const path=plan.route.slice(37,51);
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z);
  const dx=(u-x)/d,dz=(v-z)/d;
  const point=(s,r,h)=>{
   const a=x+dx*s-dz*r,b=z+dz*s+dx*r;
   return [a,walkGrade(a,b,ground)+h,b];
  };
  const n=Math.ceil(d/5.43);
  for(let j=0;j<n;j++){
   const a=d*j/n,b=d*(j+1)/n;
   for(const s of [-1,1]){
    p.quad(point(a-.24,0,3.78),point(a-.24,s*1.86,3.29),point(b+.24,s*1.86,3.29),point(b+.24,0,3.78),slate,'slat');
    p.beam(point(a-.13,s*1.76,3.16),point(b+.13,s*1.76,3.16),.111,'#675042',4);
    p.beam(point(a,s*1.548,-.18),point(a,s*1.548,3.44),.092,'#685449',4);
    p.beam(point(a,s*1.548,2.26),point(a,0,3.44),.067,'#735d4a',3);
   }
   p.beam(point(a,-1.71,3.226),point(a,1.71,3.226),.076,'#674f44',3);
   p.quad(point(a,.114,3.11),point(a,-.114,3.11),point(a+.84,-.114,3.11),point(a+.84,.114,3.11),'#ddcfa8','lamp');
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

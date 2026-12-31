import {shopFrame} from './kyoto-shop-wares.mjs';
import {faces} from './kyoto-shosei-terrain.mjs';
import {walkGrade,onParkWalk} from './kyoto-umekoji-access.mjs';

const light='#e8e8dd',stone='#b1b0a6',blue='#276a8f',iron='#344e55',metal='#647074';

// Long white gallery to the east, then the bowed stadium wall and the
// shorter west wing. Pick up the actual steps in the aquarium footprint.
// https://www.kyoto-aquarium.com/
export function aquarium(p,plan,ground){
 const ring=plan.outlines.get(279961174),y=ground(-2230,-2256);
 const h=([x,z])=>y+(x< -2326?9.2:x< -2270?10.77:x< -2225?12.89:10.98);
 faces(ring,[],face=>p.tri(...face.map(q=>[q[0],h(q),q[1]]),'#979f9c'));
 for(let i=1;i<ring.length;i++){
  const a=ring[i-1],b=ring[i],w=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const start=([x,z],d)=>[x,y+d,z],roof=q=>[q[0],h(q),q[1]];
  const rows=Math.ceil(w/4.47),ship=i>6&&i!==16;
  const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let j=0;j<rows;j++){
   const l=at(j/rows),r=at((j+1)/rows);
   const top=t=>[t[0],h(a)+(h(b)-h(a))*(t===r?j+1:j)/rows,t[1]];
   p.quad(start(l,-.41),start(r,-.41),start(r,4.54),start(l,4.54),
    ship||i===1?'#becdda':'#afb8b1',i<=4&&i>1?'slat':'pane',.75,.84);
   p.quad(start(l,4.54),start(r,4.54),top(r),top(l),ship?'#b7c2c2':light,'slat',.72,1);
  }
  p.quad(roof(a),roof(b),[b[0],h(b)+.32,b[1]],[a[0],h(a)+.32,a[1]],metal);
  p.beam(start(a,4.42),start(b,4.42),.16,metal,3);
  if(!ship)continue;
  p.beam(start(a,.1),start(a,4.38),.105,metal,3);
  p.beam(start(a,7.11),start(b,7.11),.125,blue,3);
 }
 const f=shopFrame(p,{x:-2233.38,z:-2256.36,a:-.00445},y);
 const {box,face,panel,shelf}=f;
 box(-12.2,12.84,-19.07,46.6,.91,35.61,'#9aaba9');
 for(let i=0;i<8;i++)box(-31.75+5.53*i,14.12,-17,4.73,2.08,7.8,'#adb2ae');
 box(.07,4.41,2.13,73.41,.32,4.87,light);
 box(-4.97,4.16,3.31,51.27,.32,2.46,'#9aa9a6');
 face(0,4.42,4.61,73.51,.114,blue);
 for(let i=0;i<14;i++){
  const u=i*5.19-33.84;
  box(u,1.97,3.62,.35,4.59,.32,'#9bafaf');
  box(u,3.98,1.97,.14,.27,4.19,'#626d69');
  shelf(u+1.45,4.076,1.18,2.54,.154,'#fdedcc','lamp');
  face(u+2.54,6.09,.05,4.91,1.13,i%3?'#7896a5':'#5b859d','glass');
 }
 // Delicate perforated screen with a rippling band of low blue panels.
 for(let i=0;i<55;i++){
  const u=i*1.25-34.9;
  const h=.27+.146*Math.sin(i*.55)+.3*(.5+.5*Math.sin(i*.2));
  face(u,7.38+.29*Math.cos(.31*i),.092,1.09,h,i%3?'#659db6':'#9dc2cc','slat');
 }
 box(-.17,5.654,4.42,14.25,2.49,.39,light);
 panel(-.17,5.65,4.63,10.12,2.32,'aquarium');
 for(const u of [-7.8,7.8]){
  box(u,1.52,1.12,4.33,3.64,2.16,stone);
  panel(u,2.84,2.219,3.62,.84,'tickets');
  for(const s of [-1,0,1]){
   face(u+s*1.33,1.45,2.234,1.18,1.38,iron,'glass');
   box(u+s*1.33,1.06,2.36,.79,.119,.39,'#81909a');
   face(u+s*1.33,1.64,2.25,.63,.466,'#92bbc6','lamp');
  }
 }
 for(const u of [-3.21,3.2]){
  panel(u,2.03,.14,5.91,3.99,'glass');
  panel(u,3.66,.218,2.52,.58,u>0?'gate':'exit');
  for(let i=-2;i<=2;i++)box(u+i*1.36,1.68,.199,.066,3.49,.063,light);
  face(u,1.27,.24,5.82,.187,blue);
 }
 // The entry forecourt is set above the park walk and below the beams.
 for(let i=0;i<15;i++){
  const x=-2269.8+i*4.88,pt=(d,t)=>[x+d,ground(x+d,t)+.097,t];
  p.quad(pt(0,-2256.88),pt(0,-2243),pt(4.88,-2243),pt(4.88,-2256.88),light,'grit',.53,.95);
 }
}

export function parkFacilities(p,plan,ground){
 const ring=plan.outlines.get(191035001),y=ground(-2576,-2223);
 faces(ring,[],face=>p.tri(...face.map(([x,z])=>[x,y+4.32,z]),'#76916e'));
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[u,v]=ring[i];
  const tall=x< -2585&&z> -2228;
  p.quad([x,y-.37,z],[u,y-.37,v],[u,y+4.32,v],[x,y+4.32,z],tall?'#b0b9a4':'#e4d7bf','pane');
  p.beam([x,y+4.4,z],[u,y+4.4,v],.214,'#597e70',3);
 }
 const f=shopFrame(p,{x:-2569,z:-2226.54,a:Math.PI},y);
 f.box(0,6.09,-6.3,25.64,3.65,10.7,stone);
 for(let i=-3;i<=3;i++)f.panel(i*3.6,6.55,-.88,3.46,2.18,'pane');
 f.box(0,8.48,-6.34,27.48,1.15,11.9,'#688f7c');
 f.box(0,4.51,.73,28.46,.44,1.92,'#4d7367');
 f.panel(0,4.53,1.725,5.4,1.24,'green');
 for(let i=-4;i<=4;i++)f.box(i*3.36,1.94,.95,.312,4.67,.312,'#7a5141');
 const stage=plan.outlines.get(502499223);
 const floor=ground(-2357,-2191)+.73;
 for(let i=1;i<stage.length;i++){
  const [x,z]=stage[i-1],[u,v]=stage[i];
  p.quad([x,floor-1,z],[u,floor-1,v],[u,floor,v],[x,floor,z],metal);
  p.box(x,floor+2.42,z,.27,4.83,.27,metal);
  p.beam([x,floor+4.35,z],[u,floor+4.35,v],.27,light,4);
 }
 faces(stage,[],face=>{
  const layer=h=>face.map(([x,z])=>[x,floor+h,z]);
  p.tri(...layer(0),'#856952');
  p.tri(...layer(4.47),light);
 });
}

export const directions=[
 [-2159.7,-2249.37,1.573,'park'],[-2187.18,-2251.68,.25,'toMuseum'],
 [-2323.3,-2228.25,2.77,'lawn'],[-2380.73,-2230.51,.1,'trams'],
 [-2432.19,-2222.68,Math.PI,'toMuseum'],[-2529.92,-2235.75,-.28,'direction'],
 [-2639.08,-2263.93,1.14,'toMuseum'],[-2693.24,-2261.73,2.74,'exit']
];
export function streetFurniture(p,plan,ground,west){
 for(const [x,z,a,label] of directions){
  if((x< -2470)!==west)continue;
  const f=shopFrame(p,{x,z,a},ground(x,z));
  for(const u of [-1.14,1.14])f.box(u,1,0,.103,2.12,.08,iron);
  f.box(0,1.72,0,2.65,.654,.128,metal);
  f.panel(0,1.72,.071,2.58,.58,label);
  p.panel(...f.pt(0,1.72,-.074),2.58,.58,label,'#fff',a+Math.PI);
 }
 const {spans}=plan.streets[0];
 for(let i=2;i<spans.length-2;i++){
  const {a:[x,z],dx,dz}=spans[i];
  if((x< -2470)!==west||i%3===1)continue;
  const u=x-dz*4.51,v=z+dx*4.51;
  if(onParkWalk(plan,u,v,.31)||i===5||i===19||i===20||i===12)continue;
  const f=shopFrame(p,{x:u,z:v,a:Math.atan2(-dz,dx)},ground(u,v));
  f.box(0,.198,0,.162,.421,.161,metal);
  f.box(0,2.12,0,.087,4.81,.087,iron);
  f.box(0,4.58,0,.55,.121,.55,iron);
  f.box(0,4.326,0,.298,.415,.297,'#c5c6ae');
  f.face(0,4.32,-.159,.269,.311,'#ecd9ab','lamp');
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

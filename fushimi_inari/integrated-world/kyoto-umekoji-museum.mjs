import {shopFrame} from './kyoto-shop-wares.mjs';
import {faces} from './kyoto-shosei-terrain.mjs';
import {walkGrade,nijoSite} from './kyoto-umekoji-access.mjs';

const slate='#535e65',shadow='#3e4144',cedar='#704632',oak='#926e4b';
const cream='#ebead8',ivory='#dddbc7',light='#e5e6dc',blue='#255881';
export const galleryAngle=.815,entryX=-2741.15,entryZ=-2256.713;

function hip({p,pt,box},v,w,d,h,rise){
 const reach=w-d*.69;
 const corner=(s,t)=>pt(w*s,h+.193,v+t*d),eave=(s,t)=>pt(w*s*.79,h,v+t*d);
 const ridge=s=>pt(s*reach,h+rise,v);
 for(const t of [-1,1]){
  const point=(s,k)=>pt(s*(w*.79+(reach-w*.79)*k),h+rise*k*k*.46+rise*k*.54,v+t*d*(1-k));
  for(const [lo,hi] of [[0,.31],[.31,1]]){
   const n=8;
   const q=(j,k)=>{const [a,b,c]=point(-1,k),[x,y,z]=point(1,k);return [a+(x-a)*j/n,b+(y-b)*j/n,c+(z-c)*j/n];};
   for(let j=0;j<n;j++)p.quad(q(j,lo),q(j+1,lo),q(j+1,hi),q(j,hi),slate,'tile');
  }
  for(const s of [-1,1]){
   p.tri(corner(s,t),eave(s,t),point(s,.31),slate);
   p.tri(corner(s,t),point(s,.31),ridge(s),slate);
   p.beam(corner(s,t),ridge(s),.135,shadow,4);
   p.beam(corner(s,t),eave(s,t),.179,shadow,4);
  }
  p.tri(corner(t,-1),corner(t,1),ridge(t),slate);
  box(0,h-.109,v+t*d,w*1.58,.303,.17,shadow);
  box(0,h-.29,v+t*(d-.31),w*1.66,.22,.175,cedar);
 }
 box(0,h+rise+.16,v,reach*2+.68,.49,.373,shadow);
 box(0,h+rise+.43,v,reach*2+.86,.108,.46,slate);
}

// Rebuilt former Nijō station, overlooking the northern exit courtyard.
// The central hall is recessed behind two taller wings on the OSM outline.
export function nijo(p,plan,ground){
 const y=walkGrade(nijoSite.x,nijoSite.z,ground)+.098;
 const f=shopFrame(p,nijoSite,y);
 const {box,pt,face,panel,shaft}=f;
 forecourt(f,ground);
 box(-.48,2.37,-1.02,22.56,5.22,11.89,ivory);
 box(-.48,5.08,-1.01,22.57,1.1,11.96,cedar);
 hip(f,-.82,15.8,8.54,6.28,5.83);
 for(const s of [-1,1]){
  const wing=shopFrame(p,{x:pt(s*16.1,0,0)[0],z:pt(s*16.1,0,0)[2],a:nijoSite.a+Math.PI/2},y);
  box(s*16.1,2.39,.157,10.19,5.6,16.646,cream);
  box(s*16.1,5.16,0,10.54,.55,17.15,cedar);
  hip(wing,0,9.73,6.04,5.79,3.51);
  for(let j=-3;j<=3;j++){
   wing.panel(j*2.16,2.51,5.129,1.49,2.93,'pane','#bdb5a7');
   wing.panel(j*2.16,2.51,-5.129,1.49,2.93,'pane','#bdb5a7');
  }
  for(let i=-2;i<=2;i++){
   const u=s*16.1+i*1.77;
   panel(u,2.47,8.531,1.48,2.94,'pane','#c1bfb4');
   box(u,1.002,8.586,1.61,.151,.24,cedar);
   box(u,3.977,8.543,1.61,.157,.23,oak);
   box(u-.816,2.39,8.58,.092,3.12,.13,cedar);
  }
  box(s*16.1,.454,8.53,10.31,.847,.169,cedar);
  box(s*16.1,-.113,.211,10.43,.433,16.948,slate);
  box(s*16.1,.155,8.658,10.52,.147,.241,'#bbb1a0');
  face(s*16.1,.503,8.644,10.29,.544,'#a27a5b','wood');
  for(const t of [-1,1]){
   const u=s*16.1+t*4.67;
   box(u,2.616,8.63,.21,4.793,.214,cedar);
   box(u,1.008,8.732,.32,.168,.243,oak);
   shaft([u,4.55,8.71],[u,5.422,9.32],.093,oak);
  }
  box(s*16.1,4.16,8.727,9.588,.21,.51,shadow);
  for(let j=-3;j<=3;j++)box(s*16.1+j*1.49,4.62,8.605,.095,.71,.157,oak);
  box(s*16.1,4.972,8.58,10.57,.31,.25,cedar);
 }
 for(let i=-7;i<=7;i++){
  const u=i*1.406;
  box(u-.691,2.18,5,.126,4.53,.18,cedar);
  panel(u,2.255,4.99,1.204,3.49,'pane');
  panel(u,4.667,5.006,1.204,.574,'wood','#be9d71');
  box(u,1.63,5.044,.061,3.35,.086,oak);
  face(u,1.288,5.083,1.33,.091,cedar);
  face(u,3.58,5.083,1.33,.063,oak);
  if(i===0||i===1)box(u-.565,1.36,5.135,.051,.561,.089,'#bf996a');
 }
 for(const s of [-1,1]){
  box(s*3.72,2.04,9.22,.315,4.11,.31,cedar);
  box(s*3.72,.36,9.22,.52,.81,.52,slate);
  shaft([s*3.72,3.34,9.25],[s*2.6,4.09,9.25],.098,cedar);
  shaft([s*3.72,3.19,9.25],[s*3.72,4.09,7.9],.098,cedar);
  const q=(u,h,v)=>pt(u*s,h,v);
  p.quad(q(4.72,4.43,4.83),q(4.72,4.43,10.53),q(0,6.65,10.53),q(0,6.65,4.83),slate,'tile');
  p.tri(q(4.57,4.43,10.38),q(0,4.43,10.38),q(0,6.65,10.38),cream);
  p.beam(q(4.85,4.42,10.62),q(0,6.72,10.62),.168,shadow,4);
  p.beam(q(4.85,4.27,10.57),q(0,6.54,10.57),.129,oak,4);
 }
 box(0,-.143,6.495,21.97,.416,3.39,slate);
 box(0,.027,6.648,22.09,.116,3.66,'#b4ae9f');
 box(0,-.133,9.24,8.29,.367,2.735,'#afa99f');
 box(0,-.193,10.84,8.673,.309,.914,'#b2afa6');
 for(const s of [-1,1]){
  const u=s*3.72;
  box(u,.86,9.22,.386,.166,.38,oak);
  box(u,3.65,9.22,.454,.224,.435,oak);
  box(u,4.146,7.39,.214,.26,5.267,cedar);
  shaft([s*2.643,3.96,9.359],[s*2.643,3.17,9.359],.034,cedar,4);
  shaft([s*2.643,3.346,9.359],[s*2.643,2.891,9.359],.17,'#fed795',8);
  face(s*2.643,3.139,9.534,.235,.374,'#f8db99','lamp');
  box(s*2.643,3.394,9.354,.408,.11,.397,shadow);
  box(s*2.643,2.884,9.354,.37,.08,.375,shadow);
 }
 box(0,4.13,9.28,8.87,.39,.25,cedar);
 box(0,4.54,10.45,9.24,.29,.38,cedar);
 for(let i=-5;i<=5;i++)box(.645*i,4.73,10.454,.092,1.72-.27*Math.abs(i),.115,oak);
 box(0,4.187,10.69,3.5,.95,.142,oak);
 panel(0,4.18,10.78,3.344,.762,'nijo');
 face(0,.35,5.1,20.654,.695,cedar,'wood');
}

// Stone courts follow the terrain beyond the building's level sill.
function forecourt({p,pt,box,face},ground){
 const q=(u,v,h=.082)=>{
  const [x,,z]=pt(u,0,v);
  return [x,ground(x,z)+h,z];
 };
 for(let j=0;j<16;j++)for(let k=0;k<7;k++){
  const u=j*3-24,v=5+k*3;
  const tone=k<2?'#9d9686':(k+j)%3?'#c0baaa':'#bfb7a7';
  p.quad(q(u,v),q(u+3,v),q(u+3,v+3),q(u,v+3),tone,'grit');
 }
 for(const s of [-1,1]){
  const u=s*7.87;
  box(u,.044,10.411,5.176,.434,1.516,'#837b6b');
  box(u,.276,10.411,5.26,.138,1.599,'#b9ad99');
  box(u,.363,10.411,4.868,.066,1.364,'#60523e');
  const b=s*16.921;
  for(const v of [11.028,11.583])box(b,.254,v,4.344,.123,.52,oak);
  for(const h of [-1.645,0,1.645])box(b+h,.052,11.289,.267,.418,.674,slate);
  box(b,-.051,11.259,4.644,.116,1.299,'#817d72');
  for(let i=0;i<3;i++)face(b,.226+i*.066,11.854,4.195,.022,'#735245');
 }
 for(const u of [-5.46,-6.94])box(u,.635,12.4,.105,1.58,.104,slate);
 box(-6.2,1.493,12.4,2.04,.694,.136,shadow);
 face(-6.2,1.492,12.48,1.932,.49,'#fff','exit');
}

export function entrance(p,plan,ground){
 const f=shopFrame(p,{x:entryX,z:entryZ,a:galleryAngle},ground(entryX,entryZ)+.106);
 const {box,pt}=f;
 // The museum's white, angled canopy frames the view from the old station.
 // https://www.kyotorailwaymuseum.jp/en/about/
 const tip=pt(36.61,5.53,29.94),end=pt(12.71,6.4,9.73);
 const rear=pt(-27.35,7.41,14.43),last=pt(-27.41,7.25,9.63);
 p.tri(tip,end,rear,light);p.tri(end,rear,last,light);
 const lintel=(a,b,h)=>{
  const top=([x,y,z])=>[x,y+h,z];
  p.quad(a,b,top(b),top(a),light);
 };
 lintel(tip,end,1.83);lintel(rear,tip,1.98);lintel(last,rear,1.9);
 const heading=Math.atan2(rear[2]-tip[2],tip[0]-rear[0]);
 const start=shopFrame(p,{x:rear[0],z:rear[2],a:heading},rear[1]);
 const width=Math.hypot(tip[0]-rear[0],tip[2]-rear[2]);
 const midpoint=width*.74;
 start.panel(midpoint,.974-1.88*.74,.054,9.05,1.78,'museum');
 for(let j=0;j<9;j++){
  const u=1.51+j*7.264;
  const c=start.pt(u,-1.88*u/width,-2.15),bottom=ground(c[0],c[2]);
  p.beam([c[0],bottom-.12,c[2]],c,.19,slate,6);
 }
 box(9.73,3.22,-4.54,5.82,7.38,19.61,'#ced2cf');
 box(13.32,6.29,-1.91,2.96,.26,24.82,light);
 for(let j=0;j<7;j++){
  const v=-12.52+j*2.57;
  f.jamb(12.68,2.792,v,5.89,2.39,'#d0d5cf','pane');
  box(12.76,2.77,v+1.25,.17,5.98,.136,metal);
 }
 const gate=shopFrame(p,{x:pt(12.84,0,0)[0],z:pt(12.84,0,0)[2],a:galleryAngle+Math.PI/2},ground(entryX,entryZ));
 gate.box(.231,7.428,1.761,11.89,1.869,.238,metal);
 gate.panel(.231,7.431,1.931,9.047,1.745,'museum');
 gate.box(4.13,4.63,.043,6.06,1.43,.169,metal);
 gate.panel(4.13,4.63,.144,5.99,1.358,'tickets');
 gate.box(-9.59,4.71,.041,4.389,1.098,.18,metal);
 gate.panel(-9.59,4.71,.143,4.29,1.02,'gate');
 for(const x of [-11.42,-7.76]){
  gate.box(x,5.811,.045,.071,1.218,.071,metal);
  gate.box(x,6.448,-.442,.081,.119,1.251,metal);
 }
 for(const x of [-10.95,-5.16]){
  gate.box(x,.612,-2.849,.331,1.162,2.012,metal);
  gate.box(x,1.215,-2.849,.311,.12,2.098,blue);
  gate.box(x,1.29,-2.21,.247,.066,.4,'#82bbad');
 }
 for(let i=0;i<9;i++){
  const x=-13.907+i*3.122;
  gate.shelf(x,.071,.107,3.122,4.4,'#babab4','grit');
  gate.shelf(x,.071,4.507,3.122,4.4,'#d3cdc0','grit');
 }
 for(let i=0;i<4;i++){
  const x=i*1.37+1.84;
  gate.box(x,1.266,.31,1.26,2.284,.61,'#d8e1de');
  gate.face(x,1.61,.65,.873,.615,blue,'glass');
  gate.face(x,2.23,.65,1.17,.19,blue);
  gate.box(x,1.18,.744,.739,.12,.37,metal);
 }
}

const metal='#687778';

export function promenadeRoof(p,plan,ground){
 const f=shopFrame(p,{x:entryX,z:entryZ,a:galleryAngle},ground(entryX,entryZ)+.106);
 const {box,pt}=f;
 for(let i=0;i<10;i++){
  const u=7.34-i*11.15;
  for(const s of [-1,1]){
   const a=s<0?-14.39:9.87;
   const ridge=(u,h,v)=>pt(u,h-.34*i/10,v);
   p.quad(ridge(u-5.58,7.23,a),ridge(u+5.58,7.23,a),ridge(u+5.58,9.74,-2.3),ridge(u-5.58,9.74,-2.3),light,'slat');
   box(u,7.08-i*.034,a,11.15,.64,.16,light);
   p.beam(pt(u,7.04,a),pt(u,9.58,-2.3),.133,slate,4);
   box(u,3.28,a,.311,7.69,.293,metal);
   p.beam(pt(u,4.56,a),pt(u,7.29,a-s*2.06),.094,metal,4);
   box(u,6.8,a-s*1.88,11.16,.26,.243,slate);
  }
  box(u,6.93,-2.35,.116,.153,24.17,metal);
  for(const d of [-7.64,.03,6.92]){
   box(u,7.02,d,11.16,.14,.195,slate);
   f.shelf(u,6.943,d,4.88,.22,'#ffedc3','lamp');
  }
 }
 const front=shopFrame(p,{x:pt(-3.41,0,0)[0],z:pt(-3.41,0,0)[2],a:galleryAngle+Math.PI/2},ground(entryX,entryZ));
 front.panel(1.4,5.97,0,6.971,1.58,'display');
 for(const d of [-1.4,4.2])front.box(d,7.26,0,.071,1.27,.068,metal);
 // Concrete hall on the exhibition's south-west end. The main interior
 // is closed. Only the open platform level is part of the visitor walk.
 const wall=[[-2810.15,-2170.04],[-2818.21,-2195.08],[-2864.73,-2146.44],
  [-2830.59,-2038.88],[-2776.02,-2061.2]];
 const y=ground(-2820,-2117);
 faces(wall,[],face=>p.tri(...face.map(([x,z])=>[x,y+17.17,z]),'#c1c6c5'));
 for(let i=0;i<wall.length;i++){
  const [x,z]=wall[i],[u,v]=wall[(i+1)%wall.length],n=Math.ceil(Math.hypot(x-u,z-v)/5.94);
  const q=(j,h)=>[x+(u-x)*j/n,y+h,z+(v-z)*j/n];
  for(let j=0;j<n;j++)for(const [h,t,ink,tile] of [[-.47,6.78,light,'slat'],[6.78,11.34,light,'pane'],[11.34,17.17,light,'slat']]){
   p.quad(q(j,h),q(j+1,h),q(j+1,t),q(j,t),ink,tile);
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

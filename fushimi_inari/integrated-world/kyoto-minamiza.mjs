import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {tiledRoof} from './kyoto-toji-roofs.mjs';
import {theatreFinish,theatreUV,lightTheatre} from './kyoto-minamiza-prints.mjs';
import {siteStages} from './kyoto-site-stages.mjs';

// The Shijō frontage occupies just the short first edge of the irregular
// OSM parcel (way 273471468). Keep its setback beside Keihan exit 6.
// https://www.shochiku.co.jp/city/estate/minamiza/
const angle=Math.atan2(2.294,-19.795),cos=Math.cos(angle),sin=Math.sin(angle);
const x0=-20.68,z0=-4069.195,y0=38.43;
const plaster=0xe0d2b6,stone=0xa38e74,deep=0x462d26,trim=0x78563b,copper=0x525750;
const gold=0xbc8b47,black=0x2b2524,red=0xa1241d;
export const replacesMinamiza=(x,z)=>x===-29.93&&z===-4047.13;
const world=(u,v)=>[x0+u*cos+v*sin,y0,z0+v*cos-u*sin];

function lamp(p,x,y,z,r){
 const at=(u,v)=>[x,y+v,z+u];
 p.beam(at(0,-r),at(0,r),r,red,12,true);
 p.panel(x,y,z+r*1.01,r*1.56,r*2.06,'lamp');
 for(const sign of [-1,1]){
  p.beam(at(0,sign*r*.87),at(0,sign*r*1.13),r*.89,black,10,true);
  p.beam(at(0,sign*r*.98),at(0,sign*r*1.05),r*.91,gold,10);
 }
 p.beam(at(0,r),at(0,r*1.88),r*.07,black);
 p.box(x,y-r*1.28,z,.095,.31,.095,red);
 p.box(x,y+r*1.51,z,r*2.84,.134,r*2.55,deep);
}

function doors(p,full){
 p.box(0,2.08,-1.42,19.96,4.7,1.02,deep);
 p.box(0,2.01,-.778,19.8,4.2,.37,trim);
 for(let j=-3;j<=3;j++){
  const u=j*2.73;
  p.panel(u,1.61,-.565,2.58,3.24,Math.abs(j)===3?'ticket':'door');
  p.panel(u,3.33,-.347,2.73,1.36,'curtain');
  if(full)for(let i=0;i<4;i++){
   p.box(u+(i-1.5)*.64,1.27,-.515,.042,.33,.049,gold);
  }
 }
 for(let i=-3.5;i<=3.5;i++){
  p.box(2.73*i,2.32,-.31,.23,5.22,.46,trim);
  p.box(2.73*i,.39,-.273,.33,.9,.54,stone);
  p.box(2.73*i,3.81,-.172,.56,.15,.71,plaster);
 }
 p.box(0,4.17,.571,20.42,.73,3.41,stone);
 p.box(0,3.84,1.56,20.6,.17,1.73,plaster);
 p.box(0,4.53,.709,20.65,.09,3.23,deep);
 p.box(0,5.18,.62,19.4,1.31,2.26,trim);
 p.panel(0,5.17,1.79,5.49,1.15,'name');
 for(const s of [-1,1]){
  p.panel(s*6.18,5.18,1.79,6.67,1.05,'panel');
  lamp(p,s*6.91,3.466,2.411,.558);
 }
 p.box(0,5.87,1.4,20.1,.26,1.26,deep);
 p.box(0,5.99,1.31,20.29,.063,1.62,gold);
 if(!full)return;
 for(const x of [-4.81,-1.609,1.609,4.81]){
  p.box(x,3.72,2.3,.12,1.53,.15,trim);
  p.box(x,3.74,2.44,.72,1.03,.51,red);
  p.panel(x,3.74,2.71,.61,.88,'lamp');
  for(const h of [3.26,4.25])p.box(x,h,2.39,.91,.068,.73,deep);
  p.box(x,3.02,2.45,.07,.45,.098,gold);
 }
}

function boards(p,full){
 // Tilted plaques stand out from both balconies, casting a striped shadow.
 for(let j=0;j<2;j++){
  const y=6.18+j*3.54,z=1.18-j*.245;
  p.box(0,y+1.66,z-.71,18.85,3.47,1.12,deep);
  p.box(0,y-.1,z,19.57,.23,.86,copper);
  for(let n=0;n<24;n++){
   const x=(n-11.5)*.773;
   if(full)p.box(x,y+1.64,z-.01,.731,3.28,.162,n%2?trim:stone);
   const a=x-.348,b=x+.348;
   p.quad([a,y,z+.08],[b,y,z+.08],[b,y+3.23,z+.258],[a,y+3.23,z+.258],
    0xffffff,'board'+((n+11*j)%24),.78,1);
   if(!full)continue;
   p.box(x,y+3.24,z+.26,.746,.058,.091,deep);
   if(n%3===1){
    p.beam([x,y+3.42,z],[x,y+3.42,z+.68],.039,black);
    p.box(x,y+3.39,z+.58,.39,.15,.24,trim);
   }
  }
 }
}

function gable(p,y,w,depth,height,n){
 // The entrance karahafu has an ogee profile with a projecting apex.
 function at(i,z,h=0){
  const u=i/n*2-1,k=(1+Math.cos(Math.PI*u))*.5;
  return [u*w,y+h+height*k*k+.29*u**8,z+.38*k];
 }
 for(let i=0;i<n;i++){
  const a=at(i,depth),b=at(i+1,depth);
  p.quad(a,b,at(i+1,-.28,1.39),at(i,-.28,1.39),copper,'roof20');
  p.quad(at(i,depth,-.49),at(i+1,depth,-.49),b,a,deep);
  p.quad(at(i,depth-.56,-.66),at(i+1,depth-.56,-.66),at(i+1,depth,-.49),at(i,depth,-.49),plaster,'edge');
  p.beam(a,b,.113,copper,6);p.beam(at(i,depth+.02,-.46),at(i+1,depth+.02,-.46),.07,gold);
  p.quad([a[0],y-.92,.3],[b[0],y-.92,.3],at(i+1,depth-.67,-.61),at(i,depth-.67,-.61),plaster);
  if(i>1&&i<n-1){
   p.beam(at(i,.41,-.35),at(i,depth-.132,-.47),.095,stone,4);
   p.beam([a[0],y-.89,.42],at(i,depth-.64,-.62),.077,trim,4);
  }
 }
 p.box(0,y+height-.66,depth+.329,.37,1.12,.28,copper);
 p.box(0,y+height-.62,depth+.476,.14,.426,.038,gold);
}

function pediment(p,full){
 // The raised central gable and the gold nameboard sit above the
 // flat eave. They remain visible looking up from the opposite arcade.
 const n=full?9:5;
 for(const s of [-1,1]){
  function point(i,z,dh=0){
   const t=i/n;
   return [7.66*s*t,26.87-4.264*(1-(1-t)**1.75)+dh,z-.6*t];
  }
  for(let j=0;j<n;j++){
   const a=point(j,2.33),b=point(j+1,2.33),v=point(j,1.94,-.39),u=point(j+1,1.94,-.39);
   p.quad(a,b,point(j+1,-5.66),point(j,-5.66),copper,'roof');
   p.quad(v,u,b,a,deep,'edge');
   p.quad([v[0],21.17,v[2]],[u[0],21.17,u[2]],u,v,plaster);
   p.beam(a,b,.167,copper,6);
   p.beam(v,u,.096,gold,6);
   if(full)p.beam(point(j,1.988,-.711),point(j,2.556,-.18),.093,stone,4);
  }
  p.box(s*.924,24.035,2.04,.159,4.75,.26,stone);
 }
 p.beam([0,26.87,2.53],[0,26.87,-4.72],.29,copper,8);
 p.box(0,24.016,2.198,1.434,3.949,.494,deep);
 p.panel(0,24.016,2.458,1.283,3.647,'sign');
 for(const s of [-1,1])p.box(s*.68,24.016,2.442,.091,3.86,.106,gold);
 for(let i=-1;i<=1;i++){
  p.beam([0,26.79,2.46],[i*.424,27.69-Math.abs(i)*.22,2.68],.126,copper,6);
 }
}

function front(p,full){
 p.box(0,12.15,-3.03,19.89,15.71,6.1,plaster);
 p.box(0,9.92,.035,18.82,8.06,.32,trim);
 for(const s of [-1,1]){
  p.box(s*9.69,11.92,.12,.71,15.21,.72,stone);
  p.box(s*9.69,10.57,.4,.37,12.11,.21,plaster);
  p.box(s*9.63,14.86,.4,1.09,.18,.33,plaster);
 }
 for(let j=-4;j<=4;j++){
  const a=j*2.091;
  p.box(a,17.61,.06,1.56,2.6,.15,trim);
  p.panel(a,17.64,.148,1.39,2.29,'window');
  p.box(a,16.33,.219,1.86,.127,.53,stone);
  p.box(a,18.93,.242,1.92,.199,.65,plaster);
 }
 for(const [y,w,d]of [[14.02,20.8,1.54],[15.61,20.2,.73],[19.11,20.4,1.02],[19.53,21.29,1.3]]){
  p.box(0,y,d*.24,w,.23,d,plaster);
  p.box(0,y-.159,d*.32,w-.06,.105,d,stone);
 }
 for(let j=-4;j<=4;j++){
  const x=2.388*j;
  for(const h of [14.25,19.86])for(let k=0;k<3;k++){
   p.box(x,h+k*.24,.648+.274*k,.59+k*.386,.18,1.06+k*.31,k%2?stone:plaster);
   if(full)p.box(x,h+.085+k*.24,1.211+k*.451,.24,.19,.104,trim);
  }
 }
 if(full)for(let i=-30;i<=30;i++){
  p.box(.36*i,20.51,.98,.145,.21,2.96,plaster);
 }
 gable(p,14.19,6.31,2.04,2.29,full?30:14);
 tiledRoof(p,0,21.39,-5.3,23.55,16.37,2.76,8.15,full,{sweep:.436});
 pediment(p,full);
 boards(p,full);doors(p,full);
}

function wings(p,full){
 p.box(1.16,9.7,-15.03,25.49,20.41,17.96,stone);
 p.box(1.6,11.11,-30.35,32.13,23.03,13.52,plaster);
 p.box(-1.21,10.178,-40.8,26.3,21.57,8.36,stone);
 p.box(1.53,23.51,-29.8,23.37,2.24,11.77,stone);
 for(const [x,h,d,n] of [[14,18,-14.94,7],[17.79,21.18,-30.45,5]]){
  for(let j=0;j<n;j++){
   const z=d+(j-(n-1)*.5)*2.54;
   for(const level of [3.4,8.28,13.22,h-1.04])p.panel(x+.012,level,z,1.69,1.786,'window',0x938a7d,Math.PI/2);
   if(full)p.box(x+.088,h*.51,z+1.24,.179,h,.316,plaster);
  }
  for(const y of [.81,5.74,10.66,h+.2])p.box(x+.22,y,d,.68,.27,n*2.54,plaster);
 }
 for(const x of [-10.56,12.014]){
  p.box(x,5.63,-5.95,3.58,12.37,1.21,plaster);
  p.panel(x,5.63,-5.301,2.13,2.42,'window');
  p.panel(x,9.326,-5.301,2.13,2.42,'window');
  p.box(x,4.09,-5.41,3.67,.201,1.25,stone);
  tiledRoof(p,x,11.85,-6.69,4.97,4.53,1.03,2.24,full,{sweep:.19});
 }
}

export function drawMinamiza(group,block,cover){
 for(const [u,v,w,d]of [[0,-4.03,19.05,4.18],[0,-15,24,17],[0,-33.33,26,21],[12.94,-30.1,7.62,12.44]]){
  const [x,,z]=world(u,v);
  block(x,z,w,d);
 }
 for(let i=-3.5;i<=3.5;i++){
  const [x,,z]=world(2.73*i,-.31);block(x,z,.31,.4);
 }
 cover.push({id:'minamiza',points:[world(-10,-.68),world(10,-.68),world(10,2.26),world(-10,2.26)],
  floor:y0-.31,roofY:y0+3.73});
 const root=new THREE.Group();group.add(root);
 const parts=[{x:x0,z:z0,w:17,d:44,r:201,lod:91}];
 let finish,lamps=0;
 function build(part,full){
  const p=railParts(theatreUV);
  if(!finish){finish=theatreFinish();finish.setLight(lamps);}
  wings(p,full);front(p,full);
  const mesh=p.flush(root,finish.material,'Gion · Minamiza');
  lightTheatre(mesh.geometry);
  mesh.position.set(x0,y0,z0);mesh.rotation.y=angle;mesh.castShadow=full;
  return mesh;
 }
 return siteStages(root,parts,build,v=>{lamps=v;finish?.setLight(v);},()=>finish?.dispose());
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

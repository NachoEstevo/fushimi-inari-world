import * as THREE from 'three';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';
import {column,roof,slate,oak,shadow,granite} from './kyoto-honganji-timber.mjs';
import {buildings,benches,terrace as y} from './kyoto-sanjusangendo-access.mjs';
import {contact} from './kyoto-sanjusangendo-grounds.mjs';

const trees=[
 [-119.75,-2438.2,3.32],[-113.8,-2435.5,3.47],[-105.81,-2425,3.12],
 [-111.15,-2411,3.91],[-64.41,-2412.9,2.86],
 [-56.01,-2372.18,3.99],[-47.61,-2364,3.52],
 [-55.02,-2335.64,4.12],[-50.13,-2290.14,3.95],
 [-61.96,-2246.38,3.39],[-49.54,-2236.46,4.21],[-74.3,-2229.91,4.72],
 [-94.27,-2227.04,3.57],[-112.25,-2325.66,3.79]
];
const shrubs=[
 [-109.1,-2423,1.06],[-118.81,-2433,1.38],[-110.2,-2413,1.04],[-63.5,-2412,1.34],
 [-45.9,-2411.5,1.1],[-71,-2381.1,1.14],[-51.7,-2368.4,1.14]
];
const azaleas=[
 [-48.4,-2345,1.37],
 [-54.31,-2337.93,1.16],[-47,-2324,1.29],[-53.31,-2314,1.41],[-47.21,-2312.4,1.03],
 [-51.21,-2291.88,1.31],[-49.73,-2286.58,1.26],[-46.2,-2285.06,1.38],
 [-56.1,-2283,1.23],[-55.06,-2274.01,.98],[-55.72,-2265.62,1.16],
 [-47.51,-2262.96,1.43],[-52.2,-2258.97,1.23],[-60.84,-2249.1,1.24],
 [-58.98,-2244.51,1.49],[-46.2,-2248.12,1.26],[-112.4,-2291.26,1.37]
];
const pines=[[-55.87,-2277.42,2.6,true],[-49.08,-2313.26,2.5],[-46.29,-2346.41,3.35],
 [-113.42,-2288.34,3.4],[-54.27,-2260.75,1.89]];
export const gardens=[trees,shrubs,azaleas,pines].flatMap((list,k)=>list.map(([x,z,r],i)=>({
 x,z,r,s:1254+177*i+k*93,kind:['tree','shrub','azalea','pine'][k]
})));

export function gardenTrees(ground){
 return buildNorthGardens({gardens:gardens.slice(0,trees.length+shrubs.length),ground:(x,z)=>z< -2384.15?ground(x,z)+.09:y+terrainSkinDepth});
}

// The garden's irregular outline comes from way/466943457. Triangulate
// the hole and its water from exactly the same ring, on a horizontal bed.
const waterY=y-.176;
export function pondMesh(pond,material){
 const geo=new THREE.BufferGeometry();
 const indices=THREE.ShapeUtils.triangulateShape(pond.map(([x,z])=>new THREE.Vector2(x,z)),[]);
 const vertices=pond.flatMap(([x,z])=>[x,waterY,z]);
 geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geo.setIndex(indices.flatMap(([a,b,c])=>[c,b,a]));geo.computeVertexNormals();
 const water=new THREE.Mesh(geo,material);
 water.name='Kyoto · Rengeō-in east garden pool';water.matrixAutoUpdate=false;
 return water;
}

function boulder(p,x,z,w,h,a){
 const ring=(i,t)=>{
  const theta=a+i*Math.PI/3,r=w*(1.06+.21*Math.sin(i*61+a))*(1-t*(.51+.09*Math.cos(a)));
  return [x+r*Math.cos(theta)+w*t*.14,waterY-.1+t*h*(1+.138*Math.cos(theta+a)),z+(.75+.14*Math.sin(a))*r*Math.sin(theta)];
 };
 for(let j=0;j<6;j++){
  const tone=j%3?'#a49985':'#bdb7a3';
  p.quad(ring(j,0),ring(j+1,0),ring(j+1,1),ring(j,1),tone,'grit',.42,1);
  p.tri(ring(j,1),ring(j+1,1),[x,waterY+h-.04,z],a%2>1?'#8c945f':'#aaa393');
 }
}

function lily(p,x,z,r,flower){
 const at=(i,h)=>[x+r*Math.cos(i*.76),waterY+h,z+r*Math.sin(i*.76)];
 for(let i=0;i<8;i++)p.tri([x,waterY+.018,z],at(i,.028),at(i+1,.028),i%2?'#668245':'#91ac57');
 if(flower)for(let i=0;i<8;i++){
  p.tri([x,waterY+.019,z],at(i,.11),at(i+.65,.16),i%3?'#fae6dc':'#dbadb1');
 }
}

export const lanterns=[[-63.83,-2312.52],[-64.06,-2298.91],[-46.52,-2287.3],[-51.18,-2260.02]];
function lantern(p,x,z,bronze){
 const body=bronze?'#4f7668':'#979389',lintel=bronze?'#36594e':'#787568';
 const post=(a,b,r,color)=>p.beam([x,y+a,z],[x,y+b,z],r,color,6,true);
 post(.006,.19,.53,lintel);post(.19,.36,.42,body);post(.36,1.09,.165,body);
 post(1.06,1.23,.38,body);post(1.21,1.33,.49,lintel);
 post(1.78,1.86,.36,body);
 const at=(i,h,r)=>[x+r*Math.cos(i*Math.PI/3),y+h,z+r*Math.sin(i*Math.PI/3)];
 for(let i=0;i<6;i++){
  p.quad(at(i,1.33,.263),at(i+1,1.33,.263),at(i+1,1.78,.263),at(i,1.78,.263),'#ffdfa8','lamp');
  p.beam(at(i,1.33,.28),at(i,1.78,.28),.05,lintel);
  p.quad(at(i,1.87,.56),at(i+1,1.87,.56),at(i+1,2.05,.234),at(i,2.05,.234),body);
  p.tri(at(i,2.05,.234),at(i+1,2.05,.234),at(i,2.23,0),body);
  p.beam(at(i,1.87,.56),at(i+1,1.87,.56),.04,lintel);
 }
 post(2.16,2.34,.081,lintel);
}

// Scattered clipped bushes and short, wind-trained pine boughs sit
// directly on the moss. Their foliage shares the pool's opaque batch.
function clump(p,x,h,z,w,d,green=0){
 const edge=(i,t)=>{
  const a=i*2*Math.PI/5,r=w*(.89+.19*Math.sin(x+a*4));
  return [x+r*Math.cos(a)*t,h+d*(.11*Math.cos(z+a)+(t<1?.66:-.31)),z+r*.86*Math.sin(a)*t];
 };
 const top=[x+w*.097,h+d,z-w*.121],low=[x,h-d*.82,z];
 const tint=green?['#819d51','#89a557','#a2b866']:['#648c55','#729454','#84a766'];
 for(let j=0;j<5;j++){
  const a=edge(j,1),b=edge(j+1,1),u=edge(j,.73),v=edge(j+1,.73);
  p.tri(u,top,v,tint[j%3]);p.tri(a,b,low,green?'#55713c':'#476443');
  p.quad(a,u,v,b,tint[(j+1)%3],'grit',.66,.88);
  if(j%2)p.tri(a,[1.1*a[0]-.1*x,h+d*.8,1.1*a[2]-.1*z],v,tint[j%3]);
 }
}

function pine(p,x,z,r,overWater=false){
 const base=[x,y-.09,z],elbow=[x+.22*r,y+Math.max(2.12,.62*r),z-.08*r];
 const top=[x+.46*r,y+Math.max(3.51,1.48*r),z+.12*r];
 const kink=[x+.016*r,y+.78,z+.067*r];
 p.beam(base,kink,.072*r,'#695340',6);p.beam(kink,elbow,.066*r,'#766049',6);
 p.beam(elbow,top,.043*r,'#5e4a35',6);
 if(overWater){
  const a=[x+1.69,y+1.24,z+1.18];
  p.beam(kink,a,.095,'#715440',5);
  for(let i=0;i<4;i++)clump(p,a[0]+Math.sin(i)*.46,a[1]+i*.094,a[2]+Math.cos(i)*.53,.77,.37);
 }
 for(let i=0;i<6;i++){
  const a=i*2.39,tip=i===5;
  const end=tip?top:[elbow[0]+r*.59*Math.cos(a),y+Math.max(2.13+.143*r,.75*r)+r*.125*i,z+r*.59*Math.sin(a)];
  if(!tip)p.beam(elbow,end,.032*r,'#665340',5);
  for(let j=0;j<(tip?3:2);j++){
   const b=a+j*2.13;
   clump(p,end[0]+r*.17*Math.cos(b),end[1]+r*j*.056,end[2]+r*.16*Math.sin(b),r*.27,r*.143);
  }
 }
}

function azalea(p,x,z,r,seed){
 clump(p,x,y+r*.42,z,r,r*.64,1);
 clump(p,x+r*.44,y+r*.32,z+r*.23,r*.62,r*.49,1);
 if(seed%3===0)return;
 for(let i=0;i<9;i++){
  const a=i*2.4,x0=x+r*.6*Math.cos(a),z0=z+r*.51*Math.sin(a);
  const h=y+r*(.64+.089*Math.cos(a));
  const color=seed%2?'#f3b6b4':'#e2ddf2';
  p.tri([x0-.09,h,z0],[x0,h+.137,z0],[x0+.082,h,z0+.06],color);
  p.tri([x0-.042,h,z0-.098],[x0+.026,h+.111,z0],[x0,h,z0+.085],color);
 }
}

export function poolDetails(p,pond){
 for(const tree of pines)pine(p,...tree);
 azaleas.forEach((a,i)=>azalea(p,...a,i));
 for(let i=0;i<pond.length;i++){
  const [x,z]=pond[i],[u,v]=pond[(i+1)%pond.length];
  p.quad([x,y-.38,z],[u,y-.38,v],[u,y,v],[x,y,z],'#73725e','masonry',.43,.9);
  const n=Math.ceil(Math.hypot(u-x,v-z)/1.21);
  for(let j=0;j<n;j++){
   const a=i*17+j*61;
   const cx=x+(u-x)*j/n,cz=z+(v-z)*j/n;
   boulder(p,cx,cz,.66+.19*Math.cos(a),.411+.15*Math.sin(a),a);
   if(a%3===1)for(let k=0;k<8;k++){
    const angle=a+k*2.4,rx=Math.cos(angle),rz=Math.sin(angle),h=.42+.43*Math.cos(k+.43*a)**2;
    p.tri([cx+.36*rx,y-.11,cz+.36*rz],[cx+.57*rx,y+h,cz+.57*rz],
     [cx+.36*rx+.12*rz,y-.11,cz+.36*rz-.12*rx],k%2?'#809b55':'#758f46');
   }
  }
 }
 for(const [x,z] of [[-51.2,-2270.19],[-52.38,-2279.72],[-46.21,-2271.39],[-45.57,-2281]]){
  for(let i=0;i<11;i++){
   const d=.31*Math.sqrt(i),a=i*2.4;
   lily(p,x+Math.cos(a)*d,z+Math.sin(a)*d,.136+.044*Math.sin(a),i===1||i===8);
  }
 }
 for(const {x,z,r,kind} of gardens){
  if(z< -2384.15)continue;
  const w=(kind==='tree'||kind==='pine'?.69:1.25)*r;
  contact(p,x,z,w,w*.79,x< -100?'#b6a988':'#8d955f',.037);
 }
 for(let i=0;i<lanterns.length;i++){
  const [x,z]=lanterns[i];
  contact(p,x,z,.94,.98,i<2?'#d5cbb6':'#aaa57c',.048);
  lantern(p,x,z,i<2);
 }
 for(const [x,z] of benches){
  p.box(x,y+.21,z,.6,.43,2.9,'#9d998c');
  for(const s of [-1,1])p.box(x+s*.17,y+.473,z,.31,.105,3.19,'#957253');
 }
}

function bell(p,x,z){
 const bronze='#4b695d',dark='#38554b';
 p.box(x,y+.19,z,6.56,.38,6.56,granite);
 for(const s of [-1,1])for(const t of [-1,1])column(p,x+s*2.14,y+.38,z+t*2.14,3.86,.266,true);
 for(const s of [-1,1]){
  p.box(x,y+3.81,z+s*2.14,5.68,.33,.294,shadow);
  p.box(x+s*2.14,y+3.93,z,.29,.32,5.66,oak);
 }
 const cast=(a,b,r,color)=>p.beam([x,y+a,z],[x,y+b,z],r,color,12,true);
 cast(1.11,1.38,.85,dark);cast(1.36,2.86,.746,bronze);
 cast(2.84,3.18,.62,dark);cast(3.17,3.49,.39,bronze);cast(3.46,4.31,.147,dark);
 for(const a of [1.42,1.55,2.22,2.72,2.84])cast(a,a+.046,.77,dark);
 p.beam([x-.8,y+1.69,z],[x-2.87,y+1.69,z],.154,oak,8,true);
 for(const d of [.96,2.47])p.beam([x-d,y+1.69,z],[x-d+.1,y+4.3,z],.039,shadow);
 roof(p,x,y+4.39,z,7.4,7.5,2.13);
}

export function pavilions(p){
 bell(p,...buildings.bell);
 const [x,z]=buildings.spring;
 p.box(x,y+.093,z,5.23,.186,5.12,granite);
 for(const s of [-1,1])for(const t of [-1,1])column(p,x+s*2.07,y+.18,z+t*1.92,2.73,.17);
 roof(p,x,y+3.07,z,6.21,6.27,1.54,false);
 p.box(x,y+.53,z,2.21,.83,1.49,'#898174');
 p.box(x,y+.946,z,2.02,.044,1.35,'#5b887d');
 p.beam([x+.89,y+.86,z],[x+.89,y+1.56,z],.091,'#6f703c',6,true);
 p.beam([x+.89,y+1.52,z],[x+.18,y+1.31,z],.082,'#929649',6,true);
 p.beam([x+.18,y+1.31,z],[x+.18,y+.96,z],.022,'#a9ccd0',3);
 const [a,b]=buildings.south;
 p.box(a,y+2.12,b,9.16,4.31,13.65,'#ebe0c7');
 roof(p,a,y+4.22,b,15.6,11.6,2.94);
 for(let j=-2;j<=2;j++)p.panel(a+4.62,y+2.04,b+j*2.63,2.5,2.98,'lattice','#fff',Math.PI/2);
 p.box(a+4.59,y+3.82,b,.51,.28,14.47,slate);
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

import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {turnedBands} from './peak-worship.mjs';
import {roundedStone} from './suehiro-frogs.mjs';
import {pathFootprint} from './path-frame.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';
import {hillsideLeaves} from './forest-hillsides.mjs';
import {buildSeimeisha} from './kiyohashi-seimeisha.mjs';

const stone=0x969180,foot=0x676457,aged=0x7f7d5c,red=0xd04a25,dusk=0x823e24,ink=0x242520;
const title=[
 // 天龍社清橋 on the approach posts. Each stroke follows a 10 by 10 grid.
 [[1,1,9,1],[0,4,10,4],[5,1,5,4,4,7,1,9.5],[5,4,6.8,7.3,9.4,9.5]],
 [[2.6,0,2.6,1.3],[.5,1.3,5,1.3],[1.3,1.5,1.8,3.4],[3.8,1.4,3.3,3.5],[0,3.6,5,3.6],
  [1,9.7,1,4.7,4.2,4.7,4.2,9.7,3.4,9.7],[1,6.3,4,6.3],[1,7.8,4,7.8],
  [5.9,.2,5.9,2.8,9.3,2.8,9.3,4,6,4,6,9.2,9.7,9.2,9.7,8],[5.9,1.4,9.6,1.4],
  [6,5.3,9.2,5.3],[6,6.6,9.2,6.6],[6,7.8,9.2,7.8]],
 [[1,0,3,1.6],[.4,2.7,4,2.7,2.6,5,.3,6.5],[2.5,4.9,2.5,10],[2.5,5,4,6.5],
  [7,.5,7,9.1],[4.6,4,9.4,4],[4.2,9.1,9.9,9.1]],
 [[1,.2,2.7,1.7],[.3,3.4,2,4.7],[.6,9.5,2.5,6.4],[3.7,1.1,9.6,1.1],[4,2.7,9.4,2.7],
  [3.2,4.1,10,4.1],[6.6,0,6.6,4.1],[4.5,9.9,4.5,5.3,9,5.3,9,9.7,8,9.7],
  [4.5,6.7,9,6.7],[4.5,8,9,8]],
 [[0,2.8,3.5,2.8],[1.8,0,1.8,10],[1.8,2.8,0,7.5],[1.8,3.3,3.4,6],[4,.9,9,.4],
  [3.4,2.2,10,2.2],[6,.8,5,2.8,3.5,4],[7.5,2.2,9.9,4],[5.5,3.5,8.1,3.5,8.1,5,5.5,5,5.5,3.5],
  [4,9.8,4,6,9.4,6,9.4,9.7,8.7,9.7],[5.7,7,7.7,7,7.7,8.5,5.7,8.5,5.7,7]]
];

function lettering(face,x,y,z){
 for(const [i,paths]of title.entries()){
  const at=(a,b)=>[x,y+.891-i*.138-b*.0117,z+(a-5)*.0119];
  for(const stroke of paths)for(let k=0;k<stroke.length-2;k+=2){
   const [a,b,c,d]=stroke.slice(k,k+4);
   const scale=(i===0||i===2?.43:.337)/Math.hypot(c-a,d-b);
   const u=(d-b)*scale,v=(a-c)*scale;
   face([at(a-u,b-v),at(a+u,b+v),at(c+u,d+v),at(c-u,d-v)],ink);
  }
 }
}

function rails({face,box},plan,colliders){
 const {start,end,deck,xy,ux,uz}=plan;
 const width=end-start,m=(start+end)/2;
 for(const side of [-1,1]){
  const z=.752*side;
  box(m,deck-.123,z,width+.438,.374,.208,aged);
  box(m,deck+.08,z,width+.263,.064,.176,foot);
  for(const u of [start,end]){
   box(u,deck+.523,z,.202,.924,.19,red);
   box(u,deck+.114,z,.223,.093,.211,dusk);
   box(u,deck+.166,z,.214,.038,.196,aged);
   turnedBands(face,u,z,[[deck+.952,.112,ink],[deck+1.049,.108,0x574e38],
    [deck+1.066,.083,ink],[deck+1.134,.103,0x474941],[deck+1.204,.082,ink],[deck+1.253,0]],10);
  }
  lettering(face,start-.104,deck,z);
  for(let i=1;i<6;i++){
   const u=start+width*i/6,h=i%3===0?.715:.414;
   box(u,deck+.077+h/2,z,.101,h,.097,i===3?0x967741:i%2?red:dusk);
  }
  box(m,deck+.441,z,width,.077,.099,0xb17e42);
  box(m,deck+.488,z,width,.033,.103,aged);
  // The rolled handrail has a weathered upper surface and a darker underside.
  for(let j=0;j<8;j++){
   const at=(u,k)=>[u,deck+.794+.063*Math.sin(k*Math.PI/4),z+.063*Math.cos(k*Math.PI/4)];
   face([at(start,j),at(end,j),at(end,j+1),at(start,j+1)],j<4?aged:0x6a4f2c);
  }
  const [x,v]=xy(m,z);
  colliders.push({type:'box',args:[x,v,width/2+.109,.105,Math.atan2(-uz,ux),deck-.27,deck+1.24,'kiyohashi_rail']});
 }
}

function packedEarth({face},plan){
 // Fit the actual footprint of the approach at the kink. The deck ends
 // against the left fork and under the first riser at the other end.
 const {a,ux,uz,length,west,east,deck}=plan;
 const local=([x,z])=>[(x-a[0])*ux+(z-a[2])*uz,deck,(z-a[2])*ux-(x-a[0])*uz];
 const [left,,,right]=pathFootprint(west,0).map(local);
 const [e,f]=pathFootprint(east,0).map(local);
 const corner=e[0]+(f[0]-e[0])*(-.65-e[2])/(f[2]-e[2]);
 const end=length-.59;
 const near=[corner,deck,-.65],far=[end,deck,.65],soil=0x85715d;
 const l=[.352,deck,.65],r=[.352,deck,-.65];
 face([left,l,r,right],soil,.85);
 face([l,far,near,r],soil);
 face([far,e,near],soil);
 face([e,far,[length,deck,0]],soil);
 // A few dry leaves collect against each base, away from the worn centre.
 for(let i=0;i<117;i++){
  const u=.426+(i*.618034%1)*4.72,t=(i%2?1:-1)*(.604-.524*Math.abs(Math.sin(13.11*i))**7);
  const c=.044*Math.cos(i*1.49),s=.044*Math.sin(i*1.49);
  const point=(x,z,h)=>[u+x*c-z*s,deck+h,t+x*s+z*c];
  face([point(-1,0,.004),point(0,.39,.009),point(1,0,.003),point(0,-.32,.006)],
   [0xc3ab83,0x755132,0xae794f,0x654e38][i%4],.91);
 }
}

function supports({box},plan,floor){
 const {deck,length,start,end,xy}=plan,feet=[];
 box(length/2,deck-.129,0,length,.186,1.324,foot);
 for(const side of [-1,1]){
  const z=.799*side;
  box((start+end)/2,deck-.288,z,end-start+.27,.138,.141,foot);
  box((start+end)/2,deck-.144,z,end-start+.457,.044,.136,0x584939);
 }
 // Surveyed beam crossing over a diagonal culvert. Sample every corner
 // on the visible terrain, not just the elevation at the centre of the pier.
 for(const [l,r]of [[-.337,start+.17],[end-.18,length+.094]]){
  const corners=[l,r].flatMap(u=>[-.916,.916].map(t=>xy(u,t)));
  const heights=corners.map(p=>floor(...p));
  const bottom=Math.min(...heights)-.169,top=deck-.196;
  box((l+r)/2,(bottom+top)/2,0,r-l,top-bottom,1.832,foot);
  feet.push({corners,bottom});
  for(const side of [-1,1]){
   const rows=Math.ceil((top-bottom)/.248),height=(top-bottom)/rows;
   for(let i=0;i<rows;i++){
    box((l+r)/2,bottom+(i+.5)*height,.914*side,r-l-.014,height-.015,.046,i%3?stone:aged);
   }
  }
 }
 return feet;
}

function westernBank({face},plan,floor){
 // The bank flares slightly into the soil. Follow the exact mitres
 // and grade, fading the worn deck surface into the darker trail.
 const {a,ux,uz,west}=plan;
 for(const [i,s]of west.entries()){
  const [l,p,q,r]=pathFootprint(west,i);
  function point(t,side,base=false){
   const [b,c]=side<0?[l,p]:[r,q];
   const spread=base?.4+.106*Math.cos((i+t)*2.1):0;
   const dx=s.a[0]-b[0],dz=s.a[2]-b[1];
   const x=b[0]+(c[0]-b[0])*t-dx*spread;
   const z=b[1]+(c[1]-b[1])*t-dz*spread;
   const y=base?floor(x,z)-.152:s.ya+(s.yb-s.ya)*t;
   return [(x-a[0])*ux+(z-a[2])*uz,y,(z-a[2])*ux-(x-a[0])*uz];
  }
  for(let k=0;k<3;k++){
   const v=k/3,w=(k+1)/3,shade=.618+.226*(1-(i+v)/west.length)**2;
   face([point(w,-1),point(w,1),point(v,1),point(v,-1)],0x85715d,shade);
   for(const side of [-1,1]){
    face([point(v,side,true),point(w,side,true),point(w,side),point(v,side)],0x6d6245,.77);
   }
  }
 }
}

function streamBanks({face},plan,floor){
 const {axis,xy}=plan;
 // Gravel and moss along both mouths. The channel continues through
 // a tunnel beneath the deck. No new water target or additional clock.
 for(const side of [-1,1]){
  for(let i=0;i<14;i++){
   const t=side*(1.352+i*.315),u=axis(t)+(i%2?1:-1)*(.586+.317*Math.sin(i*1.7));
   const y=floor(...xy(u,t)),h=.087+.126*Math.abs(Math.sin(i*2.531));
   roundedStone(face,u,y+.02,t,h*1.61,h,h*1.13,i%3?0x716b5a:0x656940);
  }
 }
}

function milestones({box,face},plan,floor,points){
 const {a,ux,uz}=plan;
 let count=0;
 for(const p of points){
  if(!['node/11795419436','node/11795419437'].includes(p.id)||p.tags.historic!=='boundary_stone')continue;
  const [x,,z]=p.point,u=(x-a[0])*ux+(z-a[2])*uz,t=(z-a[2])*ux-(x-a[0])*uz;
  const number=p.tags.inscription==='２６';
  if(Math.hypot(u-(number?17.52:15.17),t-(number?5.58:3.5))>.04)continue;
  const y=floor(x,z);
  box(u,y-.134,t,.513,.591,.507,foot);
  box(u,y+.486,t,.238,.858,.233,number?aged:stone);
  box(u,y+.932,t,.211,.045,.204,stone);
  if(number){
   // 山, above the recorded mark ２６. The number faces the flight.
   for(const k of [-1,0,1])box(u-.12,y+.788+(k?0:.023),t+k*.068,.013,k?.087:.133,.014,ink);
   box(u-.119,y+.749,t,.012,.011,.146,ink);
   for(const [l,r,b,h]of [[0,3,0,0],[3,3,0,2],[3,0,2,5],[0,3,5,5],[5,5,0,5],[5,8,0,0],
    [5,8,2,2],[5,8,5,5],[8,8,2,5]]){
    const dx=(h-b)*.21,dz=(l-r)*.21;
    const at=(i,j)=>[u-.122,y+.643-j*.019,t+(i-4)*.019];
    face([at(l-dx,b-dz),at(l+dx,b+dz),at(r+dx,h+dz),at(r-dx,h-dz)],ink);
   }
  }
  count++;
 }
 return count;
}

function grove(root,features,plan,ground){
 const near=makeOmotesandoShoulderExclusion(features,[1081,1169,-356,-282]);
 const p=(u,v,h)=>[...plan.xy(u,v),h];
 const plants=[p(-.9,-2,1),p(-1.35,1.48,1.4),p(-1.9,2.4,1.19),p(3.81,2.54,1.05),
  p(3.55,3.84,1.46),p(-6.3,-.63,1.1),p(-11.33,-6.89,1.87),p(-8.8,-7.32,1.52),
  [1100,-336,1.1],[1098,-339,1.23],[1109,-334.5,1.72],[1110,-334.9,1.38],
  [1112,-326.8,1.5],[1116,-325.99,1.04],[1119,-330.8,1.28],[1125,-326.9,1.37],
  [1127.32,-310.1,1.78],[1131.63,-311.12,1.29],[1135,-310.42,1.96],
  [1142,-310,1.24],[1147,-305,1.37],[1149,-303.92,1.05],[1151,-303.4,1.66]];
 return hillsideLeaves(root,null,ground,near,plants,'Tenryūsha Kiyohashi · banks');
}

export function buildKiyohashi(root,network,materials,colliders,features={}){
 const plan=network.kiyohashi,floor=network.renderedFloor;
 if(!plan||!floor)return null;
 const name='Tenryūsha Kiyohashi · forest crossing';
 const previous=root.getObjectByName(name);
 if(previous)return previous.userData;
 const panels=precinctPanels();
 packedEarth(panels,plan);
 const feet=supports(panels,plan,floor);
 westernBank(panels,plan,floor);
 streamBanks(panels,plan,floor);
 const markers=milestones(panels,plan,floor,features.pois??[]);
 rails(panels,plan,colliders);
 const triangles=panels.finish(root,materials,name);
 const mesh=root.children.at(-1),{a,ux,uz,deck}=plan;
 const frame=new THREE.Matrix4().makeRotationY(Math.atan2(-uz,ux)).setPosition(a[0],0,a[2]);
 mesh.geometry.applyMatrix4(frame);
 // Suppress only the duplicate earth triangles. Each native segment
 // retains its own walking height, type, width and public path coverage.
 for(const s of [...plan.span,...plan.west])s.crossing=true;
 const bank=grove(root,features,plan,floor);
 const house=buildSeimeisha(root,features.buildings,materials,floor);
 mesh.userData={triangles,feet,deck,rails:2,markers,bank,house,builtIds:house?[house.id]:[],source:'OSM 1270366957, 626342315 and April 2024 approach photography. Dimensions inferred.'};
 return mesh.userData;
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

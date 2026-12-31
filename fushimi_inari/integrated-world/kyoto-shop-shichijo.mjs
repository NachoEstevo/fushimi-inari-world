import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

// Additional PLATEAU edges on Shichijō-dōri. Thin, flush joinery at the
// narrowest pavements, with only the eaves projecting above head height.
const edges={
 28:[
  [-693.26,-2472.375,5.32,.01259],[-687.18,-2471.89,5.48,.01754],
  [-679.335,-2472.415,8.63,-.00337],[-639.195,-2454.1,3.21,-3.124,'sake'],
  [-626.45,-2478.165,5.82,-.00164,'book'],[-594.705,-2479.925,6.91,-.02364],
  [-562.285,-2474.66,4.93,.00391],[-551.58,-2474.85,4.39,.00435,'wagashi'],
  [-546.64,-2474.81,5.01,0]
 ],
 29:[
  [-410.845,-2475.725,7.43,-.00657,'cafe'],[-411.045,-2456.065,5.68,-3.10945,'tea'],
  [-405.695,-2455.83,4.03,-3.13205,'bread'],[-396.435,-2476,6.49,-.00594,'sake'],
  [-378.635,-2475.895,13.12,.02162,'store'],[-367.14,-2455.3,6.21,-3.13225],
  [-360.78,-2476.12,21.58,.00183,'book'],[-355.23,-2456.635,4.22,-3.13931],
  [-339.24,-2456.38,4.71,-3.13751,'grill'],[-338.855,-2480.555,10.36,-.01614,'noodle']
 ]
};
const drapes={book:'#284051',bread:'#94552f',cafe:'#4f3024',tea:'#2f503f',wagashi:'#664158',
 grill:'#8d3527',noodle:'#263752',store:'#19716b',hotel:'#584435',sake:'#672934'};
const iron='#403635',cedar='#724327',cap='#b7ad94',dark='#443326';

export function streetside(p,ground,[x,z,w,a,shop]){
 const {face,shelf,jamb,panel}=shopFrame(p,{x,z,a},ground(x,z)+.034);
 const n=Math.max(2,Math.round(w/1.52)),bay=w/n,door=Math.floor(n*.386);
 const traditional=shop==='hotel'||shop==='tea'||shop==='wagashi'||shop==='grill';
 const edge=traditional?'#684834':shop?iron:cedar;
 face(0,1.445,.05,w,3.132,edge);
 for(const side of [-1,1])jamb(side*w*.5,1.445,-.014,3.132,.13,edge,'paper');
 for(let i=0;i<n;i++){
  const u=bay*(i-(n-1)*.5);
  let print=i===door?'wood':'lattice';
  if(shop){
   const display=traditional?'lattice':'glass';
   print=i===door?'glass':i%4===0||i%4===3?display:'window';
   if(shop==='store'||shop==='book')print=i%3===1||i===door?'glass':'lattice';
  }
  panel(u,1.217,.06,bay-.107,2.183,print);
  if(i===door)face(u+bay*.306,1.077,.094,.036,.552,cap);
  else{
   face(u,.393,.084,bay-.071,.701,edge);
   if(shop==='book'||shop==='bread'||shop==='sake'||shop==='store'){
    const key=shop==='book'?'books':shop==='bread'?'bakes':'rows';
    panel(u,1.087,.091,bay-.109,.647,key);
   }
  }
 }
 const shade=drapes[shop]??'#343232';
 shelf(0,2.474,.343,w,.668,shade,'paper');
 face(0,2.424,.676,w,.105,shade);
 face(0,2.423,.682,w,.019,cap);
 if(shop){
  const b=Math.min(w-.128,signAspect(shop)*.632);
  face(0,2.745,.082,b+.11,b/signAspect(shop)+.087,dark);
  panel(0,2.745,.094,b,b/signAspect(shop),shop);
  shelf(0,2.452,.556,b*.86,.053,'#ffecaf','lamp',1,1);
  if(w>9){
   const mid=bay*(door-(n-1)*.5);
   if(shop==='store'||shop==='bread'||shop==='cafe'){
    for(let i=0;i<n;i++){
     const u=bay*(i-(n-1)*.5);
     face(u,2.279,.155,bay,.179,i%2?shade:'#efe2c1');
    }
   }else{
    for(let i=-2;i<=2;i++)face(mid+.492*i,2.13,.157,.465,.512,shade,'room');
    face(mid,1.953,.164,2.38,.022,'#e2c58c');
   }
  }
 }else{
  const u=bay*(door-(n-1)*.5)-bay*.436;
  face(u,1.781,.089,.224,.49,iron);
  face(u,1.781,.095,.149,.353,'#ffd790','lamp');
  for(let i=0;i<3;i++)face(u,1.679+i*.097,.102,.164,.012,iron);
 }
}

// Alternate the banks. Each tree uses the garden mesh already owned by
// this block, including the same seasonal foliage, contact and culling.
export const canalTrees=[
 {kind:'tree',x:-651.614,z:-2475.16,r:2.197,s:92475},
 {kind:'tree',x:-656.39,z:-2483.849,r:2.091,s:59431},
 {kind:'tree',x:-651.625,z:-2493.493,r:2.017,s:139738},
 {kind:'tree',x:-651.604,z:-2506.617,r:2.157,s:84548},
 {kind:'tree',x:-652.168,z:-2443.865,r:2.141,s:274371}
];

function reach(p,ground,x,z,u,v){
 const n=Math.ceil(Math.abs(v-z)/8);
 const at=(i,d,h)=>{
  const l=x+(u-x)*i/n+d*(z< -2460&&i>n-2?1-.094*(i-n+2):1),r=z+(v-z)*i/n;
  return [l,ground(l,r)+h,r];
 };
 for(let i=0;i<n;i++){
  const strip=(a,b,start,end,tint,low,high)=>{
   p.quad(at(i,a,start),at(i+1,a,start),at(i+1,b,end),at(i,b,end),tint,'paper',low,high);
  };
  // Water and the darker reflection under the coping stones share a
  // surface. The central span of Shichijō remains a covered culvert.
  strip(-1.17,1.17,.021,.021,i%3===1?'#456864':'#456566',.83,.97);
  for(const d of [-1,1]){
   strip(d*1.17,d*1.516,.021,.021,'#446464',1.12,.45);
   strip(d*1.516,d*1.63,.021,.342,'#756f62',.43,1);
   strip(d*1.63,d*1.916,.342,.342,i%2?'#baaf9f':'#a79a8a',.81,1);
   strip(d*1.916,d*1.953,.342,-.064,'#857b6b',.93,.56);
  }
  for(let j=0;j<5;j++){
   const a=i+.135+.17*j,d=.76*Math.sin(a*5.8),l=.164+Math.cos(a*3.36)*.123;
   p.tri(at(a,d-l,.041),at(a-.009,d+.048,.041),at(a,d+l,.041),'#92b3a1');
  }
  // The low stone parapet rises into iron railings by the crossing.
  if(i>=2)continue;
  for(const d of [-1,1]){
   const x=d*1.784;
   for(const h of [.663,1.106])p.beam(at(i,x,h),at(i+1,x,h),.031,iron,4);
   for(let j=0;j<4;j++){
    const a=i+j*.25;
    p.beam(at(a,x,.328),at(a,x,1.14),.049,iron,4);
   }
  }
 }
 for(const i of [0,n]){
  const edge=(d,h)=>at(i,d,h);
  p.quad(edge(-1.69,.021),edge(1.69,.021),edge(1.69,.322),edge(-1.69,.322),iron);
  p.quad(edge(-1.956,.322),edge(1.956,.322),at(i+(i?-.05:.05),1.956,.322),at(i+(i?-.05:.05),-1.956,.322),cap);
 }
}

// OSM ways 54167953 and 83327846 are the exposed parts of the canal.
// Keep the mapped culvert (432598437) and both public sidewalks open.
function takase(p,ground,block){
 reach(p,ground,-653.941,-2477.248,-653.901,-2573.71);
 reach(p,ground,-654.515,-2451.901,-655.409,-2412.894);
 const x=-656.969,z=-2473.842;
 block(x,z,.452);
 const {box,panel}=shopFrame(p,{x,z,a:0},ground(x,z)+.042);
 box(0,.116,0,.961,.334,.781,'#756d5d');
 box(0,.896,0,.651,1.262,.421,'#968973');
 box(0,1.547,0,.702,.082,.467,cap);
 panel(0,.999,.218,.555,.555/signAspect('takase'),'takase','#c0bcb0');
}

export function shichijoShops(p,k,ground,block){
 for(const row of edges[k]??[])streetside(p,ground,row);
 if(k===28)takase(p,ground,block);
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

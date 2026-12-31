import {shopFrame} from './kyoto-shop-wares.mjs';

// Keep trunks in the strip between the kerb and footway. Beyond the
// Shichijō turn the west side belongs to the Higashi Hongan-ji precinct.
const verge={
 18:[
  [-1185.945,-2264,2.019],[-1168.28,-2268.168,2.155],
  [-1186.35,-2284.19,1.984],[-1168.255,-2293.728,1.782]
 ],
 26:[
  [-1186.744,-2326.33,2.212],[-1168.134,-2323,2.351],[-1168.052,-2344,1.927],
  [-1186.779,-2364.84,2.183],[-1168.116,-2361.416,1.921],[-1168.123,-2384.45,2.337],
  [-1186.877,-2401.414,2.073],[-1167.674,-2399.913,2.013],[-1186.644,-2427.582,1.953],
  [-1167.849,-2426.51,2.147],[-1149.071,-2467.507,2.179],[-1132.621,-2467.541,2.024],
  [-1167.896,-2483.579,1.875],[-1167.681,-2494.127,1.882],[-1165.285,-2506.083,2.132],
  [-1159.544,-2518.08,2.183],[-1152.176,-2533.162,2.308],[-1144.299,-2548.679,2.146],
  [-1136.071,-2568.412,2.231]
 ],
 34:[
  [-1128.234,-2596.781,2.216],[-1127.891,-2610.027,2.433],[-1127.656,-2624.68,2.057],
  [-1127.439,-2641.839,2.243],[-1127.404,-2654.77,1.989]
 ]
};
const bark='#6e523e';

// Keep the trunks and wells with the paved verge. Send the canopy sites
// to this block's garden mesh so each cluster uses its cutout leaf map.
export function tree(p,ground,block,[x,z,r]){
 const clusters=[];
 const y=ground(x,z)+.058,angle=z*.733;
 const {shelf}=shopFrame(p,{x,z,a:0},y);
 shelf(0,.011,0,1.31,1.61,'#aaa28e','paper',.75,1.12);
 shelf(0,.021,0,1.133,1.436,'#73634d','paving',.62,.92);
 const h=y+3.86+.48*r;
 p.beam([x,y-.19,z],[x,h+.33*r,z],.145,bark,4);
 block(x,z,.161);
 for(let j=0;j<5;j++){
  const a=angle+j*2.4,upper=j>=3,d=(upper?.38:.616)*r;
  const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d;
  const height=h+r*((upper?.51:.062)+.08*Math.sin(a));
  if(!upper)p.beam([x,y+2.59+j*.25,z],[u,height,v],.079,bark,3);
  clusters.push([u,height,v,r*(.591+.046*Math.cos(a)),r*(upper?.51:.473)]);
 }
 clusters.push([x,h+.77*r,z,r*.57,r*.56]);
 return {x,z,r,kind:'verge',s:Math.round(z*x*100),clusters};
}

export function cityBike(p,ground,solids,x,z,a,frame){
 const {pt,box,shaft,face}=shopFrame(p,{x,z,a},ground(x,z)+.074);
 const tyre='#192a29',metal='#a3a9a4',brown='#633726';
 const line=(u,h,v,b,t,r,c=frame)=>shaft([u,h,0],[v,b,0],t,c,r);
 for(const u of [-.536,.536]){
  const at=(i,r)=>pt(u+r*Math.sin(i*Math.PI/6),.342+r*Math.cos(i*Math.PI/6),0);
  for(let i=0;i<12;i++){
   p.quad(at(i,.341),at(i+1,.341),at(i+1,.295),at(i,.295),metal,'paper',.016,.495);
   if(i%2===0)p.tri(at(i,.313),at(i+.114,.313),pt(u,.342,.012),metal);
  }
 }
 line(-.536,.341,-.119,.253,.019,3);line(-.536,.341,-.194,.702,.021,3);
 line(-.116,.189,-.234,.848,.031,4);
 line(-.119,.253,.399,.722,.033,4);
 line(-.182,.483,.404,.767,.019,3);
 line(.536,.341,.329,1.048,.024,4,metal);
 shaft([.329,1.048,0],[.221,1.084,.239],.021,tyre,3);
 shaft([.329,1.048,0],[.221,1.084,-.239],.021,tyre,3);
 box(-.224,.851,0,.224,.066,.145,brown);
 box(.561,.886,0,.335,.218,.291,brown);
 for(const d of [-1,1]){
  face(.561,.981,d*.148,.343,.032,tyre);
  face(.561,.879,d*.148,.343,.026,'#b29165');
 }
 line(-.16,.28,-.222,.011,.015,3,metal);
 solids.push({p:[[-.91,-.164],[.91,-.164],[.91,.164],[-.91,.164]].map(([u,v])=>{
  const [x,,z]=pt(u,0,v);return [x,z];
 })});
}

export function karasumaVerge(p,k,ground,block,solids){
 const trees=(verge[k]??[]).map(site=>tree(p,ground,block,site));
 if(k===25){
  cityBike(p,ground,solids,-1192.645,-2405.069,1.334,'#3b7373');
  cityBike(p,ground,solids,-1192.663,-2407.153,1.703,'#a5553c');
 }
 return trees;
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

import {undergroundEntrance} from './kyoto-underground-entrance.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';
import {streetside} from './kyoto-shop-shichijo.mjs';
import {yodobashi} from './kyoto-shop-yodobashi.mjs';

const iron='#324040',steel='#a0a9a7',paper='#fff0c8',copper='#a78250';
const frontages={
 18:[
  [-1162.365,-2261.295,17.43,-1.55327,'cafe'],[-1162.22,-2278.675,8.23,-1.54741,'hotel'],
  [-1160.725,-2287.955,8.05,-1.55519,'wagashi'],[-1161.435,-2296.13,7.86,-1.54966,'grill']
 ],
 25:[
  [-1214.915,-2451.255,5.42,-3.1217,'book'],[-1230.94,-2470.025,22.2,.01025,'hotel'],
  [-1224.435,-2450.31,12.21,-3.11245,'sake'],[-1232.36,-2450.075,3.39,-3.11017],
  [-1236.965,-2450.785,5.21,-3.12856,'grill']
 ],
 26:[
  [-1162.43,-2311.79,12.61,-1.54428,'store'],[-1162.07,-2321.5,3.53,-1.5708,'tea'],
  [-1162.505,-2325.89,4.96,-1.55702],[-1162.07,-2330.27,3.52,-1.5708,'sake'],
  [-1162.47,-2339,6.01,-1.57405,'bread'],[-1162.45,-2343.885,3.52,-1.57631],
  [-1162.425,-2350.27,8.93,-1.57408,'book'],[-1162.64,-2371.88,22.44,-1.56461,'cafe'],
  [-1162.78,-2406.895,20.62,-1.57368,'store'],[-1163.155,-2432.365,20.09,-1.55846,'noodle'],
  [-1190.865,-2426.705,9.74,1.59386,'wagashi'],[-1191.87,-2436.535,7.97,1.58552,'tea'],
  [-1209.025,-2450.345,4.41,-3.12621,'grill'],[-1204.425,-2450.415,4.55,-3.12654],
  [-1135.565,-2470.35,18.97,-.00209,'hotel'],[-1150.49,-2451.31,4.31,3.13258,'bread'],
  [-1158.03,-2447.16,10.82,-2.37301,'store'],[-1107.105,-2470.14,9.41,.0042,'book'],
  [-1119.785,-2510.41,7.22,-1.56671],[-1119.54,-2502.305,8.39,-1.56375,'sake'],
  [-1119.08,-2519.03,7.33,-1.56004,'hotel'],[-1120.22,-2555.89,13.23,-1.56782,'cafe']
 ],
 34:[
  [-1120.01,-2594.605,11.54,-1.55198,'wagashi'],[-1120.385,-2609.87,8.73,-1.55157],
  [-1119.245,-2619.96,9.38,-1.57395,'book'],[-1120.115,-2631.32,11.28,-1.5822],
  [-1120.325,-2643.75,12.29,-1.57804,'hotel'],[-1120.735,-2655.45,9.26,-1.56973,'tea']
 ]
};

export const karasumaLamps={
 18:[{x:-1186.41,z:-2275.92,a:1.57},{x:-1168.28,z:-2288.68,a:-1.57}],
 26:[
  {x:-1186.69,z:-2317.43,a:1.57},{x:-1168.06,z:-2333.95,a:-1.57},
  {x:-1186.71,z:-2352.06,a:1.57},{x:-1168.1,z:-2371.85,a:-1.57},
  {x:-1186.89,z:-2393.65,a:1.57},{x:-1168.1,z:-2410.07,a:-1.57},
  {x:-1186.84,z:-2433.95,a:1.57},{x:-1168.34,z:-2431.23,a:-1.57}
 ]
};

// OSM's two short access ways 891757306 and 891757307 terminate against
// the surveyed wall. The clearance filter drops that entire hotel.
// Keep the east face 1.7 m back inside the parcel so both remain clear.
function daiwa(p,ground,solids){
 const row={x:-1193.445,z:-2402.564,a:Math.PI/2};
 const f=shopFrame(p,row,ground(row.x,row.z)+.08);
 const {box,face,panel,pt,shelf}=f;
 const w=21.71,depth=31.356;
 box(0,7.909,-depth/2,w,16.29,depth,'#bba992');
 box(0,16.11,-depth/2,w+.15,.21,depth+.12,'#82766b');
 box(-.89,17.518,-17.18,11.68,3.042,18.715,'#a39685');
 const corner=(u,v)=>{const [x,,z]=pt(u,0,v);return [x,z];};
 solids.push({p:[corner(-w/2,0),corner(w/2,0),corner(w/2,-depth),corner(-w/2,-depth)]});
 face(0,2.199,.058,w,4.53,'#463a32');
 for(let j=0;j<12;j++){
  const u=(j-5.5)*w/12;
  panel(u,1.566,.076,w/12-.139,2.859,j%3===1?'window':'glass');
  face(u,.233,.099,w/12-.089,.327,iron);
  face(u,1.209,.092,w/12-.134,.069,copper);
  if(j%2===1)box(u-.908,2.181,.177,.309,4.53,.311,'#5b3927');
  for(let t=0;t<3;t++){
   face(u,6.634+t*3.479,.042,1.332,1.866,'#3b494e');
   face(u,6.812+t*3.479,.061,1.322,.048,steel);
  }
 }
 for(const j of [-1,1]){
  box(j*3.083,1.573,.682,.148,3.215,.193,iron);
  for(let i=0;i<9;i++){
   const v=-1.786-3.413*i;
   for(let k=0;k<4;k++)p.panel(...pt(j*(w*.5+.014),2.401+k*3.499,v),1.617,1.941,'glass','#baaea8',row.a+j*Math.PI/2);
  }
 }
 for(const y of [4.33,8.643,12.139,15.628])box(0,y,.078,w+.092,.294,.27,'#e2d1ba');
 box(0,3.152,.42,9.226,.212,1.487,'#47352a');
 shelf(0,3.031,.851,8.124,.109,'#ffe4a1','lamp',1,1);
 box(0,3.933,1.102,3.583,1.698,.172,iron);
 panel(0,3.933,1.196,3.465,3.465/signAspect('daiwa'),'daiwa');
 box(0,14.132,.149,5.938,2.758,.304,iron);
 panel(0,14.132,.31,5.693,5.693/signAspect('daiwa'),'daiwa');
}

// The splayed corner of PLATEAU 402 at (-1154.65,-2477.59) overlaps
// the sidewalk by a strip. Recover its five floors and taller stair core,
// setting the shop side back to clear the whole pedestrian crossing.
function northEastCorner(p,ground,solids){
 const ring=[[-1163.1,-2484.153],[-1163.1,-2478.694],[-1154.2,-2471.033],
  [-1145.75,-2471.033],[-1145.75,-2484.153]];
 const y=ground(-1154.65,-2477.59),h=17.23;
 solids.push({p:ring});
 for(let j=0;j<ring.length;j++){
  const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length],w=Math.hypot(u-x,v-z);
  const a=Math.atan2(z-v,u-x),row={x:(x+u)/2,z:(z+v)/2,a};
  const {face,panel}=shopFrame(p,row,y);
  face(0,h/2-.1,0,w,h+.2,'#ab9985');
  p.tri([x,y+h,z],[u,y+h,v],[-1154.65,y+h,-2477.59],'#776557');
  face(0,16.981,.035,w,.375,'#ddccab');
  if(j===3)continue;
  const n=Math.floor(w/2.222),bay=w/n;
  for(let i=0;i<n;i++){
   const t=bay*(i-(n-1)*.5);
   for(let floor=0;floor<4;floor++){
    const b=5.49+floor*3.128;
    panel(t,b,.016,bay*.864,1.968,'glass','#aaaba5');
    if(j<3)face(t,b+.372,.029,bay*.875,.047,steel);
   }
  }
  if(j<3){
   const style=['tea','cafe','wagashi'][j];
   streetside(p,ground,[row.x,row.z,w-.193,a,style]);
   face(0,3.345,.032,w,.361,'#574737');
  }
 }
 p.box(-1159.683,y+19.992,-2480.969,5.971,5.822,5.29,'#908574');
 p.box(-1159.683,y+22.878,-2480.969,6.089,.226,5.44,'#625744');
}

function subwayRoof(p,ground,block,x,z,r,b,setback=0){
 const a=Math.atan2(r-x,b-z),l=Math.hypot(r-x,b-z);
 const row={x:(x+r)/2+setback*Math.cos(a),z:(z+b)/2-setback*Math.sin(a),a};
 const {box,pt,shelf,face}=shopFrame(p,row,ground(row.x,row.z)+.072);
 for(const d of [-1,1]){
  for(const end of [-1,1]){
   const u=d*1.313,v=end*(l*.5-.085);
   const [x,,z]=pt(u,0,v);
   box(u,1.424,v,.099,3.026,.091,iron);block(x,z,.062);
  }
  box(d*1.317,2.841,0,.137,.163,l+.198,steel);
  box(d*1.32,1.103,0,.079,.094,l,iron);
  for(let i=0;i<3;i++){
   const u=d*(.23+.441*i),h=3.25-.046*i*i;
   p.quad(pt(u-d*.223,h,.5*l),pt(u+d*.223,h-.048*(2*i+1),.5*l),
    pt(u+d*.223,h-.048*(2*i+1),-.5*l),pt(u-d*.223,h,-.5*l),'#426666');
  }
 }
 shelf(0,2.841,0,.106,l-.311,paper,'lamp',1,1);
 for(const v of [-l*.5,l*.5]){
  box(0,2.913,v,2.831,.207,.121,iron);
  face(0,2.936,v+.067,2.612,.058,paper,'lamp');
 }
}

function wayfinding(p,ground,block,x,z){
 const {box,panel}=shopFrame(p,{x,z,a:0},ground(x,z)+.048);
 box(0,1.111,0,.806,2.314,.181,iron);
 panel(0,1.694,.098,.757,.757/signAspect('directions'),'directions');
 panel(0,1.044,.098,.759,.759/signAspect('karasuma'),'karasuma');
 box(0,.151,0,.913,.302,.337,'#897969');
 block(x,z,.417);
}

function crossing(p,ground,block){
 const x=-1186.204,z=-2446.086;
 const {box,panel,pt,shaft}=shopFrame(p,{x,z,a:0},ground(x,z)+.074);
 shaft([0,-.19,0],[0,5.437,0],.085,iron,7);
 box(.783,4.999,0,2.018,.873,.109,steel);
 panel(.783,4.999,.061,1.839,1.839/signAspect('karasuma'),'karasuma');
 box(-.011,4.022,-.453,.098,.902,1.101,steel);
 for(const d of [-1,1])p.panel(...pt(-.011+.058*d,4.022,-.453),.712,.712/signAspect('shichijo'),'shichijo','#fff',d*Math.PI/2);
 block(x,z,.116);
}

export function karasumaShops(p,k,ground,solids,block,underground){
 undergroundEntrance(p,k,underground,ground);
 for(const parcel of frontages[k]??[])streetside(p,ground,parcel);
 if(k===18)wayfinding(p,ground,block,-1187.11,-2256.234);
 if(k===25){
  yodobashi(p,ground);
  daiwa(p,ground,solids);
 }
 if(k===26){
  northEastCorner(p,ground,solids);
  // Three surveyed stairheads, with open sides and no route underground.
  // The southwest stair turns alongside the pedestrian crossing.
  // Set the rail back to leave room for two people passing abreast.
  subwayRoof(p,ground,block,-1195.192,-2452.179,-1189.098,-2446.19,.684);
  subwayRoof(p,ground,block,-1159.578,-2452.034,-1164.997,-2446.747);
  subwayRoof(p,ground,block,-1190.175,-2476.925,-1190.284,-2484.495);
  crossing(p,ground,block);
  wayfinding(p,ground,block,-1194.125,-2469.044);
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

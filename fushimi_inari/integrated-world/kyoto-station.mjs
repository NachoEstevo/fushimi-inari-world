import {finishStation} from './kyoto-station-interior.mjs';
import {stationStairs} from './kyoto-station-stairs.mjs';

const dark='#28353c',steel='#626c71',silver='#b1b5b1',stone='#a59e91',black='#182329';
const datum=30.11;
const towerNorth=-2119.76;
const front=(p,x,h,z,w,d,key)=>p.panel(x,datum+h,z,w,d,key,'#fff',Math.PI);

// North face and stepped ends of the two blocks, set back around the
// central concourse. Opaque backing lets the glass render without blending.
function facade(p,g){
 const box=(x,y,z,w,h,d,c)=>p.box(x,datum+y,z,w,h,d,c);
 function wall(l,r,z,height,depth,base=0){
  const x=(l+r)*.5,w=r-l,y=datum+base,h=datum+height;
  box(x,(base+height)*.5,z+depth*.5+.05,w,height-base,depth,dark);
  g.quad([l,y,z],[l,h,z],[r,h,z],[r,y,z]);
  for(let v=base+.2;v<height;v+=4.32)box(x,v,z-.09,w,.121,.22,black);
  for(let a=l+.14;a<r;a+=5.76)box(a,(base+height)*.5,z-.106,.12,height-base,.21,steel);
  box(x,height,z+depth*.5,w+.08,.44,depth+.53,'#39484f');
  box(x,height-.31,z-.18,w,.07,.13,silver);
 }
 // Hotel Granvia on the east and the department store to the west.
 wall(-1192,-1114,-2140,32,24);
 wall(-1207,-1191.8,-2126.87,34,24);
 wall(-1207,-1071,-2113.67,58.4,24);
 wall(-1366,-1318.62,-2137.4,23.38,23.9);
 wall(-1318.62,-1305.8,-2137.4,23.38,23.9,12.1);
 wall(-1305.8,-1300,-2137.4,23.38,23.9);
 wall(-1366,-1300,-2124.82,59.5,11.6,23.38);
 wall(-1521,-1399,-2103,46.9,15);
 wall(-1399,-1366,-2111,57.5,5.8);
 wall(-1300,-1207,towerNorth,27.59,7.34,8.38);
 wall(-1300,-1207,-2111.4,46.7,3.46,27.65);
 // Leave an opening below the west wing for the public passage.
 box(-1427.75,27,-2071.6,217.5,54,13.2,'#35434b');
 box(-1182.25,27,-2071.6,241.5,54,13.2,'#35434b');
 box(-1311,33.15,-2071.6,16,41.7,13.2,'#35434b');
 // Exposed bands, rooftop screen and western shoulder.
 for(const y of [6.1,15,24,32,43,51]){
  box(-1127,y,-2114.1,102,.68,.7,steel);
  box(-1341,y,-2125.28,41,.32,.47,black);
 }
 for(let j=0;j<7;j++)box(-1169+j*8.3,33.13,-2132,6.8,2.3,10,'#869094');
 for(let j=0;j<6;j++){
  const z=-2140.1+j*4.1;
  p.quad([-1192.08,datum,z],[-1192.08,datum,z+4],[-1192.08,datum+32,z+4],[-1192.08,datum+32,z],'#30444d');
  box(-1192.2,16,z,.26,32,.19,steel);
 }
 for(const s of [-1,1]){
  const u=s<0?-1299.8:-1207.35;
  for(let h=2;h<24;h+=2.8)box(u,h,-2125.2,.56,.28,23,'#525d63');
 }
 // White station lettering and the spanning charcoal lintel.
 box(-1253.5,8.28,-2119.65,93,1.01,2.63,black);
 box(-1253.5,8.86,-2120.73,93,.13,.48,silver);
 box(-1253.5,7.77,-2120.79,93,.085,.38,steel);
 box(-1253,12.55,-2120.16,21.48,4.8,.53,'#1c303e');
 front(p,-1253,12.58,-2120.46,21.11,4.53,'station');
 for(let i=0;i<9;i++){
  const x=-1299.58+i*11.52;
  box(x,4.02,-2119.41,.96,8.13,1.21,'#3a4044');
  box(x,1.15,-2119.41,1.07,2.32,1.32,'#888b86');
  box(x,7.24,-2119.44,1.55,1.14,1.49,'#444f52');
  for(const s of [-1,1])p.beam([x,datum+5.45,-2119],[x+s*2.38,datum+7.93,-2119],.121,steel);
 }
 for(let j=0;j<4;j++)box(-1253.5,7.99,-2117.54+j*1.51,93,.62,.51,'#555c5c');
 for(let i=0;i<49;i++){
  const x=-1298.41+i*1.89;
  box(x,7.67,-2116.72,.082,.28,7.31,'#768185');
  if(i%2===1)front(p,x,7.57,-2120.512,1.38,.096,'lamp');
 }
}

// The 1.44 m lattice arches across the hall. Longitudinal rails and a
// second, offset set of steel ribs give the roof depth against the sky.
export function stationRoof(p,cover){
 const l=-1351.16,r=-1155.32;
 const point=(x,i,depth=0)=>{
  const t=i/32*Math.PI;
  return [x,datum+28.45+(21.49-depth)*Math.sin(t),-2094.61-(16.61-depth)*Math.cos(t)];
 };
 // Mask the barrel vault in three strips, using the lower end of each
 // arc. The uppermost open steps west of the roof stay in the rain.
 for(const [a,b] of [[0,10],[10,22],[22,32]]){
  const points=[point(l,a),point(r,a),point(r,b),point(l,b)];
  cover.push({id:'kyoto-atrium-'+a,points,floor:datum,roofY:Math.min(points[0][1],points[2][1])});
 }
 for(let i=0;i<=32;i++){
  p.beam(point(l,i),point(r,i),i%4?.063:.112,'#647077');
  if(i%4===0)p.beam(point(l,i,1.08),point(r,i,1.08),.106,'#495967');
 }
 for(let j=0;j<=68;j++){
  const x=l+2.88*j;
  for(let i=0;i<32;i++){
   const a=point(x,i),b=point(x,i+1);
   const w=j%4===0?.15:.069;
   p.quad([a[0]-w,a[1],a[2]],[b[0]-w,b[1],b[2]],[b[0]+w,b[1],b[2]],[a[0]+w,a[1],a[2]],steel);
   if(j%4===0){
    p.beam(point(x,i,1.08),point(x,i+1,1.08),.096,'#45525b');
    p.beam(point(x,i,(i%2)*1.07),point(x,i+1,(1-i%2)*1.07),.06,silver);
   }
  }
  if(j%4===0){
   for(const z of [-2110.44,-2078.91]){
    const shortening=x> -1319&&x< -1290?2.73:0;
    p.box(x,datum+19.12+shortening*.5,z,.55,20.01-shortening,.53,steel);
    p.box(x,datum+27.93,z,2.38,.48,1.59,steel);
   }
  }
 }
 const crossing=-1269.98;
 // Elevated glass-sided passenger bridge over the concourse.
 p.box(crossing,datum+10.78,-2094.4,6.11,.9,35,steel);
 for(const s of [-1,1]){
  const x=crossing+s*2.89;
  p.box(x,datum+11.99,-2094.4,.19,1.72,35,'#43616c');
  p.box(x,datum+12.93,-2094.4,.21,.12,35,silver);
  for(let i=0;i<13;i++)p.box(x,datum+11.95,-2111.32+i*2.81,.23,1.94,.09,silver);
 }
 for(let i=0;i<18;i++){
  const x=-1297+i*5.22;
  p.box(x,datum+18.5,-2080.16,5.13,13.87,.3,'#314853');
  p.box(x,datum+18.5,-2080.43,.18,13.97,.29,silver);
  for(let j=0;j<3;j++)front(p,x+2.58,14.2+4.41*j,-2080.41,4.91,3.41,'window');
 }
}

function hall(p,block){
 const box=(x,y,z,w,h,d,c)=>p.box(x,datum+y,z,w,h,d,c);
 box(-1253,-.29,-2097.9,93,.54,39.8,'#a49d8c');
 box(-1248.25,9.01,-2080.8,84.5,4.89,9.9,'#364448');
 box(-1248.75,7.19,-2086.1,83.5,1.17,1.53,dark);
 box(-1248.75,4.07,-2080.17,83.5,8.14,2.27,'#182727');
 for(let j=0;j<6;j++){
  const x=-1276.5+j*9.1;
  front(p,x,5.02,-2086.97,7.19,1.8,j%2?'entrance':'transit');
  for(const dx of [-3.14,3.14])box(x+dx,6.23,-2086.62,.062,1.1,.12,silver);
  box(x,3.68,-2086.32,8.4,.17,1.3,silver);
  for(let i=0;i<5;i++){
   const v=x-3.14+i*1.57;
   box(v,.58,-2085.28,.51,1.16,2.09,'#536054');
   box(v,1.12,-2085.28,.55,.18,2.12,'#203638');
   front(p,v,.8,-2086.34,.34,.61,'reader');
   block(v,-2085.28,.51,2.12);
  }
 }
 box(-1252,2.11,-2086.37,1.03,4.22,.83,steel);
 front(p,-1252,3.09,-2086.83,1.18,1.18,'clock');
 for(let k=0;k<4;k++){
  const x=-1221.05+2.1*k;
  box(x,1.64,-2092.3,1.99,3.27,1.12,'#d1cab7');
  front(p,x,2.65,-2092.89,1.92,.62,'ticket');
  box(x,1.56,-2092.93,1.64,1.26,.19,black);
  front(p,x,1.69,-2093.04,1.33,.62,'window');
 }
 box(-1217.9,3.84,-2091.94,13.2,.46,3.74,black);
 box(-1211.85,5.62,-2096.24,5.9,11.48,31.82,'#364249');
 for(const x of [-1287.7,-1218.32]){
  for(let j=0;j<3;j++)box(x,14.1+j*6.06,-2095.4,23.92,.83,33.44,steel);
 }
 for(const x of [-1284.19,-1220.3]){
  box(x,5.5,-2107,1.1,11,1.2,steel);
  box(x,5.5,-2087,1.1,11,1.2,steel);
 }
 // Narrow stone joints converge along the central walking axis.
 const a=datum+.018,b=datum+.019;
 for(let x=-1291;x< -1211;x+=2.88){
  p.quad([x,a,-2085.115],[x+.017,a,-2085.115],[x+.017,a,-2112.985],[x,a,-2112.985],'#6e726b');
 }
 for(let z=-2113;z< -2086;z+=2.88){
  p.quad([-1291,b,z],[-1211,b,z],[-1211,b,z-.017],[-1291,b,z-.017],'#6e726b');
 }
}

export function stationFront(p,g,block,cover){
 facade(p,g);
 cover.push({id:'kyoto-central-gate',floor:datum,roofY:datum+7.77,
  points:[[-1300,0,towerNorth],[-1207,0,towerNorth],[-1207,0,towerNorth+7.34],[-1300,0,towerNorth+7.34]]});
 for(let i=0;i<9;i++)block(-1299.58+i*11.52,-2119.41,1.04,1.33);
}

export function stationHall(inside,block,lights){
 hall(inside,block);finishStation(inside,block);
 stationStairs(inside,lights);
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

import {railParts} from './keihan-rail-parts.mjs';
import {lotUV} from './inari-parking-art.mjs';
import {hommachiGlobes} from './hommachi-road.mjs';
import {streetLamp,streetLines,cable} from './inari-utility-lines.mjs';
import {buildParkedVehicles,parkingVehicleSizes} from './jr-parked-vehicles.mjs';

// Only the public trace witnessed in the walk. The southern part and the
// first pole at the Kyoto Bank frontage belong to hommachi-corner.mjs.
export function northTrace(features,surfaces){
 const road=features.paths?.find(p=>p.id==='way/57832384');
 const anchor=[[-157.252,-85.95],[-157.407,-170.764],[-157.161,-230.943],[-157.024,-264.428]];
 if(!road||!anchor.every(([x,z],i)=>{
  const q=road.points[i];
  return q&&Math.hypot(x-q[0],z-q[2])<.012;
 }))return;
 const trace=surfaces?.segments?.filter(s=>s.id===road.id&&s.a[2]>-263);
 if(!trace||trace.length<118||trace.some(s=>s.width!==6||s.stair||!Number.isFinite(s.ya+s.yb)))return;
 const nodes=trace.map(s=>[s.a[0],s.ya,s.a[2]]);
 nodes.push([trace.at(-1).b[0],trace.at(-1).yb,trace.at(-1).b[2]]);
 if(Math.abs(nodes[39][2]+144.368)>.014)return;
 const axis=z=>{
  // Stations are 1.498 m apart. Search from the nearest station so that
  // rounding of a source corner never changes the grade at a join.
  const i=Math.min(trace.length-1,Math.max(0,Math.floor((-z-85.95)/1.498)));
  const j=z>nodes[i][2]&&i?i-1:z<nodes[i+1][2]&&i+1<trace.length?i+1:i;
  const [x,y,a]=nodes[j],[u,v,b]=nodes[j+1],t=(z-a)/(b-a);
  return [x+t*(u-x),y+t*(v-y)];
 };
 return {axis,nodes};
}

const paint='#efeadd';
export function roadStrips(p,axis){
 const pos=(u,z,h=.019)=>{
  const [x,y]=axis(z);return [x+u,y+h,z];
 };
 const strip=(a,b,l,r,h,tint,id='paper',low=.98,high=1)=>{
  p.quad(pos(l,a,h),pos(r,a,h),pos(r,b,h),pos(l,b,h),tint,id,low,high);
 };
 return {pos,strip};
}

export function vergeSection(p,{pos,strip},sign,a,b){
 const d=sign<0?2.126:2.054;
 strip(a,b,(d-.054)*sign,(d+.054)*sign,.018,paint);
 strip(a,b,(d+.054)*sign,2.991*sign,.012,'#cfc3af','ochre');
 strip(a,b,2.912*sign,2.999*sign,.016,'#857b71','metal');
 // A narrow strip covers the cut wherever the terrain falls away.
 const corner=(z,u,h)=>pos(sign*u,z,h);
 p.quad(corner(a,2.997,.009),corner(b,2.997,.009),corner(b,3.383,.009),corner(a,3.383,.009),'#958d82','blocks',.87,.58);
 p.quad(corner(a,3.38,-.513),corner(b,3.38,-.513),corner(b,3.38,.01),corner(a,3.38,.01),'#777167','paper',.31,.8);
}

function verges(p,{nodes,axis}){
 const line=roadStrips(p,axis),{pos,strip}=line;
 // Follow both grade breaks in front of the two cross streets. The
 // brick-coloured pedestrian stripes continue only through clear bays.
 for(const sign of [-1,1]){
  const xyz=[...nodes.slice(39).filter((q,i)=>!(i%2)||q[2]<-213).map(q=>q[2]).filter(z=>z>=-261)];
  if(sign>0)xyz.push(-229.17,-232.53);
  xyz.sort((a,b)=>b-a);
  for(let i=1;i<xyz.length;i++){
   const a=xyz[i-1],b=xyz[i],mid=(a+b)/2;
   if(sign>0&&mid<-229.17&&mid>-232.53)continue;
   vergeSection(p,line,sign,a,b);
  }
  for(const z of sign<0?[-151.8,-164.1,-181.8,-204.4,-224.6,-241.2]:[-148.7,-166.5,-190.1,-208.4,-222.6,-235.5,-255.9]){
   strip(z+.361,z-.361,sign*2.647,sign*2.996,.024,'#b6b3a8','grate');
  }
 }
 for(const [u,z]of [[-1.35,-163.2],[.78,-177],[-.21,-187.4],[.83,-219.6],[-1.34,-238.5]]){
  strip(z+.31,z-.31,u-.31,u+.31,.015,'#e4e3de','cover');
 }
 for(let i=0;i<4;i++){
  const z=-166.45+3.95*i;
  strip(z+1.52,z-1.52,-.668,.668,.019,paint,'slow'+i);
 }
 for(const z of [-182.98,-198.93]){
  for(const s of [-1,1])for(const a of [-1,1]){
   const point=(u,d)=>pos(s*u,z+a*d);
   p.quad(point(0,1.64),point(.73,0),point(.52,0),point(0,1.182),paint);
  }
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.871;
  strip(-227.99,-231.09,x-.226,x+.226,.02,paint);
 }
 strip(-226.032,-226.313,-2.081,2.081,.02,paint);
}

// Along the lane opposite the zebra the terrain drops below the asphalt.
// Return the gutter around the corner and meet the side of the white
// building on its actual bias. The centre of the lane stays untouched.
function returnGutter(p,surfaces){
 const lane=surfaces.segments.filter(s=>s.id==='way/223276668');
 const first=lane.at(-1);
 if(!first||Math.hypot(first.b[0]+157.161,first.b[2]+230.943)>.025)return;
 for(const s of lane){
  if(s.b[0]<-154.22||s.a[0]>-124.49||s.width!==3||s.stair)continue;
  const edge=(a,y)=>{
   const [x,,z]=a,t=z-1.486;
   const seam=-234.528+(x+152.709)*.04112;
   return [[x,y+.013,t],[x,y+.016,t-.228],[x,y+.038,t-.241],[x,y+.049,seam-.072],[x,y-.534,t]];
  };
  const a=edge(s.b,s.yb),b=edge(s.a,s.ya);
  p.quad(a[1],b[1],b[0],a[0],'#7e7975','grate');
  p.quad(a[2],b[2],b[1],a[1],'#938776');
  p.quad(a[2],b[2],b[3],a[3],'#a7a6a0','blocks',.94,.55);
  p.quad(a[4],b[4],b[0],a[0],'#716857');
 }
}

const poles=[
 [-160.549,-122.718,1.276],[-160.294,-140.327,1.22],[-160.236,-163.217,1.197],
 [-154.41,-182.184,-1.185],[-160.458,-205.345,1.245],[-154.293,-225.613,-1.32],
 [-160.063,-248.568,1.166],[-154.058,-269.11,-1.208]
];
function wires(p,colliders,ground,pools){
 const d={quad:p.quad,triangle:p.tri};
 const orbs=hommachiGlobes(p,pools);
 streetLines(d,poles,ground,false,-Infinity,-123);
 let last;
 for(const [i,[x,z,arm]]of poles.entries()){
  const y=ground(x,z),dir=Math.sign(arm);
  const feed=[x+.19*dir,y+6.119,z];
  if(i){
   colliders.push({type:'cylinder',args:[x,z,.172,y-.21,y+9.17,'hommachi_line']});
   cable(d,last,feed,.012,.317+i*.051,5);
   p.beam([x,y+6.117,z],feed,.043,'#4a4846');
   if(i%2){
    const u=x+dir*.467;
    p.beam([x,y+7.042,z],[u,y+7.042,z],.086,'#595c5c');
    p.beam([u,y+7.08,z],[u,y+7.78,z],.252,'#757670',7,true);
    for(const h of [7.11,7.747])p.beam([u,y+h,z],[u,y+h+.048,z],.275,'#4c4e4c',7);
    cable(d,[u,y+7.8,z],[x+arm-.56,y+8.729,z],.016,.12,3);
   }
   const striped=[2,3,5].includes(i);
   if(striped){
    p.beam([x,y+.48,z],[x,y+1.42,z],.166,'#27272a',8);
    for(const dx of [-.086,0,.086])p.panel(x+dx,y+.953,z+.17,.043,.77,'paper','#d0a13e');
   }
  }
  last=feed;
 }
 const [x,z]=poles[2],y=ground(x,z);
 for(const [h,tile,r]of [[3.09,'speed',.545],[2.544,'noParking',.535],[1.924,'school',.739]]){
  p.beam([x-.079,y+h,z],[x+.079,y+h,z],.078,'#858786');
  p.panel(x,y+h,z+.207,r,r,tile);
 }
 const [a,b]=poles[5],v=ground(a,b);
 p.beam([a,v+4.97,b],[a-1.134,v+4.97,b],.043,'#5d6263');
 p.beam([a-.912,v+4.824,b],[a-.912,v+4.97,b],.052,'#5d6263');
 for(const s of [-1,1])p.panel(a-.912,v+4.475,b+.019*s,.823,.71,'crosswalk','#fff',s>0?0:Math.PI);
 for(const [x,z,n]of [
  [-154.467,-143.962,1],[-160.486,-154.572,2],[-154.585,-168.08,2],[-160.428,-178.93,3],
  [-154.495,-195.38,4],[-160.149,-211.665,4],[-154.388,-221.806,5],[-160.031,-236.86,6],[-154.318,-252.8,6]
 ]){
  const lead=streetLamp(d,orbs,ground,colliders,{foot:[x,z],dir:x<-157?1:-1,rings:4});
  const [u,w]=poles[n];
  cable(d,lead,[u,ground(u,w)+6.368,w],.017,.224,4);
 }
}

export function hommachiVerge(group,trace,parking,surfaces,colliders,ids){
 if(!parking?.streetMaterial)return;
 const p=railParts(lotUV);
 verges(p,trace);
 if(ids.includes('way/223970411'))returnGutter(p,surfaces);
 wires(p,colliders,surfaces.height,parking.pools);
 p.flush(group,parking.streetMaterial,'Hommachi · lanes, service drops and paired lamps');
 const carMap=parking.group?.getObjectByName('JR Inari · parked cars')?.material.map;
 if(!ids.includes('way/305218186')||!carMap)return;
 const x=-160.728,z=-148.724,yaw=Math.PI,kind='kei';
 const ground=(x,z)=>{
  const [u,y]=trace.axis(z);
  return y+(x>u-3.072?.013:.043+.026*(u-x-3.076)/1.172);
 };
 const y=ground(x,z),[width,length]=parkingVehicleSizes[kind];
 buildParkedVehicles(group,[{kind,seed:6,x,z,yaw,ground}],carMap);
 colliders.push({type:'box',args:[x,z,width/2,length/2,yaw,y-.2,y+1.79,'hommachi_kei']});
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

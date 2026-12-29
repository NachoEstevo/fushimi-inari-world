import {isRestricted} from '../geography/geo-core.mjs';

const spanId='way/1270366957',stairId='way/1270366955',trailId='way/1270366956',forkId='way/626313702';
const close=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])<.012;

function transition(segments,start,first){
 const end=segments.at(-1).yb;
 let height=start;
 for(const [i,s]of segments.entries()){
  s.ya=height;
  height=first+(end-first)*i/(segments.length-1);
  s.yb=height;
 }
}

function bed(plan,segments,terrain){
 const {axis,deck,ux,uz,a}=plan;
 const clamp=t=>Math.min(1,Math.max(0,t));
 const banks=segments.map(s=>{
  const x=s.a[0],z=s.a[2],dx=s.b[0]-x,dz=s.b[2]-z,reach=s.width/2+4;
  return {s,x,z,dx,dz,length2:dx*dx+dz*dz,
   left:Math.min(x,s.b[0])-reach,right:Math.max(x,s.b[0])+reach,
   north:Math.min(z,s.b[2])-reach,south:Math.max(z,s.b[2])+reach};
 });
 // The one-metre mountain terrain grid already follows this entire
 // branch. Dress the banks before the common stone stair trim is applied.
 return (x,z)=>{
  let y=terrain(x,z);
  if(x<1077||x>1141||z< -353||z> -313)return y;
  let distance=4,level;
  for(const bank of banks){
   if(x<bank.left||x>bank.right||z<bank.north||z>bank.south)continue;
   const {s,dx,dz}=bank;
   const t=clamp(((x-bank.x)*dx+(z-bank.z)*dz)/bank.length2);
   const d=Math.hypot(x-bank.x-dx*t,z-bank.z-dz*t)-s.width/2;
   if(d>=distance)continue;
   distance=d;
   level=s.ya+(s.yb-s.ya)*t;
  }
  if(level!==undefined){
   const w=clamp((3.8-distance)/3.14);
   y+=(level-.209-y)*w*w*(3-2*w);
  }
  // The stream passes diagonally through a mapped covered reach.
  const u=(x-a[0])*ux+(z-a[2])*uz,t=(z-a[2])*ux-(x-a[0])*uz;
  if(Math.abs(t)>8.3||u< -2.5||u>6.8)return y;
  const weight=clamp((2.406-Math.abs(u-axis(t)))/1.436)*clamp((8.3-Math.abs(t))/2.79);
  return y+Math.min(0,deck-1.61+.064*t-y)*weight;
 };
}

// 天龍社 清橋 in the spring 2024 walk. The earth-covered beam bridge is
// nearly level where the DEM would impose 2.57 m of rise across 6.1 m.
// Reuse all mapped segments, nodes, materials, widths and walking owners.
// https://ameblo.jp/pyonkichi0905/entry-12847190891.html
export function registerKiyohashi(features,network){
 if(network.kiyohashi)return network.kiyohashi;
 const bridge=features.paths.find(p=>p.id===spanId);
 const stream=features.water?.find(w=>w.id==='way/626342315');
 if(!bridge||bridge.tags.bridge!=='boardwalk'||bridge.tags['bridge:structure']!=='beam'||
  bridge.tags['bridge:name']!=='天龍社 清橋'||isRestricted(bridge.tags)||bridge.points.length!==2||
  stream?.tags.waterway!=='stream'||stream.tags.tunnel!=='yes'||stream.points.length!==2)return null;
 const [b,a]=bridge.points;
 if(!close(a,[1099.352,0,-330.886])||!close(b,[1105.044,0,-333.079]))return null;

 const steps=[],approach=[],span=[],branch=[];
 for(const s of network.segments){
  if(s.id===spanId)span.push(s);
  else if(s.id===trailId)approach.push(s);
  else if(s.id===stairId)steps.push(s);
  else if(s.id===forkId)branch.push(s);
 }
 if(span.length!==5||steps.length<64||approach.length<12||branch.length<10||
  !close(span[0].a,b)||!close(span.at(-1).b,a)||!close(steps.at(-1).b,b)||
  !close(approach[0].a,a)||!close(branch[0].a,b))return null;
 const west=approach.slice(0,11),east=branch.slice(0,9),flight=steps.slice(-64);
 if([...west,...span].some(s=>s.kind!=='earth'||s.stair||s.width!==1.3)||
  east.some(s=>s.kind!=='stone'||s.stair)||flight.some(s=>!s.stair||s.kind!=='stone'||s.riserAt!=='b')||
  [...west,...east,...span,...flight].some(s=>!Number.isFinite(s.ya+s.yb)))return null;

 const length=Math.hypot(b[0]-a[0],b[2]-a[2]),ux=(b[0]-a[0])/length,uz=(b[2]-a[2])/length;
 const [p,q]=stream.points.map(([x,y,z])=>[(x-a[0])*ux+(z-a[2])*uz,y,(z-a[2])*ux-(x-a[0])*uz]);
 const axis=t=>p[0]+(q[0]-p[0])*(t-p[2])/(q[2]-p[2]);
 if(!(p[2]>2.5&&q[2]<-2.9&&Math.abs(axis(0)-2.06)<.14))return null;
 // Set the earth surface above the mapped watercourse and redistribute
 // the drop over the existing approaches. All dimensions are estimates.
 const deck=(p[1]+q[1])*.5+.63,drop=(span[0].ya-deck)/flight.length;
 if(!Number.isFinite(deck)||Math.abs(deck-span.at(-1).yb)>1.4||
  flight.some(s=>!(s.rise+drop>.07&&s.rise+drop<.212)))return null;

 transition(west,deck,deck-.107);
 transition(east,deck,deck+(east.at(-1).yb-deck)/east.length);
 for(const [i,s]of flight.entries()){
  s.ya=s.yb=s.ya-i*drop;
  s.rise+=drop;
 }
 for(const s of span)s.ya=s.yb=deck;
 const xy=(u,t)=>[a[0]+u*ux-t*uz,a[2]+u*uz+t*ux];
 const plan={a,ux,uz,xy,axis,length,start:.412,end:4.67,deck,west,span,flight,east};
 network.terrainHeight=bed(plan,[...west,...east,...flight,...span],network.terrainHeight);
 network.kiyohashi=plan;
 return plan;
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

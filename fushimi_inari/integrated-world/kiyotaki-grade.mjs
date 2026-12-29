import {kiyotakiChannel} from './kiyotaki-stream.mjs';
import {isWalkable} from '../geography/geo-core.mjs';

const climb='way/1269260660',descent='way/626313700',track='way/1270366956';
const close=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])<.012;
const clamp=v=>Math.max(0,Math.min(1,v));

function levelFork(segments,deck){
 const end=segments.at(-1).yb;
 let y=deck;
 for(const [i,s]of segments.entries()){
  s.ya=y;
  y=deck+(end-deck)*i/(segments.length-1);
  s.yb=y;
 }
}

// Only trim the visible banks at the crossing. The covered stream is
// a diagonal line in OSM. Its width and the relief at each lip are inferred.
function crossingBed({x,z,ux,uz,axis,deck,east,down,stream},ground){
 const dx=down[8].b[0]-x,dz=down[8].b[2]-z,run=Math.hypot(dx,dz);
 const slope=(down[8].yb-deck)/(run-down[1].distance);
 // Earth trails do not receive the common stone-bed trim. Between the
 // two bridges, only clear the existing 16 sections that protrude in
 // the sampled DEM. Leave the grade and the Kiyohashi approach as is.
 const soil=east.slice(11,27).map(s=>{
  const x=s.a[0],z=s.a[2],dx=s.b[0]-x,dz=s.b[2]-z;
  return {x,z,dx,dz,run2:dx*dx+dz*dz,y:s.ya,dy:s.yb-s.ya};
 });
 return (a,b)=>{
  let y=ground(a,b);
  if(a<1046||a>1086||b> -320||b< -406)return y;
  if(b< -340)return stream?stream.carve(a,y,b):y;
  if(a<1058&&b< -324){
   // The turn levels out at the fork. Blend the outside bank back
   // up to that change so the first gate rests on a low stone plinth.
   const along=((a-x)*dx+(b-z)*dz)/run,offset=Math.abs((a-x)*dz-(b-z)*dx)/run;
   const weight=clamp((3.03-offset)/1.43)*clamp((along+1.88)/2)*clamp((13.3-along)/5.6);
   const level=deck+slope*Math.max(0,along-down[1].distance);
   y+=Math.max(0,level-.114-y)*weight;
  }
  if(a>1057&&b< -323){
   for(const s of soil){
    const dx=a-s.x,dz=b-s.z;
    if(Math.abs(dx)>3.99||Math.abs(dz)>3.99)continue;
    const t=clamp((dx*s.dx+dz*s.dz)/s.run2);
    const d=Math.hypot(dx-s.dx*t,dz-s.dz*t);
    if(d<2.31)y+=Math.min(0,s.y+s.dy*t-.134-y)*clamp((2.31-d)/1.11);
   }
  }
  if(a>1064||b< -333)return y;
  const u=(a-x)*ux+(b-z)*uz,t=(b-z)*ux-(a-x)*uz;
  if(Math.abs(t)>5.72||u< -1.75||u>13.5)return y;
  const bend=clamp((u-5.93)/4.44);
  const w=clamp((2.58+1.45*bend-Math.abs(t))/1.31)*clamp((13.5-u)/1.87)*clamp((u+1.75)/1.68);
  const approach=y+Math.min(0,deck-.213-.145*bend-y)*w;
  const notch=clamp((1.969-Math.abs(u-axis(t)))/1.24)*clamp((5.72-Math.abs(t))/3.04);
  return approach+Math.min(0,deck-1.13+t*.132-approach)*notch;
 };
}

// Two distinct crossings stand between Gozendani and Seimeisha. This one
// is at the unsigned culvert. Leave the named Kiyohashi at the far end
// of way/1270366956 to its owner. Photo pair from April 2024:
// https://ameblo.jp/pyonkichi0905/entry-12847190891.html
export function registerKiyotaki(features,network){
 if(network.kiyotaki)return network.kiyotaki;
 const routes=features.paths.filter(p=>[climb,descent,track].includes(p.id));
 const conduit=features.water?.find(p=>p.id==='way/1385220898');
 if(routes.length!==3||routes.some(p=>!isWalkable(p.tags)||p.tags.highway!=='path')||
    routes.find(p=>p.id===climb)?.tags.surface!=='concrete'||routes.find(p=>p.id===track)?.tags.surface!=='unpaved'||
    conduit?.tags.waterway!=='stream'||conduit.tags.tunnel!=='culvert'||conduit.tags.layer!=='-1'||conduit.points.length!==2)return null;
 const up=[],down=[],east=[];
 for(const s of network.segments){
  if(s.id===climb)up.push(s);
  else if(s.id===descent)down.push(s);
  else if(s.id===track)east.push(s);
 }
 if(up.length!==56||down.length!==83||east.length!==34||
  !close(down[17].a,[1061.51,0,-348.36])||!close(down[72].a,[1078.14,0,-426.19])||
  !close(up[8].a,[1042.36,0,-316.95])||!close(east[27].a,[1060.29,0,-326.92]))return null;
 const a=up[0].a,b=east.at(-5).a;
 if(!close(a,[1050.045,0,-325.988])||!close(down[0].a,a)||!close(east.at(-1).b,a)||
   !close(down.at(-1).b,[1077.887,0,-441.961])||!close(b,[1057.46,0,-326.112])||
   [...up,...down].some(s=>s.kind!=='stone')||east.slice(11).some(s=>s.kind!=='earth')||
   [...up,...down,...east.slice(11)].some(s=>s.stair||s.width!==1.3||s.crossing||!Number.isFinite(s.ya+s.yb+s.distance)||
    !(Math.hypot(s.a[0]-s.b[0],s.a[2]-s.b[2])>1.33)))return null;
 const [x,,z]=a,d=Math.hypot(b[0]-x,b[2]-z),ux=(b[0]-x)/d,uz=(b[2]-z)/d;
 const local=([u,,t])=>[(u-x)*ux+(t-z)*uz,(t-z)*ux-(u-x)*uz];
 const [p,q]=conduit.points.map(local);
 const axis=t=>p[0]+(q[0]-p[0])*(t-p[1])/(q[1]-p[1]);
 if(!(p[1]>2.8&&q[1]<-3.3&&Math.abs(axis(0)-3.76)<.08&&axis(1)<axis(-1)))return null;

 // Flat first fan in all three directions. Preserve the grade at each
 // far join and every native width, walking owner and public graph node.
 const deck=up[0].ya,start=local(east.at(-1).a)[0],end=local(east.at(-4).a)[0];
 levelFork(up.slice(0,9),deck);
 levelFork(down.slice(0,10),deck);
 for(const s of east.slice(-4))s.ya=s.yb=deck;
 const far=east.at(-7).ya;
 for(let i=0;i<3;i++){
  const s=east.at(i-7);
  s.ya=far+(deck-far)*i/3;
  s.yb=far+(deck-far)*(i+1)/3;
 }
 const xy=(u,t)=>[x+u*ux-t*uz,z+u*uz+t*ux];
 const plan={x,z,ux,uz,axis,xy,deck,start,end,up,down,east,stream:kiyotakiChannel(features.water)};
 network.terrainHeight=crossingBed(plan,network.terrainHeight);
 network.kiyotaki=plan;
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

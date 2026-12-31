import {insideRing,segmentDistance} from './forest-floor.mjs';
import {inBasin} from './kyoto-nijo-access.mjs';
import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {paving} from './kyoto-north-ground.mjs';
import {lantern} from './kyoto-kenninji-halls.mjs';
import {cobble} from './kyoto-maruyama-shore.mjs';

const lamps=[[-2008.013,-5087.07],[-2034.728,-5059.616],[-2044.742,-5059.964],[-2034.336,-5103.278],
 [-2043.408,-5103.457],[-2099.921,-5111.634],[-2119.148,-5147.514],[-2134.217,-5184.962],
 [-2179.015,-5202.653],[-2224.279,-5211.774],[-2251.131,-5177.718],[-2292.176,-5184.203],
 [-2334.348,-5184.016],[-2357.515,-5236.213],[-2222.413,-5340.114],[-2200.553,-5345.338],
 [-2161.517,-5363.623],[-2136.054,-5313.338]];
const fixtures=[99019130,99019131,99019133,99019140,99019151,99019157,99019161,99019168,
 99019171,99019173,99019175,99019176,99404069,99404072,99404079,99404092,99404104,99404109,
 99444878,368703891,368703894,368703897,368703898,368703900,368703908,368703911,368703912,
 369615119,369615121,369615123,369615130,370314425,370314428,370314430,370314431,370314432,
 370314433,370314436,370314437,373569636,378324106,783557445];
export function gardenWays(source){
 const ways=[];
 for(const {id,tags,points} of source.paths){
  if(tags.bridge||tags.area==='yes'||!['footway','path','steps'].includes(tags.highway))continue;
  const a=points[0];
  if(a[0]< -2450||a[0]> -1961||a[2]< -5390||a[2]> -5032)continue;
  if([187143762,379096858,379096861].includes(+id.slice(4)))continue;
  const pts=points.map(([x,,z])=>[x,z]);
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const r=['way/818403688','way/99192092','way/1263528046'].includes(id)?2.633:
    tags.tunnel||tags.surface==='pebblestone'?1.944:1.331;
   if(len>.045)ways.push({a,b,len,r,l:Math.min(a[0],b[0])-r-1.6,t:Math.min(a[1],b[1])-r-1.6,
    u:Math.max(a[0],b[0])+r+1.6,v:Math.max(a[1],b[1])+r+1.6});
  }
 }
 return ways;
}

export function palaceGroves(source,plan,ways,grade){
 const list=[],{plots,water}=plan,buildings=fixtures.map(i=>plots.get(i));
 let seed=77538;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function plant(x,z,r,species){
  if(!insideRing(x,z,water[0].holes[0]))return;
  if(buildings.some(t=>Math.abs(x-t.x)<t.w*.5+1.294&&Math.abs(z-t.z)<t.d*.5+1.294))return;
  if(water.some(p=>inBasin(p,x,z)))return;
  if(plan.bridges.some(b=>segmentDistance(x,z,b.a,b.b)<b.r+1.187))return;
  if(lamps.some(([u,v])=>(x-u)**2+(z-v)**2<2.071))return;
  for(const p of ways){
   if(x>=p.l&&x<=p.u&&z>=p.t&&z<=p.v&&segmentDistance(x,z,p.a,p.b)<p.r+1.118)return;
  }
  if(list.some(t=>(x-t.x)**2+(z-t.z)**2<(.517*(r+t.r))**2))return;
  const s=Math.floor(random()*47717),h=r<2?r*.357:Math.max(2.846+.826*r,r*(1.397+.192*Math.sin(s)));
  list.push({x,y:grade(x,z),z,h,r,s,species});
 }
 for(const [x,z] of source.trees)if(x>-2465&&x< -1950&&z>-5390&&z< -5016)plant(x,z,4.61+random(),'pine');
 for(const id of [380186444,380186446,380186449,99404084,381457971,99404066,381457974,818403681,381459809,381459810]){
  const {outline,x,z,w,d}=plots.get(id),cherry=id===381459809||id===381459810||id===818403681;
  const n=Math.ceil(w*d/(cherry?196:128));
  for(let j=0;j<n;j++){
   const a=x+w*(random()-.5),b=z+d*(random()-.5);
   if(insideRing(a,b,outline))plant(a,b,3.24+random()*2.131,cherry?'sakura':j%4?'pine':'maple');
  }
 }
 for(const p of water.slice(2))for(const [i,[x,z]] of p.outline.entries()){
  const [u,v]=p.outline[(i+1)%p.outline.length],l=Math.hypot(u-x,v-z);
  if(l<.48)continue;
  const d=(u-x)/l,b=(v-z)/l;
  if(i%3===0)plant(x-3.06*b,z+3.06*d,2.79+random()*1.434,i%4?'pine':'maple');
  if(i%2===1)plant(x-b*1.228,z+d*1.228,.812+random()*.923,'hedge');
 }
 for(const [i,[x,z]]of [[-2133.71,-5162.55],[-2136.67,-5160.62],[-2209.619,-5352.42],
  [-2115,-5146],[-2156,-5192],[-2158,-5183],[-2124,-5134],[-2089,-5134],
  [-2107,-5082],[-2086,-5073],[-2022,-5078],[-2069,-5081],[-2056,-5099],
  [-2068,-5105],[-2076,-5055],[-2027,-5054],[-2016,-5082],[-2096,-5045],
  [-2204,-5337],[-2184,-5333],[-2201,-5365],[-2190,-5362],[-2223,-5359],
  [-2318,-5165],[-2294,-5166],[-2299,-5189],[-2247,-5172],[-2241,-5177],
  [-2225,-5184],[-2222,-5193],[-2312,-5201],[-2344,-5205],[-2329,-5177]].entries()){
  plant(x,z,3.12+random()*1.991,i%7?'pine':'maple');
 }
 // A continuous evergreen screen along the ramparts. Leave open the
 // axis of the east gate, the western bridge and the keep's skyline.
 for(let i=0;i<39;i++){
  const x=-2442+12.483*i;
  plant(x,-5373.33+.018*i+random()*10.72,4+random()*2.489,'pine');
  plant(x,-5051.57+.729*i+random()*8.784,4+random()*2.112,i%4?'sakura':'pine');
 }
 for(let i=0;i<24;i++){
  plant(-2424-random()*6.153,-5376+13.121*i,4.994+random()*1.702,i%3?'pine':'maple');
  plant(-2000-random()*7.372,-5351+11.463*i,3.193+random()*1.563,i%4?'pine':'maple');
 }
 // Keep the trained pines under the view line from the stone terrace.
 // Only the crown changes. The mapped tree positions stay fixed.
 for(const t of list){
  if(t.x< -2342||t.x> -2268||t.z> -5166||t.z< -5216)continue;
  if(Math.abs(t.z+5164.378+.713*(t.x+2341.627))>7.58+t.r)continue;
  t.r=Math.max(2.071,t.r*.647);t.h=t.r*(1.012+.116*Math.cos(t.s));
 }
 for(const p of water.slice(2))for(const [i,[x,z]]of p.outline.entries()){
  const [u,v]=p.outline[(i+1)%p.outline.length],l=Math.hypot(u-x,v-z);
  if(l<.92||i%5>2)continue;
  const k=(.311+.414*random())/l;
  const a=(x+u)*.5-k*(v-z),b=(z+v)*.5+k*(u-x);
  plant(a,b,.794+random()*.717,'bank');
 }
 return list;
}

export function gardenSoil(plan,trees){
 return gardenFinish('Nijō',-2500,-5480,590,mark=>{
  for(const [x,z] of lamps){mark(x,z,5.014,4.827,.273,.997);mark(x,z,1.536,1.943,.629);}
  for(const id of fixtures){
   const {x,z,w,d}=plan.plots.get(id);
   mark(x,z,w*.792,d*.826,.796,.158,-.047);
   for(const s of [-1,1]){
    mark(x+s*w*.472,z,4.551,d*.638,.604,.256);
    mark(x,z+s*d*.481,w*.649,4.426,.492,.316);
   }
  }
  for(const {x,z,r,h,s}of trees){
   mark(x,z,r*.997,r*.876,.418);
   mark(x,z,1.487,1.542,.712);
   for(let i=0;i<4;i++){
    const a=s+i*2.39996;
    mark(x+h*.217+Math.cos(a)*.512*r,z-h*.227+Math.sin(a)*.527*r,r*.863,r*.812,.369);
   }
  }
 });
}

export function palacePaving(root,ground,ways,material,zone){
 const base=paving(ground);
 function pad(x,z,u,v,h,color){base.paint([[x,z],[x,v],[u,v],[u,z]],h,color);}
 if(zone===0){
  pad(-2013,-5150,-1972,-5048,.017,0xd7cbb0);
  pad(-2086,-5137,-2013,-5063,.021,0xd9cbb3);
  pad(-2118,-5124,-2086,-5075,.019,0x789149);
  pad(-2078,-5090,-2047,-5067,.034,0x8d994b);
  pad(-2078,-5114,-2049,-5098,.032,0x88964c);
  pad(-2028,-5114,-2015,-5065,.035,0x798840);
  pad(-2058,-5121,-2047,-5112,.041,0x909b57);
  pad(-2062,-5065,-2014,-5037,.026,0xd8cbb1);
  pad(-2042,-5110,-2036,-5092,.084,0xd8d3be);
 }
 if(zone===1){
  pad(-2333,-5279,-2211,-5228,.029,0xc6b799);
  pad(-2344,-5228,-2216,-5194,.026,0xd4bfa4);
  pad(-2320,-5192,-2219,-5157,.029,0x89994a);
 }
 if(zone===2){
  pad(-2161,-5367,-2075,-5331,.028,0x8da752);
  pad(-2148,-5310,-1994,-5288,.017,0x939f54);
 }
 for(const [j,{a,b,len,r}]of ways.entries()){
  const [x,z]=a,dx=(b[0]-x)/len,dz=(b[1]-z)/len;
  const area=z< -5299?2:x< -2183?1:0;
  if(area!==zone)continue;
  const vertex=(t,w)=>[x+t*dx-w*dz,z+t*dz+w*dx];
  const color=r>2?0xd5c7ac:r>1.5?0xded7c4:0xd4c1a7;
  const h=.089+.0027*(j%4),pad=Math.min(.167,len*.199);
  base.paint([vertex(-pad,-r),vertex(len+pad,-r),vertex(len+pad,r),vertex(-pad,r)],h,color);
  if(len>7&&r>1.5)for(const s of [-1,1]){
   const w=r*s,k=(r+.168)*s;
   base.paint([vertex(0,w),vertex(len,w),vertex(len,k),vertex(0,k)],h-.012,0x857e66);
  }
 }
 const mesh=base.mesh(material,'Kyoto · Nijō gravel '+zone);textureFloor(mesh.geometry);
 root.add(mesh);mesh.receiveShadow=false;return mesh;
}

export function gardenDecor(p,grade,start,end,full){
 if(!full)return;
 for(const [x,z]of lamps.slice(start,end))lantern(p,x,z,grade(x,z),.843);
 if(start!==14)return;
 // Seven celebrated Kamo stones on the approach to the tea garden.
 for(let i=0;i<7;i++){
  const x=-2262+i*4.045,z=-5333.28+Math.sin(i*.944)*1.038,r=.877+.472*Math.cos(i*1.882);
  cobble(p,x,grade(x,z)-.14,z,r,r*1.279,341+i*907,true);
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

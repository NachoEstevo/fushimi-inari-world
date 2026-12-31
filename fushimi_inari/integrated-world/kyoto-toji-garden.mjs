import {insideRing} from './forest-floor.mjs';
import {paving} from './kyoto-north-ground.mjs';
import {faces} from './kyoto-shosei-terrain.mjs';
import {groveMaterial,plantGroup} from './kyoto-shosei-grove.mjs';
import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {alongside,hyotan} from './kyoto-toji-access.mjs';
import {hyotanPond} from './kyoto-toji-pond.mjs';

const grass=0x899f59,sand=0xc3b293;
const pines=[0x57714e,0x5d8254,0x446f5e,0x42745b],maples=[0x93a958,0x759340,0x92a654,0x80a65d,0x76a13c];
const rocks=[0xabaaa2,0x847f76,0xb8b5aa,0x99988f],shrub=[0x718b37,0x8aa948,0x4d7933,0x859649];
const pick=(a,r)=>a[Math.floor(r()*a.length)];

// Frame the representative view, south across the pond. Keep both arms
// of the footpath clear even below the crowns of the oldest pines.
function openView(x,z,r){
 if(z< -1517||z> -1410)return false;
 const center=-2205+(z+1515)*.221;
 return x>center-20-r*.54&&x<center+11+r*.63;
}
function scatter(plan,source){
 let seed=4422961;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {pools,buildings}=plan;
 const tall=[],bush=[],rock=[];
 const wet=(x,z)=>pools.some(pool=>insideRing(x,z,pool));
 const houses=Object.values(buildings).slice(0,-2);
 function plant(x,z,r,pine=false,precise=false){
  if(x< -2398||x> -2156||z< -1651||z> -1384||wet(x,z)||openView(x,z,r))return;
  if(alongside(plan,x,z,precise?.76:Math.max(.98,r*.49)))return;
  if(houses.some(b=>Math.abs(x-b.x)<b.w*.5+r*.83&&Math.abs(z-b.z)<b.d*.5+r*.83))return;
  if(tall.some(t=>(t.x-x)**2+(t.z-z)**2<((t.r+r)*.79)**2))return;
  const hue=pick(pine?pines:maples,rand);
  tall.push({x,z,r,pine,h:r*(pine?1.5+rand()*.72:1.51+rand()*.47),yaw:rand()*6.28,hue});
 }
 function clipped(x,z,r){
  if(wet(x,z)||alongside(plan,x,z,r+.21))return;
  bush.push({x,z,r,h:r*(.77+rand()*.58),hue:pick(shrub,rand),yaw:rand()*6.28});
 }
 for(const [x,z]of source.trees)plant(x,z,4.37+rand()*2,rand()<.46,true);
 for(const [x,z,r]of [[-2226,-1540,6.1],[-2212,-1553,8.5],[-2229,-1490,5.9],[-2180,-1476,6],
  [-2250,-1489,6.81],[-2207,-1421,5.9],[-2160,-1421,7.8],[-2169,-1399,5.72],
  [-2322,-1648,7.5],[-2205,-1627,5.63],[-2299,-1584,6.1]])plant(x,z,r,true,true);
 for(let i=0;i<205;i++){
  const z=-1568+rand()*181,x=-2252+rand()*96;
  if(x< -2228&&z< -1510||z> -1412&&x> -2212&&z< -1401)continue;
  plant(x,z,2.38+rand()*3.69,rand()<.45);
 }
 for(let i=0;i<105;i++){
  const u=rand(),v=rand(),s=i%5;
  const x=s===0?-2160-u*6:s===1?-2309-u*8:s===2?-2392+u*227:s===3?-2146-u*242:-2326+u*58;
  const z=s===0?-1644+v*248:s===1?-1569+v*183:s===2?-1395+v*9:s===3?-1648+v*20:-1445+v*52;
  plant(x,z,3.68+rand()*4,rand()<.51);
 }
 for(const t of tall){
  for(let i=0;i<3;i++)clipped(t.x+rand()*6-3,t.z+rand()*5-2.5,.58+rand()*1.45);
 }
 for(const bank of pools){
  for(let j=0;j<bank.length;j++){
   const [x,z]=bank[j],[u,v]=bank[(j+1)%bank.length];
   const n=Math.round(Math.hypot(u-x,v-z)/1.95);
   for(let i=0;i<n;i++){
    const s=(i+.15+rand()*.65)/n,a=x+s*(u-x),b=z+s*(v-z);
    const r=.48+rand()*.83;
    if(!alongside(plan,a,b,r*.4))rock.push({x:a,z:b,h:.56+rand()*.63,r,hue:pick(rocks,rand),yaw:rand()*6.28});
    clipped(a+rand()*4-2,b+rand()*4-2,.62+rand());
   }
  }
 }
 return {tall,bush,rock};
}

function courts(root,plan,source,plants,ground){
 const surface=paving(ground);
 const rect=(x0,z0,x1,z1,h,color)=>surface.paint([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],h,color);
 const garden=[[-2252,-1571],[-2156,-1571],[-2156,-1383],[-2252,-1383]];
 faces(garden,plan.pools,tri=>surface.paint(tri,.024,grass));
 rect(-2302,-1569,-2252,-1443,.037,sand);
 rect(-2213,-1436,-2167,-1399,.039,sand);
 rect(-2305,-1646,-2247,-1572,.041,sand);
 rect(-2247,-1647,-2154,-1625,.042,0xcac2ab);
 rect(-2384,-1643,-2330,-1584,.041,sand);
 // Seal the bank below the gravel. Angular stone clusters break the
 // hard water line on the outside of each lobe.
 for(const bank of plan.pools)for(let i=0;i<bank.length;i++){
  const [x,z]=bank[i],[u,v]=bank[(i+1)%bank.length];
  const l=Math.hypot(u-x,v-z);
  if(l<.05)continue;
  const dx=(v-z)*.24/l,dz=(x-u)*.24/l;
  surface.paint([[x-dx,z-dz],[x+dx,z+dz],[u+dx,v+dz],[u-dx,v-dz]],.036,0x82816c);
 }
 // Setts of the central approach and fine gravel beside the water.
 for(const {points,tags} of source.paths){
  if(tags.highway!=='footway'||tags.access==='no')continue;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i];
   if(x< -2375||u< -2375||x> -2153||u> -2153||z< -1658||v< -1658||z> -1373||v> -1373)continue;
   const len=Math.hypot(u-x,v-z);if(len<.04)continue;
   const granite=x< -2252||z< -1571;
   const a=(u-x)/len,b=(v-z)/len;
   const tile=(l,r,top,color)=>{
    const corner=(s,t)=>[x+s*a-t*b,z+s*b+t*a];
    const edge=granite?1.25:1.04;
    surface.paint([corner(-.36*edge,l),corner(len+.36*edge,l),corner(len+.36*edge,r),corner(-.36*edge,r)],top,color);
   };
   tile(-1.43,1.43,.091,granite?0x969083:0x907646);
   tile(-1.33,1.33,.109,granite?0xc6c3b6:0xd7c298);
   if(granite)tile(-.058,.058,.115,0xaaa69b);
  }
 }
 const finish=gardenFinish('Tō-ji',-2417,-1675,314,mark=>{
  for(const b of Object.values(plan.buildings))if(b.w<60){
   mark(b.x,b.z,b.w*.77,b.d*.82,.63);
   mark(b.x+2,b.z+3,b.w*.73,b.d*.59,.48);
  }
  for(const h of plants.tall){
   mark(h.x,h.z,h.r*1.45,h.r*1.13,.45);
   mark(h.x,h.z,h.r*.48,h.r*.38,.31);
  }
  for(const h of [...plants.bush,...plants.rock])mark(h.x,h.z,h.r*1.64,h.r*1.3,.54);
  for(const [x,z] of lanterns)mark(x,z,5.3,4.4,.14,.96);
 });
 const floor=surface.mesh(finish.material,'Tō-ji · courts and garden paths');
 textureFloor(floor.geometry);
 root.add(floor);
 return finish;
}
export const lanterns=[[-2167.7,-1636.45],[-2224.13,-1644.45],[-2258.68,-1567.38],[-2244.5,-1546.29],
 [-2209.29,-1537.02],[-2223.55,-1468.43],[-2210.82,-1435.97],[-2168.9,-1436.74],
 [-2291.21,-1448.97],[-2262.71,-1447.51],[-2291.13,-1496],[-2263.82,-1496]];

export function tojiGarden(plan,source,ground,block,waterMaterial){
 let plants,finish,water,leaves,lamps=0,wet=0;
 for(const [x,z]of lanterns)block(x,z,.73,.73);
 function setLight(value,rain){
  lamps=value;wet=rain;
  finish?.setLight(value);water?.setLight(value,rain);
 }
 function build(root,part){
  plants??=scatter(plan,source);
  if(part==='ground')finish=courts(root,plan,source,plants,ground);
  else if(part==='water')water=hyotanPond(root,plan,plants.tall,waterMaterial);
  else{
   leaves??=groveMaterial();
   const list=part==='stones'?plants.rock:part==='azaleas'?plants.bush:plants.tall.filter(t=>t.pine===(part==='pine'));
   const grade=part==='stones'?(x,z)=>Math.max(hyotan+.19,ground(x,z)):ground;
   plantGroup(root,part,list,grade,leaves).name='Tō-ji · '+part;
  }
  setLight(lamps,wet);
 }
 return {build,setLight,dispose(){
  finish?.dispose();water?.dispose();leaves?.map?.dispose();leaves?.dispose();
 }};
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

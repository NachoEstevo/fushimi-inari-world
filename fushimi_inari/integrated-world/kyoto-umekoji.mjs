import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {groveMaterial} from './kyoto-shosei-grove.mjs';
import {umekojiPlan} from './kyoto-umekoji-access.mjs';
import {parkUV,parkPaint,bakePark} from './kyoto-umekoji-prints.mjs';
import {parkTrees,canopy,walks,turf,pools} from './kyoto-umekoji-grounds.mjs';
import {aquarium,parkFacilities,directions,streetFurniture} from './kyoto-umekoji-plaza.mjs';
import {nijo,entrance,promenadeRoof} from './kyoto-umekoji-museum.mjs';
import {roundhouse,storedEngines,arcade} from './kyoto-umekoji-roundhouse.mjs';
import {nishiStation} from './kyoto-umekoji-station.mjs';
import {steamTrain,excursionTrack,steamPlatform} from './kyoto-umekoji-excursion.mjs';
import {stock} from './kyoto-umekoji-stock.mjs';
import {tramSites,tramSquare,parkLine} from './kyoto-umekoji-trams.mjs';
export {replacesUmekojiShell,umekojiLevel,umekojiRoute} from './kyoto-umekoji-access.mjs';

function obstacles(plan,ground,block,cover){
 for(const [x,z,a] of directions){
  for(const s of [-1.14,1.14])block(x+s*Math.cos(a),z-s*Math.sin(a),.18,.18);
 }
 for(const [x,z] of tramSites)block(x,z,2.49,11.78);
 const shelter=(id,y,h,outline)=>cover.push({
  id:'umekoji-'+id,floor:y,roofY:y+h,points:outline.map(([x,z])=>[x,y,z])
 });
 shelter('station',ground(-2684.1,-2341.02),4.45,plan.outlines.get(806686431));
 shelter('shiden',ground(-2389.28,-2256.18),6.59,plan.outlines.get(370376517));
}

// Each site has its own draw radius in the long east–west park. Work
// through the nearest missing batch first. Steady frames update visibility
// only, with a small hysteresis band for walks along the edge of a site.
export function drawUmekoji(group,surface,paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),{ground}=surface;
 const plan=umekojiPlan(source);
 group.add(root);obstacles(plan,ground,block,cover);
 let finish,plants,green,grass,train,lamps=0;
 function model(name,draw){
  if(!finish){finish=parkPaint();finish.setLight(lamps);}
  const p=railParts(parkUV);
  draw(p,plan,ground);
  const mesh=p.flush(root,finish.material,'Umekōji · '+name);
  bakePark(mesh.geometry);
  mesh.matrixAutoUpdate=mesh.castShadow=mesh.receiveShadow=false;
  return mesh;
 }
 const trees=()=>green??=parkTrees(plan,source);
 function grove(l,r,shrubs=false){
  plants??=groveMaterial();
  const sites=(shrubs?trees().shrubs:trees().trees).filter(t=>t.x>=l&&t.x<r);
  return canopy(root,sites,ground,plants,shrubs);
 }
 function paving(p,west){
  walks(p,plan,ground,west);
  streetFurniture(p,plan,ground,west);
 }
 const parts=[
  [-2312,-2239,164,31,101,()=>model('Ōmiya walk',p=>paving(p,false))],
  [-2642,-2250,172,97,101,()=>model('museum walk',p=>paving(p,true))],
  [-2689,-2392,32,132,118,()=>model('Umekōji-Kyōtonishi station',nishiStation)],
  [-2674,-2190,60,63,104,()=>model('covered walk and SL Steam platform',p=>{
   steamPlatform(p,plan,ground);arcade(p,plan,ground);
  })],
  [-2444,-2116,260,54,169,()=>model('SL Steam line',excursionTrack)],
  [-2436,-2114,251,51,162,()=>{
   train=steamTrain(root,model,plan,ground);
   return train.group;
  }],
  [-2719,-2187,68,39,142,()=>model('roundhouse and turntable',roundhouse)],
  [-2717,-2182,39,28,70,()=>{
   if(!finish){finish=parkPaint();finish.setLight(lamps);}
   return storedEngines(root,plan,finish.material);
  }],
  [-2716,-2244,51,42,127,()=>model('former Nijō station and museum entrance',p=>{
   nijo(p,plan,ground);entrance(p,plan,ground);
  })],
  [-2802,-2153,81,123,137,()=>model('promenade and main hall',promenadeRoof)],
  [-2775,-2220,37,46,95,()=>model('train exhibition',stock)],
  [-2277,-2273,87,26,158,()=>model('Kyoto Aquarium',aquarium)],
  [-2389,-2256,12,17,132,()=>model('Streetcar Plaza',tramSquare)],
  [-2505,-2271,106,36,87,()=>model('heritage tram',parkLine)],
  [-2482,-2209,105,38,96,()=>model('stage and Midori no Yakata',parkFacilities)],
  [-2420,-2255,270,188,137,()=>{grass=turf(root,plan,trees(),ground);return grass.mesh;}],
  [-2616,-2286,92,151,91,()=>grove(-2708,-2524)],
  [-2425,-2174,99,95,79,()=>grove(-2524,-2326)],
  [-2235,-2169,91,97,94,()=>grove(-2326,-2144)],
  [-2426,-2248,281,186,87,()=>grove(-2708,-2144,true)],
  [-2450,-2154,133,59,71,()=>pools(root,plan,ground,waterMaterial)]
 ].map(([x,z,w,d,r,build])=>({x,z,w,d,r,build}));
 let remaining=parts.length;
 return {
  get remaining(){return remaining;},
  update(camera,time,options={}){
   if(!root.parent)return;
   const {x,z}=camera.position;
   let next,distance=Infinity;
   remaining=0;
   for(const part of parts){
    const dx=Math.max(0,Math.abs(x-part.x)-part.w),dz=Math.max(0,Math.abs(z-part.z)-part.d);
    const d=dx*dx+dz*dz;
    if(part.mesh){
     const enabled=d<(part.r+(part.mesh.visible?10:0))**2;
     if(part.mesh===train?.group)train.move(x,z,time,enabled,options);
     else part.mesh.visible=enabled;
    }
    else if(d<part.r*part.r){
     remaining++;
     if(d<distance){distance=d;next=part;}
    }
   }
   if(next){
    next.mesh=next.build();remaining--;
    if(next.mesh===train?.group)train.move(x,z,time,true,options);
   }
  },
  setLight(value){lamps=value;finish?.setLight(value);},
  dispose(){
   if(!root.parent)return;
   remaining=0;
   root.removeFromParent();
   const resources=new Set();
   root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)resources.add(o.geometry);});
   for(const geometry of resources)geometry.dispose();
   root.clear();
   plants?.map?.dispose();plants?.dispose();
   grass?.dispose();finish?.dispose();
  }
 };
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

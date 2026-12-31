import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {kamoWater} from './kyoto-kamo-water.mjs';
import {kamoPlan} from './kyoto-gojo-kamo-access.mjs';
import {waterY} from './kyoto-gojo-kamo-profile.mjs';
import {riverBridge} from './kyoto-gojo-kamo-bridges.mjs';
import {current,margins,riverProfile} from './kyoto-gojo-kamo-river.mjs';
import {planting,foliage,foreshore,ducks} from './kyoto-gojo-kamo-life.mjs';
import {alleyParts} from './kyoto-gojo-kamo-alley.mjs';
import {terraces} from './kyoto-gojo-kamo-pontocho.mjs';
import {flight} from './kyoto-gojo-kamo-stairs.mjs';

export function drawGojoKamo(group,surface,paint,block,cover,source,waterMaterial,shops){
 return drawKamoReach({group,surface,paint,cover,source,waterMaterial,shops,plan:kamoPlan(source)});
}

// Three adjacent reaches share one scheme for the reflected water,
// bridge decks, banks and wildlife. Only the nearest parts are live.
export function drawKamoReach({group,surface,paint,cover,source,waterMaterial,shops,plan,rail,extras=[]}){
 const root=new THREE.Group(),{ground}=surface,parts=[];
 const start=plan.rows.at(-1).z,end=plan.rows[0].z;
 group.add(root);
 const plants=planting(plan,surface,source);
 const swim=ducks(root,paint.material,plan.rows);
 let water,light=0,rain=0;
 function model(name,build){
  const p=railParts(cityUV);
  build(p);
  const mesh=p.flush(root,paint.material,'Kamo · '+name);
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  return mesh;
 }
 for(const b of plan.bridges){
  const x=(b.x+b.u)/2,z=(b.z+b.v)/2,floor=waterY(z)+.5;
  const points=[[0,b.lo],[b.d,b.lo],[b.d,b.hi],[0,b.hi]].map(([s,t])=>{
   const [x,z]=b.pt(s,t);return [x,floor,z];
  });
  cover.push({id:'kamo-'+b.id,points,floor,roofY:ground(x,z)-.38});
  parts.push({x,z,w:b.d/2+2,d:Math.abs(b.z-b.v)/2+b.hi,r:211,
   build:()=>model(b.name+' Bridge',p=>riverBridge(p,b,ground,rail?.(b)))});
 }
 for(const part of extras){
  parts.push({...part,build:()=>model(part.name,p=>part.draw(p,ground))});
 }
 for(let i=0;i<plan.rows.length-1;i+=64){
  const rows=plan.rows.slice(i,i+65),first=rows[0].z,last=rows.at(-1).z;
  const lo=Math.min(...rows.map(r=>r.westRim))-22,hi=Math.max(...rows.map(r=>r.eastRim))+22;
  const area={x:(lo+hi)/2,z:(first+last)/2,w:(hi-lo)/2,d:(first-last)/2};
  const stairs=plan.stairs.filter(s=>s.toe[1]<=first&&s.toe[1]>last);
  parts.push({...area,r:213,build:()=>{
   if(!water){
    water=kamoWater(waterMaterial,plants.trees,riverProfile(plan.bridges,start,end));water.setLight(light,rain);
   }
   const mesh=current(rows,water.material);root.add(mesh);
   return mesh;
  }});
  parts.push({...area,r:208,build:()=>model('river walk '+i,p=>{
   margins(p,rows,plan,ground,source);
   for(const stair of stairs)flight(p,stair,ground,plan.rows);
   foreshore(p,rows,plants,ground,plan.crossings);
  })});
  parts.push({...area,r:134,build(){
   const asset=foliage(root,plants,first,last,ground);
   this.clear=asset.dispose;
   return asset.group;
  }});
 }
 if(shops)terraces(root,plan.rows,ground,shops.material,parts);
 const setLamps=shops&&alleyParts(root,parts,ground,source,shops);
 function release(part){
  if(part.clear)part.clear();
  else {part.mesh.removeFromParent();part.mesh.geometry.dispose();}
  part.mesh=part.clear=undefined;
 }
 let remaining=parts.length;
 return {
  get remaining(){return remaining;},
  update(camera,time=0,options){
   if(!root.parent)return;
   const {x,z}=camera.position;
   const preload=time===0&&options?.reducedMotion;
   if(!preload)swim(camera,time,options);
   let next,distance=Infinity,released=false;
   remaining=0;
   for(const part of parts){
    const dx=Math.max(0,Math.abs(x-part.x)-part.w),dz=Math.max(0,Math.abs(z-part.z)-part.d);
    const d=dx*dx+dz*dz;
    if(part.mesh){
     if(!preload||d<part.r*part.r)part.mesh.visible=d<(part.r+(part.mesh.visible?13:0))**2;
     // Retain both ends while preparing a fast trip. Once the viewer is
     // back in motion release distant batches, at most one per frame.
     if(d<(part.r+133)**2)part.away=0;
     else if(!preload&&++part.away>120&&released===false){release(part);released=true;}
    }else if(d<part.r*part.r&&(!part.ready||part.ready())){
     remaining++;
     if(d<distance){distance=d;next=part;}
    }
   }
   if(next){next.mesh=next.build();next.away=0;remaining--;}
  },
  setLight(value,wet=0){
   light=value;rain=wet;water?.setLight(light,rain);setLamps?.(value);
  },
  dispose(){
   if(!root.parent)return;
   for(const part of parts)if(part.mesh)release(part);
   root.removeFromParent();root.traverse(m=>m.geometry?.dispose());
   root.clear();water?.dispose();remaining=0;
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

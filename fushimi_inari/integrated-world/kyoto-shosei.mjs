import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {bakeLighting} from './kyoto-honganji-light.mjs';
import {templeUV} from './kyoto-honganji-prints.mjs';
import {gardenGrade,shoseiPlan} from './kyoto-shosei-access.mjs';
import {lawn,lightField,pavingAndBanks} from './kyoto-shosei-terrain.mjs';
import {crossings,crossingCover} from './kyoto-shosei-bridges.mjs';
import {groveMaterial,planting,plantGroup} from './kyoto-shosei-grove.mjs';
import {gardenPaint,approach,boards} from './kyoto-shosei-entry.mjs';
import {houses} from './kyoto-shosei-houses.mjs';
import {pond} from './kyoto-shosei-pond.mjs';
export {replacesShoseiShell,shoseiRoute,shoseiLevel} from './kyoto-shosei-access.mjs';

function obstacles(plan,ground,block,cover){
 crossingCover(plan,ground,cover);
 block(-945.73,-2701.4,.89,37.68);
 for(const [x,z] of plan.bridges.find(b=>b.id==='way/569473757').line){
  for(const s of [-1,1])block(x,z+.88*s,.31,.31);
 }
 for(const [x,z,,w,,yaw] of boards){
  const face=Math.abs(Math.sin(yaw))>.5;
  block(x,z,face?.38:w+.16,face?w+.16:.38);
 }
 for(const [x,z,w,d,h] of [[-977.54,-2693.063,4.82,8.61,2.66],[-906.01,-2727.92,4.53,6.72,2.83]]){
  const y=gardenGrade(x,z,ground);
  cover.push({id:'shosei-'+x,floor:y,roofY:y+h,points:[
   [x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]
  ]});
 }
}

export function drawShosei(group,surface,paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),{ground}=surface,grade=(x,z)=>gardenGrade(x,z,ground);
 const plan=shoseiPlan(source);
 obstacles(plan,ground,block,cover);
 group.add(root);
 let finish,plants,forest,pools,turf,field,lamps=0,wet=0;
 const orchard=()=>forest??=planting(plan);
 const shade=()=>field??=lightField(plan,orchard());
 function foliage(kind){
  const {tall,rock,clipped}=orchard();
  const trees=kind==='stones'?rock:kind==='azaleas'?clipped:tall.filter(t=>t.pine===(kind==='pine'));
  plants??=groveMaterial();
  return plantGroup(root,kind,trees,grade,plants);
 }
 function timber(name,draw){
  if(!finish){
   finish=gardenPaint(plan);finish.setLight(lamps);
  }
  const p=railParts(templeUV);
  draw(p);
  const mesh=p.flush(root,finish.material,'Shōsei-en · '+name);
  bakeLighting(mesh.geometry);
  mesh.castShadow=mesh.receiveShadow=false;mesh.matrixAutoUpdate=false;
  return mesh;
 }
 const parts=[
  [-880,-2695,102,100,78,()=>turf=lawn(root,plan,ground,shade())],
  [-838,-2677,65,82,89,()=>{
   pools=pond(root,plan,orchard(),waterMaterial);
   pools.setLight(lamps,wet);
   return pools.mesh;
  }],
  [-884,-2695,102,100,92,()=>{
   const p=railParts(cityUV);
   pavingAndBanks(p,plan,ground,shade());
   const mesh=p.flush(root,paint.material,'Shōsei-en · paths and banks');
   mesh.castShadow=mesh.receiveShadow=false;mesh.matrixAutoUpdate=false;
   return mesh;
  }],
  [-957,-2695,26,37,96,()=>timber('west approach',p=>approach(p,plan,grade))],
  [-914,-2695,47,90,105,()=>timber('tea houses and reception',p=>houses(p,plan,grade,false))],
  [-834,-2686,49,87,94,()=>timber('island pavilions',p=>houses(p,plan,grade,true))],
  [-835,-2685,37,31,86,()=>timber('Shinsetsu-kyō and Kaitōrō',p=>crossings(p,plan,ground))],
  [-887,-2696,82,95,110,()=>foliage('maple')],
  [-867,-2696,86,98,109,()=>foliage('pine')],
  [-875,-2695,86,92,73,()=>foliage('azaleas')],
  [-835,-2683,67,82,62,()=>foliage('stones')]
 ].map(([x,z,w,d,r,build])=>({x,z,w,d,r,build}));
 let remaining=parts.length;
 return {
  get remaining(){return remaining;},
  update(camera){
   if(!root.parent)return;
   const {x,z}=camera.position;
   let next,distance=Infinity;
   remaining=0;
   for(const part of parts){
    const dx=Math.max(0,Math.abs(x-part.x)-part.w),dz=Math.max(0,Math.abs(z-part.z)-part.d);
    const d=dx*dx+dz*dz;
    if(part.mesh)part.mesh.visible=d<(part.r+(part.mesh.visible?9:0))**2;
    else if(d<part.r*part.r){
     remaining++;
     if(d<distance){distance=d;next=part;}
    }
   }
   if(next){next.mesh=next.build();remaining--;}
  },
  setLight(value,rain=0){
   lamps=value;wet=rain;finish?.setLight(value);pools?.setLight(value,rain);
  },
  dispose(){
   if(!root.parent)return;
   remaining=0;
   root.removeFromParent();
   root.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();});
   root.clear();
   turf?.material.map.dispose();turf?.material.dispose();field?.map.dispose();
   plants?.map?.dispose();plants?.dispose();
   finish?.dispose();pools?.dispose();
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

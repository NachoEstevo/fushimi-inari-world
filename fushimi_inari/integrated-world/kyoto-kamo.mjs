import * as THREE from 'three';
import {bridgeZ} from './kyoto-central.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {kamoWater} from './kyoto-kamo-water.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {drawEastBank} from './kyoto-river-walk.mjs';
import {egret,riverFlock} from './kyoto-river-birds.mjs';
import {toe as pathToe} from './kyoto-towpath.mjs';
import {riverShore,riverTrees,westBank} from './kyoto-river-shore.mjs';

// The 10 m terrain diagonal intersects the water a few metres inside
// the registry polygon. Set stones on the wet edge, not on the parcel.
function shoreline(row,side,ground){
 const {l,r,z,y}=row;
 let dry=(side<0?l:r)+side*5,wet=(l+r)*.5;
 for(let i=0;i<10;i++){
  const x=(dry+wet)*.5;
  if(ground(x,z)>y)dry=x;else wet=x;
 }
 return side<0?Math.max(l,wet):Math.min(r,wet);
}

export function drawKamo(group,{rows,ground,contains},material,waterMaterial){
 const bank=railParts(cityUV),gardens=[],vertices=[],indices=[],distances=[];
 let seed=7734;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const reach=riverShore(bank,rand);
 function plant(x,z,r,kind){
  if(z< -2588&&Math.abs(x-pathToe(z))<r+1.51)return false;
  const pad=kind==='tree'?r*.45:r*.69;
  if(contains(x,z)||contains(x-pad,z)||contains(x+pad,z)||
   contains(x,z-pad)||contains(x,z+pad))return false;
  gardens.push({x,z,r,kind,s:seed});
  return true;
 }
 let previous;
 for(const row of rows){
  const {z,l,r,y,fade}=row;
  const edgeL=shoreline(row,-1,ground),edgeR=shoreline(row,1,ground);
  const base=vertices.length/3;
  for(let j=0;j<=12;j++){
   const x=l+(r-l)*j/12;
   vertices.push(x,y*fade+(1-fade)*(ground(x,z)+.018),z);
   distances.push(x-edgeL,edgeR-x);
   if(j&&previous){
    const i=base+j;
    indices.push(i-14,i-1,i,i-14,i,i-13);
   }
  }
  const section={fade,z,y};
  for(const side of [-1,1]){
   const edge=side<0?edgeL:edgeR;
   const near=Math.abs(z+2466)<24;
   const gravel=near?.22:1.5+1.38*Math.sin((z+side*40)*.054)+rand()*.52;
   const toe=edge-side*(gravel+1.8),lip=edge-side*gravel;
   const ridge=y+.41+rand()*.15;
   const stairBank=side>0&&z>=-2590&&z<=-2340,arch=stairBank&&z<=-2450;
   const x=edge+side*2.64,outer=stairBank?Math.min(arch?-465:-460,edge+8.4):edge+side*8.4;
   const line=[[toe,y-.27,z],[lip,y+.28,z],[edge,ridge,z],
    [x,arch?ridge+.24:Math.max(ridge+.24,ground(x,z)+.18),z],[outer,arch?y+.31:ground(outer,z)-.18,z]];
   if(side>0&&z<=-2590){
    const end=pathToe(z)-1.66;
    line[3]=[Math.min(edge+1.22,end-.21),ridge+.12,z];
    line[4]=[end,y+.19,z];
   }
   const before=previous?.[side];
   if(before&&fade===1&&previous.fade===1)reach(before,line,side,y);
   section[side]=line;
   if(!near&&fade===1&&z< -2180){
    const x=stairBank?-461.4:(side<0?l:r)+side*(9.2+rand()*1.8);
    if(stairBank&&z< -2410)continue;
    if(z%30!==0&&Math.abs(bridgeZ(x)-z)>18){
     const radius=2.6+rand()*2;
     if(!plant(x,z,radius,'tree')&&!stairBank)plant(x-side*2.45,z,radius*.85,'tree');
    }
    if(z%20===0)plant(outer-side*2,z,.78+rand()*.65,'shrub');
   }
  }
  previous=section;
 }
 for(const [x,z,r]of riverTrees)gardens.push({x,z,r,kind:'tree',s:Math.round((x+z)*113)});
 westBank(bank,ground);
 drawEastBank(bank,ground);
 egret(bank);
 const water=new THREE.BufferGeometry();
 water.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 water.setAttribute('uv',new THREE.Float32BufferAttribute(distances,2));
 water.setIndex(indices);water.computeVertexNormals();water.computeBoundingSphere();
 const current=kamoWater(waterMaterial,gardens);
 const mesh=new THREE.Mesh(water,current.material);
 mesh.name='Kyoto · Kamo River';mesh.receiveShadow=true;group.add(mesh);
 const banks=bank.flush(group,material,'Kyoto · Kamo embankments');
 banks.castShadow=false;
 let grove,drift;
 return {
  setLight:current.setLight,
  animate(camera,time,options){drift?.(camera,time,options);},
  plant(){
   if(grove)return;
   grove=buildNorthGardens({gardens,ground});
   group.add(grove.group);
   drift=riverFlock(group,material);
  },
  dispose(){grove?.dispose();current.dispose();}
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

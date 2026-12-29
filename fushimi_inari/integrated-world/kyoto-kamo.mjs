import * as THREE from 'three';
import {bridgeZ} from './kyoto-central.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {kamoWater} from './kyoto-kamo-water.mjs';
import {cityUV} from './kyoto-central-prints.mjs';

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

export function drawKamo(group,{rows,ground},material,waterMaterial){
 const bank=railParts(cityUV),gardens=[],vertices=[],indices=[],distances=[];
 let seed=7734;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rock(x,y,z,r){
  const at=(i,t,h)=>[x+Math.sin(i*1.2566)*r*t,y+h*r,z+Math.cos(i*1.2566)*r*t*.64];
  const shade=rand()<.48?'#887f68':'#726e61';
  for(let j=0;j<5;j++){
   bank.quad(at(j,1,-.37),at(j+1,1,-.37),at(j+1,.76,.17),at(j,.76,.17),shade);
   bank.tri(at(j,.76,.17),at(j+1,.76,.17),at(.2,.34,.38),'#a19b85');
  }
 }
 function grasses(x,y,z){
  for(let i=0;i<8;i++){
   const t=rand()*6.28,r=rand()*.61,u=x+r*Math.cos(t),v=z+r*Math.sin(t);
   const h=.2+rand()*.61;
   bank.tri([u-.1,y-.24,v-.08],[u+.1,y-.24,v+.08],[u+.24,y+h,v+.29],i%2?'#7e8f51':'#9a9e5c');
  }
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
   const x=edge+side*2.64,outer=edge+side*8.4;
   const line=[[toe,y-.27,z],[lip,y+.28,z],[edge,ridge,z],
    [x,Math.max(ridge+.24,ground(x,z)+.18),z],[outer,ground(outer,z)-.18,z]];
   const before=previous?.[side];
   if(before&&fade===1&&previous.fade===1){
    for(let k=0;k<4;k++){
     bank.quad(before[k],line[k],line[k+1],before[k+1],['#8a8173','#b3a988','#a7a478','#79915b'][k]);
    }
    for(let i=0;i<6;i++){
     const t=rand(),u=lip+(before[1][0]-lip)*t,v=z+(previous.z-z)*t;
     const level=y+(previous.y-y)*t;
     rock(u-side*(.14+rand()*1.21),level+.028,v,.21+rand()*.54);
     if(!near&&i%2===1)grasses(u+side*.46,level+.32,v);
    }
   }
   section[side]=line;
   if(!near&&fade===1&&z< -2180){
    const x=(side<0?l:r)+side*(9.2+rand()*1.8);
    if(z%30!==0&&Math.abs(bridgeZ(x)-z)>18)gardens.push({x,z,r:2.6+rand()*2,kind:'tree',s:seed});
    if(z%20===0)gardens.push({x:outer-side*2,z,r:.78+rand()*.65,kind:'shrub',s:seed});
   }
  }
  previous=section;
 }
 const water=new THREE.BufferGeometry();
 water.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 water.setAttribute('uv',new THREE.Float32BufferAttribute(distances,2));
 water.setIndex(indices);water.computeVertexNormals();water.computeBoundingSphere();
 const current=kamoWater(waterMaterial,gardens);
 const mesh=new THREE.Mesh(water,current.material);
 mesh.name='Kyoto · Kamo River';mesh.receiveShadow=true;group.add(mesh);
 const banks=bank.flush(group,material,'Kyoto · Kamo embankments');
 banks.castShadow=false;
 let grove;
 return {
  setLight:current.setLight,
  plant(){
   if(grove)return;
   grove=buildNorthGardens({gardens,ground});
   group.add(grove.group);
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

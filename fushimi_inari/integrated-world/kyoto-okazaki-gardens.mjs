import {treeCrowns,trunks} from './kyoto-kiyomizu-valley.mjs';
import {axis} from './kyoto-okazaki-profile.mjs';

// Keep tree geometry inside its own sector. Both evergreen branches and
// the seasonal broad-leaf blades are culled with their parent architecture.
export function canopy(p,options,trees,full,name){
 if(!trees.length)return;
 const {ground,groves}=options;
 trunks(p,trees,full);
 const g=treeCrowns(trees,ground,full);
 const mesh=g.group.children[0];
 if(mesh)mesh.name='Okazaki · '+name;
 groves.push(g);
 return g.group;
}

// Restrict planting to the actual clear area between existing paths and
// buildings. Check the width of the whole lower crown on steep banks.
export function planted(ground,regions,paths,blocked){
 const trees=[];
 let seed=17361;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const [u,v,s,t,r,d]of regions){
  const lines=[];
  for(const path of paths){
   if(path.tags?.area==='yes')continue;
   const pts=path.points;
   for(let i=1;i<pts.length;i++){
    const [x,,z]=pts[i-1],[a,,b]=pts[i];
    if(Math.max(x,a)<u-12||Math.min(x,a)>s+12||Math.max(z,b)<v-12||Math.min(z,b)>t+12)continue;
    if(Math.hypot(a-x,b-z)>.02)lines.push(axis(x,z,a,b));
   }
  }
  for(let x=u;x<s;x+=d)for(let z=v;z<t;z+=d){
   const a=x+rand()*d*.729,b=z+rand()*d*.729,size=r*(.686+rand()*.611);
   const y=ground(a,b),h=y+size*(1.175+rand()*.641);
   if(blocked?.(a,b,size))continue;
   if(lines.some(line=>{
    const q=Math.max(0,Math.min(line.d,line.s(a,b))),[m,n]=line.at(q);
    const low=h-size*.896-ground(m,n)<2.651;
    return (m-a)**2+(n-b)**2<(low?size*1.158+1.935:2.334)**2;
   }))continue;
   trees.push([a,b,size,y,h,seed]);
  }
 }
 return trees;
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

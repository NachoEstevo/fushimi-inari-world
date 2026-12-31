import {paving} from './kyoto-north-ground.mjs';
import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {approach,bridges,terrace as y,lanterns,seats,nishiPlan,pathLights,boards} from './kyoto-nishi-access.mjs';

// Stamp the canopy, gate openings, the two long eaves and the footings
// onto one low resolution atlas. Its second channel is for the evening.
export function courtFinish({trees,ginkgo,plots}){
 return gardenFinish('Nishi Hongwanji',-1951,-2868,288,mark=>{
  for(const [x,z,r] of [[-1876,-2636,5.9],[-1873,-2628,4.7],[-1876,-2619,4.6],[-1859,-2636,1.46],
   [-1856,-2629,1.65],[-1848,-2634,5.71],[-1867,-2636,2.181],[-1844,-2618,1.974]]){
   mark(x-.47,z+.62,r*1.5,r*1.367,.61);
  }
  mark(-1865.791,-2635.898,4.53,4.28,.42,1);
  for(const [x,z] of ginkgo){
   mark(x-1.77,z+2.34,13.51,12.7,.43,0,-.23);
   mark(x,z,8.04,8.04,.88);
   for(let i=0;i<16;i++){
    const a=i*2.4,r=6.99+1.35*Math.sin(5*a);
    mark(x-1.8+Math.cos(a)*r,z+2+Math.sin(a)*r,4.17,3.94,.283);
   }
  }
  for(const [x,z] of trees){
   mark(x-1.21,z+1.86,4.84,4.15,.49);mark(x,z,2.52,2.51,.86);
  }
  for(const [x,z,a] of boards)mark(x-.122,z+.09,1.92,.84,.841,.179,a);
  for(const [x,z] of pathLights){
   mark(x,z,.879,.891,.81);mark(x,z,4.46,4.16,0,1);
  }
  for(const [x,z] of lanterns){
   mark(x,z,2.32,2.32,.84);mark(x-.4,z+.94,1.68,3.25,.37,0,.38);mark(x,z,8.9,9.12,0,.974);
  }
  for(const [x,z] of seats){
   const side=z< -2657;
   mark(x,z,side?3.87:6.21,side?11.42:3.61,.79,.164);
  }
  for(const {id,z,d} of bridges){
   if(!id)continue;
   const {x,w}=plots.get(id);
   mark(x-1,z+.66,14,w*.794,.62,.711);
   for(const s of [-1,1])for(const k of [-1,1])mark(x+4*s,z+k*d*.75,1.81,1.91,.764);
  }
  for(const id of [99182498,99182283,99182224,99182436,99182460,99182275]){
   const {x,z,d,w}=plots.get(id);
   mark(x-.77,z+.82,d*.94+2.71,w*.87+2.51,.81);
  }
  for(const [u,v,w] of [[-1893,-2784.96,22.6],[-1889,-2700.38,31.1]]){
   const n=Math.ceil(w/2);
   for(let i=0;i<=n;i++){
    const z=v+w*(i*2/n-1);
    mark(u,z,7.77,5.24,.664,.32);
    if(Math.abs(z-v)<10.8)mark(u+4.53,z,6.66,4.36,.682,.483);
   }
   for(const s of [-1,1])for(let x=-1932;x<u;x+=4)mark(x,v+w*s,5.11,5.36,.71);
  }
  for(let x=-1905;x< -1825;x+=4)mark(x,-2640.87,6.81,4.69,.58);
  for(let z=-2758;z< -2734;z+=4)mark(-1899.83,z,5.03,5.69,.63,.37);
  for(let z=-2830;z< -2640;z+=4.4)mark(-1826,z,7.53,6.76,.48);
 });
}

const west=-1830.67;
export function forecourt(root,source,ground,material){
 const base=paving(()=>y);
 const court=[[ -1932.1,-2861.96],[west,-2861.96],[west,-2640.41],[-1932.1,-2640.41]];
 base.paint(court,0,0xcac0a9,false);
 base.paint([[-1882.75,-2640.74],[-1827.24,-2640.74],[-1827.24,-2595.76],[-1882.75,-2595.76]],
  0,0x8c9d59,false,()=>30.029);
 base.paint([[-1911.31,-2861.93],[-1902.53,-2861.93],[-1902.53,-2864.76],[-1911.31,-2864.76]],
  0,0xbcb7ae,false,(x,z)=>z> -2862?y+.011:ground(x,z)+.107);
 function road(nodes,r,h,color,grade){
  const edge=nodes.map(([x,z],i)=>{
   const [a,b]=nodes[i-1]??nodes[i],[u,v]=nodes[i+1]??nodes[i];
   const l=r/Math.hypot(v-b,u-a),dx=l*(v-b),dz=l*(a-u);
   return [[x+dx,z+dz],[x-dx,z-dz]];
  });
  for(let j=1;j<edge.length;j++){
   const [a,b]=edge[j-1],[c,d]=edge[j];
   base.paint([a,b,d,c],h,color,false,grade);
  }
 }
 function path(nodes,r,h){
  road(nodes,r+.116,h-.006,0x978e81);
  road(nodes,r,h,0xd1cdc4);
 }
 function way(id){return source.paths.find(t=>t.id==='way/'+id).points.map(([x,,z])=>[x,z]);}
 path([[west,-2711.76],...way(196176016).slice(0,3)],1.767,.032);
 path([[west,-2770.42],...way(196176007).slice(1).reverse()],1.493,.028);
 path(way(196176005),1.371,.017);
 path(way(1313761876),1.062,.014);
 path(way(1313761875),1.193,.02);
 path(way(372458807).slice(0,2),1.67,.034);
 path(way(372432589),1.306,.023);
 path(way(372432590),1.112,.017);
 path(way(372590176).slice(0,4),1.133,.022);
 path([[-1896.49,-2748.82],[-1871.01,-2747.81],[-1851.8,-2747.02]],1.56,.026);
 path([[-1872.01,-2822.97],[-1871.02,-2758.19],[-1870.31,-2645.63]],1.13,.011);
 // Broad sill and ramp are drawn from the walk function, including the
 // north staff entrance. There is no lip between the sidewalk and bridge.
 for(const gate of bridges){
  const {x,z,d}=gate,south=gate===bridges[3];
  const a=south?-1824.96:west,grade=south?(x,z)=>ground(x,z)+.122:(x,z)=>approach(x,z,ground,gate);
  const n=6;
  for(let i=0;i<n;i++){
   const u=a+(x-a)*i/n,v=a+(x-a)*(i+1)/n;
   base.paint([[u,z-d],[v,z-d],[v,z+d],[u,z+d]],0,0xc2bfb4,false,grade);
   for(const s of [-1,1]){
    const hz=z+s*d,inner=hz-.34*s;
    base.paint([[u,hz],[u,inner],[v,inner],[v,hz]],.021,0x918f86,false,grade);
   }
  }
 }
 base.paint([[-1974.44,-2583.78],[-1960.19,-2583.78],[-1960.19,-2577.29],[-1974.44,-2577.29]],.106,0xc2bbad,true,ground);
 const {promenade}=nishiPlan(source);
 for(let i=1;i<promenade.length;i++){
  const [a,b]=promenade[i-1],[u,z]=promenade[i],v=i===promenade.length-1?z-.47:z;
  base.paint([[a-.35,b],[a+3.63,b],[u+3.63,v],[u-.35,v]],.143,0xc7c1b9,true,ground);
 }
 // Keep the surveyed stripes above the carriageway and carry the
 // asphalt right through to the pavement on both sides of the gate.
 for(const id of [1239045875,1239045876]){
  const row=way(id),[x,z]=row[0],[u,v]=row.at(-1);
  base.paint([[x,z-1.889],[x,z+1.889],[u,v+1.889],[u,v-1.889]],.068,0x7e8485,true,ground);
 }
 const z=-2711.36;
 base.paint([[-1781.48,z-6.44],[-1773.12,z-6.44],[-1773.12,z+6.44],[-1781.48,z+6.44]],.089,0xada9a0,true,ground);
 base.paint([[-1781.45,z-1.92],[-1773,z-1.92],[-1773,z+1.92],[-1781.45,z+1.92]],.113,0xbebbb3,true,ground);
 const mesh=base.mesh(material,'Kyoto · Nishi Hongwanji forecourt');
 textureFloor(mesh.geometry);
 mesh.castShadow=mesh.receiveShadow=false;root.add(mesh);return mesh;
}

function rails(p,gate,ground,full){
 const {x,z,d}=gate,south=gate===bridges[3],u=gate===bridges[2]?-1821.35:south?-1817.13:-1819.12;
 for(const s of [-1,1]){
  const b=z+s*(d-.209);
  const point=(t,h)=>{
   const a=x-.791+(u-x+.791)*t,y=south?ground(a,b)+.122:approach(a,b,ground,gate);
   return [a,y+h,b];
  };
  p.quad(point(0,-.616),point(1,-.616),point(1,.047),point(0,.047),'#a3a194','stone');
  for(const [h,r] of [[.16,.174],[.54,.073],[.95,.133]])p.beam(point(0,h),point(1,h),r,'#999892');
  const n=full?6:3;
  for(let i=0;i<=n;i++){
   const [a,y,v]=point(i/n,0);
   if(i===0||i===n){
    p.box(a,y+.543,v,.397,1.239,.393,'#a69d8e');
    p.box(a,y+1.16,v,.477,.132,.476,'#95927d');
   }else p.beam(point(i/n,.06),point(i/n,.91),.14,'#a59b89');
  }
 }
}

export function moat(p,source,ground,waterMaterial,full){
 for(const gate of bridges)rails(p,gate,ground,full);
 const [start,end]=source.water.find(t=>t.id==='way/379086154').points;
 const stream=paving(ground),x=z=>start[0]+(z-start[2])*(end[0]-start[0])/(end[2]-start[2]);
 // West-facing retaining courses and a narrow kerb above the water.
 const kerb=(z,s,h)=>[x(z)+s*2.172,ground(x(z),z)+h,z];
 const cuts=[...Array.from({length:51},(_,i)=>-2856+5.39*i),
  ...bridges.flatMap(g=>[g.z-g.d,g.z+g.d])].sort((a,b)=>a-b);
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i];
  stream.paint([[x(a)-2.209,a],[x(a)+2.209,a],[x(b)+2.209,b],[x(b)-2.209,b]],.037,0x6c9996);
  if(bridges.some(g=>g.z-g.d<b&&g.z+g.d>a))continue;
  for(const s of [-1,1]){
   const h=s===1?.274:.748;
   p.quad(kerb(a,s,-.211),kerb(b,s,-.211),kerb(b,s,h),kerb(a,s,h),'#999995','stone',.42,1);
   p.beam(kerb(a,s,h),kerb(b,s,h),.249,'#aaa492');
   if(s>0&&full){
    p.beam(kerb(a,s,.291),kerb(a,s,.986),.053,'#52564e');
    p.beam(kerb(a,s,.925),kerb(b,s,.925),.053,'#52564e');
   }
  }
 }
 const mesh=stream.mesh(waterMaterial,'Kyoto · Horikawa moat');
 mesh.castShadow=mesh.receiveShadow=false;
 return mesh;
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

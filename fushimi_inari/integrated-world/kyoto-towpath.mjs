// OSM 553116851, from the north landing of Shichijō to the shared cut
// through the Gojō district. The path is almost level across its width.
// The DEM slopes over half a metre per metre above the water here.
const bends=[
 [-462.967,-2590],[-464.869,-2640.587],[-466.949,-2688.7],[-467.442,-2723.543],
 [-462.963,-2768.26],[-459.469,-2809.003],[-458.985,-2814.057],[-457.524,-2830]
];
export function toe(z){
 for(let i=1;i<bends.length;i++)if(z>=bends[i][1]||i===bends.length-1){
  const [x,a]=bends[i-1],[u,b]=bends[i];
  return x+(u-x)*(z-a)/(b-a);
 }
}
export function towpathLevel(x,z,ground){
 const t=Math.min(1,Math.max(0,(z+2830)/24));
 const h=ground(x,z)+.09;
 const y=30.345+Math.max(0,-z-2690)*.0037+Math.max(0,z+2650)*.0211;
 const w=Math.min(t,Math.max(0,(-z-2590)/24));
 const f=Math.max(0,1+(.125*(z+2590)));
 const rim=ground(toe(z),z)+.09;
 return h+(y-h)*w+(rim-h)*f;
}

export function drawTowpath(p,ground){
 const zs=bends.map(v=>v[1]);
 for(let z=-2594;z> -2830;z-=4)if(zs.every(v=>Math.abs(v-z)>.22))zs.push(z);
 zs.sort((a,b)=>b-a);
 function row(z){
  const x=toe(z),h=a=>towpathLevel(a,z,ground),base=a=>ground(a,z)-.048;
  const blend=Math.min(1,(z+2830)/12,(-z-2590)/12);
  const edge=(a,y)=>[a,base(a)+(y-base(a))*blend,z];
  const slope=x+2.2,lip=x-1.2;
  return [[-480,base(-480),z],edge(lip-.82,h(lip)-.63),
   [lip,h(lip)-.044,z],[x-1.1,h(x-1.1)-.015,z],[x,h(x)-.015,z],
   [x+1.1,h(x+1.1)-.015,z],[x+1.22,h(x+1.22)-.044,z],
   edge(slope,h(x+1.22)-.01),edge(slope+.29,base(slope+.29)),[-450,base(-450),z]];
 }
 const colors=[0x90a868,0xa2af73,0x888178,0xd2c6ab,0xd2c6ab,0x888178,0xa0ae71,0xb7ac96,0x8e9c66];
 let a=row(zs[0]);
 for(const z of zs.slice(1)){
  const b=row(z);
  for(let i=0;i<colors.length;i++)p.quad(a[i],b[i],b[i+1],a[i+1],colors[i],i===7?'masonry':'grit',i===7?.58:1);
  a=b;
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

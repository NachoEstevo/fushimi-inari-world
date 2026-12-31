import {paving} from './kyoto-north-ground.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';
import {bollards,textureFloor} from './kyoto-museum-paving.mjs';
import {basin,benches,courtTrees,museumFloor,southWallZ,westGateX,wingFront} from './kyoto-museum-access.mjs';

const strolls=[379631484,379631488,457378519,576731591,576731594,1456671942,1456671943,1456671944];
const seat='#705341',bronze='#4a5757';
export const stones=[[-61.1,-2483.84,3],[-70.3,-2490.7,1],[-78.7,-2491.64,2],
 [-49.45,-2511.2,1],[-45.75,-2511.2,1],[-42.05,-2511.2,1],[-38.35,-2511.2,1]];

export const shrubs=[
 [-84.08,-2529.38,1.28],[-87.77,-2529.87,.91],[-82.67,-2512.3,1.1],
 [-60.65,-2503.97,.93],[-63.38,-2501.2,1.41],[-67,-2501.4,1.23],
 [-36.3,-2506.97,1.17],[-39.11,-2503.63,1.14],[-47.28,-2498.93,1.22],
 [-25.18,-2579.61,1.24],[-31.25,-2579.38,1.2],[-21.96,-2574.73,1.09],
 [-4.1,-2518.66,1.37],[-.72,-2517.94,1.43],[1.47,-2515.93,1.14],
 [4.47,-2567.49,1.47],[8.53,-2567.81,1.23],[12.51,-2569.39,1.36],
 [-80.24,-2573.55,1.34],[-77.11,-2576.61,1.56]
];
export function museumGarden(ground){
 const gardens=courtTrees.map(([x,z,r],i)=>({x,z,r,kind:'tree',s:29097+i*1537}));
 for(const [x,z,r] of shrubs)gardens.push({x,z,r,kind:'shrub',s:7011+gardens.length*329});
 return buildNorthGardens({gardens,ground:(x,z)=>ground(x,z)+.13+terrainSkinDepth});
}

// Re-cut the gravel and turf on the 10 m DEM triangles. The regular
// service ways under the garden remain intact in the base city buffer.
export function museumPaving(root,source,ground,material){
 const base=paving(ground);
 for(let x=-104;x<22;x+=6)for(let z=-2590;z< -2470;z+=6){
  const right=Math.min(z> -2502?-30:22,x+6);
  if(right<=westGateX(z)||x>=right)continue;
  const l=Math.max(x,westGateX(z)),b=Math.min(z+6,southWallZ(l));
  const a=Math.max(z,wingFront(x));
  if(b<=a)continue;
  const hue=((z+2590)/6)%2?0x718e51:0x799553;
  base.paint([[l,a],[right,a],[right,b],[l,b]],.125,hue);
 }
 function lane(points,r,h=.155,tint=0xd2c8b6){
  const edges=points.map(([x,z],i)=>{
   const [a,b]=points[i-1]??points[i],[u,v]=points[i+1]??points[i];
   const d=r/Math.hypot(u-a,v-b),dx=(v-b)*d,dz=(a-u)*d;
   return [[x+dx,z+dz],[x-dx,z-dz]];
  });
  for(let i=1;i<edges.length;i++){
   const [a,b]=edges[i-1],[c,d]=edges[i];
   base.paint([a,b,d,c],h,tint);
  }
 }
 function way(id){return source.paths.find(p=>p.id==='way/'+id).points.map(([x,,z])=>[x,z]);}
 for(const id of strolls){
  const route=way(id),ring=id===379631488;
  lane(route,ring?2.04:1.49,.14,0x9b978a);
  lane(route,ring?1.95:1.39,ring?.162:.15,ring?0xcfc6b2:0xc9bda5);
 }
 lane([[-93,-2548.56],[18.765,-2542.582]],2.65,.169,0xc9c1b3);
 lane([[-43.22,-2458.79],[-43.22,-2469.5]],1.8,.146,0xc3beb0);
 lane([[-36.89,-2458.79],[-36.89,-2471.99]],5.54,.15,0xbcb8b2);
 lane([[-39.8,-2470.5],way(1456671944)[0]],2.47,.159);
 lane([[-86,-2585.1],[-25,-2582.1],[-2.2,-2581]],4.46,.15,0xb5b5ad);
 lane([[-11.75,-2584.09],[-12.09,-2543.55],[-14.13,-2501.13]],2.71,.164);
 lane([[12.91,-2579.63],[9.28,-2505.09]],7.63,.152,0xccbfaf);
 lane([[-30.06,-2511.223],[-12.91,-2514.17]],1.48,.157);
 const mesh=base.mesh(material,'Kyoto · sculpture garden');
 textureFloor(mesh.geometry);
 mesh.castShadow=mesh.receiveShadow=false;mesh.matrixAutoUpdate=false;
 root.add(mesh);
 return mesh;
}

// The west garden holds stone pagodas. Place each on its own plinth
// off the catalogued path, with the cap stones receding by tier.
// https://www.kyohaku.go.jp/jp/exhibitions/outdoor/
export function sculptureGarden(p,ground){
 for(const [x,z] of bollards){
  const y=museumFloor(x,z,ground);
  p.beam([x,y-.03,z],[x,y+.57,z],.104,'#334447',6);
  for(let i=0;i<6;i++){
   const face=(i,h)=>[x+.093*Math.cos(i*Math.PI/3),y+h,z+.093*Math.sin(i*Math.PI/3)];
   p.quad(face(i+1,.57),face(i,.57),face(i,.75),face(i+1,.75),'#ffefca','lamp');
  }
  p.beam([x,y+.75,z],[x,y+.81,z],.11,'#273337',6,true);
 }
 for(const [x,z] of benches){
  const y=museumFloor(x,z,ground),a=Math.atan2(basin.x-x,basin.z-z);
  for(const s of [-.88,.88])p.box(x+s*Math.cos(a),y+.175,z-s*Math.sin(a),.17,.51,.52,bronze,a);
  for(let i=-2;i<=2;i++)p.box(x+.113*i*Math.sin(a),y+.46,z+.113*i*Math.cos(a),2.46,.088,.095,seat,a);
 }
 for(const [x,z,n] of stones){
  const y=museumFloor(x,z,ground),rock='#928e7f',moss='#7f8167';
  p.box(x,y+.04,z,1.63,.36,1.63,'#aaa18f');
  p.box(x,y+.27,z,1.24,.17,1.24,rock);
  for(let j=0;j<n;j++){
   const d=.53-j*.049,h=y+.4+j*.71;
   p.box(x,h+.26,z,d*1.47,.55,d*1.47,'#abab94');
   p.box(x,h+.52,z,2.02*d,.124,2.02*d,rock);
   p.box(x,h+.62,z,2.48*d,.114,2.48*d,moss);
   p.box(x,h+.73,z,1.63*d,.121,1.63*d,rock);
   p.box(x,h+.28,z+d*.753,.18,.21,.074,'#57564b');
  }
  p.beam([x,y+.42+n*.71,z],[x,y+.78+n*.71,z],.14,moss,7,true);
  p.box(x,y+.42,z+1.04,.44,.24,.089,'#464840');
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

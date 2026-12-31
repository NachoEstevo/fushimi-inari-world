import * as THREE from 'three';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {pathLevel} from './kyoto-kiyomizu-access.mjs';

export function groves(plan,ground){
 let seed=22311;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const trees=[];
 function coversTrail(x,z,rad,low){
  for(const {start,end,r,length} of plan.strips){
   const dx=end[0]-start[0],dz=end[2]-start[2],u=x-start[0],v=z-start[2];
   const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(length*length)));
   const distance=(u-dx*t)**2+(v-dz*t)**2;
   if(distance<(rad*1.37+r+.28)**2&&low<start[1]+t*(end[1]-start[1])+2.55)return true;
  }
  return false;
 }
 for(let v=-3233;v< -2843;v+=9.2)for(let u=950;u<1232;u+=9.2){
  const x=u+random()*6.2,z=v+random()*6.2;
  if(z< -3188&&(x<1060||x>1162)||z> -3060&&x<983||z> -2986&&x<1035||z> -2912&&x<1076)continue;
  if(z> -2858&&x<1150||z> -2934&&x>1189)continue;
  if(z<=-3073&&x<1173&&(z>-3163||x<1027))continue;
  if(z<=-3050&&x>1092&&x<1152||z<=-3043&&x>1162&&x<1194&&z>=-3105)continue;
  if(z>-3052&&z< -3010&&x>1129&&x<1155||z>-2885&&x<1141)continue;
  if(z>-3104&&z< -3078&&x<1004||z< -3170&&x>1071&&x<1126)continue;
  if(pathLevel(x,z,plan)!==undefined)continue;
  const val=z> -3075&&z< -2980;
  const r=4.18+2.91*random(),h=ground(x,z);
  if(x>1113&&x<1131&&z> -2933&&z< -2877)continue;
  const canopy=Math.min(h+r*(1.13+.81*random()),val?Math.max(106.82,h+3.15):h+16.87);
  if(coversTrail(x,z,r,canopy-r*1.09))continue;
  trees.push([x,z,r,h,canopy,seed]);
 }
 // The slope is visible beneath the stage from Okuno-in. Keep one
 // clear line of sight to Koyasu across the gap between the maples.
 const planted=[
  [1144,-3061,4.69,6.66],[1140,-3054,3.86,5.71],[1135,-3054,2.12,2.06],
  [1159,-3058,3.73,5.73],[1162,-3064,4.28,6.08],[1152,-3078,3.6,6.41],
  [1146.59,-3071,3.59,5.41],[1152.6,-3084,2.25,2.4],[1160,-3074,2.73,3.88],
  [1140,-3097,4.72,6.51],[1143,-3102,4.82,7.38],[1143.87,-3093.97,2.68,4.87],
  [1162.74,-3043.6,4.92,6.51],[1156.12,-3045,3.51,3.81],[1156.82,-3034,3.16,5.14],
  [1157.72,-3028,3.91,7.63],[1150.95,-3026,2.63,3.68],[1152.68,-3046.73,1.78,2.01],
  [1127.22,-3053.45,1.51,1.56],[1116.78,-3054.06,3.02,4.06],[1104,-3056,3.42,6.41],
  [1094,-3058.36,2.46,4.15],[1102.33,-3046,2.02,2.56],[1112,-3044,2.04,2.42],
  [1063.67,-3058.35,3.94,5.87],[1073.36,-3062.98,5.69,6.85],
  [1070.48,-3070.23,2.36,4.39],[1081.28,-3067.45,5.48,6.01],
  [956,-3165,3.88,4.37],[973.8,-3167,5.33,6.55],[963.15,-3143.2,2.24,2.71],
  [966.88,-3138.74,2.23,1.72],[992.85,-3152.76,2.73,4.71],[983.12,-3156.14,4.72,6.97],
  [980.32,-3126.28,1.92,2.96],[972.41,-3118.75,4.47,6.85],[978.75,-3131.77,2.31,1.77],
  [984.3,-3116.82,2.58,4.02],[1001.86,-3104,3.5,4.32],[1012,-3097,2.42,3.14],
  [1131.8,-2984.73,3.33,4.53],[1133.27,-2988.75,3.22,4.04],[1128.82,-2972,2.48,4.41],
  [1119,-2996.02,2.93,5.74],[1115.46,-2967.39,2.58,3.56],[1138.88,-2916,3.67,4.58]
 ];
 for(const [x,z,r,l] of planted){
  const h=ground(x,z);
  trees.push([x,z,r,h,h+l,Math.floor(random()*5411),true]);
 }
 // A second spur rises across the gorge between Koyasu and the city.
 // Keep the crowns below the sight line to the pagoda and away from
 // the return path. The original seed stream above stays unchanged.
 for(let v=-2982;v< -2911;v+=10.8)for(let u=979;u<1033;u+=10.5){
  const x=u+4*random(),z=v+4*random();
  const h=ground(x,z),r=4.86+random()*2.34,canopy=h+r*(1.06+random()*.51);
  if(pathLevel(x,z,plan)!==undefined||coversTrail(x,z,r,canopy-r*1.13))continue;
  trees.push([x,z,r,h,canopy,seed]);
 }
 return trees;
}

export function treeCrowns(trees,ground,full){
 const gardens=trees.map(([x,z,r,h,y,s,garden])=>{
  const clusters=[[x,y,z,r,r*.823]];
  if(full&&(garden||s%11===0)){
   for(let i=0;i<(garden?2:1);i++){
    const t=s+i*2.094;
    clusters.push([x+Math.sin(t)*r*.41,y-r*.27,z+Math.cos(t)*r*.41,r*.619,r*.445]);
   }
  }
  return {x,z,s,clusters,kind:'verge'};
 });
 const grove=buildNorthGardens({gardens,ground});
 const mesh=grove.group.children[0];
 if(!mesh)return grove;
 mesh.name='Kyoto · Otowa maples';
 const {position,color}=mesh.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const h=position.getY(i),x=position.getX(i),z=position.getZ(i);
  const tone=Math.sin(x*.137+z*.189)+Math.cos(.048*x-.103*z);
  const shade=.75+.15*Math.sin(h*.42+x*.18);
  const amber=tone>1.36&&z> -3130;
  const k=color.getY(i);
  if(amber)color.setXYZ(i,k*1.463,k*(.335+.212*Math.cos(z*.128)),k*.075);
  else color.setXYZ(i,color.getX(i)*shade,k*(shade+.111),color.getZ(i)*(.84+.19*tone));
 }
 // Autumn colour is applied only when the season actually changes.
 // Cache the original colours on first use so returning to green is exact.
 let spring,autumn=false;
 grove.season=mode=>{
  if((mode==='autumn')===autumn)return;
  autumn=mode==='autumn';
  if(!spring)spring=color.array.slice();
  if(!autumn)color.array.set(spring);
  else for(let i=0;i<position.count;i++){
   const x=position.getX(i),z=position.getZ(i);
   const patch=Math.sin(.15*x-.071*z)+Math.cos(.124*z+.094*x);
   if(patch< -1.08)continue;
   const y=spring[3*i+1];
   color.setXYZ(i,y*(1.51+.37*patch),y*(.52-.23*patch),y*.116);
  }
  color.needsUpdate=true;
 };
 return grove;
}

export function trunks(p,trees,full){
 for(const [x,z,r,y,h,s,garden] of trees){
  const lean=.63*Math.cos(s);
  p.beam([x,y-.61,z],[x+lean,h-.71,z],r*.046,'#524233',4);
  if(!full||!garden&&s%11!==0)continue;
  for(let i=0;i<(garden?2:1);i++){
   const t=s+i*2.094;
   p.beam([x+lean*.45,y+(h-y)*.47,z],[x+Math.sin(t)*r*.41,h-r*.24,z+Math.cos(t)*r*.41],r*.031,'#604a34');
  }
 }
}

export function pool(p,source,id,level,material){
 const ring=source.water.find(t=>t.id==='way/'+id).points.slice(0,-1);
 const outline=ring.map(([x,,z])=>new THREE.Vector2(x,z));
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(ring.flatMap(([x,,z])=>[x,level,z]),3));
 geometry.setIndex(THREE.ShapeUtils.triangulateShape(outline,[]).flatMap(([a,b,c])=>[c,b,a]));
 geometry.computeVertexNormals();
 for(let j=0;j<ring.length;j++){
  const [x,,z]=ring[j],[u,,v]=ring[(j+1)%ring.length];
  p.quad([x,level-1.35,z],[u,level-1.35,v],[u,level+.138,v],[x,level+.138,z],'#928876','stone');
  p.beam([x,level+.091,z],[u,level+.091,v],.117,'#928976');
 }
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name=id===339184169?'Kyoto · Hōjō pond':'Kyoto · Otowa basin';
 mesh.matrixAutoUpdate=false;return mesh;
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

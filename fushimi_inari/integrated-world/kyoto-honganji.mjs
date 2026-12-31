import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {buildings,templePlan,walkSurface} from './kyoto-honganji-access.mjs';
import {templeUV} from './kyoto-honganji-prints.mjs';
import {templeMaterial,bakeLighting} from './kyoto-honganji-light.mjs';
import {goeiGate,amidaGate,perimeter} from './kyoto-honganji-gate.mjs';
import {hall,gallery} from './kyoto-honganji-halls.mjs';
import {pavilions,boards,signs,lamps as lanterns} from './kyoto-honganji-pavilions.mjs';
import {grounds} from './kyoto-honganji-grounds.mjs';
export {replacesTempleShell,templeLevel,templeRoute} from './kyoto-honganji-access.mjs';

// Surveyed plaza and rain-garden strips. Keep the axial view across the
// lotus fountain and all three entrances open. Tree positions inferred
// from the municipal plan and photograph at ohigashisan-hiroba.jp/map/.
const gardens=[
 [-1180.34,-2572,2.96],[-1180.56,-2607,3.81,1353],[-1180.52,-2636,3.46,1443],
 [-1180.78,-2687,3.25],[-1180.74,-2725,3.91,1620],[-1180.66,-2757,2.95,1709],
 [-1159.28,-2599,3.55],[-1158.39,-2621,3.91],[-1157.9,-2694,3.82],
 [-1160.21,-2730,3.68],[-1246.23,-2596.8,4.07],[-1232.61,-2698.44,4.32],
 [-1241.71,-2535.11,5.41],[-1275.56,-2715.84,5.74]
].map(([x,z,r,s],i)=>({x,z,r,s:s??1263+i*89,kind:'tree'}));

// Collision solids and rain shelters must be ready before deferred meshes.
function boundaries(ground,block,cover){
 for(const [key,w,d] of [['main',63.94,76],['amida',52.1,52.8],['gallery',20.5,23.6],
  ['bell',10.41,11.26],['oldBell',4.79,4.79],['water',6.48,3.59],['northWing',7.6,13.7],['southWing',7.6,13.7],
  ['northCourt',25.45,8.53],['passage',10.45,14.74]]){
  block(...buildings[key],w,d);
 }
 for(const s of [-1,1]){
  const [x,z]=buildings.gate;
  block(x,z+s*6.68,13.93,8.17);
  for(const d of [-1,1]){
   block(x+d*6.5,z+s*2.64,1.12,1.12);
   block(x+d*2.24,z+s*2.64,.9,.9);
   block(buildings.water[0]+4.48*s,buildings.water[1]+2.59*d,.48,.48);
  }
 }
 for(const [x,z,,w,,yaw] of signs){
  const d=Math.abs(Math.sin(yaw))>.5;
  block(x,z,d?.26:w+.17,d?w+.17:.26);
 }
 for(const z of lanterns)block(-1189.98,z,.53,1.84);
 for(const {x,z,r} of gardens)block(x,z,r*.81,r*.81);
 for(const [key,w,d,h] of [['gate',24.9,31.8,6.59],['south',10.92,11.32,4.2],['water',12.17,8.38,3.5]]){
  const [x,z]=buildings[key],y=walkSurface(x,z,ground);
  cover.push({id:'honganji-'+key,floor:y,roofY:y+h,points:[
   [x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]
  ]});
 }
}

export function drawHonganji(group,surface,paint,block,cover,source){
 const root=new THREE.Group(),{ground}=surface;
 const plan=templePlan(source);
 boundaries(ground,block,cover);
 group.add(root);
 let finish,grove,spray,lamps=0;
 const sections=[
  ['Hiroba and public court',-1220,-2637,92,138,113,p=>grounds(p,ground,plan)],
  ['Goei-dō-mon',-1208,-2656,15,26,156,p=>goeiGate(p,ground)],
  ['Goei-dō',-1294,-2655,34,39,170,p=>hall(p,ground,true)],
  ['Amida-dō',-1297,-2575,30,28,151,p=>hall(p,ground,false)],
  ['Temple wall and Amida gate',-1249,-2669,54,140,125,p=>{
   perimeter(p,ground);amidaGate(p,ground);gallery(p,ground);
  }],
  ['Bell and purification pavilion',-1204,-2645,42,110,107,p=>{
   pavilions(p,ground);boards(p,ground);
  }],
  ['Temple gardens',-1214,-2660,62,124,105]
 ].map(([name,x,z,w,d,r,draw])=>({name,x,z,w,d,r,draw}));
 let remaining=sections.length;
 function build(site){
  if(!site.draw){
   grove=buildNorthGardens({gardens,ground:(x,z)=>ground(x,z)+(x< -1210?.21:.067)});
   root.add(grove.group);
   return grove.group;
  }
  const civic=site===sections[0];
  if(!civic&&!finish){
   finish=templeMaterial();
   finish.setLight(lamps);
  }
  const p=railParts(civic?cityUV:templeUV);
  const animate=site.draw(p);
  const mesh=p.flush(root,civic?paint.material:finish.material,'Kyoto · '+site.name);
  if(civic)spray=animate(mesh.geometry);
  else bakeLighting(mesh.geometry);
  mesh.castShadow=mesh.receiveShadow=false;
  mesh.matrixAutoUpdate=false;
  return mesh;
 }
 return {
  get remaining(){return remaining;},
  setLight(value){lamps=value;finish?.setLight(value);},
  update(camera,time,options){
   if(!root.parent)return;
   const {x,z}=camera.position;
   // Only one geometry buffer upload per frame. Pick the closest building
   // first on teleport, and hold it for a margin at the culling boundary.
   let next,nearest=Infinity;
   remaining=0;
   for(const site of sections){
    const dx=Math.max(0,Math.abs(x-site.x)-site.w),dz=Math.max(0,Math.abs(z-site.z)-site.d);
    const dist=dx*dx+dz*dz;
    if(site.mesh){
     site.mesh.visible=dist<(site.r+(site.mesh.visible?12:0))**2;
    }else if(dist<site.r*site.r){
     remaining++;
     if(dist<nearest){nearest=dist;next=site;}
    }
   }
   if(next){next.mesh=build(next);remaining--;}
   spray?.(x,z,time,options);
  },
  dispose(){
   if(!root.parent)return;
   remaining=0;spray=null;
   grove?.dispose();
   root.removeFromParent();root.traverse(o=>o.geometry?.dispose());root.clear();
   finish?.dispose();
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

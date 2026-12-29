import * as THREE from 'three';
import {hillsideLeaves} from './forest-hillsides.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {buildSuehiroLandings,suehiroPoint} from './suehiro-terraces.mjs';
import {suehiroGates,suehiroInscriptions} from './suehiro-gates.mjs';
import {suehiroFrogs} from './suehiro-frogs.mjs';
import {suehiroCourt} from './suehiro-court.mjs';

const name='Suehiro Ōkami · stone terraces and guardian frogs';

function planting(group,network,panels,floor){
 const heights=network.suehiroSite.levels;
 const shrubs=[
  [-.975,1.121,.724],[1.742,1.024,.534],[-3.401,1.358,.588],[-5.89,1.081,.793],
  [-8.021,3.87,1.201],[-2.711,3.61,1.103],[-1.475,4.288,.976],[1.367,5.014,.881],
  [4.089,3.526,.562],[5.718,4.039,.793],[9.122,3.91,1.782],
  [-6.844,8.067,.93],[-5.44,9.244,.816],[1.572,7.604,.596],[3.414,9.143,1.111],
  [-8.101,12.346,1.691],[-5.981,12.207,1.332],[-1.453,12.306,.941],[1.409,12.129,.825],
  [3.645,11.62,.867],[-7.794,16.836,2.993],[-4.364,16.683,2.764],[-2.481,17.706,3.472]
 ].map(([u,v,h])=>{
  const [x,,z]=suehiroPoint(u,0,v);
  return [x,z,h];
 });
 const seat=(x,z)=>{
  const v=(x-263.337-z-250.202)*Math.SQRT1_2;
  if(v<1.88||v>14.34)return floor(x,z);
  return heights[v<6.43?1:v<10.69?2:3]-.066;
 };
 return hillsideLeaves(group,panels.face,seat,(x,z)=>network.sample(x,z),shrubs,'Suehiro Ōkami · evergreen beds');
}

// The approach behind Yashimaga-ike climbs among individual otsuka.
// It is separate from the summit. Preserve the existing rest shelter.
// https://www.digistyle-kyoto.com/magazine/32796
// https://kyoto-zoo.com/suehirookami.html
// https://www.pakutaso.com/20241245358post-53300.html
export function buildSuehiroSanctuary(root,network,materials,colliders,targets,
 createCanvas=typeof document==='undefined'?null:()=>document.createElement('canvas')){
 const site=network.suehiroSite;
 if(!site)return null;
 const existing=root.getObjectByName(name);
 if(existing)return existing.userData;
 const group=new THREE.Group();
 group.name=name;
 const panels=precinctPanels(),labels=[],pending=site.rails.map(args=>({type:'box',args}));
 const floor=network.renderedFloor??network.terrainHeight;
 const draw={face:panels.face,box:panels.box,
  ground(u,v){
   const [x,,z]=suehiroPoint(u,0,v);
   return Math.max(floor(x,z)+.046,(network.sample(x,z)?.height??-Infinity)-.035);
  },
  letter:(key,points)=>labels.push([key,points]),
  barrier(u,v,r,y,h){
   const [x,,z]=suehiroPoint(u,0,v);
   pending.push({type:'cylinder',args:[x,z,r,y-.253,y+h,'suehiro_court']});
  },
  barrierBox(u,v,width,r,y,top){
   const [x,,z]=suehiroPoint(u,0,v);
   pending.push({type:'box',args:[x,z,width/2,r,-Math.PI/4,y,top,'suehiro_court']});
  }
 };
 suehiroCourt(draw,site);
 suehiroGates(draw);
 const frog=suehiroFrogs(draw);
 let triangles=panels.finish(group,materials,'Suehiro Ōkami · stairs, gates, stone markers and basin');
 // The existing grey granite tile gives the carvings their fine grain.
 // Balance its mid-grey albedo against the vertex palette of each part.
 if(materials.entryStoneMat?.map){
  const mat=group.children[0].material;
  mat.map=materials.entryStoneMat.map;
  mat.color.setRGB(2.762,2.769,2.798);
 }
 const signs=suehiroInscriptions(labels,createCanvas);
 if(signs){group.add(signs);triangles+=labels.length*2;}
 // Convert local u/v into the same world frame as the tread vertices
 // once, before static batching. The inscription fronts face downhill.
 const t=Math.SQRT1_2,origin=suehiroPoint(0,0,0);
 const matrix=new THREE.Matrix4().set(t,0,t,origin[0],0,1,0,0,t,0,-t,origin[2],0,0,0,1);
 for(const mesh of group.children){
  mesh.geometry.applyMatrix4(matrix);
  mesh.geometry.computeVertexNormals();
 }
 const slabs=buildSuehiroLandings(group,site,materials.precinctPaving??materials.entryStoneMat);
 const beds=planting(group,network,panels,floor);
 triangles+=slabs.geometry.attributes.position.count/3+beds.triangles;
 if(targets){
  const marker=new THREE.Group();
  marker.name='Suehiro Ōkami · 福かえる';
  marker.position.set(...suehiroPoint(...frog));
  marker.userData.interactable={language:'en',title:marker.name,proximity:true,reach:2.37,cooldownMs:1200,
   prompt:'Read the frog offering box',
   directAction:()=>'福かえる · “Good fortune returns.” Kaeru sounds like both “frog” and “return.” The little pottery frog takes coins through its mouth.'};
  group.add(marker);targets.push(marker);
 }
 group.userData={terraces:3,levels:site.levels,triangles,opaqueMeshes:signs?3:2,colliders:pending.length,shrubs:beds.plants.length,
  source:'OSM ways 1273582794–97, 1273586488–98 and 1273586502–05. Stair rise and individual stone positions inferred.'};
 root.add(group);colliders.push(...pending);
 return group.userData;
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

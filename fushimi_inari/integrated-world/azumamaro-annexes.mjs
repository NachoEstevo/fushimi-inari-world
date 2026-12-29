import * as THREE from 'three';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {gardenFooting,laneHouses} from './azumamaro-lane.mjs';
import {shrineFinish} from './azumamaro-finishes.mjs';
import {skylineHouses} from './azumamaro-skyline.mjs';
import {kadaMarker,prayerBoundary} from './azumamaro-ema.mjs';
import {sideShrine,shrineScreen,rearSanctuary} from './azumamaro-shrines.mjs';

// OSM supplies two centres inside one polygon. Its name order is reversed
// relative to the paired photographs, which show Kada-sha on the left.
function smallShrines(features,surfaces,colliders,append){
 const pair=features.buildings?.find(b=>b.id==='way/305214840');
 const nodes=['node/3494101769','node/3494101790'].map(id=>features.pois?.find(n=>n.id===id));
 if(pair?.points?.length!==7||nodes.some(n=>!n?.point))return;
 const [x,,z]=pair.points[0],[u,,v]=pair.points[2];
 if(Math.hypot(x-21.492,z-40.019,u-19.522,v-36.368)>.021)return;
 const [[a,,b],[p,,q]]=nodes.map(n=>n.point);
 if(Math.hypot(a-20.398,b-38.75,p-20.288,q-37.003)>.021)return;
 const floor=surfaces.height(p,q)+.021;
 if(!Number.isFinite(floor))return;
 append(sideShrine(nodes[1],true,floor),'荷田社 · copper roof and offering steps');
 append(sideShrine(nodes[0],false,floor),'春葉殿 · gable and stone lanterns');
 append(shrineScreen(pair.points,floor),'Screen behind the two wayside shrines',pair.id);
 colliders.push({type:'box',args:[20.232,37.147,1.113,.973,0,floor-.27,floor+2.44,'azumamaro_kadasha']});
 colliders.push({type:'box',args:[20.427,39.05,1.101,.972,0,floor-.27,floor+2.61,'azumamaro_shunyoden']});
}

function sanctuary(features,surfaces,colliders,append){
 const b=features.buildings?.find(b=>b.id==='way/952687113');
 if(b?.tags?.building!=='shrine'||b.points?.length!==5)return;
 const [a,p,q,k]=b.points;
 if(Math.hypot(a[0]-16.703,a[2]-45.93,q[0]-12.115,q[2]-50.628)>.021)return;
 const floor=surfaces.height((a[0]+k[0])/2,(a[2]+k[2])/2)+.051;
 if(!Number.isFinite(floor))return;
 append(rearSanctuary(b.points,floor),'Azumamaro rear sanctuary and copper finials',b.id);
 colliders.push({type:'box',args:[(a[0]+q[0])/2,(a[2]+q[2])/2,
  Math.hypot(k[0]-a[0],k[2]-a[2])/2,Math.hypot(p[0]-a[0],p[2]-a[2])/2,
  Math.atan2(k[2]-a[2],a[0]-k[0]),floor-.76,floor+4.8,'azumamaro_rear_sanctuary']});
}

export function buildAzumamaroAnnexes(root,features,surfaces,materials,colliders){
 const name='Azumamaro courtyard and south service lane';
 const existing=root.getObjectByName(name);
 if(existing)return existing.userData;
 const group=new THREE.Group(),initial=colliders.length;
 const report={builtIds:[],meshes:0,triangles:0,collidersAdded:0};
 let laneFinish;
 function append(geometry,label,id=null,lane=false){
  if(!geometry)return;
  if(lane)laneFinish??=new THREE.MeshStandardMaterial({map:merchantPrintTexture(root),vertexColors:true,roughness:.91,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geometry,lane?laneFinish:shrineFinish(root));
  mesh.name=label;mesh.castShadow=mesh.receiveShadow=true;
  if(id){mesh.userData.sourceFeature=id;report.builtIds.push(id);}
  group.add(mesh);report.meshes++;report.triangles+=geometry.attributes.position.count/3;
 }
 if(root.getObjectByName('Azumamaro roofed timber gate and plaster boundary')){
  append(prayerBoundary(features,surfaces,colliders),'Kada gate return, prayer tablets and cranes','way/305214597');
  append(kadaMarker(features,surfaces,colliders),'Kada residence marker HU123');
 }
 smallShrines(features,surfaces,colliders,append);
 sanctuary(features,surfaces,colliders,append);
 const street=(geometry,label,id)=>append(geometry,label,id,true);
 laneHouses(features,surfaces,colliders,street);
 skylineHouses(features,surfaces,street);
 append(gardenFooting(features,surfaces,colliders),'Matsu-no-shitaya retaining course');
 report.collidersAdded=colliders.length-initial;
 if(report.meshes){group.name=name;group.userData=report;root.add(group);}
 return report;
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

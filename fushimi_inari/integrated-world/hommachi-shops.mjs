import * as THREE from 'three';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {counterGlass} from './hommachi-glass.mjs';
import {shopCourts} from './hommachi-yards.mjs';
import {northTrace,hommachiVerge} from './hommachi-verge.mjs';
import {hommachiStores} from './hommachi-counters.mjs';
import {surveyHommachiLot,houseFrame,hommachiRow} from './hommachi-shell.mjs';

// First and opposite corners, count, street edge, envelope, finish, wall.
// PLATEAU Kyoto 2025, mesh 52353661. Heights without a close match are
// street estimates. Corrections to a conflicting OSM eave affect only
// the two surveyed front corners, never the road or the source features.
const lots={
 305218192:[-172.204,-127.984,-161.148,-133.16,4,2,8.73,'textile','#d6d3cf'],
 305218197:[-161.065,-140.118,-179.1,-133.405,6,0,8.2,'rental','#e4dfd7'],
 305218191:[-175.579,-140.697,-161.932,-145.817,4,2,4.97,'futaba','#c3a282'],
 768795453:[-150.447,-144.615,-140.649,-150.994,4,0,10.51,'flats','#857469'],
 305218186:[-161.54,-155.001,-200.903,-153.265,14,0,6.32,'shed','#dedbd4'],
 768795456:[-154.789,-152.118,-147.473,-156.638,4,0,5.82,'laundry','#d7cdc0',-153.91],
 768795459:[-154.789,-157.027,-148.458,-160.434,4,0,5.85,'stripe','#efecdd',-153.89],
 305218185:[-187.685,-161.881,-177.942,-156.281,12,1,6.37,'mail','#dbd8cc'],
 768795452:[-154.734,-161.024,-135.888,-164.975,4,0,6.69,'roller','#e1ddd4',-154.02],
 829085466:[-162.47,-170.13,-173.299,-166.033,8,0,5.84,'ochre','#e2d9bb'],
 829085468:[-168.217,-175.996,-162.288,-170.797,4,1,5.29,'cedar','#d1c9b7'],
 829085428:[-150.173,-180.527,-150.228,-173.324,8,7,9.83,'sugita','#c69d8d'],
 829085427:[-150.119,-197.102,-126.154,-183.21,12,11,10.21,'balcony','#b4aea9'],
 829085491:[-175.99,-192.093,-162.16,-187.618,4,1,7.58,'garage','#a99d90'],
 776488804:[-160.691,-205.217,-174.63,-199.763,4,3,4.01,'spice','#f1eade',-161.13],
 776487513:[-174.11,-211.975,-159.469,-205.83,4,1,5.67,'imoya','#95755b',-160.95],
 829085460:[-153.603,-216.004,-133.844,-208.602,4,3,9.87,'peach','#cd9e79'],
 626177629:[-174.156,-220.312,-161.813,-212.03,4,1,8.22,'tea','#ddc4a0'],
 829085463:[-154.826,-217.407,-143.14,-222.427,4,0,5.58,'tailor','#d3bea9',-153.83],
 829085464:[-167.168,-224.108,-169.631,-227.582,8,6,6.93,'garden','#e4dfdb'],
 829085462:[-153.229,-229.585,-140.202,-223.095,4,3,9.63,'lattice','#e3c0a4'],
 776268663:[-186.207,-238.368,-161.421,-228.617,4,2,9.81,'bank','#dedbd0'],
 223970411:[-132.202,-252.495,-124.548,-233.37,6,4,9.57,'white','#e6e6dd'],
 829085510:[-185.039,-253.808,-164.669,-242.699,4,1,9.44,'bay','#e1d2bb'],
 829085511:[-153.229,-256.013,-136.882,-262.336,4,0,7.57,'works','#d3d0c6']
};

// Two gaps in the OSM snapshot do have a LoD0 roof in PLATEAU 2025.
// Cut the first paired roof at its slot, set the shared rear aside and
// trim its southern limit to the neighbouring OSM parcel. Do not extend
// either volume across newer surveyed footprints.
const infills=[
 ['9114e953-24ea-4f97-b1e2-2182b8b3c43c',829085468,829085491,5.65,[
  ['porcelain','#ceb8a5',[[-161.18,-180.18],[-161.153,-176.488],[-176.453,-176.445],[-176.456,-180.08]]],
  ['darkTimber','#6b4e3b',[[-161.22,-185.46],[-161.21,-180.38],[-176.61,-180.41],[-176.62,-185.49]]]
 ]],
 ['e94d4766-4efe-4946-adc9-bedf7932d2ef',829085427,829085460,6.5,[
  ['serviceBay','#d0b9a8',[[-154.07,-204.71],[-154.02,-208.48],[-140.85,-208.26],[-140.91,-204.48]]]
 ]]
];

function fillGaps(buildings,ids,trace,ground){
 const result=[];
 for(const [source,near,far,h,parts]of infills){
  if(!ids.includes('way/'+near)||!ids.includes('way/'+far))continue;
  for(const [kind,tint,ring]of parts){
   const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);
   const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);
   if(buildings.some(({points:p})=>p?.some(q=>q[0]>a)&&p.some(q=>q[0]<b)&&
       p.some(q=>q[2]>c)&&p.some(q=>q[2]<d)))continue;
   const lot=houseFrame('bldg_'+source+'_'+kind,ring,0,h,kind,tint,trace,ground);
   if(lot)result.push(lot);
  }
 }
 return result;
}

export function buildHommachiShops(root,features,surfaces,street,parking,colliders=[]){
 const label='Hommachi · north to the tea house',existing=root.getObjectByName(label);
 if(existing)return existing.userData;
 const missing={built:false,builtIds:[]};
 const trace=northTrace(features,surfaces);
 if(!trace||!street?.group||!surfaces.terrainHeight)return missing;
 const atlas=merchantPrintTexture(root);
 const source=street.group.children.find(m=>m.material?.map===atlas)?.material;
 if(!source)return missing;
 const used=new Set(street.builtIds);
 for(const group of root.children)for(const id of group.userData.builtIds??[])used.add(id);
 const records=[];
 for(const b of features.buildings){
  if(used.has(b.id))continue;
  const lot=surveyHommachiLot(b,lots[b.id.slice(4)],trace,surfaces.terrainHeight);
  if(!lot)continue;
  used.add(b.id);records.push(lot);
 }
 if(!records.length)return missing;
 // Cloth undersides, ceramic rims and open side returns are visible
 // from both directions. Keep the other districts on their original side.
 const material=source.clone();material.side=THREE.DoubleSide;
 const group=new THREE.Group(),pending=[],builtIds=records.map(s=>s.id);
 group.name=label;
 const extra=fillGaps(features.buildings,builtIds,trace,surfaces.terrainHeight);
 records.push(...extra);
 const glass=counterGlass(),{courts,machines}=shopCourts(trace,pending,builtIds);
 for(const [a,b]of [[-184,-120],[-266,-184]]){
  const row=records.filter(s=>s.mid[1]>=a&&s.mid[1]<b);
  if(!row.length)continue;
  hommachiRow(group,label+' '+a,material,row,trace,pending,(d,lot)=>hommachiStores(d,lot,glass),a===-184?courts:null);
 }
 glass.attach(group);
 hommachiVerge(group,trace,parking,surfaces,pending,builtIds);
 let triangles=0;
 for(const {geometry:g}of group.children)triangles+=(g.index??g.attributes.position).count/3;
 group.userData={built:true,builtIds,triangles,machines,extra:extra.map(q=>q.id),drawBatches:group.children.length,collidersAdded:pending.length,
  provenance:'OSM surveyed footprints and street. Selected PLATEAU 2025 measurements. Estimated bays, heights, front setbacks, geometry, signs and stock. See docs/hommachi-north.md.'};
 const tea=records.find(s=>s.kind==='tea');
 if(tea)group.userData.teaShop={mid:tea.mid,normal:tea.normal,floor:tea.floor};
 colliders.push(...pending);root.add(group);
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

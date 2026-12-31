import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {stationBounds} from './kyoto-nijo-stations-access.mjs';
import {stationFinish,stationLight,stopUV} from './kyoto-nijo-stations-art.mjs';
import {eastShops,westShops,forecourt} from './kyoto-nijo-plaza.mjs';
import {dome,passage,platform} from './kyoto-nijo-dome.mjs';
import {hankyu,koban,randen,randenOffice} from './kyoto-nijo-omiya.mjs';
import {sagano,tramCar,tramArrival} from './kyoto-nijo-services.mjs';

const jr=[
 ['Nijō dome',-2823,-4886,16,31,175,dome,58],
 ['Nijō passage',-2823,-4898,17,48,157,passage,26],
 ['Sagano platforms',-2823,-4910,11,111,135,platform,27],
 ['Nijō east forecourt',-2796,-4881,53,30,74,forecourt,33],
 ['VIERRA court',-2786,-4924,25,16,161,eastShops,29],
 ['BiVi Nijō',-2870,-4800,31,50,168,westShops,25],
 ['Sagano service',-2823,-4886,19,45,87,sagano]
];
const tram=[
 ['Shijō-Ōmiya',-2211,-4024,29,24,149,randenOffice,29],
 ['Randen terminus',-2204,-4022,17,16,88,randen,21],
 ['Hankyu Ōmiya',-2141,-4092,17,16,151,hankyu,18],
 ['Ōmiya Kōban',-2197,-4082,5,7,101,koban,19],
 ['Randen car',-2204,-4022,17,16,87,tramCar]
];

function station(group,{ground},paint,block,cover,source,omiya){
 const root=new THREE.Group(),grade=(x,z)=>ground(x,z)+.09;
 stationBounds(block,cover,ground,omiya);group.add(root);
 const rows=omiya?tram:jr;
 const sites=rows.map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let animate,service,finish,lamps=0;
 function build({name,draw},full){
  if(draw===sagano){
   service=new THREE.Group();root.add(service);
   animate=sagano(service,source,paint.material,ground);
   return service;
  }
  if(!finish){finish=stationFinish(omiya);finish.setLight(lamps);}
  const p=railParts(stopUV),car=draw===tramCar;
  if(car)draw(p,true);else draw(p,grade,full,source);
  const mesh=p.flush(root,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  stationLight(mesh.geometry,car?()=>0:ground);
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  if(car){service=mesh;animate=tramArrival(mesh,source,grade);}
  return mesh;
 }
 const stages=siteStages(root,sites,build,value=>{lamps=value;finish?.setLight(value);},()=>finish?.dispose());
 const update=stages.update;
 stages.update=(camera,time,options)=>{
  update(camera);
  if(service?.visible&&root.parent)animate(camera,time,options);
 };
 return stages;
}
export const drawNijoStation=(group,surface,paint,block,cover,source)=>station(group,surface,paint,block,cover,source,false);
export const drawOmiya=(group,surface,paint,block,cover,source)=>station(group,surface,paint,block,cover,source,true);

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

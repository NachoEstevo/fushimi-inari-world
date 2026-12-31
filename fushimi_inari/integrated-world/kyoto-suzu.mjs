import * as THREE from 'three';
import {installSuzu} from './prayer-bells.mjs';

// Centre of the hanging bracket, lower end of the tassel, and the
// direction of the visitor. All elevations are absolute, in metres.
const altars={
 kanjaden:['Kanja-den',-511.4,42.776,-4060.347,41.17,Math.PI],
 otabisho:['Yasaka Otabisho',-482.95,42.647,-4061.224,41.04,Math.PI],
 tenjin_bell:['Nishiki Tenmangū',-487.423,43.94,-4216.603,42.01,-Math.PI/2]
};

export function bellSite(id){
 const [,x,,z]=altars[id];
 return [id,x,x,z,z,27,39];
}

function createBell(group,targets,bell,[title,x,y,z,base,angle]){
 const anchor=new THREE.Group();
 anchor.name=title+' · prayer cord';
 anchor.position.set(x,y,z);anchor.rotation.y=angle;
 anchor.scale.y=(y-base)/2.734;
 anchor.userData.interactable={title,onTrigger:bell,
  focus:{x,y:base+.43,z,nx:Math.sin(angle),nz:Math.cos(angle),halfWidth:.22,halfHeight:.64}};
 const cord=installSuzu(anchor);
 group.add(anchor);
 targets?.push(anchor);
 return {
  update(camera){
   const d=(camera.position.x-x)**2+(camera.position.z-z)**2;
   anchor.visible=d<41*41;
   if(anchor.visible)cord.run(camera);
  },
  dispose(){
   const i=targets?.indexOf(anchor)??-1;
   if(i>=0)targets.splice(i,1);
   anchor.children[0].material.dispose();
  }
 };
}
export function streetBell(id,group,{assembly,bell}){
 const site=altars[id];
 if(site)return createBell(group,assembly.legacy?.interactables,bell,site);
}

export function yasakaBells(group,{assembly,bell},plot,level,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const cords=[-4.074,0,4.074].map(u=>{
  const x=plot.x+c*u+s*12.207,z=plot.z-1.223+c*12.207-s*u;
  return createBell(group,assembly.legacy?.interactables,bell,['Yasaka Shrine',x,level+5.028,z,level+1.14,yaw]);
 });
 return {
  update(camera){for(const cord of cords)cord.update(camera);},
  dispose(){for(const cord of cords)cord.dispose();}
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

import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {forestFloor} from './forest-floor.mjs';

const centers={
 chaya_s:{x:803.18,z:-207.13,half:1.11,wall:804.02,level:164.35},
 chaya_n:{x:811.27,z:-243.50,half:1.22,wall:812.20,level:171.70}
};

// The original tea houses left floats from the earlier 5.4 m boxes: a
// solid bench through the cold case, unsupported lamps and a printed plane.
// Retain the actual interactive mesh and both matching obstacles. Seat
// height and legs follow the final terrain at the four support points.
export function fitTeaHouseProps(root,legacy,ground,terrainPositions,colliders,{withoutSeat}={}){
 const sample=forestFloor(terrainPositions,ground);
 const floor=(x,z)=>sample(x,z)??ground(x,z);
 const group=new THREE.Group();group.name='Tea-house platforms and paper-lamp fittings';
 const parts=staticParts(group),emitters=[],seats=[];
 const maps=legacy.materials.architecturalSurfaceLibrary?.getMaps('timber');
 const wood=new THREE.MeshStandardMaterial({color:maps?'#c9af96':'#66513b',roughness:.92,...maps,bumpScale:.002});
 const black=legacy.materials.blackNemakiMat;
 const pad=new THREE.MeshStandardMaterial({color:'#bb353b',roughness:1});
 for(const owner of root.children){
   const id=owner.userData.zone,house=centers[id];
   if(!house||!owner.isGroup)continue;
   const {x,z,half,wall,level}=house;
   const seat=owner.children.find(o=>o.geometry?.parameters?.width===1.25&&o.userData.interactable);
   if(!seat)continue;
   const collider=colliders.find(c=>c.type==='box'&&c.args.at(-1)==='chaya_bench'&&Math.hypot(c.args[0]-x,c.args[1]-z)<1);
   if(!collider)continue;
   owner.updateWorldMatrix(true,false);
   // Beside the drink machine this seat only faced the shop wall.
   const seated=id!==withoutSeat;
   if(!seated){
     seat.removeFromParent();colliders.splice(colliders.indexOf(collider),1);
     const at=legacy.interactables?.indexOf(seat)??-1;if(at>=0)legacy.interactables.splice(at,1);
   }
   const corners=[];
   for(const side of [-1,1])for(const end of [-1,1]){
     const u=x+side*.24,v=z+end*(half-.16);
     corners.push([u,floor(u,v)-.048,v]);
   }
   const y=Math.max(...corners.map(p=>p[1]))+.41;
   if(seated){
   // Keep the seats on the private side of the existing public stairs.
   seat.scale.set(.65/1.25,.042/.48,(half*2-.065)/3.8);
   seat.material=pad;
   seat.position.copy(owner.worldToLocal(new THREE.Vector3(x,y-.021,z)));
   seat.userData.teaBench=id;
   seats.push({id,x,y,z,half});
   collider.args=[x,z,.35,half,0,Math.min(...corners.map(p=>p[1])),y,'chaya_bench'];
   parts.box(.70,.07,half*2,x,y-.077,z,wood);
   for(const [u,base,v]of corners){
     parts.box(.084,y-.112-base,.085,u,(base+y-.112)/2,v,wood);
     parts.box(.095,.068,.095,u,base+.057,v,black);
   }
   for(const side of [-1,1]){
     parts.box(.043,.075,(half-.16)*2,x+side*.24,y-.172,z,wood);
     parts.box(.47,.056,.05,x,y-.218,z+side*(half-.16),wood);
   }
   }
   let count=0;
   for(const child of [...owner.children]){
     if(child.geometry?.isPlaneGeometry||child.geometry?.type==='PlaneGeometry'){
       child.removeFromParent();continue;
     }
     if(child.material!==legacy.materials.lanternGlowMat)continue;
     const pz=z+(count++===0?-1.58:1.58);
     const px=id==='chaya_s'?wall-.69:812.26+(pz+243.50)*-.18-.69;
     const py=level+2.34;
     const profile=[[-.227,.105],[-.195,.137],[-.13,.154],[0,.16],[.13,.154],[.195,.137],[.227,.105]];
     child.geometry=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),14);
     child.position.copy(owner.worldToLocal(new THREE.Vector3(px,py,pz)));
     for(const sign of [-1,1])parts.beam([px,py+sign*.219,pz],[px,py+sign*.258,pz],.112,black,.112,12);
     parts.beam([px,py+.25,pz],[px,level+2.76,pz],.012,black,.012,5);
     for(let k=-4;k<=4;k++){
       const dy=k*.043,r=.162-.027*(dy/.208)**2;
       const ring=new THREE.CylinderGeometry(r,r,.006,14,1,true).translate(px,py+dy,pz);
       parts.put(ring,wood);
     }
     emitters.push([px-.12,py-.22,pz]);
   }
 }
 if(!seats.length&&!emitters.length){pad.dispose();wood.dispose();return {seats,emitters};}
 const stats=parts.flush();root.add(group);return {seats,emitters,stats};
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

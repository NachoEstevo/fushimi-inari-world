import * as THREE from 'three';
import {mountainDisplay} from './mountain-stall-finishes.mjs';
import {arakiHouse,arakiOffice,arakiReception,backgroundWing,roadsideCase,southernShelter} from './araki-houses.mjs';
import {arakiMainHall,kaguraden} from './araki-pavilions.mjs';
import {courtGate,directionBoard,entranceMarker,forecourtMonuments,fudoShelter,kuchiire,waterBasin} from './araki-offerings.mjs';
import {hillsideHome} from './osanba-houses.mjs';

// In the order of arrival from 林亭. Local z is positive toward the
// visitor. The east side counter therefore faces the opposite way.
export const arakiEntries=[
 [626313823,'arakiHouse',12,2,1,298.768,-281.505],
 [1273580456,'arakiReception',4,2,1,297.820,-285.590],
 [1273579851,'roadsideCase',4,0,1,295.265,-279.857],
 [626313807,'fudoShelter',4,0,3,287.776,-277.297],
 [626313809,'kuchiire',4,3,2,287.986,-270.328],
 [626313805,'rest',4,1,0,293.313,-270.506],
 [626313826,'kaguraden',4,0,3,304.379,-272.321],
 [626313828,'arakiMainHall',8,0,7,312.698,-263.927],
 [626313820,'arakiOffice',26,1,0,314.413,-276.351],
 [626313811,'southernShelter',4,2,1,289.564,-254.643],
 [626313813,'southernShelter',4,1,0,289.874,-258.484],
 [626313815,'southernShelter',4,2,1,283.780,-261.456],
 [626342306,'backgroundWing',8,5,4,347.327,-275.616],
 [626342310,'backgroundWing',4,1,0,317.998,-240.907],
 [626342311,'backgroundWing',4,2,1,305.638,-237.233],
];

export function arakiBuilding(d,p){
 const builders={arakiHouse,arakiReception,roadsideCase,fudoShelter,kuchiire,
  rest:hillsideHome,kaguraden,arakiMainHall,arakiOffice,southernShelter,backgroundWing};
 builders[p.kind](d,p);
}

function reading(group,targets,x,y,z,title,prompt,text){
 const o=new THREE.Group();
 o.name=title;o.position.set(x,y,z);
 o.userData.interactable={language:'en',title,proximity:true,reach:2.69,cooldownMs:1200,
  prompt,directAction:()=>text};
 group.add(o);targets.push(o);
}

// The official shrine map places the outer gates, reception, water
// basin and stage in that order. The measured footway remains unaltered.
export function arakiApproach(features,surfaces,ids,parts,colliders,group,targets){
 if(!ids.includes('way/626313826')||!ids.includes('way/626313828'))return;
 const path=features.paths?.find(p=>p.id==='way/105449681');
 if(path?.points?.length!==2)return;
 const [[x,,z],[u,,v]]=path.points;
 if(Math.hypot(x-287.411,z+286.314,u-300.21,v+271.642)>.065)return;
 const length=Math.hypot(x-u,z-v),nx=(x-u)/length,nz=(z-v)/length;
 const point=(a,b)=>[x+a*nz-b*nx,z-a*nx-b*nz];
 const terrain=surfaces.renderedFloor??surfaces.terrainHeight;
 const yaw=Math.atan2(nx,nz);
 // The same shoulder hook is composed by the Mitsutsuji shop aprons.
 // Leave the mineral finish visible up to both edges of the court paths.
 const prior=surfaces.omitEarthShoulder;
 surfaces.omitEarthShoulder=(s,side)=>s.id===path.id||s.id==='way/342404373'||Boolean(prior?.(s,side));
 const barrier=([a,b],w,r,y,angle=yaw)=>colliders.push({type:'box',args:[a,b,w,r,angle,y-.703,y+2.488,'osanba_araki']});
 function place(pos,y,draw,angle=yaw){
  if(![...pos,y].every(Number.isFinite))return;
  const d=mountainDisplay(pos,[Math.sin(angle),Math.cos(angle)],y);
  draw(d);parts.push(d.finish());
 }
 for(const [a,height,painted]of [[8.951,4.186,true],[11.214,3.573,false],[12.393,3.508,false]]){
  const at=point(0,a);
  const ground=surfaces.height?.(...at)??terrain(...at);
  place(at,ground,d=>courtGate(d,height,painted));
  for(const s of [-1,1])barrier(point(s*(painted?1.522:1.341),a),.203,.204,ground);
 }
 const stele=features.pois?.find(p=>p.id==='node/11826807351');
 const faceWalk=yaw-.872;
 if(stele?.tags?.name==='荒木神社'){
  // Leave both edges of the stair fork clear of the projecting plinth.
  const [sx,,z]=stele.point,x=sx+.313,y=terrain(x,z)+.111;
  if(Math.hypot(sx-287.803,z+282.317)<.034&&Number.isFinite(y)){
   place([x,z],y,entranceMarker,faceWalk);barrier([x,z],.413,.414,y,faceWalk);
   if(targets)reading(group,targets,x,y,z,'Araki-jinja','Read the stone marker',
    'The inscription reads 荒木神社, Araki Shrine. Beyond the gates, the open stage stands in front of the worship hall.');
  }
 }
 const board=point(1.799,7.483);
 const by=terrain(...board)+.051;
 if(ids.includes('way/626313809')){
  place(board,by,directionBoard,faceWalk);barrier(board,.242,.114,by,faceWalk);
  if(targets)reading(group,targets,board[0],by,board[1],'Kuchiire Inari','Read about the three foxes',
   'Look for a couple and their attendant. Visitors return these sets of three white foxes when a wish comes true.');
 }
 // The secondary footway turns sharply here. Leave the full width of
 // both ribbons in front of the eaves, including their stone shoulders.
 const basin=point(-7.766,21.138),y=terrain(...basin);
 place(basin,y,waterBasin);barrier(basin,.922,.436,y);
 const stones=point(-4.881,14.217);
 place(stones,terrain(...stones)+.047,forecourtMonuments);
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

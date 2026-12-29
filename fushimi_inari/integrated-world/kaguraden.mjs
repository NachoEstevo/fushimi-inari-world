import * as THREE from 'three';
import {precinctPanels,timberWalls} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';
import {kaguradenStage} from './kaguraden-stage.mjs';
import {forestFloor} from './forest-floor.mjs';

export const KAGURADEN_ID='way/952815193';

// Small karahafu canopy on the side room adjoining the stage bridge.
// https://plaza.rakuten.co.jp/asobikokoro2/diary/201610080000/
function easternCanopy({face,box},floor){
 const pt=(x,y,z)=>[57.18+x,floor+y,21.34+z];
 const h=x=>3.43+.894*Math.exp(-.49*x*x)+.039*x*x;
 for(let j=-14;j<14;j++){
  const l=j*.22,r=l+.22,a=h(l),b=h(r);
  face([pt(l,2.59,-.112),pt(r,2.59,-.112),pt(r,b,-.112),pt(l,a,-.112)],0xf8eede);
  face([pt(l,a,-.63),pt(r,b,-.63),pt(r,b,1.54),pt(l,a,1.54)],0x715440);
  face([pt(l,a-.195,-.63),pt(r,b-.195,-.63),pt(r,b,-.63),pt(l,a,-.63)],0x533524);
  face([pt(l,a-.18,-.635),pt(r,b-.18,-.635),pt(r,b-.126,-.635),pt(l,a-.126,-.635)],Math.abs(j)<5?0xe1b153:0x9e6e42);
 }
 for(const x of [-2.61,2.61])box(...pt(x,1.87,-.31),.18,3.54,.21,0x5b3c2b);
 for(const y of [2.76,3.28])box(...pt(0,y,-.17),5.49,.139,.17,0x503428);
 face([pt(-.46,4.09,-.64),pt(0,3.67,-.64),pt(.46,4.09,-.64)],0xd89e49);
 box(...pt(0,3.52,-.19),.14,.54,.145,0x432b22);
}

export function buildKaguraden(root,features,surfaces,materials,colliders,{terrainPositions}={}){
 const name='Mapped eastern Kaguraden context',old=root.getObjectByName(name);if(old)return old;
 const b=features.buildings?.find(o=>o.id===KAGURADEN_ID);
 if(b?.points?.length!==17||Math.hypot(b.points[7][0]-38.3,b.points[7][2]-17.5)>.12)return null;
 const ring=b.points.slice(0,-1).map(([x,,z])=>[x,z]);
 const terrain=forestFloor(terrainPositions,surfaces.terrainHeight??surfaces.height);
 const ground=(x,z)=>terrain(x,z)??surfaces.height(x,z);
 const support=ring.map(([x,z])=>ground(x,z));
 const floor=surfaces.height(48.82,17.05);
 if(![floor,...support].every(Number.isFinite))return null;
 const bottom=Math.min(...support)-.35,group=new THREE.Group();group.name=name;
 const parts=precinctPanels();
 const triangles=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]);
 for(const t of triangles)parts.face(t.map(i=>[ring[i][0],floor+.27,ring[i][1]]),0x7f7568);
 timberWalls(parts.face,ring,bottom,floor,3.35,'kagura');
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],length=Math.hypot(u-x,v-z);
  const yaw=-Math.atan2(v-z,u-x),height=i===7?.95:3.35;
  colliders.push({type:'box',args:[(x+u)/2,(z+v)/2,length/2,.16,yaw,bottom,floor+height,'azumamaro_context_952815193']});
 }
 // The public approach faces north. A separate ridge covers the dressing
 // room and bridge behind the stage and continues towards the well.
 ochayaRoof(parts.face,floor,[44.02,23.5,13.9,11.69,1.55,4.394,2.12,'stage']);
 ochayaRoof(parts.face,floor,[44.15,30.35,11.65,9.47,1.55,3.45,1.49,'hiwada']);
 ochayaRoof(parts.face,floor,[54.69,28.86,14.12,11.35,-.017,3.44,1.71,'hiwada']);
 ochayaRoof(parts.face,floor,[56.97,24.02,7.43,6.75,1.55,3.51,.94,'hiwada']);
 kaguradenStage(parts,floor,ground);easternCanopy(parts,floor);
 group.userData={sourceFeature:b.id,permanentNearbyContext:true,floor,bottom,
  triangles:parts.finish(group,materials,'Kaguraden open timber stage'),batches:1,
  provenance:'OSM and PLATEAU 2025 plan. Photographic stage, interpreted roof heights and fittings.'};
 root.add(group);
 return group;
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

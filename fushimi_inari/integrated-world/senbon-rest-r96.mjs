import * as THREE from 'three';
import {buildEmaRack} from './okusha-ema.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {okushaArchitecturePlan} from './okusha-architecture.mjs';

// Original geometry interpretations, not photographic textures. No lettering.
export const senbonRestR96Sources=[
  'https://inari.jp/en/wp-content/uploads/2016/09/okusyahouhaisyo-1.jpg',
  'https://inari.jp/en/wp-content/uploads/2016/09/omokaru.jpg',
  'https://cdn.japan-travel-note.com/images/00126/38.jpg',
];

/** After buildOkushaCourt and R95, before global static merging. */
export function buildSenbonRestR96(root,features,anchor,materials){
  if(root.children.some(g=>g.userData.senbonRestR96))return null;
  const plan=okushaArchitecturePlan(features,anchor?.target?.[1]);
  const hall=root.children.find(g=>g.userData.okushaArchitecture===88);
  const original=root.children.find(g=>g.userData.zone==='okusha');
  const racks=original?.children.filter(c=>{
    const p=c.geometry?.parameters;return p?.width===3.2&&p.height===2.1&&p.depth===.22;
  });
  if(!plan||!hall||racks?.length!==3)return null;
  const group=new THREE.Group();group.name='Okusha pavilion joinery and court votive details R96';
  group.userData={senbonRestR96:true,sources:senbonRestR96Sources,provenance:'Photographs inspected 2026-10-23; mapped hall and existing rack/stone positions retained. All sections, counts and spacing estimated.'};
  const wood=new THREE.MeshStandardMaterial({color:'#494035',roughness:.98});
  const red=materials.vermilionMat,stone=materials.entryStoneMat;
  const pavilion=new THREE.Group();pavilion.position.copy(hall.position);pavilion.rotation.copy(hall.rotation);group.add(pavilion);
  const p=staticParts(pavilion),w=plan.width,d=plan.depth;
  // Photo shows a complete transverse beam grid and bracket shoulders under
  // the roof. Entire additions are above 2.8m, preserving every public opening.
  for(const z of [-d*.25,-d*.50,-d*.75]){
    p.box(w-.5,.18,.16,w/2,3.04,z,red);
    for(const x of [.23,w-.23])p.box(.48,.13,.28,x,2.91,z,red);
  }
  for(const x of [w*.25,w*.75])p.box(.14,.16,d-.45,x,3.09,-d/2,red);
  // Black drainage edge and hanging supports are visible on both long eaves.
  // They stay above the existing perimeter rails and do not create new solids.
  for(const x of [-.715,w+.715]){
    p.box(.09,.10,d+.46,x,3.39,-d/2,wood);
    for(let j=0;j<8;j++){
      const z=-d*j/7;
      p.beam([x,3.39,z],[x,3.16,z],.013,wood,.013,5);
      p.beam([x,3.16,z],[x+(x<0?.075:-.075),3.16,z],.013,wood,.013,5);
    }
  }
  const pavilionStats=p.flush();
  let plaques=0;const rackStats=[];
  for(const rack of racks){
    const detail=new THREE.Group();detail.position.copy(rack.position);detail.quaternion.copy(rack.quaternion);original.updateMatrixWorld(true);
    // Apply the existing owner's transform: racks remain exactly at their
    // accepted path-clear positions, never relocated by photographic inference.
    const owner=new THREE.Group();owner.position.copy(original.position);owner.quaternion.copy(original.quaternion);group.add(owner);owner.add(detail);
    const result=buildEmaRack(detail,rack,rackStats.length,materials);
    plaques+=result.plaques;rackStats.push(result.stats);
  }
  // Replace only the two recognized legacy round cap geometries. The square
  // sloping caps fit inside the existing .32m cylinder and retain pick-up orbs.
  let stoneCaps=0;
  for(const c of original.children){
    const g=c.geometry?.parameters;
    if(g?.radiusTop!==.32||g.radiusBottom!==.28||g.height!==.14||Math.abs(c.position.z-5.6)>.001||Math.abs(c.position.y-1.48)>.001)continue;
    const geo=new THREE.CylinderGeometry(.12,.31,.14,4);geo.rotateY(Math.PI/4);geo.computeVertexNormals();
    // Circumradius .31, matching the retained .32 cylinder collider.
    c.geometry=geo;c.material=stone;stoneCaps++;
  }
  group.userData.stats={pavilion:pavilionStats,racks:rackStats,plaques,stoneCaps};root.add(group);
  return {group,...group.userData.stats};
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

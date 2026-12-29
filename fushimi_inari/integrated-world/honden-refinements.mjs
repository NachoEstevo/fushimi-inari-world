import {buildHondenGallery} from './honden-gallery.mjs';
import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {withoutPart} from './romon-export-detail.mjs';
import {buildHondenRoof} from './honden-roof.mjs';
import {buildHondenFittings} from './honden-fittings.mjs';

// Remove only the old 36x28 roof, free-floating straight tails, cap strips
// and ridge. Keep the GLB's five-bay frame, plaster core and podium. As in
// the other three buildings, use the exact production export as signature.
function originalEnvelope(scene){
  const roof=scene.getObjectByName('MAT_Hiwadabuki_Bark_Roof');
  const red=scene.getObjectByName('MAT_Vermilion_ShuIro');
  const dark=scene.getObjectByName('MAT_Black_Lacquer_Nemaki');
  const gold=scene.getObjectByName('MAT_Gold_Kanagu_Leaf');
  const copper=scene.getObjectByName('MAT_Copper_Patina_Green');
  const edits=[
    withoutPart(roof,(x,y,z)=>x<8.701&&y>8.46&&y<14.31&&z>=-39.611&&z<=-25.39,4028),
    withoutPart(red,(_,y)=>y>8.86&&y<8.96||y>9.43&&y<9.52,82*108),
    withoutPart(gold,(_,y)=>y>8.87&&y<8.99||y>14.4||y>5.09&&y<5.21,82*108+12*60+216),
    withoutPart(dark,(_,y,z)=>y>14.299||z>=-23.941&&z<=-23.659,540),
    withoutPart(copper,(_,y)=>y>8.949,216),
  ];
  if(!edits.every(Boolean))return null;
  for(const apply of edits)apply();
  // The exported panels are metre-deep solids spanning the whole core.
  // Terminate them inside the plaster at the back: the two rear elevations
  // in P3600501 and P3600508 show plain white bays behind the veranda.
  for(const mesh of [copper,gold,red]){
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      if(p.getZ(i)>=-38.3)continue;
      const y=p.getY(i);
      const backing=mesh===red&&Math.abs(p.getX(i))<1.201&&y>4.92&&y<7.58;
      if(backing||mesh!==red&&y>5.39&&y<7.34)p.setZ(i,-38.23);
    }
  }
  return roof.material;
}

export function* refineMainSanctuary(scene,m){
  const bark=originalEnvelope(scene);
  if(!bark)return {built:false};
  const group=new THREE.Group();group.name='Honden · nagare roof and front gallery';
  const parts=staticParts(group);
  yield* buildHondenRoof(parts,m,bark);
  yield* buildHondenFittings(parts,m);
  yield* buildHondenGallery(parts,m);
  const counts=parts.flush();
  scene.add(group);
  return {built:true,...counts};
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

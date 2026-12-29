import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';

/** Bounded correction to the existing Ainomine sanctuary; no new compound. */
export function refineMountainContextR87(ainomine){
  const shrine=ainomine?.group,plan=ainomine?.plan;
  if(shrine?.userData?.mountainLandmark!=='ainomine'||!plan?.roof)return null;
  if(shrine.children.some(g=>g.userData?.mountainContextRevision===87))return null;
  // The existing roof is a zero-thickness pair of sheets. Retain its footprint,
  // ridge, eave and roof finish; add only its shaded timber underside.
  const group=new THREE.Group();group.name='Ainomine roof underside and nameboard · R87';
  group.userData={mountainContextRevision:87,
    reference:'https://inari.jp/en/wp-content/uploads/2016/09/ainomine.jpg',
    provenance:'Photo-supported timber roof edge and central vertical nameboard. Thickness, joinery spacing and dimensions estimated. The Ainomine worship front supplies the 荷田社 lettering.'};
  const wood=new THREE.MeshStandardMaterial({color:'#51473a',roughness:.93,side:THREE.DoubleSide});
  const dark=new THREE.MeshStandardMaterial({color:'#292b24',roughness:.98});
  const parts=staticParts(group);
  // Consume the builder's canonical layout, never identify geometry by colour.
  const {halfWidth:half,back,front,ridge,eave}=plan.roof;
  if(![half,back,front,ridge,eave].every(Number.isFinite)||half<1||front<=back||ridge<=eave){wood.dispose();dark.dispose();return null;}
  for(const side of [-1,1]){
    parts.sheet([0,ridge-.065,back,side*half,eave-.065,back,0,ridge-.065,front,
      side*half,eave-.065,back,side*half,eave-.065,front,0,ridge-.065,front],wood);
    // The original timber eave beams already close the outer edge; retain them.
  }
  // A blank weathered timber face preserves the observed vertical board without
  // manufacturing unreadable Japanese lettering from a 224 x 168 reference.
  parts.box(.235,.43,.052,0,2.55,front+.031,dark);
  parts.box(.195,.39,.008,0,2.55,front+.061,wood);
  const stats=parts.flush();shrine.add(group);group.userData.stats=stats;
  return {group,stats};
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

// Only the illustrative Omotesando row, identified before geographic mapping.
// The reference shows slender lights here; other precinct lanterns stay owned
// by their existing builders. Source coordinates are not world coordinates.
const stations=[10,14.5,19,24.5,29.5,34.5,40.5];
const litStations=[14.5,24.5,34.5];
const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-6;
const row=(x,z)=>near(Math.abs(x),6.8)&&stations.some(s=>near(z,s));

export function isUnsupportedEntranceProp(object){
  if(object.userData?.zone!=='entrance'||!row(object.position?.x,object.position?.z))return false;
  if(object.isPointLight)return litStations.some(s=>near(object.position.z,s))&&
    near(object.intensity,2.8)&&near(object.distance,12)&&near(object.decay,1.8);
  if(!object.isGroup||!['x','y','z'].every(axis=>near(object.scale?.[axis],.96))||object.children?.length!==6)return false;
  const has=(type,match)=>object.children.some(child=>child.geometry?.type===type&&match(child.geometry.parameters));
  return has('BoxGeometry',p=>near(p.width,.72)&&near(p.height,.26)&&near(p.depth,.72))&&
    has('CylinderGeometry',p=>near(p.radiusTop,.16)&&near(p.radiusBottom,.20)&&near(p.height,.98))&&
    has('BoxGeometry',p=>near(p.width,.66)&&near(p.height,.14)&&near(p.depth,.66))&&
    has('BoxGeometry',p=>near(p.width,.42)&&near(p.height,.38)&&near(p.depth,.42))&&
    has('ConeGeometry',p=>near(p.radius,.64)&&near(p.height,.36)&&p.radialSegments===6)&&
    has('SphereGeometry',p=>near(p.radius,.11));
}

export function isUnsupportedEntranceCollider(collider){
  const a=collider.args;
  return collider.zone==='entrance'&&collider.type==='cylinder'&&a?.at(-1)==='lantern'&&
    row(a[0],a[1])&&near(a[2],.34*.96)&&near(a[4]-a[3],2.2*.96);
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

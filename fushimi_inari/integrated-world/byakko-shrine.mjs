import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {byakkoCourt,buildByakkoCourt} from './byakko-court.mjs';
import {byakkoFrame} from './byakko-frame.mjs';
import {byakkoRoof} from './byakko-roof.mjs';
import {byakkoBell} from './byakko-bell.mjs';

// Complete signature required before exchanging the six illustrative boxes.
// The wall mesh owns the inspector, audio callback and journal identity.
const blocks=[
  [4.6,.45,4.2,.225],[3.4,2.65,3,1.78],[3.48,1.05,3.08,.98],
  [4.1,.15,3.6,.68],[5.4,.62,5,3.35],[5.6,.24,.38,3.76]
];
function inherited(owner){
  const items=blocks.map(([w,h,d,y])=>owner.children.find(o=>{
    const p=o.geometry?.parameters;
    return o.geometry?.type==='BoxGeometry'&&p.width===w&&p.height===h&&p.depth===d&&o.position.y===y;
  }));
  return items.every(Boolean)&&items[1].userData.interactable?.onTrigger?items:null;
}

export function buildByakkoShrine(root,legacy,features,surfaces){
  const cage=root.getObjectByName('Byakko photographed granite pedestal and fox case');
  const owner=cage?.parent,report=owner?.userData.byakkoDetails;
  if(owner?.userData.zone!=='byakko'||!report||report.seated||owner.userData.kasuga)return null;
  const items=inherited(owner);
  if(!items||!legacy.colliders.some(c=>c.type==='box'&&c.args.at(-1)==='byakkosha'))return null;
  const layout=byakkoCourt(features,surfaces);
  if(!layout)return null;
  const center=owner.getWorldPosition(new THREE.Vector3()),e=owner.matrixWorld.elements;
  const yaw=-Math.PI/2-Math.atan2(e[8],e[10]);
  const temple=new THREE.Group(),m=legacy.materials;
  temple.name='Byakko-sha · one-bay Kasuga portico';
  temple.position.copy(owner.worldToLocal(new THREE.Vector3(center.x,layout.top+.22,center.z)));
  temple.rotation.y=yaw;owner.add(temple);
  for(const old of items)old.removeFromParent();
  const p=precinctPanels(),out=staticParts(temple);
  byakkoFrame(p,out,m);byakkoRoof(p,out,m);
  const bell=byakkoBell(temple,items[1],out,m);
  const frame=p.finish(temple,m,'Byakko-sha · lacquer, balustrades and screens');
  const fittings=out.flush();
  const court=buildByakkoCourt(root,temple,layout,m);
  // Photo IMG_6959_20210312 shows the case across the forecourt on the
  // visitor's left. Translate before seatByakkoDetails samples its corners.
  const guard=new THREE.Vector3(layout.west+1.438,layout.top,layout.north+1.435);
  cage.position.copy(owner.worldToLocal(guard));cage.rotation.y=yaw;
  report.localPosition=cage.position.toArray();
  report.placementRisk='Position inferred at the left of the west approach inside the enclosure. Elevation and dimensions approximate.';
  delete report.proposedLocalCollider;
  const stats={source:'https://kunishitei.bunka.go.jp/heritage/detail/102/00004720',
    views:['04_byakkosha_shrine.jpg','https://jinjafan.jp/2601658/spots/426/'],
    originalBoxes:items.length,frame,fittings,court};
  owner.userData.kasuga=stats;
  // Local +Z faces west. Close only the gallery and porch, leaving the
  // apron, visible side steps and full width of the approach accessible.
  function adaptCollider(colliders){
    const solid=colliders.find(c=>c.type==='box'&&c.args.at(-1)==='byakkosha');
    if(!solid)return;
    const y=layout.top;
    solid.args=[center.x+.55,center.z,1.54,1.603,-Math.PI/2,y,y+4.96,'byakkosha'];
    colliders.push({type:'box',args:[center.x-1.53,center.z,1.045,.529,-Math.PI/2,y,y+3.37,'byakko_porch']});
  }
  return {stats,bell,adaptCollider};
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

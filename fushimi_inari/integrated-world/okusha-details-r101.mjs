import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {okushaArchitecturePlan} from './okusha-architecture.mjs';

export const okushaDetailSourcesR101=Object.freeze([
  'https://inari.jp/en/wp-content/uploads/2016/09/okusyahouhaisyo-1.jpg',
  'https://fushimiinari-guide.com/wp-content/uploads/DSC_0616-2_20190205.jpg',
  'https://fushimiinari-guide.com/wp-content/uploads/P3620366_20190503.jpg',
]);

/** After R96 and before static batching. Add attached architectural fittings only.
 * No terrain, paving, interaction, existing geometry or collision mutation.
 */
export function buildOkushaDetailsR101(root,features,anchor,materials){
  if(root.children.some(o=>o.userData.okushaDetailsR101))return null;
  const plan=okushaArchitecturePlan(features,anchor?.target?.[1]);
  const hall=root.children.find(o=>o.userData.okushaArchitecture===88);
  const reception=root.children.find(o=>o.name==='Okusha gift and reception counter');
  const body=reception?.children.find(o=>o.isMesh&&o.geometry.parameters?.height===2.8);
  if(!plan||!hall||!body||!root.children.some(o=>o.userData.senbonRestR96))return null;
  const w=body.geometry.parameters.width,d=body.geometry.parameters.depth;
  if(![w,d].every(Number.isFinite)||w<2||d<2)return null;
  const group=new THREE.Group();group.name='Okusha attached gable, sanctuary lattice and reception lanterns R101';
  group.userData={okushaDetailsR101:true,sources:okushaDetailSourcesR101,
    provenance:'Observed fitting types and host facades; section sizes, lattice pitch and lantern stations estimated within existing mapped owners.'};
  const red=materials.vermilionMat;
  const dark=new THREE.MeshStandardMaterial({color:'#27332e',roughness:.85,metalness:.18});
  const gold=materials.goldMat;
  const worship=new THREE.Group();worship.name='Registered Okusha architectural fittings';
  worship.position.copy(hall.position);worship.rotation.copy(hall.rotation);group.add(worship);
  const p=staticParts(worship),cx=plan.width/2;
  // Suspended vermilion gable ornament: attached to the existing king post,
  // distinct from the lower shimenawa and R95 straw pendants.
  const profile=new THREE.Shape([
    [-.286,.019],[0,.135],[.286,.019],[.104,-.131],[.096,-.206],[.168,-.224],
    [.153,-.305],[.098,-.357],[0,-.387],[-.098,-.357],[-.153,-.305],[-.168,-.224],
    [-.096,-.206],[-.104,-.131]
  ].map(([x,y])=>new THREE.Vector2(x,y)));
  const bracket=new THREE.ExtrudeGeometry(profile,{depth:.103,bevelEnabled:false});
  p.put(bracket.translate(cx,4.383,.201),red);
  // Raised flower boss and the pair of recessed pegs visible below it.
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const petal=new THREE.CylinderGeometry(.022,.026,.031,6).rotateX(Math.PI/2);
    p.put(petal.translate(cx+.044*Math.cos(a),4.392+.044*Math.sin(a),.319),gold);
  }
  p.put(new THREE.CylinderGeometry(.025,.025,.051,8).rotateX(Math.PI/2).translate(cx,4.392,.327),gold);
  for(const x of [cx-.09,cx+.09])p.put(new THREE.CylinderGeometry(.018,.018,.016,7).rotateX(Math.PI/2).translate(x,4.103,.31),dark);
  // 2019 frontal photograph clearly resolves a three-scroll ridge terminal.
  // Rings intersect their shared pedestal and the existing ridge (top 4.94).
  p.box(.413,.275,.126,cx,4.945,.227,dark);
  for(const sign of [-1,1])p.beam([cx,5.028,.298],[cx+sign*.221,4.862,.298],.021,dark,.023,6);
  for(const [x,y,r] of [[-.16,5.092,.059],[0,5.15,.076],[.16,5.092,.059]]){
    p.put(new THREE.TorusGeometry(r,.022,5,12).translate(cx+x,y,.24),dark);
  }
  // Official oblique photo: dark upper sanctuary side bays behind red bars.
  // These sit on the existing opaque side walls, never create an interior or
  // extend the mapped footprint. Only the photographed forward bay is used.
  const bayDepth=Math.min(2.5,(plan.rear.front-plan.rear.back)*.65);
  const zc=plan.rear.front-.25-bayDepth/2;
  for(const side of [-1,1]){
    const wall=side<0?plan.rear.minX+.03:plan.rear.maxX-.03;
    p.box(.075,.86,bayDepth,wall,3.39,zc,dark);
    const face=wall+side*.055;
    for(const y of [2.96,3.39,3.82])p.box(.075,.075,bayDepth+.06,face,y,zc,red);
    const count=Math.ceil(bayDepth/.18);
    for(let i=0;i<=count;i++)p.box(.075,.86,.045,face,3.39,zc-bayDepth/2+i*bayDepth/count,red);
  }
  const hallStats=p.flush();
  const front=new THREE.Group();front.name='Reception suspended bronze lantern pair';
  front.position.copy(reception.position);front.rotation.copy(reception.rotation);group.add(front);
  const q=staticParts(front),z=-d/2-.42;
  // Counter photograph resolves two hanging lanterns. Hangers reach the
  // existing sloping roof at this exact local z, rather than floating below it.
  const roofY=4.15-1.10*Math.abs(z)/(d/2+.7);
  for(const x of [-w*.28,w*.28]){
    q.beam([x,roofY+.015,z],[x,2.64,z],.012,dark,.012,6);
    q.put(new THREE.CylinderGeometry(.15,.19,.075,6).translate(x,2.61,z),dark);
    q.box(.23,.28,.23,x,2.43,z,dark);
    for(const sx of [-1,1])for(const sz of [-1,1])q.box(.035,.31,.035,x+sx*.14,2.43,z+sz*.14,gold);
    // Raised perforation grid around an opaque shaded core; no emissive light.
    for(const sign of [-1,1])for(let i=0;i<4;i++){
      q.box(.29,.018,.018,x,2.32+i*.073,z+sign*.147,gold);
      q.box(.018,.018,.29,x+sign*.147,2.32+i*.073,z,gold);
    }
    q.put(new THREE.CylinderGeometry(.21,.14,.10,6).translate(x,2.235,z),dark);
    for(const sx of [-1,1])for(const sz of [-1,1])q.beam([x+sx*.09,2.21,z+sz*.09],[x+sx*.14,2.15,z+sz*.14],.024,dark,.018,6);
  }
  const receptionStats=q.flush();root.add(group);
  const stats={batches:hallStats.batches+receptionStats.batches,triangles:hallStats.triangles+receptionStats.triangles};
  group.userData.stats=stats;
  return {group,stats,lanterns:2,latticeBays:2,roofAttachmentY:roofY,plan};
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

import * as THREE from 'three';
import {ainomineBuildingId,ainomineLayout,ainomineApproach,makeAinomineToriiExclusion} from './mountain-landmarks-layout.mjs';
import {stonePalette,staticParts,curvedLintel,shide,stoneLantern,simpleOfferingTorii} from './mountain-landmarks-geometry.mjs';
import {valleyLandscape} from './valley-landscape.mjs';
import {ainomineBell,ainomineFront} from './ainomine-worship.mjs';

function prism(parts,top,bottom,material){
  let area=0;for(let i=0;i<top.length;i++){const a=top[i],b=top[(i+1)%top.length];area+=a[0]*b[2]-b[0]*a[2];}
  const vertices=[];
  for(let i=1;i<top.length-1;i++)vertices.push(...top[0],...(area>0?top[i+1]:top[i]),...(area>0?top[i]:top[i+1]));
  for(let i=0;i<top.length;i++){
    const a=top[i],b=top[(i+1)%top.length],ba=[a[0],bottom[i],a[2]],bb=[b[0],bottom[(i+1)%top.length],b[2]];
    if(area>0)vertices.push(...a,...b,...ba,...b,...bb,...ba);
    else vertices.push(...a,...ba,...b,...b,...ba,...bb);
  }
  parts.sheet(vertices,material);
}

function stoneGate(parts,plan,palette,surfaces){
  const {stone,shaded}=palette,z=plan.gateV,lift=plan.gateTop-2.7;
  for(const side of [-1,1]){
    const u=side*plan.gateHalfSpan,[x,wz]=plan.world(u,z),seat=Math.min(-.035,surfaces.height(x,wz)-plan.floor-.04,(surfaces.renderedFloor?.(x,wz)??plan.floor)-plan.floor-.09);
    parts.box(.43,.10-seat,.43,u,(seat+.10)/2,z,shaded);
    // Two gently tapered stone sections. A recessed seam separates them;
    // the inclination remains inside the same .18 m physical pillar radius.
    parts.beam([u,.10,z],[u,1.42,z],.18,stone,.166);
    parts.beam([u,1.432,z],[u,plan.gateTop,z],.166,stone,.148);
    parts.beam([u,1.418,z],[u,1.434,z],.164,shaded);
  }
  curvedLintel(parts,3.52,.22,.39,0,2.92+lift,z,stone,.15);
  curvedLintel(parts,3.28,.115,.31,0,2.755+lift,z,shaded,.12);
  parts.box(3.05,.15,.24,0,2.36+lift,z,stone);
  // Nune torii's defining pair of sasutsuka struts, not a red torii variant.
  for(const side of [-1,1]){
    const a=new THREE.Vector3(side*.72,2.43+lift,z),b=new THREE.Vector3(side*.07,2.72+lift,z),d=b.clone().sub(a);
    const geometry=new THREE.BoxGeometry(.095,d.length(),.16);
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
    parts.put(geometry.translate(...a.add(b).multiplyScalar(.5).toArray()),stone);
  }
  parts.box(.16,.31,.18,0,2.56+lift,z,stone);
}

function sanctuary(parts,plan,palette){
  const {wood,dark,roof,red,paper,straw,shaded}=palette;
  parts.box(2.95,.81,.15,0,.395,-.70,wood);
  // Restrained plank and joinery relief, reused in the static material batch.
  for(let u=-1.38;u<1.4;u+=.17)parts.box(.071,2.32,.104,u,1.18,-.668,dark);
  for(const side of [-1,1]){
    parts.box(.18,2.44,.18,side*1.43,1.22,.28,wood);
    parts.box(.18,2.44,.18,side*1.43,1.22,-.64,wood);
    parts.box(.13,.15,1.40,side*1.43,2.36,-.13,wood);
    parts.box(.15,.70,1.02,side*1.45,.41,-.20,wood);
  }
  parts.box(3.22,.17,.18,0,2.40,.30,wood);
  parts.box(2.98,.12,.14,0,.72,-.63,wood);
  const {halfWidth:halfW,back,front,eave,ridge}=plan.roof;
  for(const side of [-1,1]){
    parts.sheet([0,ridge,back,0,ridge,front,side*halfW,eave,back,
      side*halfW,eave,back,0,ridge,front,side*halfW,eave,front],roof);
    parts.box(.10,.13,front-back+.1,side*halfW,eave-.04,(front+back)/2,wood);
  }
  parts.sheet([-halfW,2.47,front,halfW,2.47,front,0,3.09,front],wood);
  for(let u=-halfW+.12;u<halfW;u+=.22){
    const y=ridge-(ridge-eave)*Math.abs(u)/halfW;
    parts.beam([u,y+.008,back],[u,y+.008,front],.014,roof,.014,4);
  }
  parts.box(.12,.10,front-back+.14,0,ridge+.035,(front+back)/2,roof);
  for(const v of [front+.018,back-.018])for(const side of [-1,1])parts.beam([0,ridge+.04,v],[side*halfW,eave,v],.045,wood);
  // Recess the votive stone and its small torii behind the offering table.
  parts.box(1.24,.719,.284,0,.346,-.45,shaded);
  const stele=new THREE.BoxGeometry(.562,.908,.18,8,3,1),position=stele.attributes.position;
  for(let i=0;i<position.count;i++)if(position.getY(i)>.17){
    const x=position.getX(i)/.281,t=(position.getY(i)-.17)/.284;
    position.setY(i,position.getY(i)-t*.122*(1-Math.sqrt(Math.max(0,1-x*x))));
  }
  stele.computeVertexNormals();parts.put(stele.translate(0,1.149,-.449),shaded);
  for(const side of [-1,1]){
    simpleOfferingTorii(parts,side*.341,.876,-.237,.94,red,dark);
    shide(parts,side*.84,2.295,.479,.409,paper);
  }
  for(let i=0;i<8;i++){
    const u=-1.42+i*.355,v=u+.355;
    parts.beam([u,2.32-.035*Math.cos(u),.463],[v,2.32-.035*Math.cos(v),.463],.024,straw,.024,5);
  }
}

/** Call after mapped path surfaces exist and before static merge/floor extraction. */
export function buildAinomine(root,features,surfaces,materials,colliders,targets,sound){
  if(root.children.some(g=>g.userData?.mountainLandmark==='ainomine'))return null;
  const plan=ainomineLayout(features,surfaces.height);if(!plan)return null;
  const group=new THREE.Group();group.name='Ainomine · stone nune torii and Kada-sha';
  group.position.set(...plan.center);group.rotation.y=plan.yaw;
  group.userData={mountainLandmark:'ainomine',osm:ainomineBuildingId,
    reference:'https://inari.jp/en/map/spot_12/',photo:'https://inari.jp/en/wp-content/uploads/2016/09/ainomine.jpg',
    curtainReference:'Google Maps 360, Zen Mind Kyoto, September 2018, panorama CIHM0ogKEICAgICE3p3atQE',
    provenance:plan.provenance,estimatedGateHeight:plan.gateTop+.48,estimatedGatePostSpan:plan.gateHalfSpan*2};
  const palette=stonePalette(materials),parts=staticParts(group);
  palette.stone.color.setRGB(1.44,1.39,1.29);
  palette.shaded.color.set('#9e9987');
  palette.wood.color.set('#976f50');palette.dark.color.set('#4e392d');
  const localPoint=p=>[(p[0]-plan.center[0])*plan.right[0]+(p[2]-plan.center[2])*plan.right[1],p[1]-plan.floor,
    (p[0]-plan.center[0])*plan.front[0]+(p[2]-plan.center[2])*plan.front[1]];
  // The rendered stair bed can be lower than surfaces.height on this
  // side slope. Only extend concealed foundations, never the walking tops.
  const base=(x,z,y)=>Math.min(y,(surfaces.renderedFloor?.(x,z)??y)-.104);
  const platform=plan.polygon.map(p=>localPoint([p[0],plan.floor,p[2]]));
  prism(parts,platform,plan.polygon.map(p=>base(p[0],p[2],surfaces.height(p[0],p[2])-.06)-plan.floor),palette.floor);
  const approach=ainomineApproach(plan,surfaces.height);
  for(const step of approach)prism(parts,step.polygon.map(localPoint),step.bottom.map((h,i)=>base(step.polygon[i][0],step.polygon[i][2],h)-plan.floor),palette.floor);
  stoneGate(parts,plan,palette,surfaces);
  sanctuary(parts,plan,palette);
  for(const side of [-1,1]){
    const u=side*1.89,v=plan.lanternV,[x,z]=plan.world(u,v),seat=Math.min(0,surfaces.height(x,z)-plan.floor);
    const bottom=Math.min(...[-.286,.286].flatMap(i=>[-.286,.286].map(j=>
      base(...plan.world(u+i,v+j),seat+plan.floor)-plan.floor)));
    parts.box(.563,seat-bottom+.039,.563,u,(seat+bottom+.039)/2,v,palette.shaded);
    stoneLantern(parts,u,v,seat,palette);
  }
  const geometry=parts.flush(),detail=ainomineFront(group,materials,plan);
  const {bell,triangles:cord}=ainomineBell(group,materials,targets,sound);
  root.add(group);colliders.push(...plan.solids);
  const anchor={id:'ainomine',label:'Ainomine · Kada-sha',osm:ainomineBuildingId,target:[...plan.center],radius:0,
    checkpoint:[...plan.route.point],lookAt:[plan.center[0],plan.floor+1.3,plan.center[2]]};
  const stats={...geometry,batches:geometry.batches+detail.batches+1,
    triangles:geometry.triangles+detail.triangles+cord,
    woodland:valleyLandscape('ainomine',root,materials,surfaces,plan.world),
    bell:!!bell,steps:approach.length,colliders:plan.solids.length,
    sourceBuilding:ainomineBuildingId,mappedFootprint:[plan.width,plan.depth],
    sourceAltitude:plan.sourcePoint[1],platformAltitude:plan.floor,provenance:plan.provenance};
  group.userData.stats=stats;
  return {group,bell,anchor,builtIds:[ainomineBuildingId],stats,plan,excludeGate:makeAinomineToriiExclusion(plan,approach)};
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

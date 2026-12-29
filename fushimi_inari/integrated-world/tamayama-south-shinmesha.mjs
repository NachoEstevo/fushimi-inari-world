import * as THREE from 'three';
import {shinmeFrame} from './shinme-front.mjs';
import {staticParts,stonePalette} from './mountain-landmarks-geometry.mjs';
import {addShinmeHorse} from './shinme-horse-geometry.mjs';

export const SOUTH_SHINMESHA_ID='way/305214599';
export function southShinmeshaLayout(features){
  const feature=features.buildings?.find(b=>b.id===SOUTH_SHINMESHA_ID);
  const points=feature?.points;
  if(!points||points.length!==5||!points.every(p=>p.every(Number.isFinite)))return null;
  const a=points[0],b=points[3],back=points[1],width=Math.hypot(a[0]-b[0],a[2]-b[2]),depth=Math.hypot(back[0]-a[0],back[2]-a[2]);
  if(width<4||width>6||depth<4||depth>6)return null;
  return {id:SOUTH_SHINMESHA_ID,center:[(a[0]+points[2][0])/2,(a[2]+points[2][2])/2],
    yaw:-Math.atan2(a[2]-b[2],a[0]-b[0]),width,depth,
    heightStatus:'Estimated facade/roof proportions from October 2016 photograph; not surveyed',
    source:'https://plaza.rakuten.co.jp/asobikokoro2/diary/201610090000/'};
}

/** Southern, second Shinme pavilion. The smaller horse beside Tamayama is separate. */
export function buildTamayamaSouthShinmesha(root,materials,features,surfaces,colliders,options={}){
  const name='Southern Shinme pavilion R91',existing=root.getObjectByName(name);
  if(existing)return existing.userData;
  const plan=southShinmeshaLayout(features);if(!plan)return {built:false,reason:'unrecognized-footprint'};
  const {center:[x,z],width:w,depth:d}=plan;
  const frontDistance=d/2+.1;
  const floor=surfaces.height(x-Math.sin(plan.yaw)*frontDistance,z-Math.cos(plan.yaw)*frontDistance);
  if(!Number.isFinite(floor))return {built:false,reason:'invalid-floor'};
  const group=new THREE.Group();group.name=name;group.position.set(x,floor,z);group.rotation.y=plan.yaw;
  const p=stonePalette(materials),parts=staticParts(group);
  // Stone plinth occupies the registered footprint. Public route runs east of it.
  // Conservative skirt down to the lowest actual rendered triangle touching
  // the footprint. This is hidden support, not an invented change in ground.
  let foundationBottom=floor-.05;
  const positions=options.terrainPositions;
  if(positions){
    const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw),pad=.03;
    for(let i=0;i<positions.length;i+=9){
      const local=[];
      for(let j=0;j<3;j++){const dx=positions[i+j*3]-x,dz=positions[i+j*3+2]-z;local.push([c*dx-s*dz,s*dx+c*dz,positions[i+j*3+1]]);}
      if(Math.max(...local.map(p=>p[0]))<-w/2-pad||Math.min(...local.map(p=>p[0]))>w/2+pad||Math.max(...local.map(p=>p[1]))<-d/2-pad||Math.min(...local.map(p=>p[1]))>d/2+pad)continue;
      foundationBottom=Math.min(foundationBottom,...local.map(p=>p[2]-.04));
    }
  }
  const bottom=foundationBottom-floor;
  parts.box(w,.23-bottom,d,0,(.23+bottom)/2,0,p.stone);
  parts.box(w,.12,d,0,.29,0,p.shaded);
  addShinmeHorse(parts,p,-.55);
  const frame=shinmeFrame(group,parts,p,materials,d,w);
  const stats=parts.flush();root.add(group);
  stats.triangles+=frame.triangles;stats.batches+=frame.batches;
  // Solid pavilion, front is a display window. Collision stays inside mapped walls.
  colliders.push({type:'box',args:[x,z,w/2,d/2,plan.yaw,floor,floor+3.75,'south-shinmesha']});
  group.userData={built:true,...plan,floor,foundationBottom,...stats,builtIds:[SOUTH_SHINMESHA_ID]};return group.userData;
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

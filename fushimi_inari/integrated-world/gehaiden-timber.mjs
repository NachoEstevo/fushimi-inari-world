import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {withoutPart} from './romon-export-detail.mjs';
import {gehaidenEaves} from './gehaiden-eaves.mjs';
import {dressGehaidenBlinds} from './gehaiden-blinds.mjs';

// Timberwork seen in references/real_photos/10_gehaiden.jpg and the
// left-to-right walk past the podium, iqK2tg-TxbY 2:32–2:40. The original
// GLB's metre frame, post centres, fence footprint and floor stay unchanged.
const z0=-12.5;

function originalParts(scene,m){
  const gable=scene.getObjectByName('gehaiden joined ridge and real irimoya gables R95');
  const gablePart=mat=>gable?.children.find(o=>o.material===mat);
  const outside=(x,y,z)=>y<3.1&&(x>6.61||Math.abs(z-z0)>4.74);
  const perimeter=(x,y,z)=>y>2.399&&y<6.96&&x<5.27&&Math.abs(z-z0)<3.44;
  // Each beveled picket in this particular export costs 108 triangles per
  // colour. The four duplicated corner pairs share the same replacement.
  const edits=[
    withoutPart(scene.getObjectByName('MAT_Vermilion_ShuIro'),(x,y,z)=>outside(x,y,z)||perimeter(x,y,z),30240+1688),
    withoutPart(scene.getObjectByName('MAT_Black_Lacquer_Nemaki'),(x,y,z)=>outside(x,y,z)||perimeter(x,y,z),29376+1472),
    withoutPart(gablePart(m.vermilionMat),(_,y)=>y<7.99,816),
    withoutPart(gablePart(m.goldMat),(_,y)=>y<7.99,816),
  ];
  if(edits.some(edit=>!edit))return false;
  for(const edit of edits)edit();
  return true;
}

// Eight upright faces give the posts fine edge highlights. Hidden bed and
// tenon faces are omitted. A second course is needed only on the sloping cap.
function timber(out,x,z,half,bevel,bottom,top,cap=false){
  const a=half-bevel;
  const ring=[[-a,-half],[a,-half],[half,-a],[half,a],[a,half],[-a,half],[-half,a],[-half,-a]];
  const point=(i,y,s=1)=>[x+s*ring[i%8][0],y,z+s*ring[i%8][1]];
  for(let i=0;i<8;i++){
    const b=point(i,bottom),c=point(i+1,bottom),u=point(i,top),v=point(i+1,top);
    out.push(...b,...u,...v,...b,...v,...c);
    if(cap)out.push(...u,x,top+.012,z,...v);
  }
}

function fence({box,sheet},m){
  const pickets=[],caps=[];
  function add(x,z){
    timber(pickets,x,z,.0325,.004,1.6,2.82);
    timber(caps,x,z,.036,.005,2.812,2.87,true);
  }
  for(const sign of [-1,1]){
    for(let i=0;i<78;i++)add(-6.7+i*13.4/77,z0+sign*4.8);
    for(let i=1;i<57;i++)add(sign*6.7,z0-4.8+i*9.6/57);
    for(const y of [1.85,2.58]){
      box(13.4,.10,.067,0,y,z0+sign*4.779,m.vermilionMat);
      box(.067,.10,9.6,sign*6.679,y,z0,m.vermilionMat);
    }
  }
  sheet(pickets,m.vermilionMat);sheet(caps,m.blackNemakiMat);
  return pickets.length/(16*9);
}

function frame({box,sheet,beam},m){
  const posts=[],feet=[];
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    if(i>0&&i<5&&j>0&&j<3)continue;
    const x=i*2-5,z=z0-3.2+j*6.4/3;
    timber(posts,x,z,.154,.012,2.40,6.814);
    timber(feet,x,z,.159,.012,2.407,2.592,true);
    if(Math.abs(x)===5){
      box(.132,.158,.173,x+Math.sign(x)*.109,6.093,z,m.vermilionMat);
      box(.026,.075,.083,x+Math.sign(x)*.181,6.09,z,m.goldMat);
    }
    if(j===0||j===3){
      box(.173,.158,.132,x,6.093,z+Math.sign(z-z0)*.109,m.vermilionMat);
      box(.083,.075,.026,x,6.09,z+Math.sign(z-z0)*.181,m.goldMat);
    }
  }
  sheet(posts,m.vermilionMat);sheet(feet,m.blackNemakiMat);
  for(const side of [-1,1]){
    for(const y of [5.45,6.75]){
      box(10.36,.184,.23,0,y,z0+side*3.205,m.vermilionMat);
      box(.23,.184,6.4,side*5.01,y,z0,m.vermilionMat);
    }
    // Additional rail posts and sleeves between the existing corner fittings.
    for(const x of [-3.65,0,3.65]){
      box(.077,.53,.075,x,2.68,z0+side*3.685,m.vermilionMat);
      for(const y of [2.68,2.95])box(.104,.089,.093,x,y,z0+side*3.7,m.goldMat);
    }
    for(const q of [-1.85,0,1.85]){
      box(.075,.53,.077,side*5.49,2.68,z0+q,m.vermilionMat);
      for(const y of [2.68,2.95])box(.093,.089,.104,side*5.5,y,z0+q,m.goldMat);
    }
    for(const end of [-1,1]){
      const x=end*5.5,z=z0+side*3.7;
      for(const [dx,dz] of [[.22*end,0],[0,.22*side]]){
        beam([x,2.947,z],[x+dx,3.05,z+dz],.052,m.goldMat,.045,8);
      }
      beam([x,3.052,z],[x,3.135,z],.053,m.goldMat,.018,10);
    }
  }
}

export function* refineGehaidenTimber(scene,m){
  if(scene.userData.gehaidenTimber)return scene.userData.gehaidenTimber;
  if(!scene.userData.gehaidenContextR96?.built||!originalParts(scene,m))return {built:false};
  yield 'gehaiden-matching';
  const root=new THREE.Group(),parts=staticParts(root);
  root.name='Gehaiden · tamagaki, joinery and carved eaves';
  const pickets=fence(parts,m);
  yield 'gehaiden-tamagaki';
  frame(parts,m);yield 'gehaiden-posts';
  const rafters=yield* gehaidenEaves(parts,m);
  const blinds=dressGehaidenBlinds(scene,parts,m);
  yield 'gehaiden-brocade';
  const stats=parts.flush();
  scene.add(root);
  return scene.userData.gehaidenTimber={built:true,pickets,rafters,blinds,...stats};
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

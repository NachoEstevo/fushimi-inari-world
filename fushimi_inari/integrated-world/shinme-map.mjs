import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {textureStreaming} from './texture-streaming.mjs?v=repair-20261025b';

// The ascent seen in iqK2tg-TxbY at 06:02 has a freestanding pictorial
// guide between the lamp and south bank. The illustration on this timber
// stand is original work (scripts/paint-inari-chart.html), not a photograph.
const chartURL=new URL('../assets/textures/inari-guide-v1.webp',import.meta.url).href;
const walnut=0x674433,shadow=0x392d27,brass=0xc99854,roof=0x344643,trim=0x617069;

function stand({box,face}){
  const w=.64;
  box(0,1.5,.003,2*w,1.93,.135,shadow);
  for(const side of [-1,1]){
    const x=side*.727;
    box(x,.021,0,.245,.207,.288,0x918b7c);
    box(x,1.34,0,.169,2.54,.177,walnut);
    box(x,.207,0,.175,.174,.194,shadow);
    for(const h of [.599,2.398]){
      box(x,h,-.095,.043,.045,.014,shadow);
      box(x,h,-.105,.026,.024,.009,brass);
    }
    box(side*.642,1.5,-.071,.028,1.94,.022,0x866343);
    for(const sign of [-1,1]){
      const a=x+.053*sign;
      face([[a,.186,.666],[a,.186,.552],[a,1.199,.06],[a,1.453,.06]],walnut);
    }
    box(x,.147,.324,.131,.098,.737,walnut);
    box(0,1.5+side*1.035,.001,1.689,.141,.184,walnut);
    box(0,1.5+side*.958,-.076,1.313,.037,.019,brass);
    const plank=(u,v)=>[u,2.789-v*.32,side*v];
    face([plank(-.992,0),plank(.992,0),plank(.992,.351),plank(-.992,.351)],roof);
    box(0,2.657,side*.335,2.003,.05,.053,trim);
    box(0,2.615,side*.274,1.925,.052,.094,shadow);
  }
  box(0,2.798,0,2.031,.08,.091,roof);
  for(const sign of [-1,1]){
    const x=.973*sign;
    face([[x,2.62,-.331],[x,2.787,0],[x,2.62,.331]],walnut);
  }
}

export function buildShinmeMap(root,legacy,court,colliders){
  if(!court)return null;
  const name='Shinme · illustrated trail guide',previous=root.getObjectByName(name);
  if(previous)return previous.userData.plan;
  const x=100.535,z=-10.887,yaw=.481,y=court.surface(x,z)??court.apron(x,z);
  if(!Number.isFinite(y))return null;
  const group=new THREE.Group(),boards=precinctPanels();
  group.name=name;group.position.set(x,y,z);group.rotation.y=yaw;
  stand(boards);
  const triangles=boards.finish(group,legacy.materials,'Shinme · walnut frame and capped roof');
  const paper=textureStreaming.load(chartURL);
  paper.colorSpace=THREE.SRGBColorSpace;paper.anisotropy=4;
  const print=new THREE.Mesh(new THREE.PlaneGeometry(1.28,1.92).rotateY(Math.PI),
    new THREE.MeshStandardMaterial({map:paper,roughness:.92}));
  print.position.set(0,1.5,-.069);print.receiveShadow=true;print.name='Inariyama · woodblock chart';
  group.add(print);root.add(group);
  const dx=Math.sin(yaw)*.212,dz=Math.cos(yaw)*.212;
  colliders.push({type:'box',args:[x+dx,z+dz,.827,.342,yaw,y-.114,y+2.63,'shinme_guide']});
  // A separate target leaves both opaque meshes eligible for batching.
  const target=new THREE.Group();target.name='Read the Inariyama guide';
  target.position.set(x-dx,y+.361,z-dz);root.add(target);
  target.userData.inariGuide=true;
  target.userData.interactable={language:'en',proximity:true,reach:2.93,cooldownMs:600,
    title:'Mount Inari',prompt:'Read the illustrated map',directAction:()=>'The twin rows of gates begin uphill, beyond Okumiya.'};
  legacy.interactables.push(target);
  return group.userData.plan={x,y,z,yaw,triangles:triangles+2,batches:2};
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

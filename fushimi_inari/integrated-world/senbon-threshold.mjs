import * as THREE from 'three';
import {senbonShaft,senbonShoe,senbonStoneAtlas} from './senbon-granite.mjs';
import {fineGranite} from './surface-materials.mjs';
import {senbonFork} from './senbon-fork.mjs';

// Basile Morin's 2019 entrance view and 01_precinct_map_sign.jpg show the
// stone gate before the drain and a narrow waystone in the gap. Keep the
// original interactable as its own mesh. All offsets are photographic estimates.
export function alignSenbonThreshold(root,network,colliders){
  const group=root.children.find(o=>o.userData.senbonSakaki),fork=senbonFork(network.segments);
  if(!group||!fork)return null;
  const pillar=group.children.find(o=>o.geometry?.parameters?.width===.28&&o.geometry.parameters.height===1.38);
  const shrub=group.children.find(o=>o.name==='Senbon fork leafy shrub');
  const grate=group.children.find(o=>o.geometry?.parameters?.width===6.8);
  if(!pillar||!shrub||!grate)return null;
  // The landing owns the new flush iron drain. The old rectangular bar
  // would float above the new incline and span both outside edges.
  grate.removeFromParent();
  const gate=fork.center(5.38),stone=fork.center(7.8);
  group.position.fromArray(gate);group.position.y-=.09;
  group.rotation.set(0,fork.yaw+Math.PI,0);
  group.updateMatrixWorld(true);
  const local=(p,h)=>group.worldToLocal(new THREE.Vector3(p[0],p[1]+h,p[2]));
  const posts=[],granite=fineGranite();
  granite.bumpMap=granite.map;granite.bumpScale=.008;
  granite.color.set(0xebe8dd);
  const carved=senbonStoneAtlas(pillar,granite);
  for(const o of group.children)if(o!==shrub&&o!==pillar){
    o.material=granite;
    o.receiveShadow=true;
  }
  for(const o of group.children){
    const p=o.geometry?.parameters;
    if(p?.radiusBottom===.54||p?.radiusBottom===.32){
      o.position.x=Math.sign(o.position.x)*2.45;
      if(p.radiusBottom===.54){
        o.geometry=senbonShoe();o.position.y=0;
        const v=group.localToWorld(new THREE.Vector3(o.position.x,0,0));
        posts.push({type:'cylinder',args:[v.x,v.z,.49,v.y-.56,v.y+4.8,'senbon_stone_torii']});
      }else if(carved){
        const side=Math.sign(o.position.x);
        o.geometry=senbonShaft(side);o.material=pillar.material;
        o.rotation.y=-side*.22;
      }
    }else if(p?.width===7.2||p?.width===8.2)o.scale.x=.81;
  }
  if(posts.length===2){
    for(let i=colliders.length-1;i>=0;i--)if(colliders[i].args.at(-1)==='senbon_stone_torii')colliders.splice(i,1);
    colliders.push(...posts);
  }
  // A shallow stone socket hides the grade change between paving and soil.
  const plinth=new THREE.Mesh(new THREE.BoxGeometry(.238,.52,.238),granite);
  plinth.position.copy(local(stone,-.23));plinth.rotation.y=Math.PI/4;plinth.receiveShadow=true;group.add(plinth);
  pillar.position.copy(local(stone,.535));pillar.rotation.y=Math.PI/4;
  pillar.scale.set(.76,.76,.76);
  const crest=new THREE.Mesh(new THREE.CylinderGeometry(.035,.149,.051,4),granite);
  crest.position.copy(local(stone,1.085));crest.receiveShadow=true;group.add(crest);
  pillar.name='Senbon bifurcation stone';
  pillar.material.bumpMap=pillar.material.map;pillar.material.bumpScale=.005;
  pillar.receiveShadow=true;
  const note=pillar.userData.interactable;
  if(note){
    note.title='Piedra de la bifurcación · 千本鳥居';
    note.description='Los dos corredores de torii vuelven a encontrarse en Okusha. La piedra señala el camino hacia el oratorio interior.';
  }
  shrub.position.copy(local(fork.center(8.72),.98));
  shrub.scale.set(.46,1.16,.91);
  colliders.push({type:'cylinder',args:[stone[0],stone[2],.19,stone[1]-.18,stone[1]+1.115,'senbon_waystone']});
  group.updateMatrixWorld(true);
  return {gate,stone,posts:posts.length,drain:'flush',shrub:true};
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

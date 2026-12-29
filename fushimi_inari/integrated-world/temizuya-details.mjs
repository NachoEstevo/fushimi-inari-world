import * as THREE from 'three';
import {basinGranite} from './temizuya-textures.mjs';

export function temizuyaDeck(group){
  return group?.children.find(o=>{
    const p=o.geometry?.parameters;
    return p?.width===5.2&&p.height===.28&&p.depth===3.8;
  });
}

// Register after the pavilion has moved. The damp stone replacement uses
// its own material, so the generic flagstone lookup cannot see the deck.
export function temizuyaFooting(group){
  if(group?.userData.zone!=='temizuya')return [];
  const deck=temizuyaDeck(group);
  if(!deck)return [];
  deck.userData.publicWalkSupport=true;
  deck.userData.publicWalkRise=deck.geometry.parameters.height+.002;
  group.updateWorldMatrix(true,true);
  const posts=[];
  for(const mesh of group.children){
    const p=mesh.geometry?.parameters;
    if(p?.height!==2.65||p.radiusBottom!==.15)continue;
    const center=mesh.getWorldPosition(new THREE.Vector3());
    const scale=mesh.getWorldScale(new THREE.Vector3());
    const radius=p.radiusBottom*Math.max(scale.x,scale.z);
    const half=p.height*scale.y/2;
    posts.push({type:'cylinder',args:[center.x,center.z,radius,center.y-half,center.y+half,'temizuya_column']});
  }
  return posts;
}

// A close-up finish for the existing basin, in pavilion-local metres. The photo
// is an appearance reference; these dimensions retain the inherited footprint.
// Call after refineEntranceObjects, before precinct-life registers the ladles.
export function refineTemizuyaDetails(group){
  if(!group?.isGroup||group.userData.zone!=='temizuya')return null;
  const previous=group.getObjectByName('temizuya-water-details');
  if(previous)return previous;
  const water=group.children.find(o=>o.userData.temizuyaBasin||(o.geometry?.type==='PlaneGeometry'&&o.rotation.x< -1));
  const ladles=group.children.filter(o=>o.userData.ladle);
  // Require the hollow-basin refinement. Never decorate the uncut legacy box.
  if(!water||water.position.y>.99||!ladles.length)return null;
  const details=new THREE.Group();details.name='temizuya-water-details';
  details.userData.reference='photo_7_2026-10-20_17-41-36.jpg';
  details.userData.dimensions='inherited basin 2.2 x 1.25 m; visual detail inferred';
  group.add(details);
  const stone=new THREE.MeshStandardMaterial({color:'#bdc0b9',map:basinGranite(),roughness:.86});
  const wet=new THREE.MeshStandardMaterial({color:'#253422',roughness:.32});
  // Instance colours are already the final moss colour. A dark material tint
  // would multiply them into near-black spots under the pavilion roof.
  const moss=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1});
  const box=(name,w,h,d,x,y,z,mat)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    mesh.name=name;mesh.position.set(x,y,z);mesh.receiveShadow=true;details.add(mesh);return mesh;
  };
  // Shallow runoff channel on the existing plinth: the thin dark water floor is
  // below its stone lips, rather than a second freestanding fountain.
  box('runoff-channel-floor',2.33,.018,.13,0,.297,.83,wet);
  box('runoff-channel-front-lip',2.44,.138,.064,0,.348,.925,stone);
  for(const x of [-1.19,1.19])box('runoff-channel-end',.055,.138,.19,x,.348,.795,stone);
  // Sparse, flattened growth stays at the lower wet seam and runoff channel.
  const patches=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),moss,58);
  patches.name='irregular-stone-moss';patches.receiveShadow=true;
  const dummy=new THREE.Object3D(),shade=new THREE.Color();let seed=713,count=0;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<58;i++){
    const x=-1.06+random()*2.12,edge=i<38;
    dummy.position.set(x,edge ? .377+random()*.057 : .307,edge ? .626 : .76+random()*.10);
    dummy.scale.set(.019+random()*.044,edge ? .009+random()*.015 : .0025,edge ? .004+random()*.008 : .026);
    dummy.rotation.set(0,0,random()*.5);dummy.updateMatrix();patches.setMatrixAt(count,dummy.matrix);
    shade.set('#666b39').multiplyScalar(.88+random()*.18);patches.setColorAt(count++,shade);
  }
  patches.instanceMatrix.needsUpdate=true;patches.instanceColor.needsUpdate=true;details.add(patches);
  // A dark hollow mouth makes the existing bamboo inlet read as a pipe rather
  // than a capped rod. Its centre matches the inherited falling water stream.
  const mouth=new THREE.Mesh(new THREE.CircleGeometry(.026,16),wet);
  mouth.name='bamboo-inlet-mouth';mouth.rotation.x=.109;mouth.position.set(.68,1.22,-.169);details.add(mouth);
  return details;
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

import * as THREE from 'three';
import {buildKeihanFareGateDetail,buildKeihanReaders} from './keihan-fare-gate-detail.mjs';

// A soft edge and dark binding on the same two-sided moving leaf. The outer
// dimensions and pivot stay identical for touch, camera and collision checks.
function fareGateLeaf(){
 const g=new THREE.BoxGeometry(.58,.52,.055,5,5,1),p=g.attributes.position;
 const colors=new Float32Array(3*p.count);
 const edge=new THREE.Color('#572e2a'),rim=new THREE.Color('#d6513b'),panel=new THREE.Color('#c44131');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);
  const ix=Math.round(Math.abs(x)/.29*2.5-.5),iy=Math.round(Math.abs(y)/.26*2.5-.5);
  const corner=ix===2&&iy===2 ? .016 : 0;
  p.setX(i,Math.sign(x)*([.218,.275,.29][ix]-corner));
  p.setY(i,Math.sign(y)*([.186,.245,.26][iy]-corner));
  // Pinch the soft safety edge and leave the centre proud of the binding.
  const band=Math.max(ix,iy);
  p.setZ(i,Math.sign(p.getZ(i))*[.0275,.026,.014][band]);
  const tint=band===2?edge:band?rim:panel,light=.98+.88*y-.12*ix;
  colors[i*3]=tint.r*light;colors[i*3+1]=tint.g*light;colors[i*3+2]=tint.b*light;
 }
 g.setAttribute('color',new THREE.BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}

// The existing housings define two 1.2 m lanes. Local animation, no mesh rebuilds.
export function installKeihanFareGates(station){
 if(!station?.built)return null;
 if(station.fareGateDetail?.group?.parent===station.group)return station.fareGateDetail;
 const floor=station.spec.platformFloor,z=station.spec.gate.center[2];
 const group=new THREE.Group();group.name='Keihan automatic Suica flaps';
 const leafGeometry=fareGateLeaf(),material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65});
 const readers=buildKeihanReaders(floor,z);group.add(readers);
 const lanes=[-304.2,-302.6].map(x=>{
  const leaves=[-1,1].map(side=>{const pivot=new THREE.Group();pivot.position.set(x+side*.60,floor+.52,z);const flap=new THREE.Mesh(leafGeometry,material);flap.position.x=-side*.29;pivot.add(flap);group.add(pivot);return {pivot,side};});
  return {x,leaves,open:0,near:false};
 });
 const detail=buildKeihanFareGateDetail(floor,z);group.add(detail.group);
 station.group.add(group);let previousTime=null,sequence=0,disposed=false;
 const state={sequence:0,open:[0,0]};
 const api={group,state,stats:detail.stats,setQuality(mode){if(disposed)return;const high=mode==='high'||mode==='ultra';readers.visible=!high;detail.group.visible=high;detail.stats.draws=high?detail.stats.batches:0;},update(position,time,paused=false){
  if(disposed)return;
  const dt=previousTime===null?0:Math.max(0,Math.min(.1,time-previousTime));previousTime=time;
  if(paused)return;
  for(const lane of lanes){
   const near=Math.abs(position[0]-lane.x)<.60&&Math.abs(position[2]-z)<(lane.near?3:2.3)&&Math.abs(position[1]-floor-1.7)<.8;
   if(near&&!lane.near)sequence++;
   lane.near=near;
   lane.open=THREE.MathUtils.clamp(lane.open+(near?1:-1)*dt/.28,0,1);
   for(const leaf of lane.leaves)leaf.pivot.rotation.y=leaf.side*lane.open*Math.PI/2;
  }
  state.sequence=sequence;state.open=lanes.map(l=>l.open);
 },canMove(from,to){
  if(disposed)return true;
  if(Math.min(from[1],to[1])>floor+2.6||Math.max(from[1],to[1])<floor-.3)return true;
  return !lanes.some(l=>l.open<.9&&Math.abs(to[0]-l.x)<.6&&Math.min(from[2],to[2])<=z+.12&&Math.max(from[2],to[2])>=z-.12);
 },dispose(){
  if(disposed)return;disposed=true;detail.dispose();
  const geometries=new Set(),materials=new Set();group.traverse(object=>{if(object.isMesh){geometries.add(object.geometry);for(const m of [object.material].flat())materials.add(m);}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());group.removeFromParent();
  if(station.fareGateDetail===api)delete station.fareGateDetail;
 }};
 station.fareGateDetail=api;return api;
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

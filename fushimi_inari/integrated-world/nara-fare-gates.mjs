import * as THREE from 'three';
import {ticketCases} from './nara-concourse.mjs';

// Six short black paddles, hinged inside the steel cases. The controller
// works in the hall's local frame, independent of the track tangent.
function paddle(){
 const g=new THREE.BoxGeometry(.036,.387,.52,1,6,4);
 const p=g.attributes.position,colors=new Float32Array(3*p.count);
 const rubber=new THREE.Color('#26272a'),rim=new THREE.Color('#56514e');
 for(let i=0;i<p.count;i++){
  const h=Math.abs(p.getY(i)),d=Math.abs(p.getZ(i));
  if(h>.18&&d>.24)p.setZ(i,p.getZ(i)*.85);
  (d>.24||h>.18?rim:rubber).toArray(colors,3*i);
 }
 g.setAttribute('color',new THREE.BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}

// The dial is printed on the housing. Only four triangles change when
// the visitor picks a light preset. No per-frame update or atlas upload.
function hallClock(station){
 const {local,publicFloor,frame}=station.spec,[x,z]=local(.389,0);
 const geometry=new THREE.BufferGeometry(),pos=new THREE.Float32BufferAttribute(new Float32Array(24),3);
 geometry.setAttribute('position',pos);
 geometry.setIndex([0,1,2,2,3,0,4,5,6,6,7,4]);
 geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.275);
 const hands=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:'#effe7b',side:THREE.DoubleSide}));
 hands.name='JR Inari · departure clock hands';
 hands.position.set(x,publicFloor+2.684,z);hands.rotation.y=frame.yaw;
 station.group.add(hands);
 function hand(i,t,r,w){
  const a=t*2*Math.PI,s=Math.sin(a),c=Math.cos(a);
  const point=(j,d,k)=>pos.setXYZ(i+j,i*.0005,d*c-k*s,-d*s-k*c);
  point(0,-.025,-w);point(1,-.025,w);point(2,r,.52*w);point(3,r,-.52*w);
 }
 function setMode(mode){
  const minutes=mode==='night'?20*60+19:mode==='gold'?17*60+51:10*60+8;
  hand(0,minutes/720,.153,.014);hand(4,minutes/60,.236,.011);
  pos.needsUpdate=true;
 }
 setMode(station.lightMode);
 return {hands,setMode,dispose(){hands.removeFromParent();geometry.dispose();hands.material.dispose();}};
}

const leafWidth=.52,hinge=.537;
const clamp=t=>Math.min(1,Math.max(0,t));
export function installNaraGates(station){
 if(!station?.built)return null;
 if(station.gates)return station.gates;
 const {frame,publicFloor,local}=station.spec,[x0,z0]=local(.15,0);
 const {east:[ux,uz],south:[vx,vz]}=frame;
 const center=[x0,publicFloor,z0],open=[0,0,0],state={open,sequence:0};
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66});
 const leaves=new THREE.InstancedMesh(paddle(),material,6);
 leaves.name='JR Inari · movable gate paddles';
 leaves.position.set(...center);
 leaves.rotation.y=frame.yaw;leaves.receiveShadow=true;
 leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 leaves.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.53,0),2.22);
 station.group.add(leaves);
 const matrix=new THREE.Matrix4();
 const lanes=ticketCases.slice(1).map((v,i)=>({v:(v+ticketCases[i])/2,direction:1,near:false}));
 function setLane(i){
  const t=open[i],angle=lanes[i].direction*t*t*(3-2*t)*Math.PI*.5;
  for(let j=0;j<2;j++){
   const side=j*2-1;
   matrix.makeRotationY(-side*angle);
   matrix.setPosition(leafWidth*.5*Math.sin(angle),.535,lanes[i].v+side*(hinge-leafWidth*.5*Math.cos(angle)));
   leaves.setMatrixAt(i*2+j,matrix);
  }
  leaves.instanceMatrix.needsUpdate=true;
 }
 for(let i=0;i<lanes.length;i++)setLane(i);
 let active=false;
 const clock=hallClock(station);
 const api={center,state,leaves,setMode:clock.setMode,update(position,dt,paused){
  if(paused)return;
  const x=position.x-x0,z=position.z-z0;
  if(!active&&(Math.abs(x)>4||Math.abs(z)>4))return;
  const u=x*ux+z*uz,v=x*vx+z*vz;
  const onFloor=Math.abs(position.y-publicFloor-1.7)<.68;
  active=false;
  for(let i=0;i<lanes.length;i++){
   const lane=lanes[i],inside=onFloor&&Math.abs(v-lane.v)<.62&&Math.abs(u)<(lane.near?2.15:1.79);
   if(inside&&!lane.near){
    if(open[i]===0)lane.direction=u<0?1:-1;
    state.sequence++;
   }
   lane.near=inside;
   const t=inside&&Math.abs(u)<.75?1:clamp(open[i]+(inside?1:-1)*clamp(dt*10)/2.25);
   if(t!==open[i]){open[i]=t;setLane(i);}
   if(t>0||inside)active=true;
  }
 },canMove(from,to){
  if(Math.abs(to[0]-x0)>3||Math.abs(to[2]-z0)>3)return true;
  if(Math.min(from[1],to[1])>publicFloor+2.58||Math.max(from[1],to[1])<publicFloor-.3)return true;
  const a=(from[0]-x0)*ux+(from[2]-z0)*uz,b=(to[0]-x0)*ux+(to[2]-z0)*uz;
  if(Math.min(a,b)>.13||Math.max(a,b)<-.13||Math.abs(b)>Math.abs(a)&&a*b>0)return true;
  const v=(to[0]-x0)*vx+(to[2]-z0)*vz;
  return !lanes.some((lane,i)=>Math.abs(lane.v-v)<.56&&open[i]<.93);
 },dispose(){
  if(station.gates!==api)return;
  clock.dispose();leaves.removeFromParent();leaves.dispose();material.dispose();leaves.geometry.dispose();delete station.gates;
 }};
 station.gates=api;return api;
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

import * as THREE from 'three';
import {graniteTread,graniteFaces,weatherPeakPlaza} from './ichinomine-granite.mjs';
import {buildNinomineLanding} from './ninomine-landing.mjs';

const close=(a,b)=>Math.abs(a-b)<.001;

// The first two steps have a narrow bare corner where the diagonal approach
// leaves the cross-path. Extend only that corner, along the existing coping.
function sannomineTurn(root,surfaces,stone){
 const first=surfaces.segments.find(s=>s.id==='way/1273249160');
 if(!first?.stair||Math.hypot(first.a[0]-878.963,first.a[2]+74.239)>.01)return false;
 const {a,b,width,ya}=first,dx=b[0]-a[0],dz=b[2]-a[2],run=Math.hypot(dx,dz);
 if(!(run>.01&&width>0&&Number.isFinite(width+ya)))return false;
 const {face,finish}=graniteFaces();
 const point=(u,v,y,light)=>[a[0]+(dx*v-dz*u)/run,y,a[2]+(dz*v+dx*u)/run,light];
 const inner=width/2,outer=v=>inner+.93*(3.1-v)/2.8;
 // Each course pitches gently back towards the existing flight. The narrow
 // dark joints close the surface so that no foot ray can fall through.
 for(let i=0;i<5;i++){
  const start=.30+.52*i,end=start+.52;
  const edge=(v,drop=0)=>point(outer(v),v,ya+.046+v*.01-drop,.71);
  const seam=(v,drop=0)=>point(inner,v,ya+.046+v*.01-drop,.95);
  face([seam(start),edge(start),edge(end-.014),seam(end-.014)],i%2?0xc7c5bb:0xd2ccbf);
  face([seam(end-.014),edge(end-.014),edge(end),seam(end)],0x837f72);
  face([edge(start,.37),edge(end,.37),edge(end),edge(start)],0x8b877a);
  if(!i)face([seam(start,.37),edge(start,.37),edge(start),seam(start)],0x7c776c);
  if(i===4)face([edge(end,.37),seam(end,.37),seam(end),edge(end)],0x716d60);
 }
 const mesh=new THREE.Mesh(finish(4),stone);
 mesh.name='Sannomine · dressed corner of the approach';
 mesh.receiveShadow=mesh.castShadow=true;mesh.userData.publicWalkSupport=true;
 root.add(mesh);mesh.updateWorldMatrix(true,false);
 return true;
}

// The broad rear collision volume stops behind the offerings. Preserve the
// actual 3.6/4.8 m clear stairs and leave the bell reachable from the top.
function protectAltar(compound,summit,colliders){
 const m=compound.matrixWorld.elements,yaw=Math.atan2(m[8],m[10]);
 const block=(u,v,w,d,h,tag)=>{
  const x=m[0]*u+m[8]*v+m[12],z=m[2]*u+m[10]*v+m[14];
  colliders.push({type:'box',args:[x,z,w/2,d/2,yaw,m[13],m[13]+h,tag]});
 };
 const width=summit?5.2:4.2,depth=summit?3.6:3.1;
 const stair=summit?2.4:1.8,terrace=summit?6.8:4.6,length=summit?11.5:8.2;
 block(0,depth*.32-1.35,1.46,.82,summit?1.72:1.6,'peak_offering_chest');
 for(const side of [-1,1]){
  // An exposed one-metre wall borders the steps. Keep the lower path
  // beside the platform open; its granite face is the only blocked area.
  block(side*(stair+terrace)/2,.2,terrace-stair,.10,1.02,'peak_terrace_edge');
  block(side*(terrace-.05),.25-length/2,.10,length,1.02,'peak_terrace_side');
  block(side*width*.28,-1.5,1.15,.66,2.18,'peak_offering_table');
  block(side*(summit?2.76:2.16),1.17,.68,2.61,1.37,'peak_stair_cheek');
  block(side*(summit?3.75:3.15),2.45,.62,.62,2.76,'peak_lantern');
 }
}

// Register before the public floor snapshot. Each new floor owns its exact
// triangles. No generic permission to walk on surrounding terrain is added.
export function buildPeakAccess(root,surfaces,materials,byId,colliders){
 if(root.userData.peakAccess)return root.userData.peakAccess;
 const report={ninomine:null,sannomine:false,stairs:0,colliders:0};
 const before=colliders.length;
 for(const owner of [...root.children]){
  const zone=owner.userData.zone,summit=zone==='summit';
  if(!owner.isGroup||!['sannomine','ninomine','summit'].includes(zone))continue;
  const compound=owner.children.find(o=>o.isGroup&&close(o.position.z,summit?-1.2:-1)&&
   o.children.some(c=>c.isGroup&&close(c.position.z,-1.35)&&close(c.position.y,1.02)));
  if(!compound)continue;
  const plaza=owner.children.find(o=>{
   const p=o.geometry?.parameters;
   return o.geometry?.type==='BoxGeometry'&&close(p.width,summit?21:12.5)&&close(p.depth,summit?22:13)&&close(p.height,.4);
  });
  if(plaza)weatherPeakPlaza(plaza,summit);
  compound.updateWorldMatrix(true,false);
  protectAltar(compound,summit,colliders);
  // The summit has already received graniteTread from refineIchinomine.
  if(summit)continue;
  const steps=compound.children.filter(o=>{
   const p=o.geometry?.parameters;
   return o.geometry?.type==='BoxGeometry'&&close(p.width,3.6)&&close(p.height,.17)&&close(p.depth,.4);
  }).sort((a,b)=>a.position.y-b.position.y);
  if(steps.length!==6||!materials.entryStoneMat)continue;
  const stone=materials.entryStoneMat.clone();
  stone.name=zone+' · weathered granite';stone.vertexColors=true;stone.color.set(0xffffff);
  stone.metalness=0;stone.roughness=.94;
  for(const [i,mesh] of steps.entries()){
   mesh.geometry=graniteTread(i,1.8);
   mesh.material=stone;mesh.userData.publicWalkSupport=true;
   report.stairs++;
  }
  if(zone==='ninomine')report.ninomine=buildNinomineLanding(root,surfaces,stone,byId.ninomine);
  else report.sannomine=sannomineTurn(root,surfaces,stone);
 }
 report.colliders=colliders.length-before;
 root.userData.peakAccess=report;
 return report;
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

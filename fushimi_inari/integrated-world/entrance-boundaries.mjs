import * as THREE from 'three';
import {entryWallRuns,entryGardenTiers} from './entrance-layout.mjs';
import {buildTerraceHedges} from './terrace-vegetation.mjs';
import {rigidPoint} from './spatial.mjs';

export function buildEntranceBoundaries(root,romon,features,surfaces,materials,colliders){
  const group=new THREE.Group();group.name='Romon terrace walls and mapped side handrail';
  const stone=materials.entryStoneMat,cap=stone.clone();cap.color.set('#8c9186');
  const rail=new THREE.MeshStandardMaterial({color:'#655b4b',metalness:.45,roughness:.55});
  const box=(w,h,d,x,y,z,mat,parent=group)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.receiveShadow=true;parent.add(mesh);};
  // Course joints are geometry gaps. Both runs stop outside the central stairs.
  const soil=new THREE.MeshStandardMaterial({color:'#34372a',roughness:1});
  for(const [start,end] of entryWallRuns)for(const tier of entryGardenTiers){
    const {front,back,base,top}=tier,height=top-base-.10,rows=2;
    const count=Math.ceil((end-start)/1.15),width=(end-start)/count;
    for(let row=0;row<rows;row++)for(let i=0;i<count;i++){
      box(width-.014,height/rows-.012,.34,start+(i+.5)*width,base+(row+.5)*height/rows,front,stone);
    }
    box(end-start+.08,.10,.46,(start+end)/2,top-.05,front,cap);
    box(end-start,.08,front-back,(start+end)/2,top-.12,(front+back)/2,soil);
    for(const x of [start,end])box(.22,top-base,front-back,x,(top+base)/2,(front+back)/2,stone);
    const p=rigidPoint([(start+end)/2,0,(front+back)/2],romon.source,romon.target,romon.yaw);
    colliders.push({type:'box',args:[p[0],p[2],(end-start)/2+.11,(front-back)/2+.23,romon.yaw,p[1]+base,p[1]+top+.45,'romon_terrace_wall']});
  }
  buildTerraceHedges(group);
  // Level landing at the mapped path endpoint; tile dimensions remain inferred.
  for(let ix=0;ix<5;ix++)for(let iz=0;iz<5;iz++)
    box(1.006,.12,1.044,-24.8+(ix+.5)*1.02,1.54,-3.4+(iz+.5)*1.058,stone);
  // Flush threshold drains: visible across the courtyard entrance at 01:40.
  // The west counterpart follows that construction vocabulary (inferred).
  const drain=new THREE.MeshStandardMaterial({color:'#303331',metalness:.35,roughness:.85});
  for(const [start,end,z]of [[-24.65,-19.85,-3.22],[-4.4,4.4,-5.24]]){
    box(end-start,.012,.20,(start+end)/2,1.607,z,drain);
    for(let x=start+.035;x<end;x+=.07)box(.023,.012,.19,x,1.618,z,rail);
    for(const side of [-1,1])box(end-start,.045,.075,(start+end)/2,1.589,z+side*.14,stone);
  }
  group.position.fromArray(romon.target);group.rotation.y=romon.yaw;
  group.translateX(-romon.source[0]);group.translateY(-romon.source[1]);group.translateZ(-romon.source[2]);root.add(group);
  const path=features.paths.find(p=>p.id==='way/626313854');
  if(!path)return;
  const handrails=new THREE.Group();handrails.name='Mapped west stair handrails';root.add(handrails);
  const a=path.points[0],b=path.points.at(-1),dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length;
  const cylinder=(from,to,r)=>{
    const start=new THREE.Vector3(...from),end=new THREE.Vector3(...to),delta=end.clone().sub(start);
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),8),rail);
    mesh.position.copy(start.add(end).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());handrails.add(mesh);
  };
  for(const side of [-1,1]){
    const points=[];
    for(let i=0;i<=6;i++){
      const t=i/6,cx=a[0]+dx*t,cz=a[2]+dz*t,x=cx+nx*2.13*side,z=cz+nz*2.13*side;
      const y=surfaces.height(cx,cz);points.push([x,y+.92,z]);
      cylinder([x,y,z],[x,y+.92,z],.025);
      colliders.push({type:'cylinder',args:[x,z,.045,y,y+1,'entrance_handrail']});
    }
    for(let i=1;i<points.length;i++)cylinder(points[i-1],points[i],.032);
  }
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

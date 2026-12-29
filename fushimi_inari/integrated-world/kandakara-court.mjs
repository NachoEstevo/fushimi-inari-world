import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {finishOffering} from './shrine-offering-set.mjs';
import {guardianDragon} from './kandakara-dragons.mjs';
import {restPavilion} from './kandakara-rest.mjs';
import {office} from './kandakara-office.mjs';
import {courtGarden} from './kandakara-garden.mjs';
import {courtLettering} from './kandakara-lettering.mjs';

// The office looks towards the main approach, the rest stop across the
// side path. Derive each local frame from the surveyed front edge.
const OFFICE='way/626313680',REST='way/626313673';
function site(features,surfaces,id){
 const b=features.buildings.find(o=>o.id===id),rest=id===REST;
 const ps=b?.points?.slice(0,-1);
 if(ps?.length!==(rest?4:8)||b.tags?.name!==(rest?'休憩所':'社務所')||
    !ps.every(p=>p?.length===3&&p.every(Number.isFinite)))return;
 const a=ps[rest?0:7],end=ps[rest?3:6],dx=end[0]-a[0],dz=end[2]-a[2];
 const x=(a[0]+end[0])/2,z=(a[2]+end[2])/2,yaw=Math.atan2(-dz,dx);
 const s=Math.sin(yaw),c=Math.cos(yaw);
 if(Math.abs(Math.hypot(dx,dz)-(rest?3.4:8.4))>.05||
    Math.hypot(x-(rest?384.13:378.66),z-(rest?74.23:63.35))>.12)return;
 const ring=ps.map(([u,,v])=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c]);
 const world=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
 const grade=(u,v)=>surfaces.renderedFloor?.(...world(u,v))??surfaces.height(...world(u,v));
 const y=grade(0,0)+(rest?.077:.108),foot=Math.min(...ring.map(p=>grade(...p)))-y-.17;
 if(!Number.isFinite(foot))return;
 return {x,y,z,yaw,s,c,foot,world,ring,ps};
}

// Restrict public support to the stone and the centre of the deck. A
// separate thin face below the boards keeps the player clear of the posts.
function paving(p,frame,rest){
 const count=rest?3:6,start=rest?-.15:.83,end=rest?1.45:3.54;
 const low=rest?.048:.066,high=rest?.11:.161;
 const width=rest?.81:.89;
 const point=(u,v,h)=>{
  const [x,z]=frame.world(u,v);
  return [x,frame.y+h,z];
 };
 const quad=(left,right,v,w,h,k,color)=>{
  p.face([point(left,v,h),point(left,w,k),point(right,w,k),point(right,v,h)],color);
 };
 for(let i=0;i<count;i++){
  const v=start+(end-start)*i/count,w=start+(end-start)*(i+1)/count;
  const h=low+(high-low)*i/count,k=low+(high-low)*(i+1)/count;
  const cut=i%2?.23:-.17;
  for(const [l,r,color] of [[-width,cut-.009,0xbdbbae],[cut-.009,cut+.009,0x68645b],[cut+.009,width,0xc6c3b8]]){
   quad(l,r,v,w-.021,h,k,color);
   quad(l,r,w-.021,w,k,k,0x746f63);
  }
  for(const u of [-width,width])p.face([point(u,v,h-.3),point(u,w,k-.3),point(u,w,k),point(u,v,h)],0x807a69);
 }
 p.face([point(-width,start,low-.31),point(width,start,low-.31),point(width,start,low),point(-width,start,low)],0x928c7a);
 if(rest)quad(-width,width,-2.11,start,.129,.129,0x665540);
}

function place(mesh,f){
 mesh.position.set(f.x,f.y,f.z);
 mesh.rotation.y=f.yaw;
 mesh.castShadow=false;
}

function guardians(group,materials,surfaces,a,colliders){
 const yaw=Math.atan2(a.tz,-a.tx),p=precinctPanels(group);
 const ground=(x,z)=>surfaces.renderedFloor?.(x,z)??surfaces.height(x,z);
 for(const side of [-1,1]){
  const u=side*1.84,v=.622;
  const x=a.x-u*a.tx+v*a.tz,z=a.z-u*a.tz-v*a.tx;
  const y=ground(x,z)+.085;
  if(!Number.isFinite(y))continue;
  guardianDragon({face:(pts,...tint)=>p.face(pts.map(([l,h,d])=>[u+l,h+y,v+d]),...tint)},side,-.285);
  colliders.push({type:'box',args:[x,z,.4,.4,yaw,y-.285,y+1.58,'kandakara_guardian']});
 }
 if(!p.vertexCount)return 0;
 courtGarden(p,a,ground);
 const tris=p.finish(group,materials,'Kandakara · guardians and bamboo');
 place(group.children.at(-1),{x:a.x,y:0,z:a.z,yaw});
 return tris;
}

// Footprints are mapped. The shop display, bench, roof pitches and paving
// are interpretive. Reference for the two guardians, the tablet and gifts:
// https://totteoki.kyoto.travel/34412/
export function buildKandakaraCourt(root,features,surfaces,materials,colliders,targets,effect,hall){
 const name='Kandakara · courtyard',prior=root.getObjectByName(name);
 if(prior)return prior.userData;
 const group=new THREE.Group(),builtIds=[];
 if(!hall?.built)return {builtIds};
 group.name=name;
 const front=site(features,surfaces,OFFICE),rest=site(features,surfaces,REST);
 const stones=precinctPanels(group);
 let triangles=guardians(group,materials,surfaces,hall.approach,colliders),shelter;
 if(front){
  const {x,y,z,s,c,world,foot,ring}=front;
  const panels=precinctPanels(group);
  const wish=office(panels,ring,foot);
  const batch=finishOffering(panels,group,materials,targets,{
   title:'Kandakara · Kanae-bina',prompt:'Hang a paper wish',proximity:true,reach:2.35,
   focus:{x:x+s*.4,y:y+1.37,z:z+c*.4,nx:s,nz:c,halfWidth:1.26,halfHeight:.38},
   message:'Your red paper doll hangs in the shrine office.',effect,sound:'paper'
  },wish);
  triangles+=batch.triangles;
  place(batch.mesh,front);paving(stones,front,false);
  colliders.push({type:'box',args:[...world(0,-3.08),4.2,3.43,front.yaw,y+foot,y+2.6,'kandakara_office']});
  builtIds.push(OFFICE);
 }
 if(rest){
  const p=precinctPanels(group);
  restPavilion(p,rest.foot);
  triangles+=p.finish(group,materials,'Kandakara · rest pavilion');
  place(group.children.at(-1),rest);paving(stones,rest,true);
  for(const u of [-1.34,1.34])for(const v of [-.34,-2.96])
   colliders.push({type:'box',args:[...rest.world(u,v),.09,.09,rest.yaw,rest.y,rest.y+2.27,'kandakara_rest_post']});
  shelter={id:'kandakara-rest',points:rest.ps.map(p=>p.slice()),floor:rest.y+.14,roofY:rest.y+2.25};
  builtIds.push(REST);
 }
 if(stones.vertexCount){
  triangles+=stones.finish(group,materials,'Kandakara · office and shelter paths');
  const mesh=group.children.at(-1);
  mesh.castShadow=false;mesh.userData.publicWalkSupport=true;
 }
 triangles+=courtLettering(group,front,rest,hall);
 if(group.children.length)root.add(group);
 group.userData={builtIds,triangles,batches:group.children.length,shelter};
 return group.userData;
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

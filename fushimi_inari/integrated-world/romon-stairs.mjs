import * as THREE from 'three';
import {rotateXZ,rigidPoint} from './spatial.mjs';
import {cutGraniteSteps,slopingBorders} from './granite-steps.mjs';
import {entryFlights} from './entry-profile.mjs';

const stairs='way/626313865',passage='way/626177624';
const near=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])<.001;

// Only these two mapped ways meet on the GLB stair itself. The OSM stair
// starts on the plaza and its upper node is still 2.10 m short of the door.
// Preserve the path graph and both outside mouths, letting the architectural
// flight own all the visible steps, including the middle of the walkway.
export function buildRomonStairs(romon,network,materials){
  const group=new THREE.Group();group.name='Romon podium approach adapter';
  cutGraniteSteps(group,materials.entryStoneMat,entryFlights,'Rōmon · granite treads and risers');
  slopingBorders(group,materials.entryStoneMat,entryFlights,'Rōmon · inclined stone cheek walls');
  const a=network.segments.filter(s=>s.id===stairs),b=network.segments.filter(s=>s.id===passage);
  const ox=romon.target[0],oz=romon.target[2],datum=romon.target[1]-romon.source[1];
  const c=Math.cos(romon.yaw),s=Math.sin(romon.yaw),local=p=>rotateXZ(p[0]-ox,p[2]-oz,-romon.yaw);
  if(!a.length||!b.length||!near(a[0].a,b.at(-1).b)||local(a.at(-1).b)[1]<8||local(b[0].a)[1]>-5.1)return {group,colliders:[],adapted:false};
  const front=network.segments.find(m=>m.id==='way/899428254'&&near(m.a,a.at(-1).b));
  const rear=network.segments.find(m=>m.id==='way/626177625'&&near(m.b,b[0].a));
  if(!front||!rear)return {group,colliders:[],adapted:false};
  for(const segment of [...a,...b])segment.romonPodium=true;
  const landings=[],positions=[],uv=[];
  const mouth=(segment,forward)=>{
    const [ax,az]=local(segment.a),[bx,bz]=local(segment.b),dx=bx-ax,dz=bz-az;
    const length=Math.hypot(dx,dz),w=segment.width/2;
    const x=forward?ax:bx,z=forward?az:bz,y=(forward?segment.ya:segment.yb)-datum;
    const dir=Math.sign(dz);
    return [-1,1].map(side=>[x+side*w*dir*dz/length,y,z-side*w*dir*dx/length]);
  };
  const row=(z,y,w=1.5)=>[[-w,y,z],[w,y,z]];
  function slab(lower,upper){
    const [a,b]=lower,[c,d]=upper;
    for(const tri of [[a,b,d],[a,d,c]]){
      for(const p of tri){positions.push(...p);uv.push(p[0]/2,p[2]/2);}
      landings.push(tri);
    }
  }
  slab(mouth(front,true),row(6.5,.047));
  slab(row(3.408,2.108),row(-3.408,2.108));
  slab(row(-5,1.612),mouth(rear,false));
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,materials.precinctPaving);mesh.receiveShadow=true;
  mesh.name='Rōmon · joined walk, porch and apron';group.add(mesh);
  function support(x,z){
    const dx=x-ox,dz=z-oz;
    if(dx< -12||dx>7||Math.abs(dz)>6)return;
    const u=dx*c-dz*s,v=dx*s+dz*c;
    for(const {start,end,count,bottom,rise,width}of entryFlights){
      if(Math.abs(u)>width/2)continue;
      const t=(v-start)/(end-start);
      if(t>=0&&t<=1)return datum+bottom+rise*Math.min(count,Math.floor(t*count)+1)/count;
    }
    for(const [[ax,ay,az],[bx,by,bz],[cx,cy,cz]] of landings){
      const area=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);
      const h=((u-ax)*(cz-az)-(v-az)*(cx-ax))/area;
      const k=((bx-ax)*(v-az)-(bz-az)*(u-ax))/area;
      if(h>=-1e-7&&k>=-1e-7&&h+k<=1.0000001)return datum+ay+(by-ay)*h+(cy-ay)*k;
    }
  }
  const height=network.height,terrain=network.terrainHeight,sample=network.sample;
  network.height=(x,z)=>support(x,z)??height(x,z);
  network.terrainHeight=(x,z)=>{
    const base=terrain(x,z),top=support(x,z);
    return top===undefined?base:Math.min(base,top-.102);
  };
  network.sample=(x,z)=>{
    const hit=sample(x,z);
    if(hit?.segment.romonPodium)hit.height=support(x,z)??hit.height;
    return hit;
  };
  const colliders=[];
  for(const f of entryFlights)for(const side of [-1,1]){
    const [x,,z]=rigidPoint([side*(f.width/2-.012),0,(f.start+f.end)/2],romon.source,romon.target,romon.yaw);
    colliders.push({type:'box',args:[x,z,.153,Math.abs(f.end-f.start)/2+.096,romon.yaw,datum+f.bottom-.05,datum+f.bottom+f.rise+.44,'romon_stair_edge']});
  }
  return {group,colliders,support,adapted:true};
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

import * as THREE from 'three';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

// Inferred link from the last surveyed step to the exposed edge of the
// Ninomine court. All dimensions are metres. No changes to mapped geography.
export function buildNinomineLanding(root,surfaces,stone,site) {
  const end=surfaces.segments.findLast(s=>s.id==='way/1271063748');
  if(!site?.target||!end?.stair||!(end.width>1&&end.width<3)||Math.hypot(end.b[0]-1042.127,end.b[2]+4.141)>.01)return null;
  const [x,,z]=end.b,[cx,cy,cz]=site.target,yaw=site.yaw+Math.PI/2;
  const dx=x-end.a[0],dz=z-end.a[2],run=Math.hypot(dx,dz),fx=dx/run,fz=dz/run;
  // Forward follows the last existing tread. Cut the landing on the front
  // edge of the rotated 12.5 x 13 m granite apron, avoiding a coplanar seam.
  const normalX=Math.sin(yaw),normalZ=Math.cos(yaw);
  const a=(x-cx)*normalX+(z-cz)*normalZ-6.5,b=fx*normalX+fz*normalZ,c=fx*normalZ-fz*normalX;
  const half=end.width/2,top=cy+.05,low=end.yb;
  // The final stair points east of the shrine door. Flare its left edge
  // to follow the actual line of sight to the bell as well as the way axis.
  const flare=.4;
  const skew=u=>flare*(half-u)/end.width;
  const limit=u=>-(a+c*u)/(b-c*skew(u));
  const rise=(top-low)/4;
  if(!(rise>.1&&rise<.21&&limit(-half)>3&&limit(half)<7.5))return null;
  const positions=[],colors=[],uv=[],treads=[];
  const vertex=(t,v,h,k)=>{
    const u=t-skew(t)*v;
    const border=Math.min(half-t,t+half);
    const wet=Math.max(0,1-border/.28)*(.18+.07*Math.sin(17*v+3*u));
    return [x+fx*v-fz*u,h,z+fz*v+fx*u,k*(1-wet),u,h+v];
  };
  function quad(p,q,r,s,tone=1,walkable=false) {
    for(const [x,y,z,k,u,v] of [p,q,r,p,r,s]){
      positions.push(x,y,z);
      if(walkable)treads.push(x,y,z);
      colors.push(.76*tone*k,.745*tone*k,.70*tone*k);
      uv.push(u*4,v*4);
    }
  }
  const depth=.40;
  const left=-half,right=half;
  function course(i,v,w,level){
    // Split stone runs and model the lip, keeping both walking surfaces level.
    const cut=i>=4?.12:i%2?.28:-.28;
    const strips=[[left,left+.21,.91],[left+.21,cut-.009,1],[cut-.009,cut+.009,.53],
      [cut+.009,right-.21,.96],[right-.21,right,.94]];
    for(const [l,r,tint] of strips){
      const start=(u,y,k)=>vertex(u,v(u),y,k);
      const face=(u,y,k)=>vertex(u,v(u)+.014,y,k);
      const shade=tint*(1+.025*Math.sin(i*4.51+l));
      if(i<4){
        quad(start(l,level-rise-.025,.45),start(r,level-rise-.025,.45),start(r,level-.012,.82),start(l,level-.012,.82),shade);
        quad(start(l,level-.012,.82),start(r,level-.012,.82),face(r,level,1.16),face(l,level,1.16),shade,true);
      }
      const p=(u,k)=>i<4?face(u,level,k):start(u,level,k);
      const front=(u,k)=>vertex(u,w(u),level,k);
      if(i<4)quad(p(l,1.01),p(r,1.01),front(r,.78),front(l,.78),shade,true);
      else{
        const bed=u=>vertex(u,w(u)-.014,level,.91);
        quad(p(l,1.01),p(r,1.01),bed(r),bed(l),shade,true);
        quad(bed(l),bed(r),front(r,.31),front(l,.31),shade*.68,true);
      }
    }
    for(const u of [left,right]){
      const wall=[vertex(u,v(u),low-.4,.43),vertex(u,w(u),low-.4,.43),vertex(u,w(u),level,.73),vertex(u,v(u),level,.82)];
      quad(...(u>0?wall:wall.reverse()));
    }
  }
  for(let i=0;i<4;i++)course(i,()=>i*depth,()=>(i+1)*depth,low+(i+1)*rise);
  const stepEnd=4*depth;
  for(let j=0;j<7;j++){
    const at=(u,k)=>stepEnd+(limit(u)-stepEnd)*k/7;
    course(j+4,u=>at(u,j),u=>at(u,j+1),top);
  }
  const geom=new THREE.BufferGeometry();
  for(const [key,arr,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])geom.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
  geom.computeVertexNormals();
  const mesh=new THREE.Mesh(geom,stone);
  mesh.name='Ninomine · four granite steps and oblique landing';
  mesh.receiveShadow=mesh.castShadow=true;
  mesh.userData.publicWalkSupport=true;root.add(mesh);mesh.updateWorldMatrix(true,false);
  // At the high end the apron is more than a single riser above the DEM.
  // Derive the probe datum and stone footfalls from the same top triangles,
  // including their bevels and taper. Keep bounds out of the global raycast.
  geom.computeBoundingBox();
  const {min,max}=geom.boundingBox,support=makeShoulderTriangleHeight(new Float32Array(treads));
  const floor=(x,z)=>x<min.x||x>max.x||z<min.z||z>max.z?null:support(x,z);
  const {height,sample}=surfaces;
  surfaces.height=(x,z)=>floor(x,z)??height(x,z);
  surfaces.sample=(x,z)=>{
    const y=floor(x,z);
    return y===null?sample(x,z):{height:y,distance:0,segment:end};
  };
  return {steps:4,rise,triangles:positions.length/9,source:end.id};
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

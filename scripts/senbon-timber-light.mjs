import * as THREE from 'three';
import {TIMBER_ATLAS} from '../fushimi_inari/integrated-world/senbon.mjs';
import {routeSpec} from '../fushimi_inari/integrated-world/route-spec.mjs';
import {SUN_DIRECTIONS} from '../fushimi_inari/integrated-world/atmosphere-profile.mjs';

// Four profiles for the painted nuki, in the same order as the shader:
// back, soffit, front and top. Smaller trim and wedges inherit their light.
const profiles=[[2.05,-.065,0,-1],[1.98,0,-1,0],[2.05,.065,0,1],[2.12,0,1,0]];
const {width,height}=TIMBER_ATLAS;
function receivers(group){
  const points=new Float32Array(width*height*3),normals=new Float32Array(points.length);
  const m=new THREE.Matrix4(),normal=new THREE.Matrix3(),p=new THREE.Vector3();
  const s=routeSpec.senbon;
  const [a,b,beams]=group.children.filter(mesh=>mesh.isInstancedMesh);
  for(const mesh of [a,b,beams]){
    const {timberOrigin:origins,headerTrim:trim}=mesh.geometry.attributes;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);normal.getNormalMatrix(m);
      const u=origins.getX(i),v=origins.getY(i);
      const sample=(col,row,x,y,z,nx,ny,nz)=>{
        if(v+row>=height)throw Error('Too many gates for the timber atlas');
        const k=((v+row)*width+u+col)*3;
        p.set(x,y,z).applyMatrix4(m);
        if(trim){
          const inset=Math.max(0,x*trim.getZ(i)-.98);
          p.x+=inset*trim.getX(i);p.z+=inset*trim.getY(i);
        }
        p.toArray(points,k);
        p.set(nx,ny,nz).applyMatrix3(normal).normalize().toArray(normals,k);
      };
      if(mesh===beams){
        for(let j=0;j<32;j++)for(const [row,[y,z,ny,nz]]of profiles.entries()){
          sample(j,row+24,2.55*(j/31-.5),y,z,0,ny,nz);
        }
      }else{
        for(let j=0;j<16;j++){
          const theta=j*Math.PI*2/15,x=Math.sin(theta),z=Math.cos(theta);
          for(let k=0;k<24;k++){
            const y=(s.height-.16)*k/23;
            const radius=y<s.blackBaseHeight?.083-y*.004/s.blackBaseHeight:s.pillarDiameter*(.5-.02*k/23);
            sample(j,k,x*radius,y,z*radius,x,0,z);
          }
        }
      }
    }
  }
  return {points,normals};
}

export async function timberField(group,lights,trace,canopy){
  const {points,normals}=receivers(group);
  const raw=await trace(points,normals),output=Buffer.alloc(width*height*4);
  const day=new THREE.Vector3(...SUN_DIRECTIONS.day).normalize(),gold=new THREE.Vector3(...SUN_DIRECTIONS.gold).normalize();
  const n=new THREE.Vector3();
  const quant=(x,count)=>Math.round(Math.round(Math.max(0,Math.min(1,x))*count)*255/count);
  for(let i=0;i<points.length;i+=3){
    const x=points[i],y=points[i+1],z=points[i+2],k=i/3*4;
    if(!x)continue;
    n.fromArray(normals,i);
    const {sky,patch}=canopy(x,z);
    let warm=0;
    for(const [a,b,c]of lights){
      const dx=a-x,dy=b-y,dz=c-z,d=dx*dx+dy*dy+dz*dz;
      if(d>42)continue;
      const cosine=Math.max(0,(dx*n.x+dy*n.y+dz*n.z)/Math.sqrt(d+.01));
      warm+=(.54+.46*cosine)/(1+d*.96);
    }
    output[k]=quant((1-raw[i]/63)*(.56+.44*sky),31);
    output[k+1]=quant(raw[i+1]/255*Math.max(0,n.dot(day))*patch,31);
    output[k+2]=quant(raw[i+2]/255*Math.max(0,n.dot(gold))*(.37+.63*patch),31);
    output[k+3]=128+(quant(warm,31)>>1);
  }
  return output;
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

import {AdditiveBlending,BufferGeometry,DataTexture,DynamicDrawUsage,Float32BufferAttribute,LinearFilter,LinearMipmapLinearFilter,MathUtils,Mesh,MeshBasicMaterial,Quaternion,Sphere,Vector3} from 'three';

// A few late-spring lights over the near reeds, not a world-space haze.
// The glow and tiny luminous abdomen share a single radial opacity profile.
function glow(){
 const n=64,texels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const d=Math.hypot(x-31.5,y-31.5)/32,j=(y*n+x)*4;
  texels[j]=texels[j+1]=texels[j+2]=255;
  texels[j+3]=Math.round(255*Math.min(1,Math.exp(-d*d*226)+.18*Math.exp(-d*4.7)));
 }
 const map=new DataTexture(texels,n,n);
 map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.needsUpdate=true;
 return map;
}

export function createShinikeFireflies(level){
 const count=44,lights=[],indices=[],uv=[];
 let seed=18141;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<count;i++){
  const d=1.2+random()*17,w=.74+random()**2*4.7;
  lights.push({
   x:542.674-.419*d+.908*w,z:-127.706+.908*d+.419*w,
   y:level+.43+random()**2*1.27,
   phase:random()*Math.PI*2,tempo:.78+.47*random(),radius:.092+random()*.071
  });
  const j=i*4;
  indices.push(j,j+1,j+2,j+2,j+3,j);uv.push(0,0,1,0,1,1,0,1);
 }
 const geometry=new BufferGeometry(),positions=new Float32BufferAttribute(new Float32Array(count*12),3);
 const colors=new Float32BufferAttribute(new Float32Array(count*12),3);
 geometry.setIndex(indices);
 geometry.setAttribute('position',positions.setUsage(DynamicDrawUsage));
 geometry.setAttribute('color',colors.setUsage(DynamicDrawUsage));
 geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
 geometry.boundingSphere=new Sphere(new Vector3(541,level+1,-118),14);
 const map=glow();
 const material=new MeshBasicMaterial({map,blending:AdditiveBlending,vertexColors:true,
  transparent:true,depthWrite:false,fog:false,toneMapped:false});
 const mesh=new Mesh(geometry,material);
 mesh.name='Shin-ike · evening fireflies';
 mesh.renderOrder=2;mesh.visible=false;mesh.userData.environmentTransient=true;
 const right=new Vector3(),up=new Vector3();
 const lastEye=new Vector3(),lastRotation=new Quaternion();
 let lastTime,lastLight;
 function update(camera,seconds,light,season,raining){
  const dusk=light==='gold',eye=camera.position;
  const dx=eye.x-541,dz=eye.z+118;
  mesh.visible=season==='spring'&&!raining&&(dusk||light==='night')&&dx*dx+dz*dz<32*32&&Math.abs(eye.y-level)<12;
  if(!mesh.visible)return;
  if(lastTime===seconds&&lastLight===light&&lastEye.equals(eye)&&lastRotation.equals(camera.quaternion))return;
  lastTime=seconds;lastLight=light;
  lastEye.copy(eye);lastRotation.copy(camera.quaternion);
  right.set(1,0,0).applyQuaternion(camera.quaternion);
  up.set(0,1,0).applyQuaternion(camera.quaternion);
  const fade=1-MathUtils.smoothstep(dx*dx+dz*dz,18*18,32*32);
  for(let i=0;i<count;i++){
   const p=lights[i],t=seconds*p.tempo,a=p.phase;
   const x=p.x+.39*Math.cos(t*.72+a),z=p.z+.54*Math.sin(t*.64+a);
   const y=p.y+.19*Math.sin(t*1.2+a)+.08*Math.sin(t*2.4);
   const wave=MathUtils.smoothstep(Math.sin(t*1.94+a+.5*Math.sin(seconds*.79)),.05,.98);
   const value=fade*wave*(dusk?.73:1.48),size=p.radius*(.72+.28*wave);
   for(let k=0;k<4;k++){
    const u=k===1||k===2?size:-size,v=k<2?-size:size;
    positions.setXYZ(i*4+k,x+u*right.x+v*up.x,y+u*right.y+v*up.y,z+u*right.z+v*up.z);
    colors.setXYZ(i*4+k,value*.86,value,value*.19);
   }
  }
  positions.needsUpdate=colors.needsUpdate=true;
 }
 return {mesh,update,dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();map.dispose();}};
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

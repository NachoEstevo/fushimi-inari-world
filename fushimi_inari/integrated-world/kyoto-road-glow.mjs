import * as THREE from 'three';

// Two soft lobes per car, projected onto the moving tangent of the road.
// A single additive batch serves all buses, vans and taxis. No dynamic
// light sources, depth texture, post-process or offscreen render target.
function headlightMask(){
 const n=64,bytes=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)/n,t=Math.abs((j+.5)/n-.5);
  const side=(t-.152)/(.071+.174*u);
  const alpha=Math.min(1,u*10)*(1-u)**1.51*Math.exp(-2*side*side);
  const k=(j*n+i)*4;
  bytes[k]=bytes[k+1]=bytes[k+2]=255;bytes[k+3]=Math.round(alpha*255);
 }
 const map=new THREE.DataTexture(bytes,n,n);
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearFilter;
 map.needsUpdate=true;
 return map;
}

export function roadGlow(scene,count,gradeAt){
 const map=headlightMask();
 const material=new THREE.MeshBasicMaterial({map,transparent:true,blending:THREE.AdditiveBlending,
  depthWrite:false,toneMapped:false,fog:false});
 const plane=new THREE.PlaneGeometry(1,1);
 plane.rotateX(-Math.PI/2);
 const mesh=new THREE.InstancedMesh(plane,material,count*2);
 mesh.name='Kyoto · light on the road';mesh.frustumCulled=false;mesh.count=0;
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 scene.add(mesh);
 const transform=new THREE.Object3D(),tint=new THREE.Color(),far={};
 function pool(car,yaw,grade,amount,span,width,side,level,wet){
  const u=Math.cos(yaw),v=-Math.sin(yaw);
  const reach=side*(car.half-.27),end=reach+side*span;
  far.x=car.x+end*u;far.z=car.z+end*v;
  const start=car.y+grade*reach;
  const finish=gradeAt(far),middle=(end+reach)*.5;
  transform.position.set(car.x+middle*u,(start+finish)*.5+.037,car.z+middle*v);
  transform.rotation.set(0,yaw+(side<0?Math.PI:0),Math.atan2(finish-start,span),'YXZ');
  transform.scale.set(span,1,width);
  transform.updateMatrix();
  const k=level*amount;
  if(side===1)tint.setRGB(k,.857*k,(.6+wet*.16)*k);
  else tint.setRGB(k,.063*k,.031*k);
  mesh.setMatrixAt(mesh.count,transform.matrix);
  mesh.setColorAt(mesh.count++,tint);
 }
 return {
  begin(){mesh.count=0;},
  add(car,yaw,grade,d2,intensity,rain){
   const fade=1-THREE.MathUtils.smoothstep(d2,24**2,64**2);
   const k=fade*intensity;
   if(k<=0)return;
   const w=car.kind===2?5.91:4.27;
   pool(car,yaw,grade,.112+rain*.071,6.5+rain*2.63,w,1,k,rain);
   if(car.speed<6||rain>.05){
    const stop=1-THREE.MathUtils.smoothstep(car.speed,0,6);
    pool(car,yaw,grade,.044*stop+.026*rain,1.97+rain*2.5,w*.936,-1,k,rain);
   }
  },
  end(){
   mesh.visible=mesh.count>0;
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
  },
  dispose(){mesh.removeFromParent();mesh.dispose();plane.dispose();material.dispose();map.dispose();}
 };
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

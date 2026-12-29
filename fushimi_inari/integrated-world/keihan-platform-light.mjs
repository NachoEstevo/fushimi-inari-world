import * as THREE from 'three';

// Four affine charts in the same two textures. Keep the map coordinates
// independent of batching and of the normal/roughness repeats on UV0.
// The last texel rows fade to neutral beyond the furnished platform.
export const PLATFORM_UV={span:32,start:-205,end:-147,width:640,height:1392};
export function platformUV(chart,x,h,z,spec){
  const {span,start,end}=PLATFORM_UV;
  if(chart==='ramp'){
    const {rampFoot:a,rampHead:b}=spec.gate;
    const dx=a[0]-b[0],dz=a[2]-b[2],d=Math.hypot(dx,dz);
    const u=((x-b[0])*dz-(z-b[2])*dx)/d,v=((x-b[0])*dx+(z-b[2])*dz)/d;
    return [(29.7+u)/span,(3+v)/(end-start)];
  }
  const u=chart==='wall'?24.3+h:x< -311?13.5+x+324:x+310.5;
  return [u/span,(z-start)/(end-start)];
}

// Start both transfers while the terrain is being prepared. A failed
// request leaves the fallback materials, entrance and walk wholly usable.
export async function loadKeihanLight(){
  if(typeof globalThis.document?.createElementNS!=='function')return null;
  const load=async(file,name)=>{
    try{
      const t=await new THREE.TextureLoader().loadAsync(file);
      t.name=name;t.flipY=false;t.channel=1;t.anisotropy=4;
      t.colorSpace=THREE.NoColorSpace;
      return t;
    }catch{return null;}
  };
  const [ao,light]=await Promise.all([
    load(new URL('../assets/textures/keihan/occlusion-v1.webp',import.meta.url).href,'KH34 · sky and contact'),
    load(new URL('../assets/textures/keihan/practicals-v1.webp',import.meta.url).href,'KH34 · light from fittings')
  ]);
  if(!ao||!light){ao?.dispose();light?.dispose();return null;}
  return {ao,light};
}

export function lightPlatform(group,spec,maps,ramp){
  if(!maps)return;
  for(const mesh of group.children){
    const m=mesh.material;
    const role=m?.userData?.stationSurfaceRole;
    if(!role&&m!==ramp)continue;
    const chart=m===ramp?'ramp':role==='platform-wall'?'wall':'deck';
    const g=mesh.geometry,p=g.attributes.position,uv=new Float32Array(2*p.count);
    for(let i=0;i<p.count;i++){
      uv.set(platformUV(chart,p.getX(i),p.getY(i)-spec.platformFloor,p.getZ(i),spec),2*i);
    }
    g.setAttribute('uv1',new THREE.BufferAttribute(uv,2));
    m.aoMap=maps.ao;m.userData.skyCoverBaked=true; // this field already sees the roof
    m.lightMap=maps.light;
    m.lightMapIntensity=chart==='wall'?4.3:chart==='ramp'?2.85:2.4;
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

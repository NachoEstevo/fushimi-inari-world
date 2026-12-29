import * as THREE from 'three';

// Opaque, tiled aggregate with small contact shadows baked into the albedo.
// One sampler also supplies relief. Only two 34 cm strips use this surface.
export function senbonGravel(){
  const w=128,h=704,pixels=new Uint8ClampedArray(w*h*4);
  let seed=8387;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<pixels.length;i+=4){
    const shade=34+random()*24;
    pixels[i]=shade+4;pixels[i+1]=shade;pixels[i+2]=shade-6;pixels[i+3]=255;
  }
  function pebble(x,y,r,aspect,angle,value,warm){
    const c=Math.cos(angle),s=Math.sin(angle),inv=1/r,limit=Math.ceil(r+1);
    for(let j=-limit;j<=limit;j++)for(let i=-limit;i<=limit;i++){
      const u=(c*i+s*j)*inv,v=(c*j-s*i)*inv/aspect,d=u*u+v*v;
      if(d>1.15)continue;
      const k=(((y+j+h)%h)*w+(x+i+w)%w)*4;
      const light=value* (.68+.5*(1-d)-.22*j*inv)+random()*19;
      const shade=d>1?pixels[k]*.49:light;
      pixels[k]=shade+warm;pixels[k+1]=shade+.25*warm;pixels[k+2]=shade+3-warm*.6;
    }
  }
  for(let i=0;i<5100;i++){
    const n=random(),r=1.15+random()*3.7;
    pebble(Math.floor(random()*w),Math.floor(random()*h),r,.48+random()*.47,random()*Math.PI,58+n*92,n>.79?9:-3);
  }
  for(let i=0;i<33;i++)pebble(Math.floor(random()*w),Math.floor(random()*h),3+random()*6,.28,random()*Math.PI,104,44);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const edge=Math.min(i,w-1-i),ambient=.59+.41*Math.min(1,edge/24);
    const n=(j*w+i)*4;
    pixels[n]*=ambient;pixels[n+1]*=ambient;pixels[n+2]*=ambient;
  }
  const map=new THREE.DataTexture(new Uint8Array(pixels.buffer),w,h);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.anisotropy=8;map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({map,roughness:.98,bumpMap:map,bumpScale:.008});
}

// Two transverse cast-iron grilles meet on the bisector. The slots and
// bearing strips share one small tile and sit flush with the walking surface.
export function senbonDrain(){
  const w=256,h=128,pixels=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4,x=i%8,y=(j+2)%31,edge=j<6||j>=122;
    const n=(edge||i<4||y<3?80:x<2?105:x===2?64:26)+((i*97^j*547)%12);
    pixels[k]=n+5;pixels[k+1]=n+1;pixels[k+2]=n-2;pixels[k+3]=255;
  }
  const map=new THREE.DataTexture(pixels,w,h);map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=THREE.RepeatWrapping;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.004,roughness:.59,metalness:.32});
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

import * as THREE from 'three/webgpu';
import {attribute,positionWorld,texture,uniform,vec2,vec3} from 'three/tsl';

// A single, repeating surface sheet. Its channels store turf blades,
// compacted sand and sawn granite. Assignment is constant on each face.
// Using metres for UVs preserves scale through narrow, clipped triangles.
function finishMap(name){
 const n=128,p=new Uint8Array(n*n*4);
 let seed=80534;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=4*(j*n+i),noise=rand();
  const low=12*Math.cos(i*Math.PI/16)*Math.sin(j*Math.PI/8)+9*Math.sin((i+j)*Math.PI/4);
  p[k]=Math.max(65,116+96*noise+low);
  p[k+1]=noise<.017?81:151+91*rand()+low*.5;
  const x=(i+32*Math.floor(j/32))%64,y=j%32;
  p[k+2]=x===0||y===0?106:x===1||y===1?243:182+35*rand()+low*.22;
  p[k+3]=255;
 }
 for(let i=0;i<1947;i++){
  const x=Math.floor(rand()*n),y=Math.floor(rand()*n),a=rand()*Math.PI;
  const l=1+Math.floor(rand()*5),v=rand()>.58?215+rand()*38:69+rand()*32;
  for(let j=0;j<l;j++){
   const u=Math.round(x+j*Math.cos(a))%n,w=Math.round(y+j*Math.sin(a))%n;
   p[4*(w*n+u)]=v;
  }
 }
 const map=new THREE.DataTexture(p,n,n);
 map.name='Kyoto · '+name+' garden surfaces';
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=true;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.anisotropy=4;map.needsUpdate=true;
 return map;
}

function shadeMap(name,left,top,span,shadow){
 const n=512,scale=n/span;
 const p=new Uint8Array(n*n*2);
 for(let k=0;k<p.length;k+=2)p[k]=255;
 // The two channels store contact shadow and a warm nighttime wash.
 function mark(x,z,w,d,shade,glow=0,angle=0){
  const a=(x-left)*scale-.5,b=(z-top)*scale-.5;
  const c=Math.cos(angle),s=Math.sin(angle);
  const r=(Math.abs(c)*w+Math.abs(s)*d)*scale,l=(Math.abs(s)*w+Math.abs(c)*d)*scale;
  const right=Math.min(n-1,a+r),bottom=Math.min(n-1,b+l),u=1/(w*scale),v=1/(d*scale);
  for(let j=Math.max(0,Math.ceil(b-l));j<=bottom;j++)for(let i=Math.max(0,Math.ceil(a-r));i<=right;i++){
   const dx=i-a,dz=j-b,t=1-((c*dx-s*dz)*u)**2-((s*dx+c*dz)*v)**2;
   if(t<=0)continue;
   const k=2*(j*n+i),q=t*t;
   p[k]=Math.max(42,p[k]*(1-q*shade));
   p[k+1]=Math.min(253,p[k+1]+q*glow*255);
  }
 }
 shadow(mark);
 const map=new THREE.DataTexture(p,n,n,THREE.RGFormat);
 map.name='Kyoto · '+name+' canopy, masonry and garden lights';
 map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
 return map;
}

// Each garden supplies its own square in map coordinates and stamps
// contact shadows and lantern pools onto that field once at creation.
export function gardenFinish(name,left,top,span,shadow){
 const map=finishMap(name),shade=shadeMap(name,left,top,span,shadow);
 const material=new THREE.MeshLambertNodeMaterial({vertexColors:true,map});
 const mask=texture(shade,positionWorld.xz.sub(vec2(left,top)).div(span));
 const detail=texture(map).rgb,kind=attribute('gardenFinish','vec2');
 const sand=detail.g.add(detail.r.sub(detail.g).mul(kind.x));
 const tint=sand.add(detail.b.sub(detail.g).mul(kind.y)).mul(mask.r);
 const lamp=uniform(new THREE.Color());
 material.colorNode=vec3(tint);
 material.emissiveNode=attribute('color','vec3').mul(tint).mul(lamp).mul(mask.g);
 return {material,
  setLight(value){lamp.value.setRGB(value*1.32,value*.835,value*.382);},
  dispose(){material.dispose();map.dispose();shade.dispose();}
 };
}

const defaultSurface=(x,z,r,g,b)=>g>r?'turf':r-b<.147?'stone':'sand';

// Use a uniform tint per triangle if the default surface classifier is
// used. A custom classifier receives the unmodified linear vertex RGB.
export function textureFloor(geometry,classify=defaultSurface){
 const {position,uv,color}=geometry.attributes,weights=new Uint16Array(position.count*2);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i);
  const kind=classify(x,z,color.getX(i),color.getY(i),color.getZ(i));
  const turf=kind==='turf',paved=kind==='stone';
  uv.setXY(i,(x+.049*z)/2.36,(z-.049*x)/2.36);
  weights[i*2]=turf?65535:0;
  weights[i*2+1]=paved?65535:0;
  const tone=turf?1.13+.076*Math.cos(.47*x)*Math.sin(.37*z):1.09;
  color.setXYZ(i,color.getX(i)*tone,color.getY(i)*tone,color.getZ(i)*tone);
 }
 geometry.setAttribute('gardenFinish',new THREE.BufferAttribute(weights,2,true));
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

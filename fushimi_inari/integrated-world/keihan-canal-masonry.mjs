import * as THREE from 'three';

// Eight metres along the water by four metres high. The lower courses
// are shorter and more irregular than the large panels on the dry bank.
export function canalMasonry(){
 const w=256,h=128,pixels=new Uint8ClampedArray(w*h*4);
 let seed=571;
 function random(){
  seed=Math.imul(seed,1664525)+1013904223|0;
  return (seed>>>0)/4294967296;
 }
 const tones=Float32Array.from({length:192},random);
 for(let i=0;i<w;i++){
  const patch=Math.sin(2*Math.PI*i/32)+Math.sin(2*Math.PI*i/128);
  const drip=random()*.23+tones[i>>2]*.51+tones[i>>4]*.23;
  for(let j=0;j<h;j++){
   const grit=random(),y=j+1.02*patch+1.2*grit;
   const row=Math.floor(y/16),x=i+(row%2===0?8:0)+grit*.72;
   const block=tones[(Math.floor(x/25.6)+10*row+80)%80];
   const a=y%16,b=x%25.6;
   const seam=a<1.42||b<1.42?.47:a>14.55||b>24.22?1.17:1;
   const panel=i%64===0||j%64===0?.59:i%64===1||j%64===63?1.13:1;
   const k=4*(j*w+i);
   pixels[k]=(112+block*76+grit*37)*seam;
   pixels[k+1]=(157+tones[(i>>6)+(j>>6)*4]*28+grit*20)*panel;
   pixels[k+2]=drip*182+grit*73;
   pixels[k+3]=86+41*patch+103*grit;
  }
 }
 const map=new THREE.DataTexture(new Uint8Array(pixels.buffer),w,h);
 map.name='Kamo Canal · waterline and retaining stone';
 map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.needsUpdate=true;
 return map;
}

export function shadeCanalMasonry(geometry,start,level,material,bridge){
 if(!material.isNodeMaterial||!THREE.TSL)return;
 // The cut is non-indexed. Identify wall faces once and leave all shared
 // bridge, pavement and road vertices on their original mineral material.
 const weight=new Float32Array(geometry.attributes.position.count);
 weight.fill(1,start);
 geometry.setAttribute('canalWall',new THREE.BufferAttribute(weight,1));
 if(material.colorNode)return;
 const {Fn,If,texture,dot,vec2,vec3,attribute,positionWorld,materialColor,smoothstep,cameraPosition,mix}=THREE.TSL;
 const masonry=canalMasonry();
 material.colorNode=Fn(()=>{
  const base=materialColor.rgb.toVar();
  const distance=cameraPosition.sub(positionWorld).length();
  If(attribute('canalWall','float').greaterThan(.5).and(distance.lessThan(135)),()=>{
   const y=positionWorld.y.sub(level);
   const patch=texture(masonry,vec2(positionWorld.z.mul(.125),y.mul(.25)))
     .level(distance.mul(.047).clamp(0,3));
   const upper=smoothstep(1.40,1.56,y.sub(patch.a.mul(.13)));
   const stone=mix(patch.r,patch.g,upper).mul(1.37);
   const dry=smoothstep(.26,.69,y.sub(patch.a.mul(.44))).mul(.66).add(.34);
   const runoff=patch.b.mul(.33).add(.85);
   const moss=mix(vec3(.53,.74,.50),vec3(.96,.96,1.08),dry);
   const rel=positionWorld.xz.sub(vec2(bridge.west[0],bridge.west[2]));
   const face=dot(rel,vec2(...bridge.across)).sub(bridge.mid).abs().sub(bridge.halfWidth);
   const cover=smoothstep(-1.16,1.56,face).mul(.8).add(.2);
   const root=smoothstep(.22,.73,patch.a.add(patch.b.mul(.16)).sub(y.sub(.55).mul(1.24)));
   const ivy=vec3(.205,.416,.091).mul(patch.b.mul(1.2).add(.51));
   const tint=mix(moss.mul(stone).mul(dry).mul(runoff),ivy,root).mul(cover);
   base.mulAssign(mix(tint,vec3(1),smoothstep(95,135,distance)));
  });
  return base;
 })();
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

import * as THREE from 'three/webgpu';
import {uniform,texture,uv,vec3,vec4,mix} from 'three/tsl';

// Original nighttime scene spread over the 125 lit risers. A single
// texture, with no update loop, is sufficient for all the illuminated dots.
function dusk(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return;
 canvas.width=512;canvas.height=500;
 const c=canvas.getContext('2d');
 if(!c)return;
 c.scale(2,2);
 const gradient=c.createLinearGradient(0,0,0,250);
 for(const [t,ink]of [[0,'#301d67'],[.35,'#71308b'],[.62,'#ff6354'],[.76,'#ffb657'],[1,'#351b52']]){
  gradient.addColorStop(t,ink);
 }
 c.fillStyle=gradient;c.fillRect(0,0,256,250);
 let seed=1137;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function disc(x,y,r,ink){
  c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,7);c.fill();
 }
 for(let i=0;i<116;i++)disc(rnd()*256,rnd()*127,.65+rnd()*.5,'#f7d5ff');
 disc(70,105,40,'#fff7af');
 function hill(ink,y,amp,phase){
  c.beginPath();c.moveTo(0,250);
  for(let i=0;i<=256;i+=2)c.lineTo(i,y+Math.sin(i*.024+phase)*amp+Math.sin(i*.109)*3);
  c.lineTo(256,250);c.fillStyle=ink;c.fill();
 }
 hill('#994169',138,20,2);hill('#431e59',167,21,-.6);hill('#251746',210,31,1.1);
 c.fillStyle='#231732';c.fillRect(178,21,2.8,67);
 for(let i=0;i<6;i++)disc(179,34+i*3,3.4,'#24182d');
 for(let i=0;i<5;i++){
  const y=49+i*25,r=29+i*3.4,l=179-r,b=179+r;
  c.fillStyle='#241632';c.fillRect(179-r*.51,y+12,r*1.02,22);
  c.beginPath();c.moveTo(l,y+16);c.quadraticCurveTo(174,y+12,179,y-3);
  c.quadraticCurveTo(183,y+12,b,y+16);c.lineTo(b-5,y+21);c.lineTo(l+5,y+21);c.fill();
  c.fillStyle='#fea333';
  for(let j=-2;j<=2;j++)c.fillRect(177+j*5,y+22,3.3,4);
 }
 for(let i=0;i<90;i++){
  const x=rnd()*256;
  disc(x,208+Math.sin(x*.025)*23+rnd()*38,2+rnd()*5,i%3?'#ed4066':'#fea13d');
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;return map;
}

export function stairLights(){
 const positions=[],uvs=[],indices=[];
 const map=dusk(),glow=uniform(0);
 const material=new THREE.MeshBasicNodeMaterial({color:'#333538',side:THREE.DoubleSide});
 if(map){
  const color=texture(map,uv()).rgb;
  material.colorNode=vec4(mix(vec3(.027,.03,.035),color.mul(1.43),glow),1);
 }
 let geo;
 return {
  riser(x,y,h,z,i){
   const j=positions.length/3,a=i/125,b=(i+1)/125;
   positions.push(x,y,z+7.41,x,y,z-7.41,x,y+h,z-7.41,x,y+h,z+7.41);
   uvs.push(0,a,1,a,1,b,0,b);indices.push(j,j+1,j+2,j,j+2,j+3);
  },
  add(group){
   geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
   geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);
   const mesh=new THREE.Mesh(geo,material);mesh.name='Kyoto · illuminated staircase';
   group.add(mesh);
  },
  setLight(value){glow.value=value>.8?1:value>.3?.59:0;},
  dispose(){material.dispose();map?.dispose();}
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

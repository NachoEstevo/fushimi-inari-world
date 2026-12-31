import * as THREE from 'three/webgpu';
import {attribute,texture,uniform} from 'three/tsl';
import {templePrints,templeUV} from './kyoto-honganji-prints.mjs';

// Keep the timber legible on the east side in afternoon shade. Vertical
// boards get warm indirect light from the court. The evening accents are
// baked vertex weights, not extra shadow maps or a bank of point lights.
export function templeMaterial(prints=templePrints){
 const map=prints()??null;
 const material=new THREE.MeshLambertNodeMaterial({map,vertexColors:true,side:THREE.DoubleSide});
 const bounce=uniform(new THREE.Color()),wash=uniform(new THREE.Color());
 if(map){
  const light=attribute('honganjiLight','vec2');
  const reflected=bounce.mul(light.x).add(wash.mul(light.y)).mul(2);
  material.emissiveNode=texture(map).rgb.mul(attribute('color','vec3')).mul(reflected);
 }
 return {
  material,
  setLight(value){
   const daylight=1-value;
   bounce.value.setRGB(.069+.361*daylight,.073+.338*daylight,.08+.31*daylight);
   wash.value.setRGB(.92*value,.55*value,.255*value);
  },
  dispose(){material.dispose();map?.dispose();}
 };
}

export function bakeLighting(geometry){
 const {position,normal,uv,color}=geometry.attributes;
 // Two normalized shorts pack both factors into one aligned GPU word.
 const coefficients=new Uint16Array(position.count*2);
 const sign=templeUV.seal,roof=templeUV.kawara,light=templeUV.lantern;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),h=position.getY(i)-30.45;
  const u=uv.getX(i),v=uv.getY(i),ny=normal.getY(i);
  const tile=u<=roof[2]+.001&&v>=roof[1]-.001;
  const plaque=u>sign[0]-.001&&u<sign[2]+.001&&v>sign[1]-.001&&v<sign[3]+.001;
  const lit=u>light[0]-.001&&u<light[2]+.001&&v>light[1]-.001&&v<light[3]+.001;
  const gate=Math.abs(x+1208)<15&&Math.abs(z+2656)<16;
  const side=x< -1208&&gate?-1:1;
  const orientation=.78+.24*normal.getX(i)*side-.14*normal.getZ(i);
  const deep=gate&&Math.abs(x+1208)<5.97&&h<7.2;
  const direct=(Math.abs(ny)<.6?orientation:.55)*(deep?.57:1);
  const corner=gate?Math.abs(Math.abs(z+2655.82)-6.4):Math.abs((z+2700)%8-4);
  const beam=Math.max(.26,1.13-corner*.171);
  const vertical=Math.max(.14,1-h*.041);
  coefficients[2*i]=(tile?.26:plaque?1.12:direct)*32767;
  const accent=gate?1.44:Math.abs(x+1203)<12?.4:.96;
  coefficients[2*i+1]=(lit?1.7:tile?.1:plaque?1.11:beam*vertical*direct*accent)*32767;
  // Run the woodgrain up cylindrical posts and along tie beams. Their
  // unprinted faces already carry per-corner shadows from the batcher.
  if(u>.993&&v<.013&&color.getX(i)>color.getZ(i)*3.35&&color.getY(i)<color.getX(i)*.58){
   const [a,b,c,d]=templeUV.grain;
   const cycle=(u,n)=>Math.abs(u/n-Math.round(u/n))*2;
   const horizontal=h>6.48&&h<9.28||Math.abs(ny)>.54;
   const along=horizontal?cycle(x+z,6):cycle(h,12);
   const across=horizontal?cycle(h,1.9):cycle(x-z,1.57);
   uv.setXY(i,a+(c-a)*along,b+(d-b)*across);
  }
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(coefficients,2,true));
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

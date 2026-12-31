import * as THREE from 'three/webgpu';
import {attribute,cameraPosition,dFdx,dFdy,positionWorld,smoothstep,texture,uniform,uv,vec2,vec3,vec4} from 'three/tsl';

export async function loadKyotoWalls(){
 try{
  const url=new URL('../assets/textures/streets/facades-v1.webp',import.meta.url);
  const map=await new THREE.TextureLoader().loadAsync(url.href);
  map.name='Kyoto · distant elevations';
  map.flipY=false;map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
 }catch{return null;}
}

export function kyotoWallMaterial(map){
 const material=new THREE.MeshLambertNodeMaterial({flatShading:true,side:THREE.DoubleSide});
 material.name='Kyoto · surrounding buildings';
 const lamps=uniform(0),sky=uniform(new THREE.Color(.095,.15,.19));
 const meta=attribute('wallFinish','vec4'),raw=meta.w.mul(255).round();
 const tile=raw.mod(32);
 if(map){
  const local=uv().mul(32);
  // Differentiate before wrapping. The last texel on a window sill should
  // see the same mip as the next bay. Clamp below grade at visible corners.
  const texel=vec2(1/1024,1/1280);
  const origin=vec2(tile.mod(4),tile.div(4).floor()).mul(256).add(8.5).mul(texel);
  const coord=vec2(local.x.fract(),tile.greaterThanEqual(12).select(local.y.fract(),local.y.min(1)));
  const scale=texel.mul(239);
  const sample=texture(map,origin.add(coord.mul(scale)))
   .grad(dFdx(local).mul(scale),dFdy(local).mul(scale));
  // Blue sky on panes seen from below, a dark reflection at eye level.
  // Keep the same sample for glass and interior light. Vary the lit rooms
  // across each elevation instead of repeating a checkerboard at night.
  const glass=sample.a.oneMinus();
  const ray=positionWorld.sub(cameraPosition).normalize();
  const glint=smoothstep(-.12,.6,ray.y).mul(.9).add(.1);
  const room=local.x.mul(2).floor().mul(.618).add(local.y.mul(2).floor().mul(.443)).add(tile.mul(.17)).fract();
  const warm=glass.sub(.221).max(0).mul(1.74).mul(lamps).mul(raw.greaterThanEqual(32).select(1,0));
  const level=smoothstep(.29,.53,room).mul(.91).add(.09);
  const reflected=sky.mul(glint).mul(glass.mul(5.8).min(1)).mul(room.mul(.32).add(.68));
  material.colorNode=vec4(sample.rgb.mul(meta.xyz),1);
  material.emissiveNode=vec3(1.15,.61,.283).mul(warm).mul(level).add(reflected);
 }else{
  const roof=tile.equal(14).or(tile.equal(15)).select(.165,.46);
  material.colorNode=vec4(meta.xyz.mul(roof),1);
 }
 return {material,setMode(mode){
  lamps.value=mode==='night'?1:mode==='gold'?.24:0;
  if(mode==='night')sky.value.setRGB(.006,.012,.024);
  else if(mode==='gold')sky.value.setRGB(.174,.106,.064);
  else sky.value.setRGB(.095,.15,.19);
 }};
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

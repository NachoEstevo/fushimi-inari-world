import {Fn,attribute,cameraPosition,float,materialColor,mix,normalView,normalWorld,positionWorld,smoothstep,uniform,uv,vec3,vertexColor} from 'three/tsl';

// Glass and PET drawn as opaque surfaces. A real transparent pass would need
// sorting and one blend per bottle; here the liquid's colour follows the path
// light takes through a round bottle, so it costs the same as painted plastic.
//
// Vertex colour is the liquid (or tinted glass). uv.y is height divided by the
// fill level: above 1 the bottle is empty and only the clear wall shows.
// `share` is 1 on a filled bottle and 0 on solid objects; a mixed shelf keeps
// it in the vertex alpha.
export function applyBottleGlass(material,{mixed=false,glow=.5,diffuse=.42}={}){
 const level=uniform(glow),lamps=uniform(1),day=uniform(0),share=mixed?vertexColor().a:float(1);
 const view=cameraPosition.sub(positionWorld).normalize();
 const facing=normalWorld.dot(view).abs().clamp(0,1),side=normalView.x;
 const lit=Fn(()=>{
  const tint=vertexColor().rgb,empty=smoothstep(.992,1.012,uv().y);
  // The wall looks dark at grazing angles, where it is thickest.
  const wall=smoothstep(.04,.42,facing);
  // More liquid along the middle deepens the colour; light gathers beyond it.
  const depth=tint.pow(vec3(facing.mul(.75).add(.55)));
  const gather=smoothstep(.28,.62,side).mul(smoothstep(.93,.70,side));
  const liquid=depth.mul(wall.mul(.62).add(.20)).add(tint.sqrt().mul(gather).mul(.55));
  const air=vec3(.60,.68,.67).mul(wall.mul(.42).add(.24)).add(gather.mul(.22));
  const surface=smoothstep(.955,.985,uv().y).mul(smoothstep(1.012,.992,uv().y));
  const body=mix(liquid,air,empty).add(tint.sqrt().mul(surface).mul(.22));
  const shine=smoothstep(-.40,-.47,side).mul(smoothstep(-.64,-.56,side)).mul(.42);
  return body.add(shine);
 })();
 const solid=vertexColor().rgb;
 material.colorNode=mix(solid,lit.mul(diffuse),share).mul(materialColor.rgb);
 if(mixed){
  // Shelf stock carries the traced light of the shop (shop-light.mjs), stored
  // as square roots: lamp RGB and daylight. The scene's own light still falls
  // on it, but only as far as daylight reaches that corner.
  const baked=attribute('shopLight','vec4'),light=baked.mul(baked);
  const inside=light.rgb.mul(lamps).add(vec3(.93,.98,1).mul(light.a).mul(day));
  material.colorNode=material.colorNode.mul(light.a.mul(1.7).add(.22).min(1));
  material.emissiveNode=mix(solid,lit.mul(1.6),share).mul(inside).mul(level);
 }else material.emissiveNode=mix(vec3(0),lit,share).mul(level);
 // The nodes read the vertex colour themselves; the flag would apply it twice.
 material.vertexColors=false;
 material.userData.setBottleGlow=value=>{level.value=value;};
 material.userData.setShopLight=(lamp,sky)=>{lamps.value=lamp;day.value=sky;};
 material.customProgramCacheKey=()=>'bottle-glass:'+(mixed?'mixed':'plain')+diffuse;
 return material;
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

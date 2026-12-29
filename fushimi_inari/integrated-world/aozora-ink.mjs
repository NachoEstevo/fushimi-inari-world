import {Fn,If,float,max,mix,perspectiveDepthToViewZ,reference,smoothstep,texture,textureSize,uv,vec2,vec3} from 'three/tsl';

// Soft value groups in linear light. Preserve the deepest night values,
// emissive detail and the original hand-painted colours above the skyline.
function paintedLight(rgb){
 const luma=rgb.dot(vec3(.2126,.7152,.0722)).max(0).toVar();
 const shade=smoothstep(.031,.060,luma);
 const half=smoothstep(.123,.172,luma);
 const sun=smoothstep(.287,.386,luma);
 const wash=mix(vec3(.84,.93,1.14),vec3(1.08,1.032,.924),half);
 const value=shade.mul(.12).add(half.mul(.065)).add(sun.mul(.12)).add(.836);
 const indigo=vec3(.0034,.0055,.014).mul(half.oneMinus()).mul(smoothstep(.002,.025,luma));
 return mix(rgb.mul(wash).mul(value).add(indigo),rgb,smoothstep(.72,1.3,luma));
}

// Four neighbours from the existing depth buffer, in the final pass only.
// Opposite taps cancel the first-order slope of paving and tilted roofs.
// Shade the foreground edge, leaving the sky and the other side of the line
// intact. Sampling at a fixed mip is safe at divergent silhouette pixels.
export function paintedContours({camera,depth,graded,strength}){
 const near=reference('near','float',camera),far=reference('far','float',camera);
 const distance=coord=>perspectiveDepthToViewZ(texture(depth,coord,0).r,near,far).negate();
 return Fn(()=>{
   const result=graded.toVar();
   If(strength.greaterThan(0),()=>{
     const center=uv(),z=distance(center).toVar();
     If(z.lessThan(52),()=>{
       const px=vec2(1).div(vec2(textureSize(depth,0)));
       const slope=(x,y)=>{
         const step=vec2(x,y).mul(px);
         return distance(center.add(step)).add(distance(center.sub(step))).sub(z.mul(2));
       };
       const delta=max(slope(1,0),slope(0,1)).div(z.add(.55));
       const edge=smoothstep(.028,.18,delta).mul(smoothstep(12,36,z).oneMinus());
       const pigment=paintedLight(result);
       const line=pigment.mul(vec3(.29,.32,.45)).add(vec3(.002,.002,.006));
       const painted=mix(pigment,line,edge.mul(.72));
       result.assign(mix(result,painted,smoothstep(24,52,z).oneMinus().mul(strength)));
     });
   });
   return result;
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

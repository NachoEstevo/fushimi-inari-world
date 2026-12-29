import {Color,Vector3} from 'three/webgpu';
import {Fn,uniform,varying,reference,vec2,vec4,mix,smoothstep,uv} from 'three/tsl';
import {SUN_DIRECTIONS} from './atmosphere-profile.mjs';
import {rainLight} from './rain-light.mjs';

// Air colour away from the sun, forward scatter, extinction per metre.
// Linear light. At short range the direct lights and materials stand alone.
const air={
 day:{sky:0xadc9df,sun:0xffe1ab,density:.00086},
 gold:{sky:0xad92a1,sun:0xff9149,density:.00109},
 night:{sky:0x263954,sun:0x314872,density:.00134}
};

// The foreground depth already used for contacts also separates the wooded
// slopes and distant roofs. Reconstruct rays at the fullscreen triangle's
// vertices so photo zoom, aspect ratio and off-axis views all agree.
export function createAerialPerspective(camera,distance){
 const base=uniform(new Color()),glow=uniform(new Color());
 const sun=uniform(new Vector3()),density=uniform(0);
 const far=reference('far','float',camera);
 const toView=reference('projectionMatrixInverse','mat4',camera);
 const toWorld=reference('matrixWorld','mat4',camera);
 const clip=uv().mul(vec2(2,-2)).add(vec2(-1,1));
 const direction=toView.mul(vec4(clip,1,1)).xyz;
 const ray=varying(toWorld.mul(vec4(direction,0)).xyz);
 const alignment=ray.normalize().dot(sun).clamp(0,1);
 const squared=alignment.mul(alignment),fourth=squared.mul(squared);
 const radiance=base.add(glow.mul(fourth.mul(fourth)));
 // Fade into the existing far fog. Sky, stars and the independently drawn
 // city at clear depth keep their authored horizon colours.
 const near=smoothstep(2,19,distance);
 const clear=smoothstep(far.mul(.65),far.mul(.95),distance).oneMinus();
 const amount=distance.min(150).mul(density).mul(near).mul(clear);
 let current='day',rain=0;
 function setMode(mode){
  const key=Object.hasOwn(air,mode)?mode:'day',profile=air[key];
  current=key;
  base.value.set(profile.sky);glow.value.set(profile.sun);
  sun.value.fromArray(SUN_DIRECTIONS[key]).normalize();
  density.value=profile.density;
  if(rain){
   const p=rainLight(key);
   base.value.lerp(p.horizon,rain);glow.value.multiplyScalar(1-rain);
   density.value+=(p.density-density.value)*rain;
  }
 }
 setMode('day');
 // Evaluate view depth before the conditional AO branch inside color.
 // Otherwise r187 samples the same centre texel again when that branch ends.
 return {setMode,setRain(amount){rain=amount;setMode(current);},apply:color=>Fn(()=>{
  const weight=amount.toVar();
  return mix(color,radiance,weight);
 })()};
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

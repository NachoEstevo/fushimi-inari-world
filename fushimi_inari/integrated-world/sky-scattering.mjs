import * as THREE from 'three';
import {Fn,If,mix,smoothstep,texture,uniform,uv,vec2,vec4} from 'three/tsl';
import {rainLight} from './rain-light.mjs';

// Red and blue store light reaching the cloud at noon and sunset. Green
// stores coverage. The cloud volume is ray-marched once offline
// (scripts/cloud-volume.cpp), never on the viewer's GPU.
export const SKY_SCATTER_URL=new URL('../assets/textures/sky-scatter-v1.webp',import.meta.url).href;

export async function loadSkyScatter(){
  if(typeof createImageBitmap!=='function')return null;
  const response=await fetch(SKY_SCATTER_URL);
  if(!response.ok)throw new Error('Cloud volume HTTP '+response.status);
  return createImageBitmap(await response.blob());
}

export function cloudScattering(map){
  const material=new THREE.MeshBasicNodeMaterial({map,side:THREE.BackSide,transparent:true,depthWrite:false,toneMapped:false,fog:false});
  const data=texture(map),painted=uniform(0),amount=uniform(1),dim=uniform(new THREE.Color()),bright=uniform(new THREE.Color());
  const tint=uniform(new THREE.Color()),weights=uniform(new THREE.Vector3());
  const energy=data.rgb.dot(weights).clamp(0,1);
  const color=mix(dim,bright,energy);
  const horizon=uniform(new THREE.Color()),ceiling=uniform(new THREE.Color()),underside=uniform(new THREE.Color());
  const rain=uniform(0);
  const clear=mix(color,data.rgb.mul(tint),painted),alpha=mix(data.g,data.a,painted).mul(amount);
  // Reuse the dome's packed cloud field. Only rainy skies sample the lower,
  // broader layer. The horizon is at row 512 in the 544-row cropped dome.
  material.colorNode=Fn(()=>{
    const result=vec4(clear,alpha).toVar();
    If(rain.greaterThan(0),()=>{
      const h=uv().y.sub(32/544).max(0);
      // Compress the bank towards the horizon. As the view tilts overhead,
      // give way to the full hemisphere so there is no seam at the zenith.
      const bank=texture(map,vec2(uv().x.add(.37).fract(),h.mul(2.9).add(.148))).level(2);
      const cover=mix(data.g,data.a,painted),lower=mix(bank.g,bank.a,painted);
      const light=mix(energy,data.g,painted);
      const diffuse=cover.mul(light.mul(-.25).add(.77));
      const depth=mix(lower.mul(.56).add(diffuse.mul(.65)),diffuse,smoothstep(.12,.285,h));
      const cloud=mix(ceiling,underside,depth);
      const storm=mix(horizon,cloud,smoothstep(0,.31,h.add(depth.mul(h.min(.09)))));
      // Interpolate in premultiplied space so transparent gaps never flash.
      const a=mix(alpha,1,rain);
      result.assign(vec4(mix(clear,storm,rain.div(a.max(.0001))),a));
    });
    return result;
  })();
  return {material,setRain(value){rain.value=value;},set(mode,isPainted,lit,shade){
    const wet=rainLight(mode);
    horizon.value.copy(wet.horizon);ceiling.value.copy(wet.ceiling);underside.value.copy(wet.underside);
    const night=mode==='night',gold=mode==='gold';
    painted.value=isPainted?1:0;
    tint.value.set(gold?'#ffc4ac':night?'#3f5688':'#ffffff');
    amount.value=isPainted?(night?.56:.94):night?.45:gold?.91:.95;
    weights.value.set(...(gold?[.01,0,.99]:night?[.44,0,.46]:[1,0,0]));
    dim.value.set(night?'#182944':gold?'#64537a':shade);
    bright.value.set(night?'#839bbc':lit);
  }};
}

// SphereGeometry starts at -X and advances through +Z. Paint the broad aura
// on the sky itself so buildings, trees and the horizon always occlude it.
export function skyPoint(direction){
  const [x,y,z]=direction;
  const u=(Math.atan2(z,-x)/(2*Math.PI)+1)%1;
  return [u*2048,1024*(.5-Math.atan2(y,Math.hypot(x,z))/Math.PI)];
}

export function paintSkyLight(ctx,direction,mode){
  if(!ctx.createRadialGradient)return;
  const [u,y]=skyPoint(direction),moon=mode==='night',gold=mode==='gold';
  const radius=gold?347:moon?151:236;
  for(const x of [u-2048,u,u+2048]){
    if(x+radius<0||x-radius>2048)continue;
    const halo=ctx.createRadialGradient(x,y,0,x,y,radius);
    for(const [t,day,sunset,night] of [
      [0,'#fffbeedb','#ffdfa0fa','#d8f2ffd0'],[.08,'#fff9dea0','#ffcc82d6','#d5efff55'],
      [.26,'#fff8e960','#ffad639e','#67a5ee30'],[.63,'#fffcef22','#e16b5540','#5289ca0e'],
      [1,'#fffffd00','#ef668800','#518cc800']
    ])halo.addColorStop(t,moon?night:gold?sunset:day);
    ctx.fillStyle=halo;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    if(moon){
      const disc=ctx.createRadialGradient(x-1.2,y-1.5,1,x,y,5.9);
      disc.addColorStop(0,'#ffffef');disc.addColorStop(.74,'#eff7f2');disc.addColorStop(1,'#c7d9e2');
      ctx.beginPath();ctx.ellipse(x,y,6.05,5.85,0,0,Math.PI*2);ctx.fillStyle=disc;ctx.fill();
      ctx.fillStyle='#799fc63d';
      for(const [a,b,r]of [[-2,0,1.3],[.1,-2.2,1],[2.1,1.4,1.65],[3.5,-1.5,.6],[-1.8,3,.55]]){
        ctx.beginPath();ctx.ellipse(x+a,y+b,r,r*.77,1.1,0,Math.PI*2);ctx.fill();
      }
    }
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

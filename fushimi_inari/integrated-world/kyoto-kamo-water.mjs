import * as THREE from 'three/webgpu';
import {positionWorld,cameraPosition,uv,texture,uniform,mix,smoothstep,vec2,vec3} from 'three/tsl';
import {waterRipples} from './water-ripples.mjs';

// Project the two riversides along the reflected ray. This tiny elevation
// is baked once when entering the district, even on the WebGL fallback.
function horizon(trees){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return;
 canvas.width=1536;canvas.height=128;
 const c=canvas.getContext('2d');if(!c)return;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 let seed=379;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const side of [-1,1]){
  c.setTransform(2,0,0,-2,5660,side<0?128:64);
  rect(-2830,0,768,32,'#d8e9ec');
  for(let i=-2830;i< -2062;){
   const w=4+rand()*19,h=5+rand()**2*13;
   if(rand()>.2){
    rect(i,1,w,h,'#92918b');
    rect(i,h,w,1,'#525f64');
    for(let j=5;j<h-1;j+=2.72)rect(i+.91,j,w-1.44,1.38,'#465860');
   }
   i+=w+rand()*3;
  }
  rect(-2830,0,768,3.6,'#596254');
  rect(-2830,3.5,768,1.12,'#728258');
  for(const {x,z,r,kind} of trees){
   if(kind!=='tree'||(x+490)*side<0)continue;
   rect(z-.224,4,.45,4,'#48473b');
   for(let i=0;i<10;i++){
    c.fillStyle=i%3?'#405745':'#637652';c.beginPath();
    c.arc(z+(rand()-.5)*r*1.68,5.77+r*rand(),.67+r*rand()*.65,0,Math.PI*2);c.fill();
   }
  }
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Kamo · bank elevations';map.colorSpace=THREE.SRGBColorSpace;
 return map;
}

export function kamoWater(lake,trees){
 const material=new THREE.MeshBasicNodeMaterial({color:'#46818e'});
 const map=horizon(trees);
 if(!map)return {material,setLight(){},dispose(){material.dispose();}};
 const t=lake?.userData?.waterAppearance?.uniforms?.uWaTime??uniform(0);
 const light=uniform(new THREE.Color()),bed=uniform(new THREE.Color()),storm=uniform(0),night=uniform(0);
 const field=waterRipples(),p=positionWorld.xz,view=positionWorld.sub(cameraPosition);
 const range=view.length(),look=view.div(range.max(.05));
 const a=texture(field,p.mul(vec2(.119,.222)).sub(t.mul(vec2(.004,.057))));
 const b=texture(field,p.yx.mul(vec2(.298,.199)).sub(t.mul(vec2(.088,.011))));
 const waves=a.rg.add(b.gr.mul(.62)).sub(.81);
 const slope=waves.mul(storm.mul(.049).add(.066)).mul(smoothstep(36,145,range).oneMinus());
 const ray=vec3(look.x.add(slope.x.mul(.34)),slope.y.sub(look.y).max(.001),look.z);
 const bank=ray.x.greaterThan(0);
 const dist=bank.select(uv().y,uv().x).add(2.5).div(ray.x.abs().max(.021));
 const u=p.y.add(ray.z.mul(dist)).add(2830).div(768);
 const v=dist.mul(ray.y).div(64).clamp(.005,.49).add(bank.select(.5,0));
 const skyline=texture(map,vec2(u,v)).rgb;
 const sky=vec3(.59,.79,.97).sub(ray.y.mul(vec3(.31,.21,.09)));
 const clear=smoothstep(80,142,dist);
 const reflection=mix(skyline,sky,clear).mul(light);
 // The near rail, repeating arch openings and piers have a separate
 // projection. Its distortion is shared with the opposite bank.
 const z=p.y.add(2466.29).add(p.x.add(498.47).mul(.0061));
 const deck=z.abs().sub(8.76);
 const hit=deck.div(ray.z.abs().max(.013));
 const x=ray.x.mul(hit).add(p.x).add(539.46);
 const height=ray.y.mul(hit);
 const foot=x.div(16.4).fract().sub(.5).abs().mul(2);
 const opening=foot.mul(foot).mul(-1.59).add(3.8);
 const bridge=ray.z.mul(z).lessThan(0).and(x.greaterThan(0)).and(x.lessThan(82))
  .and(height.lessThan(5.79)).and(deck.greaterThan(0)).and(hit.lessThan(dist));
 const spandrel=smoothstep(opening.sub(.17),opening,height);
 const concrete=mix(vec3(.036,.043,.049),vec3(.33,.31,.245),spandrel).mul(light);
 const iron=height.greaterThan(4.66).select(vec3(.085,.114,.102).mul(light),concrete);
 const under=foot.greaterThan(.92).or(height.greaterThan(opening)).or(ray.y.mul(hit.add(17.5)).greaterThan(opening));
 const scene=bridge.and(under).select(iron,reflection);
 const shore=smoothstep(.1,5,uv().x.min(uv().y));
 const base=bed.mul(a.b.mul(.2).add(.91)).mul(shore.mul(-.28).add(1.28));
 const fade=smoothstep(.02,.58,ray.y);
 const sheen=mix(scene,vec3(scene.dot(vec3(.24,.68,.08))).mul(.67),storm.mul(.75));
 const shimmer=smoothstep(.66,.926,a.b.mul(.54).add(b.b.mul(.46))).mul(.115).mul(night.oneMinus());
 const surface=mix(base,sheen,fade.mul(-.56).add(.74)).add(shimmer);
 material.colorNode=surface.mul(smoothstep(-2.1,1.5,deck).mul(.56).add(.44)).mul(shore.mul(.41).add(.59));
 return {material,
  setLight(value,rain){
   light.value.set(value>.8?'#40577a':value>.3?'#ffb58f':'#c3dced');
   bed.value.set(value>.8?'#132739':value>.3?'#536271':'#307575');
   storm.value=rain;night.value=value>.8?1:0;
  },
  dispose(){map.dispose();material.dispose();}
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

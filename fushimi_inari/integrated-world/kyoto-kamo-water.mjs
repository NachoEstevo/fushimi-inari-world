import * as THREE from 'three/webgpu';
import {attribute,positionWorld,cameraPosition,uv,texture,uniform,mix,smoothstep,vec2,vec3} from 'three/tsl';
import {waterRipples} from './water-ripples.mjs';

// Project the two riversides along the reflected ray. This tiny elevation
// is baked once when entering the district, even on the WebGL fallback.
function horizon(trees,start,end,canal){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return;
 canvas.width=end-start>768?2048:1536;canvas.height=128;
 const c=canvas.getContext('2d');if(!c)return;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 let seed=379;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const side of [-1,1]){
  const scale=canvas.width/(end-start);
  c.setTransform(scale,0,0,-2,-start*scale,side<0?128:64);
  rect(start,0,end-start,32,'#d8e9ec');
  for(let i=start;i<end;){
   const w=4+rand()*19,h=5+rand()**2*13;
   if(rand()>.2){
    rect(i,1,w,h,'#92918b');
    rect(i,h,w,1,'#525f64');
    for(let j=5;j<h-1;j+=2.72){
     rect(i+.91,j,w-1.44,1.38,'#465860');
     // Store the lit-window mask in the existing elevation's alpha
     // channel. The water surface itself stays completely opaque.
     for(let k=i+1.14;k<i+w-2.34;k+=3.02)if(rand()>.58){
      c.clearRect(k,j,1.83,1.38);
      rect(k,j,1.83,1.38,'rgba(70,88,96,.27)');
     }
    }
   }
   i+=w+rand()*3;
  }
  const base=canal?1.25:3.6;
  rect(start,0,end-start,base,'#596254');
  rect(start,base-.1,end-start,canal?.51:1.12,'#728258');
  for(const {x,z,r,kind,bank,willow} of trees){
   if(kind!=='tree'||(bank??(x+490))*side<0)continue;
   rect(z-.224,base,.45,4,'#48473b');
   for(let i=0;i<10;i++){
    c.fillStyle=canal&&!willow?(i%3?'#c99197':'#efb8a9'):(i%3?'#405745':'#637652');
    c.beginPath();
    c.arc(z+(rand()-.5)*r*1.68,5.77+r*rand(),.67+r*rand()*.65,0,Math.PI*2);c.fill();
   }
  }
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Kamo · bank elevations';map.colorSpace=THREE.SRGBColorSpace;
 return map;
}

export function kamoWater(lake,trees,profile){
 const material=new THREE.MeshBasicNodeMaterial({color:'#46818e'});
 const {start=-2830,end=-2062}=profile??{};
 const canal=profile?.canal;
 const map=horizon(trees,start,end,canal);
 if(!map)return {material,setLight(){},dispose(){material.dispose();}};
 const t=lake?.userData?.waterAppearance?.uniforms?.uWaTime??uniform(0);
 const light=uniform(new THREE.Color()),bed=uniform(new THREE.Color()),storm=uniform(0),night=uniform(0);
 const lamps=uniform(new THREE.Color(0));
 const field=waterRipples(),p=positionWorld.xz,view=positionWorld.sub(cameraPosition);
 const range=view.length(),look=view.div(range.max(.05));
 const a=texture(field,p.mul(vec2(.119,.222)).sub(t.mul(vec2(.004,.057))));
 const b=texture(field,p.yx.mul(vec2(.298,.199)).sub(t.mul(vec2(.088,.011))));
 const waves=a.rg.add(b.gr.mul(.62)).sub(.81);
 const slope=waves.mul(storm.mul(.049).add(.066)).mul(smoothstep(36,145,range).oneMinus());
 const ray=vec3(look.x.add(slope.x.mul(.34)),slope.y.sub(look.y).max(.001),profile?look.z.add(slope.x.mul(.41)):look.z);
 // A narrow winding stream stores distance and local tangent in the
 // vertices so both reflected banks turn with the surveyed channel.
 const run=profile?.winding?attribute('canalRun','vec3'):null;
 const across=run?ray.z.mul(run.y).sub(ray.x.mul(run.z)):ray.x;
 const along=run?ray.x.mul(run.y).add(ray.z.mul(run.z)):ray.z;
 const bank=across.greaterThan(0);
 const dist=bank.select(uv().y,uv().x).add(canal?.26:2.5).div(across.abs().max(.021));
 const u=(run?run.x:p.y).add(along.mul(dist)).sub(start).div(end-start);
 const v=dist.mul(ray.y).div(64).clamp(.005,.49).add(bank.select(.5,0));
 const skyline=texture(map,vec2(u,v));
 const sky=vec3(.59,.79,.97).sub(ray.y.mul(vec3(.31,.21,.09)));
 const clear=smoothstep(80,142,dist);
 // Only the blossom swatches in the bank strip have a strong red bias.
 // Tint these in autumn without repainting the strip or sampling a mask.
 const autumn=canal?uniform(0):null;
 const colour=canal?skyline.rgb.mul(mix(vec3(1),vec3(1.24,.462,.115),
  smoothstep(.123,.268,skyline.r.sub(skyline.g)).mul(autumn))):skyline.rgb;
 const reflection=mix(colour,sky,clear).mul(light).add(lamps.mul(skyline.a.oneMinus().mul(clear.oneMinus())));
 // The near rail, repeating arch openings and piers have a separate
 // projection. Its distortion is shared with the opposite bank.
 const crossing=profile?.projection?.(p,ray);
 const z=crossing?.z??p.y.add(2466.29).add(p.x.add(498.47).mul(.0061));
 const az=crossing?.az??ray.z;
 const deck=z.abs().sub(crossing?.half??8.76);
 const hit=deck.div(az.abs().max(.013));
 const x=crossing?crossing.x.add(crossing.ax.mul(hit)):ray.x.mul(hit).add(p.x).add(539.46);
 const height=ray.y.mul(hit);
 const foot=x.div(crossing?.spacing??16.4).fract().sub(.5).abs().mul(2);
 const opening=crossing?foot.mul(-.25).add(3.38):foot.mul(foot).mul(-1.59).add(3.8);
 const span=az.mul(z).lessThan(0).and(x.greaterThan(0)).and(x.lessThan(crossing?.length??82))
  .and(deck.greaterThan(0)).and(hit.lessThan(dist));
 const spandrel=smoothstep(opening.sub(.17),opening,height);
 const concrete=mix(vec3(.036,.043,.049),vec3(.33,.31,.245),spandrel).mul(light);
 const iron=height.greaterThan(4.66).select(vec3(.085,.114,.102).mul(light),concrete);
 const under=foot.greaterThan(.92).or(height.greaterThan(opening)).or(ray.y.mul(hit.add(crossing?.width??17.5)).greaterThan(opening));
 // The six lantern standards sit above the pier centres. Project their
 // warm streaks with the same disturbed ray as the concrete and iron.
 const lamp=smoothstep(.903,.987,foot).mul(smoothstep(.21,1.46,height.sub(8.47).abs()).oneMinus());
 const image=span.and(height.lessThan(5.79)).and(under).select(iron,reflection).add(lamps.mul(span.select(lamp,0)));
 // At a bend, feather the projected opening back into the bank before
 // a shallow reflected ray reaches a different part of the skyline.
 const scene=canal?reflection:crossing?mix(reflection,image,
  smoothstep(0,6,x.min(crossing.length.sub(x))).mul(smoothstep(0,15,dist.sub(hit)))
   .mul(smoothstep(.06,.99,deck)).mul(smoothstep(48,106,hit).oneMinus())):image;
 const shore=smoothstep(.1,canal?1.8:5,uv().x.min(uv().y));
 const base=bed.mul(a.b.mul(.2).add(.91)).mul(shore.mul(-.28).add(1.28));
 const fade=smoothstep(.02,.58,ray.y);
 const sheen=mix(scene,vec3(scene.dot(vec3(.24,.68,.08))).mul(.67),storm.mul(.75));
 const shimmer=smoothstep(.66,.926,a.b.mul(.54).add(b.b.mul(.46))).mul(.115).mul(night.oneMinus());
 const surface=mix(base,sheen,fade.mul(-.56).add(.74)).add(shimmer);
 const shade=canal?attribute('canalShade','float'):smoothstep(-2.1,1.5,deck).mul(.56).add(.44);
 material.colorNode=surface.mul(shade).mul(shore.mul(.41).add(.59));
 return {material,
  setSeason(value){if(autumn)autumn.value=value==='autumn'?1:0;},
  setLight(value,rain){
   light.value.set(value>.8?'#40577a':value>.3?'#ffb58f':'#c3dced');
   bed.value.set(value>.8?'#132739':value>.3?'#536271':'#307575');
   lamps.value.set(value>.8?'#d59f61':value>.3?'#9c6e3d':'#000000');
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

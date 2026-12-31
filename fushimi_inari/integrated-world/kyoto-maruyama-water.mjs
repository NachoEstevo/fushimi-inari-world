import * as THREE from 'three/webgpu';
import {attribute,positionWorld,cameraPosition,texture,uniform,smoothstep,mix,vec2,vec3} from 'three/tsl';
import {waterRipples} from './water-ripples.mjs';
import {channel} from './kyoto-maruyama-access.mjs';
import {islands} from './kyoto-maruyama-shore.mjs';

const park={left:696,top:-4096,span:192,depth:112,w:512,h:256};
// One 512 KiB field anchors canopy, species, stone occlusion and
// aerated water to the park. No reflection pass or live scene capture.
export function pondField(plan,trees,shore,frame=park){
 const {left,top,span,depth,w,h}=frame,data=new Uint8Array(w*h*4);
 function stamp(x,z,r,d,leaf,hue,shade,foam){
  const a=(x-left)*w/span-.5,b=(z-top)*h/depth-.5;
  const u=Math.max(1,r*w/span),v=Math.max(1,d*h/depth);
  const right=Math.min(w-1,a+u),end=Math.min(h-1,b+v);
  for(let j=Math.max(0,Math.ceil(b-v));j<=end;j++)for(let i=Math.max(0,Math.ceil(a-u));i<=right;i++){
   const t=1-((i-a)/u)**2-((j-b)/v)**2;
   if(t<0)continue;
   const k=4*(j*w+i);
   const gain=Math.min(1,t*2.71);
   const s=255*gain*leaf;
   if(s>data[k]){data[k]=s;data[k+1]=hue*255;}
   data[k+2]=Math.max(data[k+2],shade*t*255);
   data[k+3]=Math.max(data[k+3],foam*t*255);
  }
 }
 for(const {x,z,r,s,species} of trees){
  if(x<left+11||x>left+span-6||z<top+10||z>top+depth-3)continue;
  const tint=species==='sakura'?.947:species==='maple'?.327:.098;
  for(let j=0;j<8;j++){
   const b=s+j*2.39996,k=(.064+j*.076)*r;
   stamp(x+Math.cos(b)*k,z+Math.sin(b)*k,.653*r,.686*r,.693+.218*Math.sin(j*1.441+s),tint,0,0);
  }
  stamp(x,z,r*.842,r*.851,0,0,.648,0);
 }
 for(let i=0;i<shore.length;i++){
  const a=shore[i],b=shore[(i+1)%shore.length],len=Math.hypot(b.x-a.x,b.z-a.z);
  for(let j=0;j<=len;j++){
   const t=j/len,u=a.x+a.dx,v=a.z+a.dz;
   const x=u+t*(b.x+b.dx-u),z=v+t*(b.z+b.dz-v);
   stamp(x,z,2.521,2.343,0,0,.74,0);
   stamp(x,z,.929,.845,0,0,.96,.361);
  }
 }
 if(frame!==park)frame.structures(stamp);
 else for(const [x,z,r] of islands){
  stamp(x,z,r*2.12,r*1.62,0,0,.842,.28);
  stamp(x,z,r*1.12,r*.93,0,0,1,0);
 }
 for(const b of plan.bridges)for(let j=0;j<12;j++){
  const [x,,z]=b.point(j/11,0);
  stamp(x,z,b.r+1.162,b.r+1.143,0,0,.927,0);
 }
 if(frame===park)for(let i=1;i<channel.length;i++){
  const [x,z,h,w]=channel[i],[u,v,y]=channel[i-1];
  if(h-y<.21)continue;
  stamp((x+u)*.5,(z+v)*.5,1.712,w+.217,0,0,0,.774);
  stamp(u-.927,v,2.069,w+.115,0,0,0,.765);
 }
 if(frame===park)stamp(855.43,-4046.167,4.891,2.772,0,0,.227,1);
 const map=new THREE.DataTexture(data,w,h);
 map.name=frame.name??'Kyoto · Maruyama riparian canopy and whitewater';
 map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
 return map;
}

export function pondFinish(lake,plan,trees,shore,frame=park){
 const {left,top,span,depth}=frame;
 const field=pondField(plan,trees,shore,frame),noise=waterRipples();
 const material=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide});
 const t=lake?.userData?.waterAppearance?.uniforms?.uWaTime??uniform(0);
 const light=uniform(new THREE.Color()),bed=uniform(new THREE.Color()),bloom=uniform(new THREE.Color());
 const storm=uniform(0),high=positionWorld.y;
 const p=positionWorld.xz,bank=attribute('cascade','float');
 const view=positionWorld.sub(cameraPosition).normalize();
 const baseUV=p.sub(vec2(left,top)).div(vec2(span,depth));
 const a=texture(noise,p.mul(vec2(.192,.297)).add(t.mul(vec2(.073,.014))));
 const b=texture(noise,p.yx.mul(vec2(.441,.257)).add(t.mul(vec2(-.029,.116))));
 const wave=a.rg.add(b.gr.mul(.543)).sub(.7715);
 const ripple=wave.mul(storm.mul(.071).add(.084));
 const ray=view.xz.add(ripple).div(view.y.negate().add(ripple.y).max(.116));
 const offset=ray.div(vec2(span,depth));
 const shoreMask=texture(field,baseUV);
 // Two projected layers reproduce parallax at the waterline and
 // up in the trees. Only these rays bend with the shared lake ripples.
 const crowns=texture(field,baseUV.add(offset.mul(5.71)));
 const lower=texture(field,baseUV.add(offset.mul(1.219)));
 const leaf=mix(vec3(.086,.174,.061),bloom,smoothstep(.32,.91,crowns.g));
 const sky=vec3(.398,.606,.799).add(b.b.mul(.11));
 const canopy=mix(sky,leaf.mul(crowns.r.add(.241)),smoothstep(.069,.668,crowns.r));
 const rock=mix(vec3(.127,.183,.107),vec3(.058,.097,.079),lower.b);
 let reflect=mix(canopy,rock,smoothstep(.249,.836,lower.b).mul(.864));
 // In still gardens the fourth channel carries the pavilion silhouettes.
 // Their reflection uses the same two projections, with no extra fetch.
 if(frame!==park){
  const tile=mix(vec3(.219,.133,.079),vec3(.055,.074,.083),smoothstep(.612,.847,crowns.a));
  reflect=mix(reflect,tile,smoothstep(.132,.398,crowns.a));
  reflect=mix(reflect,vec3(.096,.075,.05),smoothstep(.162,.551,lower.a));
 }
 const rain=mix(reflect,vec3(reflect.dot(vec3(.131,.441,.079))),storm.mul(.783));
 const shallows=bed.mul(a.b.mul(.243).add(.874));
 const fresnel=smoothstep(.105,.675,view.y.negate()).mul(-.527).add(.797);
 const shade=shoreMask.b.mul(-.487).add(1);
 const glint=smoothstep(.783,.913,a.b.mul(.581).add(b.b.mul(.419))).mul(.157);
 const pool=mix(shallows,rain.mul(light),fresnel).mul(shade).add(light.mul(glint));
 const froth=smoothstep(.318,.746,a.b.mul(.543).add(b.a.mul(.457))).mul(shoreMask.a);
 const white=light.mul(vec3(.812,.969,.962));
 const ripples=mix(pool,white,froth);
 // Falling water uses the same draw and distortion field, oriented
 // down the face of the rocks rather than along the horizontal stream.
 const sheetUV=vec2(p.y.mul(.859),high.mul(.158).add(t.mul(.697)));
 const drop=texture(noise,sheetUV);
 const foam=mix(vec3(.163,.411,.407),vec3(.982,.997,.954),smoothstep(.128,.941,drop.b));
 material.colorNode=frame===park?mix(ripples,light.mul(foam),bank):pool;
 return {material,
  season(mode){bloom.value.set(mode==='autumn'?'#dd7433':'#e7b7c5');},
  setLight(value,rain=0){
   light.value.set(value>.8?'#3e5374':value>.3?'#ffc59d':'#dae8ed');
   bed.value.set(value>.8?'#142c36':value>.3?'#4d656a':'#336861');
   storm.value=rain;
  },
  dispose(){material.dispose();field.dispose();}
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

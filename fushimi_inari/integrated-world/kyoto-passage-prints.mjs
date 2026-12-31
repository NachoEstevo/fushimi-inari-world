import * as THREE from 'three/webgpu';
import {attribute,cameraPosition,normalView,positionWorld,smoothstep,vec3,vec4,uniform,texture,uv} from 'three/tsl';
import {boards,drawPassageArt} from './kyoto-passage-art.mjs';
import {counterCells} from './kyoto-passage-food.mjs';

const cells={
 granite:[0,512,504,504],soffit:[512,512,504,120],...counterCells,
 spring:[1024,512,248,384],inari:[1280,512,248,384],
 board:[1536,512,504,170],kintetsuBoard:[1536,690,248,85],bulletBoard:[1792,690,248,85],
 machine:[1536,800,248,172],
 guide:[1024,904,248,112],studs:[1280,904,248,112],glass:[1792,800,248,172]
};
for(const [i,id]of Object.keys(boards).entries())cells[id]=[i%4*512,Math.floor(i/4)*128,504,120];
export const passageUV={paper:[.988,.021,.988,.021],lamp:[.998,.528,.998,.528]};
for(const [id,[x,y,w,h]]of Object.entries(cells)){
 passageUV[id]=[(x+2)/2048,1-(y+h-2)/1024,(x+w-2)/2048,1-(y+2)/1024];
}

function print(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=2048;canvas.height=1024;
 const c=canvas.getContext('2d');
 if(!c)return null;
 const box=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
 box(0,0,2048,1024,'#ffffff');
 function area(id,base,draw){
  const [x,y,w,h]=cells[id];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  box(0,0,w,h,base);draw(w,h);c.restore();
 }
 drawPassageArt(c,area);
 let seed=31;
 function random(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296;}
 area('granite','#a4a19d',(w,h)=>{
  const a=(w-4)/8,b=(h-4)/8;
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=i*a+2,y=j*b+2,t=210+Math.floor(random()*14);
   box(x+.7,y+.7,a-1,b-1,'rgb('+t+','+(t-2)+','+(t-6)+')');
   box(x+1,y+.6,a-1,.82,'#fff4dbcb');
  }
  // Broken quartz grain. A tiny, deterministic patch tiled in device
  // pixels avoids per-frame noise or hundreds of individual stone joints.
  const grain=document.createElement('canvas');
  grain.width=grain.height=128;
  const ctx=grain.getContext('2d'),data=ctx.createImageData(128,128);
  for(let i=0;i<data.data.length;i+=4){
   const v=random()<.46?0:255;
   data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=random()*16;
  }
  ctx.putImageData(data,0,0);box(0,0,w,h,c.createPattern(grain,'repeat'));
  for(const x of [72,432]){
   const fade=c.createRadialGradient(x,253,0,x,253,145);
   fade.addColorStop(0,'#fffff62d');fade.addColorStop(1,'#fffff600');
   box(0,0,w,h,fade);
  }
 });
 area('soffit','#868581',(w,h)=>{
  // Preserve all 48 ceiling ribs. Only four joins run the other way,
  // leaving room for menus, lockers and route prints in this atlas.
  for(let j=0;j<4;j++)for(let i=0;i<48;i++){
   const x=2+i*(w-4)/48,y=2+j*(h-4)/4;
   box(x,y,8.1,28,i%3?'#d6d6ce':'#c9c8bf');
   box(x,y,1,28,'#eff1de');
  }
 });
 area('glass','#3a5658',(w,h)=>{
  const g=c.createLinearGradient(0,0,37,h);
  for(const [a,t] of [[0,'#314a54'],[.47,'#6d939c'],[.48,'#405564'],[.82,'#2b3642'],[1,'#182930']])g.addColorStop(a,t);
  box(0,0,w,h,g);
  for(let i=0;i<5;i++){
   box(11+i*48,19,42,6,'#f8e2b2');box(11+i*48,28,42,4,'#bdb29b');box(4+i*48,38,4,126,'#292f33a0');
   box(12+i*48,110,35,24,i%2?'#878a78':'#697265');
  }
 });
 area('guide','#d59e3a',(w,h)=>{
  for(let i=0;i<4;i++){
   const y=10+i*26;
   box(0,y,w,15,'#aa7725');box(0,y,w,11,'#f1bd44');box(0,y,w,3,'#ffdc63');
  }
  for(let j=0;j<3;j++)box(2+j*82,0,1,h,'#88612a');
 });
 area('studs','#ebb33c',()=>{
  for(let j=0;j<5;j++)for(let i=0;i<11;i++){
   const x=12+i*22,y=10+j*22;
   for(const d of [2,0]){
    c.fillStyle=d?'#a8782d':'#ffcc55';c.beginPath();c.arc(x,y+d,7,0,7);c.fill();
   }
  }
 });
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

// A reflected pair of ceiling strips in honed granite. Intersect the
// reflected eye ray with the soffit instead of rendering a second camera.
function stoneLight(){
 const p=positionWorld;
 const t=p.z.add(2059).mul(.0154).clamp(-.72,2.11);
 const offsets=p.x.add(1311.52).sub(t);
 const arch=smoothstep(-2061,-2057,p.z).mul(smoothstep(1965,1969,p.z.negate()));
 const h=arch.mul(1.05).add(4);
 const reflected=h.div(cameraPosition.y.sub(37.5).max(.25));
 const u=offsets.add(p.x.sub(cameraPosition.x).mul(reflected));
 const v=p.z.add(p.z.sub(cameraPosition.z).mul(reflected));
 const distance=v.sub(cameraPosition.z).abs();
 const band=u.abs().sub(2.8).abs();
 const spread=distance.mul(.024).add(.22);
 const strip=smoothstep(0,spread,band).oneMinus().mul(.14);
 const bloom=smoothstep(0,spread.add(.98),band).oneMinus().mul(.054);
 const phase=v.mul(.3125).fract().sub(.5).abs();
 const joints=smoothstep(.25,.5,phase).mul(arch.oneMinus()).mul(.48).oneMinus();
 const shine=strip.add(bloom).mul(joints).mul(smoothstep(4,24,distance).oneMinus());
 const sky=smoothstep(3.1,5.17,offsets.abs()).mul(arch).mul(smoothstep(5.43,6.4,offsets.abs()).oneMinus());
 return vec3(.72,.82,.96).mul(sky.mul(.093)).add(vec3(1,.91,.72).mul(shine));
}

export function passagePaint(){
 const map=print(),bounce=uniform(.18),light=uniform(.44);
 // Low iron glazing around the overlook. A single transparent layer
 // catches more of the sky as the sightline approaches grazing incidence.
 const glass=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,vertexColors:true});
 glass.forceSinglePass=true;
 glass.opacityNode=normalView.z.abs().oneMinus().pow(3).mul(.36).add(.31);
 const material=new THREE.MeshLambertNodeMaterial({map,side:THREE.DoubleSide,vertexColors:true});
 if(map){
  const {x,y}=uv();
  const posters=x.greaterThan(.5).and(x.lessThan(.747)).and(y.greaterThan(.122));
  const tickets=x.greaterThan(.75).and(x.lessThan(.872)).and(y.greaterThan(.05));
  const display=x.greaterThan(.75).and(y.greaterThan(.228));
  const lit=y.greaterThan(.5).or(posters).or(tickets).or(display);
  const ink=attribute('color','vec3'),albedo=texture(map).rgb;
  const slab=x.lessThan(.25).and(y.lessThan(.5)).and(positionWorld.y.sub(37.5).abs().lessThan(.005))
   .and(positionWorld.z.lessThan(-1908)).and(positionWorld.z.greaterThan(-2125));
  const reflected=slab.select(stoneLight(),vec3(0));
  // The concourse has diffuse roof light even when the shadow cascade
  // crosses a slab. Keep the hard sun on the exterior of the south stairs.
  const shade=smoothstep(-1911,-1902,positionWorld.z);
  material.colorNode=vec4(albedo.mul(shade.mul(.52).add(.42)),1);
  material.emissiveNode=albedo.mul(ink).mul(lit.select(light,bounce)).add(reflected);
 }
 return {material,glass,setLight(v){light.value=.71+v*.42;bounce.value=.49-v*.088;},
  dispose(){material.dispose();glass.dispose();map?.dispose();}};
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

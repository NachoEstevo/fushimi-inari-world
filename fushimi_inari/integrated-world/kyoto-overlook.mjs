import * as THREE from 'three/webgpu';
import {attribute,cameraPosition,mix,positionWorld,smoothstep,texture,uniform,uv,vec3} from 'three/tsl';
import {distantPagoda} from './kyoto-hokanji.mjs';
import {rooflines} from './kyoto-overlook-data.mjs';
import {heightAt} from '../geography/geo-core.mjs';

// Only three elevations can face the observer on the eastern ridge.
// Roof and wall values are linear multipliers. The tower is an explicit
// silhouette at its surveyed site in front of Kyoto Station.
export function overlookGeometry(terrain){
 const bytes=Uint8Array.from(atob(rooflines),s=>s.charCodeAt(0));
 const data=new DataView(bytes.buffer);
 const vertices=[],colors=[],indices=[],st=[],power=[];
 function quad(a,b,c,d,tint,w=0,h=0,intensity=0){
  power.push(intensity,intensity,intensity,intensity);
  const i=vertices.length/3;
  indices.push(i,i+1,i+2,i,i+2,i+3);
  vertices.push(...a,...b,...c,...d);
  for(let j=0;j<4;j++)colors.push(...tint);
  const u=intensity>0?(Math.abs(Math.round(a[0]*31+a[2]*47))%8)/8:0;
  st.push(u,0,u+w,0,u+w,h,u,h);
 }
 function block(x,y,z,w,h,d,t,roof){
  const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5;
  const cap=y+h;
  const lit=Math.abs(Math.floor(x*371+z*257)%521)/521;
  const energy=h>24?.42+lit*.61:lit>.6?lit*.46:.056;
  const top=[[l,cap,a],[r,cap,a],[r,cap,b],[l,cap,b]];
  for(let i=0;i<3;i++){
   const p=top[i],q=top[i+1];
   const tone=t*[.84,.67,.48][i];
   quad([p[0],y-3,p[2]],[q[0],y-3,q[2]],q,p,[tone,tone*.97,tone*.94],
    Math.max(.125,Math.round((i===1?d:w)/3)/8),Math.max(.125,Math.round((h+3)/3)/8),energy);
  }
  quad(...top,[roof*.91,roof*.95,roof]);
 }
 for(let i=0;i<bytes.length;i+=8){
  const x=data.getInt16(i,true),z=data.getInt16(i+2,true),y=data.getUint8(i+4)*.5;
  const h=data.getUint8(i+5)*.5,w=bytes[i+6],d=bytes[i+7];
  const v=Math.abs((x*43+z*37)%97)/97;
  block(x,y,z,w,h,d,(h>13?.72:.49)+v*.26,(h>13?.53:.22)+v*.28);
 }
 // Terraced ground under the near rooflines. Use the local DEM only
 // inside its true extent, then follow the Kyoto basin down to the west.
 const xCuts=[975,932,870,808,758,704,638,560,465,324,200,-80,-490,-1030,-2590,-4010];
 const zs=Array.from({length:92},(_,i)=>-7590+i*69);
 const land=(x,z)=>{
  const y=x<324||z< -4622?Math.min(61,39-(z+3060)*.005):heightAt(terrain,x,z);
  return [x,y-2.4,z];
 };
 for(let i=1;i<xCuts.length;i++)for(let j=1;j<zs.length;j++){
  const x=xCuts[i-1],u=xCuts[i],z=zs[j-1],v=zs[j];
  quad(land(x,z),land(x,v),land(u,v),land(u,z),x>610?[.128,.207,.142]:[.287,.283,.26]);
 }
 // The first row of distant roofs meets the wooded ravine behind
 // the real-time crowns. Face the ridge, and reuse the unoccupied
 // channels of the window atlas for the silhouettes of the tree tops.
 let seed=1773;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let u=1002;u>706;u-=22)for(let v=-4525;v< -2450;v+=17){
  const x=u+rand()*15,z=v+rand()*13;
  if(z< -3570&&x>892&&z> -4320&&rand()<.9)continue;
  if(z< -3070&&x>884&&z> -3200||z< -3090&&x<863&&rand()<.8)continue;
  if(x<798&&rand()<.65)continue;
  const y=heightAt(terrain,x,z),size=11+rand()*7;
  const top=y+8+rand()*10,bottom=y-9;
  const s=z+size,r=z-size,f=(z+(z< -3570?4245:3060))/(1184-x),slope=f/Math.hypot(f,1)*size*.83;
  const x0=x+slope,x1=x-slope,tone=.45+rand()*.85;
  quad([x0,bottom,r],[x1,bottom,s],[x1,top,s],[x0,top,r],
   [(.082+rand()*.09)*tone,.208*tone,.095*tone],1,1,rand()>.65?-1:-2);
 }
 // Low profiles beyond the bounds of the geographic survey only supply
 // colour and the last few rows of haze below the existing mountain sky.
 for(const [x,z]of [[-3600,-4190],[810,-7510],[810,-510]]){
  const dx=x<0?0:-3160,dz=x<0?3400:0;
  for(let i=0;i<122;i++){
   const a=i/61-1,b=(i+1)/61-1;
   const h=54+14*Math.sin(i*4.71)+7*Math.sin(i*1.67);
   quad([x+dx*a,0,z+dz*a],[x+dx*b,0,z+dz*b],[x+dx*b,h,z+dz*b],[x+dx*a,h,z+dz*a],[.49,.52,.6]);
  }
 }
 block(-1255,30,-2070,351,42,86,.48,.46);
 block(-1217,30,-2272,61,32,51,.96,.8);
 for(const [bottom,top,base,cap,t]of [[62,115,12,6,.99],[115,120,6,13,.86],[120,126,13,13,.34],
  [126,132,13,6,1],[132,153,4,3,.53],[153,161,1.4,.7,.94]]){
  const point=(k,y,r)=>[-1217+Math.sin(k*Math.PI/5)*r,y,-2272+Math.cos(k*Math.PI/5)*r];
  for(let j=0;j<10;j++){
   const v=t*(.86+.21*Math.cos(j*.63));
   quad(point(j,bottom,base),point(j+1,bottom,base),point(j+1,top,cap),point(j,top,cap),
    bottom===132?[v*.99,v*.24,v*.11]:[v,v*.95,v*.9]);
  }
 }
 distantPagoda(quad,(x,z)=>heightAt(terrain,x,z));
 const g=new THREE.BufferGeometry();
 g.setAttribute('overlookPower',new THREE.Float32BufferAttribute(power,1));
 g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(st,2));
 g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}

function skylineWindows(){
 const pixels=new Uint8Array(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const w=x%8>=1&&x%8<6&&y%8>=2&&y%8<6;
  const j=(y*64+x)*4;
  const pattern=((x>>3)*19+(y>>3)*11)%9;
  pixels[j]=w?76:255;pixels[j+1]=w&&pattern<4?255-pattern*28:0;
  const noise=Math.sin(x*5.17+y*7.51)*.041+Math.cos(x*11+y*9)*.03;
  const r=(x-31.5)/29,t=(y-27)/31;
  const bumps=Math.sin(11*r+3*t)*.048+Math.sin(19*r-5*t)*.036;
  const height=Math.sqrt(r*r+t*t)+bumps+noise;
  pixels[j+2]=Math.min(255,104+y*1.81+noise*390+bumps*252);
  pixels[j+3]=height<(t<0?.96:1)?255:0;
 }
 const map=new THREE.DataTexture(pixels,64,64);
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
 map.needsUpdate=true;
 return map;
}
const palettes=[
 ['#81949b','#bed0d6','#e3dfd2'],
 ['#7a5968','#df9b85','#e39c71'],
 ['#15223b','#364863','#38445b']
];
export function drawOverlook(assembly,terrain){
 if(!assembly.mountOverlook)return;
 const g=overlookGeometry(terrain),map=skylineWindows();
 const material=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide,fog:false,toneMapped:false});
 const near=uniform(new THREE.Color()),far=uniform(new THREE.Color()),light=uniform(new THREE.Color()),lamps=uniform(0);
 const dist=positionWorld.sub(cameraPosition).length();
 const glass=texture(map,uv());
 const power=attribute('overlookPower','float'),autumn=uniform(0),wet=uniform(0);
 const leaves=power.lessThan(0),change=power.equal(-1).select(autumn,0);
 material.alphaTest=.48;
 material.opacityNode=leaves.select(glass.a,1);
 const tone=mix(vec3(1),vec3(2.78,.6,.34),change);
 const face=attribute('color','vec3').mul(light).mul(leaves.select(glass.b,glass.r)).mul(tone);
 const lit=face.add(vec3(2.18,1.42,.74).mul(glass.g).mul(power.max(0)).mul(lamps));
 const haze=mix(near,far,smoothstep(410,3830,dist));
 const density=smoothstep(0,4570,dist).mul(.61).add(.235);
 material.colorNode=mix(lit,haze,mix(density,1,wet.mul(smoothstep(150,2200,dist))));
 const mesh=new THREE.Mesh(g,material);
 mesh.name='Kyoto · city below Higashiyama';mesh.visible=false;mesh.userData.version=1;
 const remove=assembly.mountOverlook(mesh);
 let current=-1;
 function setLight(value,rain=0){
  if(value===current&&wet.value===rain)return;
  wet.value=rain;
  current=value;
  const colors=palettes[value>.7?2:value>.25?1:0];
  near.value.set(colors[0]);far.value.set(colors[1]);light.value.set(colors[2]);
  lamps.value=value>.71?.82:value>.25?.31:0;
  mesh.userData.version++;
 }
 setLight(0);
 return {setLight,update(camera,time,options){
  const season=options?.season??globalThis.document?.body?.dataset?.season;
  const color=season==='autumn'?1:0;
  if(color!==autumn.value){autumn.value=color;mesh.userData.version++;}
  const {x,y,z}=camera.position;
  mesh.visible=x>615&&y>57&&z< -2670&&z> -4520;
 },dispose(){
  remove();g.dispose();material.dispose();map.dispose();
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

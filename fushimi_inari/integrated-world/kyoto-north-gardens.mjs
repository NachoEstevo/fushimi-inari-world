import * as THREE from 'three';
import {terrainSkinDepth} from './terrain-triangles.mjs';

const tau=2*Math.PI;
const greens=[0x628447,0x758e3f,0x628351,0x467351,0x769754,0x879c53,0x547946];
const glazes=[0x8d4933,0xb46b45,0xc3b39c,0x5b7d81,0x54676e,0x7a493a,0xad7055];
const blooms=[0xf6dad0,0xd36f83,0xe8a4b2,0xeabb57,0xe5d5c4];
const pick=(items,rng)=>items[Math.floor(rng()*items.length)];
function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}

// A cutout spray and a solid swatch share a tiny linear map. The same draw
// carries ceramic rims, wood, the shaded interior of each crown and its tips.
function leafMap(){
 const n=128,pixels=new Uint8Array(n*n*4),rng=random(75376);
 function pixel(x,y,c){
  if(x<0||x>=n||y<0||y>=n)return;
  const i=(y*n+x)*4;
  pixels[i]=c;pixels[i+1]=c;pixels[i+2]=c;pixels[i+3]=255;
 }
 for(let y=0;y<16;y++)for(let x=0;x<16;x++)pixel(x,y,255);
 for(let k=-3;k<=3;k++){
  const angle=k*.405,x0=64,y0=10,dx=Math.sin(angle)*53,dy=Math.cos(angle)*93;
  for(let i=0;i<96;i++)pixel(Math.round(x0+dx*i/96),Math.round(y0+dy*i/96),94);
  for(let i=0;i<16;i++){
   const t=.22+.78*rng(),rot=angle+(i%2?1:-1)*(.45+rng()*.69);
   const a=Math.sin(rot),b=Math.cos(rot),len=5+7*rng(),w=2.5+2.4*rng();
   const x=x0+t*dx+a*len,y=y0+t*dy+b*len,c=100+106*t+34*rng();
   for(let u=-12;u<=12;u++)for(let v=-12;v<=12;v++){
    const s=(u*a+v*b)/len,q=(u*b-v*a)/w;
    if(s*s+Math.abs(q)**1.4<1)pixel(Math.round(x+u),Math.round(y+v),q<0?c:c*.8);
   }
  }
 }
 const map=new THREE.DataTexture(pixels,n,n);
 map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
 return map;
}

let shared,blocks=0;

// One indexed mesh per street block. Generate by site seed, so culling or
// loading a neighboring block never changes another garden's silhouette.
export function buildNorthGardens({gardens,ground}){
 const group=new THREE.Group(),positions=[],colors=[],uv=[],indices=[],palette=new Map();
 const stats={trees:0,shrubs:0,pots:0,triangles:0};
 let rng;
 function point(x,y,z,hex,shade,u=.06,v=.06){
  if(!palette.has(hex))palette.set(hex,new THREE.Color(hex));
  const c=palette.get(hex);
  positions.push(x,y,z);colors.push(c.r*shade,c.g*shade,c.b*shade);uv.push(u,v);
  return positions.length/3-1;
 }
 function ring(x,y,z,r,n,hex,shade,variation=0){
  const row=[];
  for(let i=0;i<n;i++){
   const a=tau*i/n,rad=r*(1-rng()*variation);
   row.push(point(x+Math.cos(a)*rad,y+r*(rng()-.5)*variation,z+Math.sin(a)*rad,
    hex,shade*(1-rng()*variation)));
  }
  return row;
 }
 function join(a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   indices.push(a[i],b[i],b[j],a[i],b[j],a[j]);
  }
 }
 function cap(a,p){
  for(let i=0;i<a.length;i++)indices.push(a[i],p,a[(i+1)%a.length]);
 }
 function contact(x,z,r){
  const shade=[];
  for(let i=0;i<10;i++){
   const a=tau*i/10,u=x+r*Math.cos(a),v=z+r*Math.sin(a);
   shade.push(point(u,ground(u,v)-terrainSkinDepth+.012,v,0x837761,.9+rng()*.16));
  }
  cap(shade,point(x,ground(x,z)-terrainSkinDepth+.016,z,0x433828,.58));
 }
 // Set street trees and clipped azaleas in low stone edging instead of
 // growing directly through the concrete. Sink the footing on sloped lots.
 function planter(x,y,z,r,h){
  const stone=pick([0x9e9788,0x898880,0xa79586,0x827c70],rng);
  const base=ring(x,y-.16,z,r*.98,7,stone,.56);
  const rim=ring(x,y+h,z,r,7,stone,.95);
  const bed=ring(x,y+h,z,r-.057,7,0x674534,.82);
  join(base,rim);join(rim,bed);
  cap(bed,point(x,y+h-.03,z,0x443a2d,.6));
 }
 function crown(x,y,z,r,h,green,density){
  const a=ring(x,y-h*.59,z,.74*r,6,green,.52,.19);
  const b=ring(x,y+h*.16,z,r,6,green,1,.27);
  cap(a.slice().reverse(),point(x,y-h,z,green,.35));
  join(a,b);cap(b,point(x,y+h*.91,z,green,1.33));
  // Scatter outward-facing sprays in staggered tiers around a darker core.
  for(let i=0;i<density;i++){
   const theta=i*2.39996,t=i/density;
   const c=Math.cos(theta),s=Math.sin(theta),w=r*(.37+.15*rng());
   const d=r*(.74-.35*t*t),u=x+c*d,v=z+s*d;
   const lo=y+h*(t-1.05),hi=lo+h*(.88+.32*rng());
   const dx=c*(.19-t*.14)*r,dz=s*(.19-t*.14)*r;
   const lit=.9+t*.6+rng()*.29;
   const p=point(u+w*s-dx,lo,v-w*c-dz,green,.58,.12,.02);
   point(u-w*s-dx,lo,v+w*c-dz,green,.67,.99,.02);
   point(u-w*s+dx,hi,v+w*c+dz,green,lit,.99,.99);
   point(u+w*s+dx,hi,v-w*c+dz,green,lit,.12,.99);
   indices.push(p,p+2,p+1,p,p+3,p+2);
  }
 }
 function tree(x,y,z,r){
  stats.trees++;
  const bark=pick([0x5e503e,0x725743,0x5c5347],rng),green=pick(greens,rng);
  const height=r*(1.42+rng()*.71),lean=(rng()-.5)*r*.19;
  const pine=rng()<.28;
  const low=ring(x,y-.17,z,.082*r,7,bark,.53,.26);
  const mid=ring(x+lean,y+height*.36,z,.054*r,7,bark,1,.17);
  const high=ring(x-lean,y+height,z,.021*r,7,bark,.71);
  join(low,mid);join(mid,high);
  contact(x,z,r*.42);
  const rotation=rng()*tau;
  for(let i=0;i<6;i++){
   const a=rotation+i*2.4,d=(.41-.17*i/6)*r;
   const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d,t=.41+i*.083;
   const end=y+height*(t+.15);
   join(ring(x+lean*(1-2*(t-.36)/.64),y+height*t,z,r*.026,5,bark,.68),
    ring(u,end,v,.011*r,5,bark,.97));
   crown(u,end,v,r*(.43+rng()*.086),r*(pine?.22:.46),green,16);
  }
  crown(x-lean,y+height,z,.41*r,r*(pine?.25:.53),green,18);
  if(rng()<.82)crown(x,y+.18*r,z,.39*r,.23*r,pick(greens,rng),11);
  planter(x,y,z,.32*r,.09);
 }
 function pot(x,y,z,r){
  stats.pots++;
  const glaze=pick(glazes,rng),h=r*(.63+rng()*.59),size=.56*r;
  const n=rng()<.22?5:9;
  contact(x,z,size*1.25);
  const base=ring(x,y-.072,z,.72*size,n,glaze,.52);
  const body=ring(x,y+h*.8,z,size*.94,n,glaze,1);
  const rim=ring(x,y+h*.84,z,size*1.09,n,glaze,.68);
  const lip=ring(x,y+h,z,size*1.09,n,glaze,1.25);
  const inside=ring(x,y+h,z,size*.87,n,0x513924,.66);
  join(base,body);join(body,rim);join(rim,lip);join(lip,inside);
  cap(inside,point(x,y+h*.88,z,0x332a20,.49));
  const green=pick(greens,rng),tall=rng()<.32;
  const height=r*(tall?1.3:.64),center=y+h+.58*height;
  crown(x,center,z,r*(tall?.52:.77),height,green,12);
  if(!tall&&rng()<.51){
   const tint=pick(blooms,rng);
   for(let i=0;i<5;i++){
    const a=i*2.4,dx=x+Math.cos(a)*r*.44,dz=z+Math.sin(a)*r*.44;
    const dy=center+height*(.46+rng()*.42);
    cap(ring(dx,dy,dz,.155*r,5,tint,1.06,.25),point(dx,dy+.092*r,dz,0xffc967,.96));
   }
  }
 }
 for(const {x,z,r,kind,s} of gardens){
  rng=random(s);
  const y=ground(x,z)-terrainSkinDepth;
  if(kind==='tree')tree(x,y,z,r);
  else if(kind==='pot')pot(x,y,z,r);
  else if(kind==='shrub'){
   stats.shrubs++;
   const green=pick(greens,rng);
   contact(x,z,r*.76);
   crown(x,y+r*.55,z,r*.84,r*.62,green,20);
   const dx=(rng()-.5)*.67*r;
   crown(x+dx,y+r*.83,z,r*.5,r*.49,green,14);
   planter(x,y,z,.63*r,.14);
  }
 }
 stats.triangles=indices.length/3;
 if(!indices.length)return {group,stats,dispose:()=>{}};
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 const material=shared??=new THREE.MeshStandardMaterial({
  vertexColors:true,roughness:.88,alphaTest:.39,side:THREE.DoubleSide,map:leafMap()
 });
 blocks++;
 const mesh=new THREE.Mesh(geo,material);
 mesh.name='Hommachi · gardens';mesh.receiveShadow=true;
 group.add(mesh);
 let disposed=false;
 return {group,stats,dispose(){
  if(disposed)return;
  disposed=true;
  group.removeFromParent();mesh.removeFromParent();geo.dispose();
  if(--blocks===0){material.map.dispose();material.dispose();shared=null;}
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

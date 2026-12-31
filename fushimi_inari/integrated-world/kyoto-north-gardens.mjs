import * as THREE from 'three/webgpu';
import {normalViewGeometry} from 'three/tsl';
import {terrainSkinDepth} from './terrain-triangles.mjs';

const tau=2*Math.PI;
const greens=[0x789755,0x849e58,0x678a63,0x507963,0x77a269,0x94a963,0x637f55];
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
 // Leave clear margins at every mip level so low sunlight does not
 // turn the silhouette of a clipped spray into a bright rectangle.
 function ellipse(x,y,r,h,t,tone){
  const a=Math.sin(t),b=Math.cos(t),size=Math.ceil(Math.max(r,h));
  for(let u=-size;u<=size;u++)for(let v=-size;v<=size;v++){
   const s=(u*a+v*b)/r,q=(u*b-v*a)/h;
   if(s*s+q*q<1)pixel(Math.round(x+u),Math.round(y+v),q<0?tone:tone*.86);
  }
 }
 for(let k=0;k<46;k++){
  const angle=k*2.4,t=Math.sqrt(k/46)*(.86+.12*Math.cos(7*angle));
  const x=73+40*t*Math.sin(angle),y=64+47*t*Math.cos(angle);
  ellipse(x,y,12-t*3,10-t*4,angle,108+39*rng());
  for(let i=0;i<15;i++){
   const d=rng()**.5*11,a=angle+i*2.4;
   ellipse(x+d*Math.sin(a),y+d*Math.cos(a),3+3*rng(),1.38+1.6*rng(),a,159+95*rng());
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
 const group=new THREE.Group(),positions=[],colors=[],uv=[],indices=[],palette=new Map(),clusters=[];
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
   shade.push(point(u,ground(u,v)-terrainSkinDepth+.021,v,0xa39b86,.92+rng()*.16));
  }
  cap(shade,point(x,ground(x,z)-terrainSkinDepth+.028,z,0x40362a,.47));
 }
 // Set street trees and clipped azaleas in low stone edging instead of
 // growing directly through the concrete. Sink the footing on sloped lots.
 function planter(x,y,z,r,h){
  const stone=pick([0x9e9788,0x898880,0xa79586,0x827c70],rng);
  const base=ring(x,y-.16,z,r*.87,8,stone,.42);
  const shoulder=ring(x,y+h-.048,z,r*.95,8,stone,.76);
  const rim=ring(x,y+h,z,r,8,stone,1.21);
  const bed=ring(x,y+h-.013,z,r*.79,8,stone,1.04);
  const soil=ring(x,y+h-.05,z,r*.78,8,0x584c34,.89);
  join(base,shoulder);join(shoulder,rim);join(rim,bed);join(bed,soil);
  cap(soil,point(x,y+h-.055,z,0x302d21,.61));
 }
 function crown(x,y,z,r,h,green,density,cherry=false){
  const first=positions.length/3;
  if(cherry){
   // A cherry arch is often seen from directly below. Six overlapping
   // sprays replace the twelve solid triangles of a distant crown.
   for(let i=0;i<6;i++){
    const a=i*2.39996+z,c=Math.cos(a),s=Math.sin(a),t=i/5;
    const u=x+c*r*.294,v=z+s*r*.294,mid=y+(t-.5)*h;
    const w=r*(.64+rng()*.144),d=r*(.41+rng()*.197),k=h*(.13+rng()*.63);
    const shade=.59+t*.44;
    const p=point(u+c*d-s*w,mid-k,v+s*d+c*w,green,shade*.79,.14,.016);
    point(u+c*d+s*w,mid-k*.65,v+s*d-c*w,green,shade*.84,.99,.016);
    point(u-c*d+s*w,mid+k,v-s*d-c*w,green,shade,.99,.99);
    point(u-c*d-s*w,mid+k*.49,v-s*d+c*w,green,shade,.14,.99);
    indices.push(p,p+2,p+1,p,p+3,p+2);
   }
  }else{
   const a=ring(x,y,z,.64*r,6,green,.63,.19);
   cap(a.slice().reverse(),point(x,y-h*.51,z,green,.38));
   cap(a,point(x,y+h*.54,z,green,.78));
  }
  // Scatter outward-facing sprays in staggered tiers around a darker core.
  for(let i=0;i<density;i++){
   const theta=i*2.39996+y*1.71,t=i/density;
   const c=Math.cos(theta),s=Math.sin(theta),w=r*(.61+.18*rng());
   const d=r*(.59-.26*t*t),u=x+c*d,v=z+s*d;
   const lo=y+h*(t-1.28),hi=lo+h*(1.62+.34*rng());
   const dx=c*(.139+t*.12)*r,dz=s*(.139+t*.12)*r;
   const lit=.93+t*.42+rng()*.28;
   const p=point(u+w*s+dx,lo,v-w*c+dz,green,.42,.14,.016);
   point(u-w*s+dx,lo+h*.18,v+w*c+dz,green,.53,.99,.016);
   point(u-w*s-dx,hi,v+w*c-dz,green,lit,.99,.99);
   point(u+w*s-dx,hi-h*.12,v-w*c-dz,green,lit,.14,.99);
   indices.push(p,p+2,p+1,p,p+3,p+2);
  }
  clusters.push({first,end:positions.length/3,x,y,z,r,h});
 }
 function tree(x,y,z,r){
  stats.trees++;
  const bark=pick([0x5e503e,0x725743,0x5c5347],rng),green=pick(greens,rng);
  const rootHeight=r*(1.66+rng()*.49),lean=(rng()-.5)*r*.19;
  const pine=rng()<.28;
  const lowCrown=Math.max(rootHeight*.56,2.3+r*(pine?.35:.53));
  const height=Math.max(rootHeight,lowCrown+1.32);
  const low=ring(x,y-.17,z,.082*r,7,bark,.53,.26);
  const mid=ring(x+lean,y+height*.36,z,.054*r,7,bark,1,.17);
  const high=ring(x-lean,y+height,z,.021*r,7,bark,.71);
  join(low,mid);join(mid,high);
  contact(x,z,r*.46);
  const rotation=rng()*tau;
  for(let i=0;i<6;i++){
   const a=rotation+i*2.4,d=(.41-.17*i/6)*r;
   const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d,t=.41+i*.083;
   const end=y+lowCrown+(height-lowCrown)*i/6;
   join(ring(x+lean*(1-2*(t-.36)/.64),y+height*t,z,r*.026,5,bark,.68),
    ring(u,end,v,.011*r,5,bark,.97));
   crown(u,end,v,r*(.431+rng()*.083),r*(pine?.273:.414),green,12);
  }
  crown(x-lean,y+height,z,.43*r,r*(pine?.32:.48),green,12);
  if(rng()<.82)crown(x,y+.22*r,z,.369*r,.21*r,pick(greens,rng),9);
  planter(x,y,z,.319*r,.216);
 }
 function pot(x,y,z,r){
  stats.pots++;
  const glaze=pick(glazes,rng),h=r*(.63+rng()*.59),size=.56*r;
  const n=rng()<.22?5:9;
  contact(x,z,size*1.25);
  const base=ring(x,y-.072,z,.72*size,n,glaze,.52);
  const body=ring(x,y+h*.8,z,size*.94,n,glaze,1);
  const rim=ring(x,y+h*.84,z,size*1.09,n,glaze,.68);
  const lip=ring(x,y+h,z,size*1.09,n,glaze,1.43);
  const inside=ring(x,y+h,z,size*.87,n,0x513924,.66);
  join(base,body);join(body,rim);join(rim,lip);join(lip,inside);
  cap(inside,point(x,y+h*.88,z,0x332a20,.49));
  const green=pick(greens,rng),tall=rng()<.32;
  const height=r*(tall?1.3:.64),center=y+h+.58*height;
  crown(x,center,z,r*(tall?.52:.77),height,green,8);
  if(!tall&&rng()<.51){
   const tint=pick(blooms,rng);
   for(let i=0;i<5;i++){
    const a=i*2.4,dx=x+Math.cos(a)*r*.44,dz=z+Math.sin(a)*r*.44;
    const dy=center+height*(.46+rng()*.42);
    cap(ring(dx,dy,dz,.155*r,5,tint,1.06,.25),point(dx,dy+.092*r,dz,0xffc967,.96));
   }
  }
 }
 for(const {x,z,r,kind,s,clusters:canopy,clear,overWater} of gardens){
  rng=random(s);
  const y=ground(x,z)-terrainSkinDepth;
  if(kind==='verge'||kind==='cherry'||kind==='willow'){
   stats.trees++;
   const green=kind==='willow'?pick([0x94ad58,0x799852,0x95ad64],rng):pick(greens,rng);
   for(const [u,h,v,w,d] of canopy)crown(u,h,v,w,d,green,7,kind==='cherry');
   if(kind==='willow')for(const [u,h,v,w,d]of canopy){
    // Stagger the tips. A pair of overlapping leafy sprays follows
    // each hanging shoot, with a shorter fall on the pavement side.
    for(let j=0;j<7;j++){
     const t=j*2.4+h,c=Math.cos(t),a=Math.sin(t);
     const x=u+c*w*.68,z=v+a*w*.68,first=positions.length/3;
     const fall=overWater?overWater(x,z):!clear&&a>=.1;
     const clearance=fall?.325+.947*rng():2.263+.438*rng();
     const len=Math.min(.831*(h-ground(x,z)-clearance),w*(1.62+1.063*rng()));
     const reach=w*(.118+.089*rng()),sway=.22*rng()-.109;
     for(let k=0;k<2;k++){
      const f=k*.446,span=reach*(1-.211*k),base=h-len*(.746+f),peak=h+len*(.071-f);
      const dx=span*a,dz=span*c,taper=k?.38:.794;
      const b=x+sway*k,crown=z-sway*k;
      const p=point(b+dx*taper,base,crown-dz*taper,green,.47,.14,.016);
      point(b-dx*taper,base+.053,crown+dz*taper,green,.56,.99,.016);
      point(x-dx-.117*c,peak,z+dz-.117*a,green,.96,.99,.99);
      point(x+dx-.117*c,peak,z-dz-.117*a,green,.92,.14,.99);
      indices.push(p,p+2,p+1,p,p+3,p+2);
     }
     clusters.push({first,end:positions.length/3,x:u,y:h,z:v,r:w,h:d*3});
    }
   }
  }else if(kind==='tree')tree(x,y,z,r);
  else if(kind==='pot')pot(x,y,z,r);
  else if(kind==='shrub'){
   stats.shrubs++;
   const green=pick(greens,rng);
   contact(x,z,r*.76);
   crown(x,y+r*.55,z,r*.84,r*.62,green,12);
   const dx=(rng()-.5)*.67*r;
   crown(x+dx,y+r*.83,z,r*.5,r*.49,green,9);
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
 // Both faces keep the same rounded normal. A spray turned toward
 // the camera cannot cast a dark line across the rest of the canopy.
 const {position,normal}=geo.attributes,v=new THREE.Vector3();
 for(const {first,end,x,y,z,r,h} of clusters)for(let i=first;i<end;i++){
  v.fromBufferAttribute(position,i);
  v.set((v.x-x)/r,.98+(v.y-y)*.57/h,(v.z-z)/r).normalize();
  normal.setXYZ(i,v.x,v.y,v.z);
 }
 if(!shared){
  shared=new THREE.MeshLambertNodeMaterial({vertexColors:true,alphaTest:.4,side:THREE.DoubleSide,map:leafMap()});
  shared.normalNode=normalViewGeometry;
 }
 const material=shared;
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

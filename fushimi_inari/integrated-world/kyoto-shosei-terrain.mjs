import * as THREE from 'three/webgpu';
import {positionWorld,texture,vec2} from 'three/tsl';
import {paving} from './kyoto-north-ground.mjs';
import {gardenGrade,pondLevel,nearPath} from './kyoto-shosei-access.mjs';

// Triangulate copies: ShapeUtils removes each closing point in place.
// Use identical banks for the opaque garden and the reflective water.
export function faces(ring,holes,emit){
 const points=loop=>loop.map(([x,z])=>new THREE.Vector2(x,z));
 const exterior=points(ring),inside=holes.map(points);
 const triangles=THREE.ShapeUtils.triangulateShape(exterior,inside);
 const all=[exterior,...inside].flat();
 for(const tri of triangles)emit(tri.map(i=>[all[i].x,all[i].y]));
}

function moss(){
 const n=128,texels=new Uint8Array(n*n*4);
 let seed=93471;
 for(let i=0;i<texels.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const x=i/4%n,y=Math.floor(i/4/n);
  const shade=.76+(seed>>>23)*.00039+.043*Math.sin(x*Math.PI/8)*Math.cos(y*Math.PI/16);
  texels[i]=248*shade;texels[i+1]=255*shade;texels[i+2]=230*shade;texels[i+3]=255;
 }
 const map=new THREE.DataTexture(texels,n,n);
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.needsUpdate=true;
 return map;
}

// A small single-channel light field carries soft contact darkening
// across the moss and the gravel. No shadow caster or per-frame pass.
const n=512,scale=n/216;
export function lightField(plan,{tall,clipped,rock}){
 const pixels=new Uint8Array(n*n).fill(255);
 function spot(x,z,r,depth){
  const a=(x+990)*scale-.5,b=(z+2800)*scale-.5,s=r*scale;
  const k=1/(s*s),end=Math.min(n-1,b+s),right=Math.min(n-1,a+s);
  for(let j=Math.max(0,Math.ceil(b-s));j<=end;j++){
   const rest=1-(j-b)**2*k;
   for(let i=Math.max(0,Math.ceil(a-s));i<=right;i++){
    const f=rest-(i-a)**2*k;
    if(f<=0)continue;
    const q=j*n+i;
    pixels[q]=Math.max(59,pixels[q]*(1-depth*f*f));
   }
  }
 }
 for(const {x,z,r} of tall){
  spot(x-r*.23,z+r*.23,r*1.54,.49);
  spot(x,z,1.57,.59);
 }
 for(const {x,z,r} of clipped)spot(x,z,r*1.42,.69);
 for(const {x,z,r} of rock)spot(x,z,r*1.52,.63);
 function eaves(points,r){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i];
   const count=Math.ceil(Math.hypot(u-x,v-z)/(r*.57));
   for(let j=0;j<count;j++)spot(x+j*(u-x)/count,z+j*(v-z)/count,r,.49);
  }
 }
 for(const w of plan.buildings)eaves(w.points,3.54);
 for(const w of plan.fences)if(w.tags.barrier==='wall')eaves(w.points,2.26);
 for(const ring of [plan.pond.outer,...plan.pond.inner,...plan.pools])eaves(ring,.92);
 spot(-977.54,-2693.06,4.86,.66);spot(-873.59,-2707.87,5.29,.74);
 spot(-831.56,-2626.32,6.12,.75);
 const map=new THREE.DataTexture(pixels,n,n,THREE.RedFormat);
 map.name='Shōsei-en · contact shade';
 map.magFilter=map.minFilter=THREE.LinearFilter;map.needsUpdate=true;
 function shade(x,z){
  const a=Math.floor((x+990)*scale),b=Math.floor((z+2800)*scale);
  return a<0||a>=n||b<0||b>=n?1:pixels[b*n+a]/255;
 }
 return {map,shade};
}

export function lawn(root,plan,ground,field){
 const grade=(x,z)=>gardenGrade(x,z,ground);
 const base=paving(grade);
 const add=face=>base.paint(face,-.061,0x809849,
  face.some(([x,z])=>x< -904||z< -2734));
 faces(plan.garden,[plan.pond.outer,...plan.pools],add);
 for(const island of plan.pond.inner)faces(island,[],add);
 const material=new THREE.MeshLambertNodeMaterial({map:moss(),vertexColors:true});
 const spot=positionWorld.xz.add(vec2(990,2800)).div(216);
 material.colorNode=texture(material.map).rgb.mul(texture(field.map,spot).r);
 const mesh=base.mesh(material,'Shōsei-en · moss and islands');
 const {position,color,normal}=mesh.geometry.attributes;
 const yellow=new THREE.Color(0xadb274),green=new THREE.Color(0x507750),sand=new THREE.Color(0xbfb395);
 const tint=new THREE.Color();
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i);
  const shade=.46+.27*Math.sin(x*.49+z*.24)+.24*Math.cos(z*.88-x*.19);
  if(x< -946&&z< -2645&&z> -2749)tint.copy(sand).multiplyScalar(.79+.23*shade);
  else tint.copy(green).lerp(yellow,shade);
  color.setXYZ(i,tint.r,tint.g,tint.b);
  normal.setXYZ(i,0,1,0);
 }
 mesh.receiveShadow=false;
 root.add(mesh);
 return mesh;
}

function shore(p,ring,grade){
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[u,v]=ring[i],n=Math.ceil(Math.hypot(u-x,v-z)/2.92);
  const at=(j,top)=>{
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
   return [a,top?grade(a,b)-.057:pondLevel-.47,b];
  };
  for(let j=0;j<n;j++){
   p.quad(at(j,false),at(j+1,false),at(j+1,true),at(j,true),'#6f7447','masonry',.33,.87);
  }
 }
}

function brook(p,plan){
 const {stream}=plan;
 for(let i=1;i<stream.length;i++){
  const [x,z]=stream[i-1],[u,v]=stream[i],length=Math.hypot(u-x,v-z);
  if(length<.1)continue;
  const dx=(u-x)/length,dz=(v-z)/length;
  const at=(a,d,h)=>[x+dx*a-d*dz,pondLevel+h,z+dz*a+dx*d];
  for(let j=0;j<length;j+=2.46){
   const k=Math.min(length,j+2.46),w=.59+.14*Math.cos(x+j);
   if(nearPath(plan,at(j,0,0)[0],at(j,0,0)[2],.1))continue;
   p.quad(at(j,-w,.113),at(j,w,.113),at(k,w,.113),at(k,-w,.113),'#598078','grit');
   for(const s of [-1,1]){
    p.quad(at(j,w*s,.112),at(k,w*s,.112),at(k,(w+.28)*s,.16),at(j,(w+.28)*s,.16),'#52653f');
   }
  }
 }
}

function walk(p,path,grade,shade){
 const {tags,r,spans}=path;
 const service=tags.highway==='service',steps=tags.highway==='steps';
 const tile=service?'masonry':'grit';
 for(let i=0;i<spans.length;i++){
  const span=spans[i],{dx,dz}=span;
  // A service way meets the street centre. The stone paving begins
  // only behind the public sidewalk at the west gate.
  let [x,z]=span.a,length=span.length;
  if(service&&span.b[0]< -980.51){
   if(x<=-980.51)continue;
   length=(-980.51-x)/dx;
  }
  const n=Math.ceil(length/(steps?.39:2.91));
  const bend=(other)=>!other?0:Math.max(-.83,Math.min(.83,(dx*other.dz-dz*other.dx)/(1+dx*other.dx+dz*other.dz||1)));
  const left=bend(spans[i-1]),right=bend(spans[i+1]);
  const point=(j,d,h=0)=>{
   const distance=length*j/n-d*(left+(right-left)*j/n);
   const a=x+dx*distance-d*dz,b=z+dz*distance+d*dx;
   return [a,grade(a,b)+h,b];
  };
  for(let j=0;j<n;j++){
   const a=point(j,-r),b=point(j,r),c=point(j+1,r),d=point(j+1,-r);
   const start=shade((a[0]+b[0])/2,(a[2]+b[2])/2),end=shade((c[0]+d[0])/2,(c[2]+d[2])/2);
   p.quad(a,b,c,d,service?'#c6c1ae':steps?(j%2?'#a5a396':'#92938a'):'#c5b898',tile,start,end);
   if(length<.27)continue;
   for(const s of [-1,1]){
    const w=r*s,d=(r+.092)*s;
    p.quad(point(j,w),point(j,d,-.068),point(j+1,d,-.068),point(j+1,w),'#98896b','grit',start,end);
   }
  }
 }
}

// Fences are rendered only up to their crossing with a public path.
// The game samples a centre line; return to the measured trace afterwards.
function boundaries(p,plan,grade){
 for(const {id,tags,points} of plan.fences){
  const wall=tags.barrier==='wall',hedge=tags.barrier==='hedge';
  if(id==='way/1213309448')continue; // The high ashlar wall has its own courses.
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],length=Math.hypot(u-x,v-z);
   if(length<.085)continue;
   const n=Math.ceil(length/(wall?4.76:3.4)),dx=(u-x)/length,dz=(v-z)/length;
   const at=(a,h,d=0)=>{
    const b=x+(u-x)*a/n,c=z+(v-z)*a/n;
    return [b+dz*d,grade(b,c)+h,c-dx*d];
   };
   const free=t=>!nearPath(plan,x+(u-x)*t/n,z+(v-z)*t/n,0);
   const end=(a,b)=>{
    if(free(a))return a;
    for(let k=0;k<7;k++){
     const mid=(a+b)*.5;
     if(free(mid))b=mid;else a=mid;
    }
    return b;
   };
   for(let k=0;k<n;k++){
    if(!free(k+.5))continue;
    const j=end(k,k+.5),l=end(k+1,k+.5);
    if((l-j)*length/n<.078)continue;
    if(wall){
     const H=id==='way/1118099704'?2.96:2.27;
     p.quad(at(j,-1.1),at(l,-1.1),at(l,H),at(j,H),'#c9bea6','grit',.39,.93);
     for(const s of [-1,1]){
      p.quad(at(j,H,.48*s),at(l,H,.48*s),at(l,H+.29),at(j,H+.29),'#525756','masonry');
     }
    }else if(hedge){
     p.quad(at(j,-.1),at(l,-.1),at(l,.96),at(j,.96),'#546334','grit',.37,.94);
     p.quad(at(j,.93,-.18),at(l,.93,-.18),at(l,.93,.18),at(j,.93,.18),'#6c8247','grit');
    }else{
     p.quad(at(j,.412),at(l,.412),at(l,.452),at(j,.452),'#af9060');
     p.beam(at(j,-.07),at(j,.58),.05,'#674a37',3);
     if(l<k+.99||k===n-1)p.beam(at(l,-.07),at(l,.58),.05,'#674a37',3);
    }
   }
  }
 }
}

export function pavingAndBanks(p,plan,ground,field){
 const grade=(x,z)=>gardenGrade(x,z,ground);
 for(const ring of [plan.pond.outer,...plan.pond.inner,...plan.pools])shore(p,ring,grade);
 brook(p,plan);
 for(const path of plan.paths)if(!path.tags.bridge)walk(p,path,grade,field.shade);
 boundaries(p,plan,grade);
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

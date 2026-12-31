import * as THREE from 'three';
import {paving} from './kyoto-north-ground.mjs';
import {buildings,paving as datum,squareBounds,walkSurface} from './kyoto-honganji-access.mjs';

// The gravel and hardstand follow the two public-area rings, including
// the indentations around the halls. Use the existing 10 m DEM cutter
// before applying a repeating swatch from the city's material.
function surface(p,ground,ring,tint,tile){
 const grade=paving(ground);
 const points=ring.map(([x,z])=>new THREE.Vector2(x,z));
 for(const tri of THREE.ShapeUtils.triangulateShape(points,[])){
  grade.paint(tri.map(j=>ring[j]),datum,0xffffff);
 }
 const geometry=grade.mesh(null,'').geometry;
 const {position:q}=geometry.attributes;
 const vertex=i=>{const j=geometry.index.getX(i);return [q.getX(j),q.getY(j),q.getZ(j)];};
 for(let i=0;i<geometry.index.count;i+=3){
  const a=vertex(i),b=vertex(i+1),c=vertex(i+2);
  // Area cuts at the diagonal of a DEM tile can coincide once rounded
  // to GPU precision. Do not create a normal for a collapsed triangle.
  if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))<1e-7)continue;
  const x=10*Math.floor((a[0]+b[0]+c[0])/30),z=10*Math.floor((a[2]+b[2]+c[2])/30);
  p.tri(a,b,c,tint,tile,{x,z,size:10});
 }
 geometry.dispose();
}

function apron(p,ground,gate){
 const {x,u,axis,half,left}=gate;
 const n=Math.ceil((x+1.5-left)/1.214),tile=(x+1.5-left)/n;
 const h=(x,d)=>[x,walkSurface(x,axis(x)+d,ground)+.017,axis(x)+d];
 const w=half+.19,reach=(u-left)*.5,midpoint=u-reach;
 const daylight=x=>.33+.67*Math.min(1,Math.max(0,(Math.abs(x-midpoint)/reach-.34)*1.51));
 for(let i=0;i<n;i++){
  const a=left+tile*i,b=a+tile-.018;
  const under=(x,d)=>[x,walkSurface(x,axis(x)+d,ground)+.004,axis(x)+d];
  p.quad(under(a,-w),under(a,w),under(a+tile,w),under(a+tile,-w),'#827d70','paper',daylight(a),daylight(b));
  for(const s of [-1,1]){
   p.quad(h(a,.012*s),h(a,w*s),h(b,w*s),h(b,.012*s),i%3?'#c9c8bf':'#b8bbb6','grit',daylight(a),daylight(b));
  }
 }
 const y=walkSurface(x,axis(x),ground),mid=(x+u)/2;
 p.box(mid,y-.124,axis(mid),x-u+1.7,.236,w*2+1.35,'#85867f');
 for(const s of [-1,1]){
  const z=axis(mid)+s*(w+.331);
  p.box(mid,y+.16,z,x-u+1,.39,.57,'#a8a396');
  p.box(mid,y+.74,z,x-u+1,.178,.3,'#a49f92');
  for(let j=0;j<4;j++){
   const a=u-.34+(x-u+.68)*j/3;
   p.box(a,y+.45,z,.28,.93,.33,'#aba69b');
   if(j===0||j===3)p.box(a,y+.99,z,.43,.21,.43,'#8a867d');
  }
 }
}

function moatEdge(p,ground,plan){
 const {moat,gates}=plan;
 for(let i=0;i<moat.length;i++){
  const [x,z]=moat[i],[u,v]=moat[(i+1)%moat.length];
  const right=x> -1193&&u> -1193,cuts=[0,1];
  // End the rails against the bridge cheeks. Skipping the nearest
  // whole post interval leaves gaps and unsupported lengths of railing.
  for(const g of gates)for(const s of [-1,1]){
   const t=(g.axis(x)+s*(g.half+.572)-z)/(v-z+g.axis(x)-g.axis(u));
   if(t>0&&t<1)cuts.push(t);
  }
  cuts.sort((a,b)=>a-b);
  const at=(t,dy,offset=0)=>{
   const a=x+(u-x)*t,b=z+(v-z)*t;
   return [a+offset,ground(a,b)+dy,b];
  };
  for(let j=1;j<cuts.length;j++){
   const l=cuts[j-1],r=cuts[j],[mx,,mz]=at((l+r)*.5,0);
   if(gates.some(g=>Math.abs(g.axis(mx)-mz)<g.half+.572))continue;
   const n=Math.ceil(Math.hypot(u-x,v-z)*(r-l)/5.26);
   for(let k=0;k<n;k++){
    const a=l+(r-l)*k/n,b=l+(r-l)*(k+1)/n;
    p.quad(at(a,-.18),at(b,-.18),at(b,.31),at(a,.31),'#b1aa95','masonry',.46,.93);
    if(!right)continue;
    p.quad(at(a,.31,-.11),at(a,.31,.17),at(b,.31,.17),at(b,.31,-.11),'#898a80');
    p.quad(at(a,.02,.17),at(b,.02,.17),at(b,.31,.17),at(a,.31,.17),'#77746b');
    p.beam(at(a,.88),at(b,.88),.056,'#5c574d');
    p.beam(at(a,.31),at(a,.98),.103,'#77746b');
   }
   if(right&&r<1)p.beam(at(r,.31),at(r,.98),.103,'#77746b');
  }
 }
 for(const [a,b] of [[-2768,-2711],[-2700,-2663],[-2648,-2591],[-2579,-2566]]){
  const corner=(x,z)=>[x,ground(x,z)+.099,z];
  for(let z=a;z<b;z+=3.57){
   const v=Math.min(b,z+3.57);
   p.quad(corner(-1191,z),corner(-1191,v),corner(-1189.19,v),corner(-1189.19,z),'#7b8754','grit',.65,.92);
  }
 }
}

function lotus(p,ground){
 const x=-1159.36,z=-2655.85,y=walkSurface(x,z,ground);
 const green='#497f71',teal='#629284',n=32;
 const at=(a,r,h)=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r];
 for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
  const rim=i%4?'#a59d90':'#b7ad9d';
  p.quad(at(a,5.65,-.24),at(b,5.65,-.24),at(b,5.65,.54),at(a,5.65,.54),rim,'grit',.48,.94);
  p.quad(at(a,5.65,.54),at(b,5.65,.54),at(b,5.14,.54),at(a,5.14,.54),rim,'grit');
  p.quad(at(a,5.14,.54),at(b,5.14,.54),at(b,5.14,.31),at(a,5.14,.31),'#767566');
  p.tri(at(0,0,.35),at(a,5.14,.35),at(b,5.14,.35),'#58888b');
 }
 const pillar=(a,b,r,tint)=>p.beam([x,y+a,z],[x,y+b,z],r,tint,12,true);
 pillar(.33,.75,1.65,'#77756e');pillar(.75,2.43,.72,green);pillar(2.21,2.32,.95,teal);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  const low=at(a,.42,1.13),mid=at(a,1.22,1.92),tip=at(a,1.42,2.48);
  for(const s of [-1,1]){
   const edge=at(a+.226*s,1.08,1.92);
   p.tri(low,mid,edge,green);p.tri(mid,tip,edge,teal);
   p.tri(at(a+.262,.33,1.67),at(a+.262,1.071,2.74),at(a+.262+s*.31,.84,2.42),'#4d8075');
  }
  let last=at(a,1.365,2.34);
  for(let j=1;j<=5;j++){
   const t=j*.2,next=at(a,1.365+1.83*t,2.34+.49*t-2.48*t*t);
   p.beam(last,next,.022,'#acced0',3);
   last=next;
  }
 }
 return ripples(p,x,y+.37,z);
}

// Keep spray at the very end of the civic buffer. Only this small span
// of positions changes. It shares the plaza draw and its existing paint.
function ripples(p,x,y,z){
 const drops=[];
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,dx=Math.cos(a),dz=Math.sin(a);
  const u=x+dx*3.195,v=z+dz*3.195;
  const start=drops.length;
  for(let j=0;j<10;j++){
   const point=(j,r)=>{
    const a=j*Math.PI/5,c=Math.cos(a),s=Math.sin(a);
    drops.push([c,s,r]);
    return [u+c*(.23+r),y,v+s*(.23+r)];
   };
   p.quad(point(j,0),point(j,.042),point(j+1,.042),point(j+1,0),'#c2dbda');
  }
  for(let j=0;j<3;j++){
   const a=Math.PI*j*2/3+i,du=Math.cos(a),dv=Math.sin(a);
   const point=(offset,h)=>{
    drops.push([du,dv,offset,h,j]);return [u+du*offset,y+h,v+dv*offset];
   };
   p.quad(point(.03,0),point(.09,0),point(.086,.074),point(.063,.084),'#e3efeb');
  }
  drops[start].centre=[u,v];
 }
 return geometry=>{
  const pos=geometry.attributes.position,first=pos.count-drops.length;
  let last;
  return (cx,cz,time,options)=>{
   if(!Number.isFinite(time)||options?.blocked||options?.reducedMotion||(cx-x)**2+(cz-z)**2>34*34)return;
   if(last!==undefined&&time>=last&&time-last<1/20)return;
   last=time;
   let u,v,phase;
   for(let i=0;i<drops.length;i++){
    const drop=drops[i];
    if(drop.centre){
     [u,v]=drop.centre;
     phase=(time*1.43+i*.071)%1;
    }
    const [c,s,r,h,j]=drop;
    const t=j===undefined?phase:(phase*2+j/3)%1;
    const d=j===undefined?.09+.35*t+r*(1-.8*t):r+.17*t;
    pos.setXYZ(first+i,u+c*d,j===undefined?y:y+h+.46*t*(1-t),v+s*d);
   }
   pos.clearUpdateRanges();
   pos.addUpdateRange(3*first,3*drops.length);
   pos.needsUpdate=true;
  };
 };
}

// Repeat the city swatch every three metres. Keep courses joined at the
// changes in direction on both sides of the paved fountain square.
function square(p,ground,ring){
 const corner=(x,z)=>[x,walkSurface(x,z,ground)+.009,z];
 for(let j=0;j<2;j++){
  const n=Math.ceil((ring[j+1][1]-ring[j][1])/3.28);
  const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t];
  for(let k=0;k<n;k++){
   const row=t=>{
    const a=mix(ring[j],ring[j+1],t/n),b=mix(ring[5-j],ring[4-j],t/n);
    a[0]=squareBounds[1];
    return Array.from({length:8},(_,i)=>corner(...mix(a,b,i/7)));
   };
   const a=row(k),b=row(k+1);
   for(let i=0;i<7;i++)p.quad(a[i],a[i+1],b[i+1],b[i],'#c8c6c1','masonry',1);
  }
 }
 // The broad multi-purpose promenade runs between the cycle lane and
 // fountain square. Keep the marked crossing to the west sidewalk.
 const [l,r,a,b]=squareBounds;
 for(let j=a;j<b;j+=3.125){
  const v=Math.min(b,j+3.125);
  for(let i=0;i<4;i++){
   const x=l+i*(r-l)/4,u=x+(r-l)/4;
   p.quad(corner(x,j),corner(u,j),corner(u,v),corner(x,v),'#cecac2','masonry',1);
  }
  p.quad(corner(l-.21,j),corner(l,j),corner(l,v),corner(l-.21,v),'#706b61');
 }
}

function courtPath(p,ground,plan){
 const at=(x,z,h=.013)=>[x,walkSurface(x,z,ground)+h,z];
 for(let j=1;j<plan.path.length;j++){
  const [x,z]=plan.path[j-1],[u,v]=plan.path[j];
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  const a=j===1?x-plan.gates[2].left+.07:j===3?1.16:0;
  const b=j===2?length+1.16:length;
  const n=Math.ceil((b-a)/2.61);
  const corner=(i,s)=>{
   const t=a+(b-a)*i/n;
   return at(x+t*dx-s*1.16*dz,z+t*dz+s*1.16*dx,.021);
  };
  for(let i=0;i<n;i++){
   p.quad(corner(i,-1),corner(i,1),corner(i+1,1),corner(i+1,-1),'#b7b9b5','masonry',1);
  }
 }
 // Contact gradients are local to the porches and the purification basin.
 for(const [x,z,half,d] of [[-1258.87,-2655.47,15.1,1.37],[-1269.23,-2574.87,10.83,2.11]]){
  p.quad(at(x,z-half),at(x,z+half),at(x+d,z+half+.83),at(x+d,z-half-.83),'#bfb8ac','paper',.37,1);
 }
 const [x,z]=buildings.water;
 for(const s of [-1,1]){
  const corners=(d,t)=>at(x+(5.12+d)*s,z+(3.35+d)*t);
  const ends=(d,t)=>at(x+(5.12+d)*t,z+(3.35+d)*s);
  for(const c of [corners,ends])p.quad(c(0,-1),c(0,1),c(1,1),c(1,-1),'#bfb8ac','paper',.42,1);
 }
}

export function grounds(p,ground,plan){
 surface(p,ground,plan.court,'#c6bfb3','grit');
 square(p,ground,plan.square);
 courtPath(p,ground,plan);
 for(const gate of plan.gates)apron(p,ground,gate);
 moatEdge(p,ground,plan);
 const [x,z]=buildings.gate;
 for(const s of [-1,1]){
  const a=z+s*6.6;
  p.box(x,walkSurface(x,a,ground)-.052,a,15.21,.18,8.02,'#79766d');
 }
 return lotus(p,ground);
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

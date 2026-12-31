import * as THREE from 'three';
import {clearBank} from './kyoto-gojo-kamo-life.mjs';
import {vec2,vec4} from 'three/tsl';
import {mouth,north,waterY,lowLevel,eastWalk,clamp,mouthLevel} from './kyoto-gojo-kamo-profile.mjs';

// Resolve the nearest bridge in the material. The ripple maps and the
// clock are shared with the downstream reach at Shichijō.
export function riverProfile(bridges,start=north,end=mouth){
 return {start,end,projection(p,ray){
  const a=b=>vec4(b.x,b.z,b.dx,b.dz);
  const d=b=>vec4(b.d,(b.hi-b.lo)/2,b.d/b.n,b.hi-b.lo);
  const zone=(i,v,w)=>{
   const bridge=bridges[i];
   const next=p.y.lessThan(bridge.split?.z??(bridges[i-1].z+bridge.z)*.5);
   return (bridge.split?next.and(p.x.greaterThan(bridge.split.x)):next).select(v,w);
  };
  let axis=a(bridges[0]),size=d(bridges[0]);
  for(let i=1;i<bridges.length;i++){
   axis=zone(i,a(bridges[i]),axis);size=zone(i,d(bridges[i]),size);
  }
  const delta=p.sub(axis.xy),normal=vec2(axis.w.negate(),axis.z);
  const direction=vec2(ray.x,ray.z);
  return {x:delta.dot(axis.zw),z:delta.dot(normal),ax:direction.dot(axis.zw),az:direction.dot(normal),
   spacing:size.z,half:size.y,width:size.w,length:size.x};
 }};
}

export function current(rows,material){
 const vertices=[],indices=[],distances=[];
 let last,channel,branch;
 function span(l,r,y,z,n,previous){
  const base=vertices.length/3;
  for(let i=0;i<=n;i++){
   const x=l+(r-l)*i/n;
   vertices.push(x,y,z);distances.push(x-l,r-x);
   if(i&&previous!==undefined){
    const a=previous+i,b=base+i;
    indices.push(a-1,a,b,a-1,b,b-1);
   }
  }
  return base;
 }
 for(const row of rows){
  const {l,r,z}=row;
  const y=waterY(z);
  if(row.left){
   // Split the stream just below the stone crossing. Duplicate the seam
   // to preserve independent distance coordinates on the two branches.
   if(branch===undefined){
    const mid=(row.left+row.right)*.5;
    if(last!==undefined){
     // Close the previous full-width row before forking. Connecting it
     // to only half the next row leaves a triangular hole to the east.
     span(l,r,y,z+1.33,1,last);
     last=span(l,mid,y,z+1.33,1);branch=span(mid,r,y,z+1.33,1);
    }
   }
   last=span(l,row.left,y,z,1,last);
   branch=span(row.right,r,y,z,1,branch);
  }else last=span(l,r,y,z,1,last);
  const w=row.cw??1.28;
  if(z< -3221&&w>0)channel=span(row.channel-w,row.channel+w,y+.197,z,1,channel);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(distances,2));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
 const mesh=new THREE.Mesh(g,material);
 mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
 mesh.name='Kamo · current and Misosogi-gawa';
 return mesh;
}

// Widen the recess only at a staircase. The inner face is always behind
// its risers, including at the two right-angle turns on the west bank.
function rim(row,stairs,east){
 let k=east?row.eastRim:row.westRim;
 for(const a of stairs){
  if(a.east!==east||row.z<a.z0-2||row.z>a.z1+2)continue;
  for(const e of a.spans){
   const b=a.r+1.04;
   if(row.z<Math.min(e.z,e.v)-b||row.z>Math.max(e.z,e.v)+b)continue;
   const f=e.v===e.z?0:clamp((row.z-e.z)/(e.v-e.z));
   const pad=Math.min(Math.abs(e.x-e.u)+b,b/Math.max(.01,Math.abs(e.dz)));
   const x=e.x+(e.u-e.x)*f;
   k=east?Math.max(k,Math.min(x+pad,Math.max(e.x,e.u)+b)):Math.min(k,Math.max(x-pad,Math.min(e.x,e.u)-b));
  }
 }
 return k;
}

function sideProfile(row,stairs,east,ground,source){
 const {l,r,z,channel}=row;
 const s=east?1:-1,edge=east?r:l,path=east?row.e:row.w;
 const y=waterY(z),deck=lowLevel(z,east),wall=rim(row,stairs,east);
 const f=clamp((mouth-z)/24);
 const level=(x,h)=>[x,f===1?h:h*f+(mouthLevel(x,source)-.1)*(1-f),z];
 const q=(x,h)=>[x,h,z];
 const gravel=edge-s*.39;
 const half=east?1.211:1.492;
 const upper=x=>level(x,ground(x,z)-.027);
 const walk=(offset,dy)=>q(path+offset,(east?eastWalk(path+offset,row,source):deck)+dy);
 const a=[q(edge-s*1.04,y-.22),level(gravel,y+.132),level(edge+s*.487,y+.32),
  level(edge+s*.668,y+.58),walk(-s*half,-.058),walk(-s*(half-.114),-.009),
  walk(s*(half-.114),-.009),walk(s*half,-.049)];
 const ink=['#786f59','#a29d80','#92946d','#78915a','#8e8575','#d0c4ae','#918773'];
 if(!east&&z< -3221){
  const t=(row.cw??1.28)/1.28;
  const bank=deck-.09+(y+.149-deck)*t;
  a.push(q(channel+1.39*t,deck-.09),q(channel+1.092*t,bank),
   q(channel-1.092*t,bank),q(channel-1.39*t,deck-.089));
  ink.push('#77935f','#989585','#557976','#898679');
 }
 const face=q(wall,deck-.055),cap=upper(wall+s*.472);
 a.push(face,cap,upper(wall+s*.75),upper(wall+s*3.446),upper(wall+s*22));
 ink.push('#71875c','#b4b6ad','#b7b2a3','#bfb7aa','#bcb6a9');
 return {a,ink};
}

function shade(plan,x,z){
 let shadow=1;
 for(const b of plan.bridges){
  const t=(z-b.z)*b.dx-(x-b.x)*b.dz;
  const edge=Math.max(b.lo-t,t-b.hi);
  shadow=Math.min(shadow,.416+.584*clamp((edge+1.5)/3.762));
 }
 return shadow;
}

// Project a low row of irregular mossy stones onto the foot of
// the retaining wall. Above, the coping stands slightly proud of it.
function revetment(p,a,b,east,clear,z){
 const sign=east?1:-1;
 function point(v,h,t){
  const [x,y,z]=v.at(-5),[u,g]=v.at(-4);
  const r=t?g+h:y+h;
  return [x+(u-x)*((r-y)/(g-y))-sign*(t?.069:.029),r,z];
 }
 const w=.091+Math.abs(Math.sin(z*.071)+.36*Math.sin(z*.273))*.23;
 const start=a[0][2];
 const v=.091+Math.abs(Math.sin(start*.071)+.36*Math.sin(start*.273))*.23;
 p.quad(point(a,-.006),point(b,-.006),point(b,w),point(a,v),'#687051','grit',.61,.83);
 p.quad(point(a,-.158,true),point(b,-.158,true),point(b,.028,true),point(a,.028,true),'#b8b5a8','grit',.64,1);
 p.quad(point(a,.028,true),point(b,.028,true),b.at(-3),a.at(-3),'#c1baac');
 if(!clear)return;
 const post=point(b,0,true),last=point(a,0,true);
 function rail([x,y,z],d,h){return [x+sign*.187,y+h,z+d];}
 for(const h of [.442,.927]){
  p.quad(rail(last,0,h),rail(post,0,h),rail(post,0,h+.073),rail(last,0,h+.073),'#394941');
 }
 function upright(q){
  p.quad(rail(q,-.056,.018),rail(q,.056,.018),rail(q,.056,1.026),rail(q,-.056,1.026),'#50514a');
 }
 upright(post);
 if(start-z>2)upright(post.map((x,i)=>(x+last[i])*.5));
}
export function margins(p,rows,plan,ground,source){
 for(const east of [false,true]){
  let last;
  for(let i=0;i<rows.length;i++){
   const row=rows[i];
   // Four metre stonework panels on straight sections. Keep the
   // original two metre samples beside bridges, flights and bends.
   if(i%2&&row.z<mouth-38&&Math.abs(row.z+3221)>5&&clearBank(plan,row.z,east,6)){
    const near=k=>Math.abs(row[k]-(rows[i-1][k]+rows[i+1][k])*.5)<.024;
    if(east?near('e')&&near('r'):near('w')&&near('channel')&&near('l'))continue;
   }
   const {a,ink}=sideProfile(row,plan.stairs,east,ground,source);
   const z=row.z,x=east?row.e:row.w;
   const shadow=shade(plan,x,z);
   if(last){
    const prev=last.a;
    const gap=a.length-prev.length;
    for(let j=0;j<ink.length;j++){
     const k=j<7?j:j-gap;
     if(gap&&j>=7&&j<11)continue;
     const masonry=j===ink.length-4,grass=j===3||j===7||j===ink.length-5;
     const s=j>=ink.length-3?1:shadow;
     const t=j>=ink.length-3?1:last.shadow;
     const tone=grass?.91+.138*Math.sin(z*.139)+.067*Math.cos(z*.714):
      masonry?.947+.054*Math.sin(z*.393):j===5?.987+.034*Math.cos(z*.347):1;
     const bottom=grass?.64:masonry?.556:.919;
     const top=j===ink.length-5?.67:1;
     if(j===5||j===3){
      // Keep the underpass contact shadow continuous across two cells.
      p.quad(prev[k],prev[k+1],a[j+1],a[j],ink[j],'grit',tone*t,tone*s);
     }else p.quad(prev[k],a[j],a[j+1],prev[k+1],ink[j],masonry?'masonry':'grit',tone*bottom*s,tone*top*s);
    }
    if(gap){
     p.quad(prev[7],a[7],a[8],prev[8],ink[7],'grit');
     for(let j=8;j<12;j++)p.tri(prev[8],a[j],a[j+1],ink[j]);
    }
    const clear=(east||z> -3222||z< -6510)&&clearBank(plan,z+1,east,2.6);
    revetment(p,prev,a,east,clear,z);
   }
   last={a,shadow};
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

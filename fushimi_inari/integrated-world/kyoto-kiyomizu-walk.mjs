import {approachGrade,returnGrade} from './kyoto-kiyomizu-access.mjs';
import {paving} from './kyoto-north-ground.mjs';
import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {prints} from './kyoto-kiyomizu-finish.mjs';
const stone='#bcb7a9',sand='#c2b197',granite='#91887b',rail='#79553c';
const lift=([x,y,z],h)=>[x,y+h,z];
const along=(a,b,t,y)=>[a[0]+t*(b[0]-a[0]),y,a[2]+t*(b[2]-a[2])];

export function pathFinish(plan,trees){
 return gardenFinish('Kiyomizu-dera',888,-3248,432,mark=>{
  for(const [id,{x,z,w,d}] of plan.plots){
   if(id===336641107||id===339352245||id===340294693)continue;
   mark(x-1.37,z+2.41,w*.92+3,d*.88+3,.77,.42);
   if(w>19)mark(x-2.7,z+3.21,w*.82,d*.89,.61);
  }
  for(const [x,z,r] of trees){
   mark(x-1.75,z+1.45,r*1.67,r*1.51,.42);mark(x,z,r*.67,r*.68,.74);
  }
  for(const {name,start:[x,,z],type} of plan.strips){
   if(type==='steps'||name==='forest'&&x>1159)mark(x,z,4.5,4.53,.17,.42);
  }
  for(const [x,z] of [[1146,-3037],[1148,-3034.7],[1148,-3040.5]]){
   mark(x,z,7.71,5.59,.759,.384);mark(x-.43,z+1.07,6.73,6.81,.34);
  }
  for(const x of [1121,1124,1127,1130,1133,1136]){
   for(const z of [-3059,-3063,-3067])mark(x,z,2.26,2.21,.79);
  }
  for(const [x,z] of [[975,-3149],[1144,-3038],[1075,-3076],[1000,-3116]])mark(x,z,7,7,.43,.83);
 });
}

// The split follows the exact grid used by the rest of the district. A
// broad forest floor fills the hollow behind the path and all the way down
// the slope. Keep its outer edges short of the roads outside the temple.
export function forestFloor(root,plan,ground,material){
 const base=paving(ground),ring=plan.plots.get(336641107).points;
 const bound=(z,left)=>{
  let value=left?Infinity:-Infinity;
  for(let j=1;j<ring.length;j++){
   const [a,,b]=ring[j-1],[u,,v]=ring[j];
   if((z>b)===(z>v))continue;
   const x=a+(z-b)*(u-a)/(v-b);
   value=left?Math.min(value,x):Math.max(value,x);
  }
  return value;
 };
 for(let z=-3240;z< -2830;z+=10){
  const start=bound(z,true),end=bound(z,false);
  const left=z>=-3070?Math.max(start,990):z< -3170?Math.max(start,947):Math.max(start,943);
  for(let x=Math.ceil(left/10)*10;x<=end-5;x+=10){
   const low=(x+z)/10,mode=low%3||x>1090;
   const court=z<=-3070&&z>=-3160&&x<1110&&x>950;
   const color=court?0xb7ae99:mode?0x778448:0x7a884a;
   base.paint([[x+10,z],[x+10,z+10],[x,z+10],[x,z]],-.021,color,false);
  }
 }
 const mesh=base.mesh(material,'Kyoto · Otowa wooded slope');
 mesh.receiveShadow=false;textureFloor(mesh.geometry);
 root.add(mesh);return mesh;
}

function wall(p,ground,a,b,wooden){
 const length=Math.hypot(a[0]-b[0],a[2]-b[2]),n=Math.ceil(length/3.57);
 for(let i=0;i<n;i++){
  const top=j=>along(a,b,j/n,a[1]+j/n*(b[1]-a[1]));
  const down=([x,y,z])=>[x,wooden?y-.391:Math.min(y-.32,ground(x,z)-.86),z];
  const u=top(i),v=top(i+1);
  const k=down(u),l=down(v),rows=Math.max(1,Math.ceil(Math.max(u[1]-k[1],v[1]-l[1])/2.12));
  for(let j=0;j<rows;j++){
   const corner=(a,b,t)=>[a[0],a[1]+(b[1]-a[1])*t/rows,a[2]];
   p.quad(corner(k,u,j),corner(l,v,j),corner(l,v,j+1),corner(k,u,j+1),
    wooden?'#89603c':granite,wooden?'grain':'stone',.5+j*.32/rows,.57+(j+1)*.31/rows);
  }
  if(wooden){
   const [x,y,z]=u;
   p.beam([x,ground(x,z)-.131,z],[x,y-.311,z],.189,rail,5);
  }
 }
}

function steps(p,a,b,c,d,dy){
 const n=Math.max(1,Math.round(Math.abs(dy)/.153)),rise=dy/n;
 for(let i=0;i<n;i++){
  const y=a[1]+rise*(i+.5),u=along(a,d,i/n,y),v=along(b,c,i/n,y),q=along(a,d,(i+1)/n,y),t=along(b,c,(i+1)/n,y);
  p.quad(u,v,t,q,i%3?stone:'#b3aea2','stone',.953,1);
  const lo=rise>0?u:q,hi=rise>0?v:t;
  p.quad(lift(lo,-Math.abs(rise)),lift(hi,-Math.abs(rise)),hi,lo,granite,'stone',.57,.76);
  p.beam(lo,hi,.024,'#e0dace');
 }
 if(n<=4||n<12&&Math.hypot(c[0]-b[0],c[2]-b[2])<4.1)return;
 for(const [u,v] of [[a,d],[b,c]]){
  p.beam(lift(u,.089),lift(v,.089),.131,'#aca495');
  const posts=Math.ceil(Math.hypot(u[0]-v[0],u[2]-v[2])/3.19);
  for(let j=0;j<=posts;j++){
   const t=.047+.906*j/posts;
   const pt=along(u,v,t,u[1]+t*dy);
   p.beam(pt,lift(pt,1.031),.068,rail);
  }
  p.beam(along(u,v,.047,u[1]+.047*dy+.94),along(u,v,.953,u[1]+.953*dy+.94),.081,rail);
 }
}

export function pavedWalks(root,plan,ground,material){
 const p=railParts(prints);
 const {a:first,b:last}=plan.strips[0];
 const foot=z=>[932,approachGrade(932,z,ground),z];
 p.quad(foot(first[2]),foot(last[2]),last,first,stone,'paper',1,1);
 const seam=(x,z)=>[x,99.251,z];
 p.quad(seam(950.41,-3109.93),seam(950.41,-3108.45),seam(953.1,-3108.45),seam(953.1,-3109.93),stone);
 const corner=(x,z)=>[x,returnGrade(x,z,ground)-.006,z];
 p.quad(corner(934.765,-3155.43),corner(934.765,-3153.37),
  corner(939.31,-3153.37),corner(939.31,-3155.43),stone,'paper',1,1);
 for(const {type,a,b,c,d} of plan.strips){
  if(type==='steps'||type==='wood')continue;
  p.quad(a,b,c,d,type==='sand'?sand:stone,'paper',1,1);
 }
 // The Otowa forecourt surrounds the surveyed pool. The north and
 // south openings rejoin the forest trail and the stair shortcut.
 const at=(u,v)=>[1145.92+u-.187*v,99.73,-3037.2+v+.187*u];
 function land(x,z,w,d){
  p.quad(at(x,z),at(x,z+d),at(x+w,z+d),at(x+w,z),stone,'paper',1,1);
 }
 land(-7.36,-6.85,5.8,12.49);land(1.55,-6.85,3.31,12.49);
 land(-1.56,-6.85,3.11,4.02);land(-1.56,2.89,3.11,2.75);
 const mesh=p.flush(root,material,'Kyoto · Kiyomizu graded trails',true);
 mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
 textureFloor(mesh.geometry);
 return mesh;
}
export function walkEdges(p,plan,ground,names){
 for(const {type,name,a,b,c,d,length,start} of plan.strips){
  if(!names.includes(name))continue;
  if(type==='steps')steps(p,a,b,c,d,c[1]-a[1]);
  if(type==='wood'){
   const n=Math.ceil(length/2.213);
   for(let i=0;i<n;i++){
    const point=(x,z,t)=>along(x,z,t/n,a[1]+(c[1]-a[1])*t/n);
    p.quad(point(a,d,i),point(b,c,i),point(b,c,i+1),point(a,d,i+1),'#d3ae81','planks',.9,1);
   }
  }
  wall(p,ground,a,d,type==='wood');wall(p,ground,b,c,type==='wood');
  if(length<2.1||type==='steps')continue;
  for(const [u,v] of [[a,d],[b,c]]){
   if(type!=='wood')p.beam(u,v,.108,granite);
   // Low rails track the downhill edge. Leave openings where the loop
   // meets Koyasu and where a porch joins the path.
   if(name!=='forest'||u===b||start[2]> -2897||length<4.75)continue;
   p.beam(lift(u,.81),lift(v,.81),.071,rail);
   const n=Math.ceil(length/3.88);
   for(let j=0;j<=n;j++){
    const pt=along(u,v,j/n,u[1]+(v[1]-u[1])*j/n);
    p.beam(pt,lift(pt,.94),.097,rail);
   }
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

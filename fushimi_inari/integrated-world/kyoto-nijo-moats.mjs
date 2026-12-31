import * as THREE from 'three';
import {faces} from './kyoto-nijo-paving.mjs';
import {pondFinish} from './kyoto-maruyama-water.mjs';
import {cobble} from './kyoto-maruyama-shore.mjs';
import {segmentDistance} from './forest-floor.mjs';

const granite='#b5b3a8',edge='#686457',iron='#363633',post='#684932';
export function moatWater(root,plan,trees,material){
 const pos=[],indices=[];
 for(const {outline,holes,y} of plan.water){
  for(const tri of faces(outline,holes)){
   const i=pos.length/3;
   for(const [x,z] of tri)pos.push(x,y,z);
   indices.push(i+2,i+1,i);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(indices);
 geo.computeVertexNormals();
 const mirror=pondFinish(material,{bridges:[]},trees,[],{
  left:-2510,top:-5440,span:600,depth:470,w:512,h:512,name:'Kyoto · Nijō rampart reflections',
  structures(stamp){
   for(const {outline,holes,id}of plan.water)for(const ring of [outline,...holes]){
    const rampart=(id==='outer'||id==='inner')&&ring!==outline;
    for(const [j,[x,z]]of ring.entries()){
     const [u,v]=ring[(j+1)%ring.length],n=Math.ceil(Math.hypot(u-x,v-z)/1.486);
     for(let i=0;i<n;i++){
      const t=i/n;stamp(x+t*(u-x),z+t*(v-z),2.436,2.481,0,0,.78,rampart?.586:0);
     }
    }
   }
   for(const [id,{x,z,w,d}]of plan.plots){
    if([99019130,99019151,99019157,99404104,99404069,99404072,99404079,370314430,370314437].includes(id)){
     stamp(x,z,w*.742,d*.681,0,0,.413,.912);
    }
   }
   for(const {a,b,r}of plan.bridges)for(let j=0;j<=8;j++){
    stamp(a[0]+(b[0]-a[0])*j/8,a[1]+(b[1]-a[1])*j/8,r+1,r+1,0,0,.831,.338);
   }
  }
 });
 const mesh=new THREE.Mesh(geo,mirror.material);mesh.name='Kyoto · Nijō moats and garden pools';
 mesh.matrixAutoUpdate=false;root.add(mesh);
 return {...mirror,mesh};
}

const passages=[[99019130,.9],[99019151,.87],[369615123,.93],[99404079,1.32]];
function opening(plots,x,z){
 for(const [id,k]of passages){
  const a=plots.get(id);
  if(Math.abs(x-a.x)<k*a.w&&Math.abs(z-a.z)<k*a.d)return true;
 }
 return x< -2360&&Math.abs(z+5240.8)<6.458;
}

// Both outer edges and both island outlines run with the land on the
// left. Batter the stonework towards the rampart and keep the deck
// openings at the surveyed bridge ends.
export function banks(plan,ground){
 const sides=[[],[],[],[],[]];
 for(const [i,pool]of plan.water.slice(0,2).entries()){
  for(const ring of [pool.outline,...pool.holes])for(const [j,[x,z]]of ring.entries()){
   const [u,v]=ring[(j+1)%ring.length],len=Math.hypot(u-x,v-z);
   if(len<.047)continue;
   const dx=(u-x)/len,dz=(v-z)/len,fort=ring!==pool.outline,n=Math.ceil(len/6.941);
   const side=i===1?4:Math.abs(dx)>Math.abs(dz)?z< -5200?0:1:x< -2200?2:3;
   for(let k=0;k<n;k++){
    const s=len*k/n,t=len*(k+1)/n;
    const a=x+dx*(s+t)*.5,b=z+dz*(s+t)*.5;
    const raised=fort&&!opening(plan.plots,a,b);
    const wall=raised&&!i;
    const high=raised?(i?.798:1.954):.017;
    const inset=raised?(i?1.159:1.538):.611;
    const vertex=(d,lift,offset=0)=>{
     const u=x+d*dx-dz*offset,v=z+d*dz+dx*offset;
     return [u,ground(u,v)+lift,v];
    };
    const low=d=>[x+d*dx,pool.y-.572,z+d*dz];
    sides[side].push({wall,raised,high,inset,a:vertex.bind(null,s),b:vertex.bind(null,t),lo:low(s),hi:low(t)});
   }
  }
 }
 return sides;
}
export function drawBank(p,list){
 for(const {a,b,lo,hi,wall,raised,high:h,inset:r}of list){
  const A=a(h,r),B=b(h,r);
  const blend=(s,t,f)=>[s[0]+(t[0]-s[0])*f,s[1]+(t[1]-s[1])*f,s[2]+(t[2]-s[2])*f];
  const n=raised?3:2,stone=raised?'#e9e8e2':'#dcdcd2';
  for(let i=0;i<n;i++){
   const s=i/n,t=(i+1)/n;
   p.quad(blend(lo,A,s),blend(hi,B,s),blend(hi,B,t),blend(lo,A,t),stone,'ashlar',.487+.526*s,.487+.526*t);
  }
  if(!raised)continue;
  p.quad(A,B,b(h,r+1.761),a(h,r+1.761),granite);
  p.quad(a(-.317,r+1.761),b(-.317,r+1.761),b(h,r+1.761),a(h,r+1.761),'#b0ae9d','ashlar');
  if(!wall)continue;
  p.quad(a(h,r+.497),b(h,r+.497),b(h+1.548,r+.497),a(h+1.548,r+.497),'#ede6d2','paper',.833,.717);
  for(const s of [-1,1]){
   const q=r+.496+s*.583;
   p.quad(a(h+1.497,q),b(h+1.497,q),b(h+1.859,r+.496),a(h+1.859,r+.496),'#e5e5e5','kawara');
   p.quad(a(h+1.338,q),b(h+1.338,q),b(h+1.499,q),a(h+1.499,q),'#dadcd8','endTiles');
  }
 }
}

export function drawBridge(p,plan,id,grade,full){
 const {a,b,r,len}=plan.bridges.find(t=>t.id===id);
 const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
 const small=r<1.5,stone=id===379428636||id===378095015;
 const ink=stone?'#70523b':post;
 const n=full?Math.ceil(len/(small?1.34:1.944)):4;
 function at(t,w,h){
  const x=a[0]+dx*t-dz*w,z=a[1]+dz*t+dx*w;
  return [x,grade(x,z)+h,z];
 }
 // Street paths are narrower than the gatehouse bridges. Give the
 // entire width a sloping sill and close both ends down to the bank.
 for(const sign of [-1,1]){
  const end=sign===1?len:0,lip=end+sign*(stone?.604:.293);
  p.quad(at(end,-r,.008),at(end,r,.008),at(lip,r,-.031),at(lip,-r,-.031),granite,'stone');
  p.quad(at(lip,-r,-.442),at(lip,r,-.442),at(lip,r,-.031),at(lip,-r,-.031),edge);
 }
 for(let j=0;j<n;j++){
  const A=(w,h)=>at(len*j/n,w,h),B=(w,h)=>at(len*(j+1)/n,w,h);
  const bays=stone?3:1;
  for(let i=0;i<bays;i++){
   const w=r*(2*i/bays-1),k=r*(2*(i+1)/bays-1);
   p.quad(A(w,.008),B(w,.008),B(k,.008),A(k,.008),stone?'#f3ede4':'#ddd2bf','stone',.976,.95);
  }
  for(const s of [-1,1]){
   const w=s*r;
   p.quad(A(w,-.443),B(w,-.443),B(w,.026),A(w,.026),small?granite:edge,'grain');
   p.beam(A(w,.064),B(w,.064),.094,small?granite:ink);
   if(small)continue;
   for(const h of [.486,.934])p.beam(A(w,h),B(w,h),h>.75?.088:.069,ink);
   const pier=(u)=>{
    p.beam(u(w,-.267),u(w,1.136),.13,ink);
    if(full)p.beam(u(w,1.129),u(w,1.184),.164,iron,6,true);
   };
   pier(A);if(j===n-1)pier(B);
   if(j%2)p.beam(A(w*.861,-.336),A(w*.861,-4.717),.193,ink,6);
   if(full){
    p.beam(A(w,.274),B(w,.274),.044,ink);
    for(let k=1;k<5;k++){
     const u=len*(j+k/5)/n;
     p.beam(at(u,w,.103),at(u,w,.569),.043,ink);
    }
   }
  }
 }
}

export function pondBank(p,plan,number,grade,full){
 const area=plan.water[number];
 for(const ring of [area.outline,...area.holes])for(const [j,[x,z]]of ring.entries()){
  const [a,b]=ring[(j+1)%ring.length],d=Math.hypot(a-x,b-z);
  if(d<.001)continue;
  p.quad([x,area.y-.223,z],[a,area.y-.223,b],[a,grade(a,b)-.076,b],[x,grade(x,z)-.076,z],
   '#7f9051','moss',.429,.851);
  const n=Math.max(1,Math.round(d/(full?1.921:4.892)));
  if(!full&&d<2&&j%3)continue;
  for(let i=0;i<n;i++){
   const u=x+(a-x)*i/n,v=z+(b-z)*i/n;
   if(plan.bridges.some(k=>segmentDistance(u,v,k.a,k.b)<k.r+.488))continue;
   const r=.611+.879*Math.abs(Math.cos(j*.765+i*2.461));
   const h=Math.max(.19,grade(u,v)-area.y)+r*(.12+.443*Math.abs(Math.sin(j*.628+i)));
   cobble(p,u,area.y-.069,v,r,h,3971+j*193+i*27,full);
  }
 }
 for(const t of plan.bridges)if(t.r<1.5&&(t.a[1]< -5300)===(number===3))drawBridge(p,plan,t.id,grade,full);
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

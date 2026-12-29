import {turnedBands} from './peak-worship.mjs';
import {pathFrame} from './path-frame.mjs';
import {roundedStone} from './suehiro-frogs.mjs';

const concrete=0xa29c8d,shade=0x6d665c,moss=0x74744c;
const wear=0x98412f,red=0xc64b32,zinc=0x918f80;
const lift=([x,y,z],h)=>[x,y+h,z];
const mix=(a,b,t)=>a+(b-a)*t;

// All three arms reuse the original terrain and walking mitres. Only
// the first flat fan widens across the gap between the three ribbons.
function section(segments,i){
 const s=segments[i],{startNormal:a,endNormal:b}=pathFrame(segments,i);
 return (t,u,h=0)=>[mix(s.a[0]+a[0]*u,s.b[0]+b[0]*u,t),mix(s.ya,s.yb,t)+h,
  mix(s.a[2]+a[1]*u,s.b[2]+b[1]*u,t)];
}

function curb(face,a,b,ground,color){
 const bottom=([x,y,z])=>[x,Math.min(y-.085,ground(x,z)-.118),z];
 face([bottom(a),bottom(b),b,a],color);
}

function pipe(face,a,b,r,color,n=6){
 const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
 const ring=(p,j)=>{
  const angle=j*2*Math.PI/n,w=r*Math.cos(angle)/len;
  return [p[0]-dz*w,p[1]+r*Math.sin(angle),p[2]+dx*w];
 };
 for(let j=0;j<n;j++){
  const x=ring(a,j),y=ring(b,j),u=ring(a,j+1),v=ring(b,j+1);
  face([x,y,v,u],color,j<n/2?1:.68);
  face([a,x,u],color,.72);face([b,y,v],color,.72);
 }
}

function approach({face},{up},floor,colliders){
 // The mapped concrete ramp has a narrow run of shallow steps between
 // two continuous inclined strips. Keep the walk profile continuous.
 for(let i=1;i<9;i++){
  const at=section(up,i);
  for(const side of [-1,1]){
   const edge=.65*side,inner=.213*side;
   face([at(0,inner),at(1,inner),at(1,edge),at(0,edge)],side===1?0x8b8778:0x777467);
   curb(face,at(0,edge),at(1,edge),floor,shade);
   const w=.611*side;
   face([at(0,w,.003),at(1,w,.003),at(1,edge,.003),at(0,edge,.003)],moss,.84);
  }
  for(let k=0;k<3;k++){
   const a=k/3,b=(k+1)/3,m=(a+b)/2,rise=(up[i].yb-up[i].ya)/3;
   const low=i===1&&k===0?0:-rise*.5;
   const edge=(t,side)=>at(t,side*.213,(m-t)*rise*3);
   face([edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)],concrete,.91+.074*Math.sin(4*i+k*6));
   const lip=(t,s)=>lift(edge(t,s),.003);
   face([lip(a,-1),lip(a,1),lip(a+.018,1),lip(a+.018,-1)],0x827b69);
   face([at(a,-.213,low),at(a,.213,low),edge(a,1),edge(a,-1)],shade);
   for(const side of [-1,1]){
    face([at(a,.213*side),edge(a,side),edge(m,side)],shade);
    face([edge(m,side),edge(b,side),at(b,.213*side)],shade);
   }
  }
  if(i===8)face([at(1,-.213),at(1,.213),at(1,.213,-.06),at(1,-.213,-.06)],shade);
 }
 const at=section(up,6);
 for(let k=0;k<2;k++){
  const l=k?.217:-.648,r=k?.648:-.217;
  face([at(.2,l,.004),at(.2,r,.004),at(.29,r,.004),at(.29,l,.004)],0x373635);
  for(let j=0;j<12;j++){
   const u=l+(r-l)*j/12;
   face([at(.2,u,.007),at(.2,u+.012,.007),at(.29,u+.012,.007),at(.29,u,.007)],zinc);
  }
 }
 // Facing downhill, the rail is on the stream side, at viewer right.
 const atFoot=section(up,1),atHead=section(up,8);
 const a=atFoot(0,-.751),b=atHead(1,-.751);
 for(let j=0;j<=8;j++){
  const [x,y,z]=j===8?b:section(up,j+1)(0,-.751);
  const base=Math.min(floor(x,z)-.166,y-.16);
  turnedBands(face,x,z,[[base,.066,shade],[y+.01,.066,0x737167],[y+.029,.031,zinc],[y+.874,.027]],7);
 }
 for(const h of [.247,.531,.868])pipe(face,lift(a,h),lift(b,h),h>.6?.031:.021,zinc);
 const dx=b[0]-a[0],dz=b[2]-a[2];
 colliders.push({type:'box',args:[(a[0]+b[0])/2,(a[2]+b[2])/2,Math.hypot(dx,dz)/2+.04,.047,Math.atan2(-dz,dx),a[1]-.15,b[1]+.9,'kiyotaki_rail']});
}

function span({face},plan,floor,colliders){
 const {deck,xy,ux,uz,start,end,east}=plan;
 const pt=(u,h,t)=>{const [x,z]=xy(u,t);return [x,deck+h,z];};
 const beam=(l,r,y,h,z,d,color)=>{
  const row=u=>[pt(u,y,z),pt(u,y,z+d),pt(u,y+h,z+d),pt(u,y+h,z)];
  const a=row(l),b=row(r);
  face(a,color,.84);face(b,color,.84);
  for(let j=0;j<4;j++)face([a[j],b[j],b[(j+1)%4],a[(j+1)%4]],color,j===0?.51:1);
 };
 const feet=[];
 const l=start+.291,r=end-.257,m=(l+r)/2;
 beam(start,end,-.252,.252,-.661,1.322,concrete);
 for(const [a,b] of [[start,l+.803],[r-.734,end]]){
  const corners=[a,b].flatMap(u=>[-.873,.873].map(t=>xy(u,t)));
  const bottom=Math.min(...corners.map(p=>floor(...p)))-.147;
  beam(a,b,bottom-deck,deck-bottom-.172,-.873,1.746,shade);
  feet.push({corners,bottom});
 }
 for(const side of [-1,1]){
  const t=side*.767;
  beam(start,end,-.222,.427,t-.113,.226,shade);
  beam(start+.017,end-.017,.205,.017,t-.111,.222,moss);
  beam(l,r,.428,.056,t-.032,.064,wear);
  for(const u of [l,m,r]){
   const [a,z]=xy(u,t);
   turnedBands(face,a,z,[[deck+.216,.064,wear],[deck+.28,.059,red],[deck+.729,.054]],8);
  }
  pipe(face,pt(l-.128,.754,t),pt(r+.128,.754,t),.063,red,10);
  const [x,z]=xy(m,t);
  colliders.push({type:'box',args:[x,z,(end-start)/2,.112,Math.atan2(-uz,ux),deck-.22,deck+.824,'kiyotaki_parapet']});
 }
 // The neighbouring lane is unpaved. Follow the full mitre at the bend.
 for(let i=11;i<east.length-4;i++){
  const at=section(east,i);
  const tone=.618+.185*Math.min(1,(i-11)/5);
  face([at(0,-.65),at(0,.65),at(1,.65),at(1,-.65)],0x85715d,tone);
  for(let j=0;j<5;j++){
   const v=(.165*i+.81*j)%1,u=(.578-.489*Math.cos(i*3.1+j)**6)*(j%2?-1:1);
   face([at(v-.023,u,.004),at(v,u-.024,.009),at(v+.022,u-.012,.005),at(v,u+.021,.005)],j%3?0xa27d4b:0x856738);
  }
  for(const sign of [-1,1])curb(face,at(0,.65*sign),at(1,.65*sign),floor,0x544833);
 }
 for(let i=0;i<14;i++){
  const t=(i%2?-1:1)*(1.24+.329*(i>>1)),u=plan.axis(t)+Math.sin(i*3.67)*.726;
  const [x,z]=xy(u,t),y=floor(x,z);
  roundedStone(face,x,y-.047,z,.193+.052*Math.cos(i),.174,.177,i%3?0x6a695c:0x665742,5);
 }
 return feet;
}

export function kiyotakiBridge(panels,plan,floor,colliders){
 const {up,down,east,x,z,deck}=plan;
 const paths=[[up,0,1],[down,0,1],[east,east.length-1,0]];
 const ring=[];
 for(const [path,i,t]of paths){
  const at=section(path,i);
  ring.push(at(t,t?-.65:.65),at(t,t?.65:-.65));
 }
 ring.sort((a,b)=>Math.atan2(a[2]-z,a[0]-x)-Math.atan2(b[2]-z,b[0]-x));
 for(const [i,a]of ring.entries()){
  const b=ring[(i+1)%ring.length];
  panels.face([[x,deck,z],a,b],concrete,.96);
  if(Math.abs(Math.hypot(b[0]-a[0],b[2]-a[2])-1.3)>.001)curb(panels.face,a,b,floor,shade);
 }
 for(let j=0;j<61;j++){
  const t=.012+(j*.618%1)*.961,side=j%2?-1:1,u=side*(.53+.071*Math.cos(j*2.68));
  const at=section(up,1+j%8);
  panels.face([at(t-.015,u,.006),at(t,u-.016,.008),at(t+.022,u+.012,.007),at(t,u+.019,.008)],
   [0x835a38,0x6d4935,0x9f8149][j%3]);
 }
 approach(panels,plan,floor,colliders);
 return span(panels,plan,floor,colliders);
}

// The north arm narrows to bare, lichen-stained concrete. The short
// iron rail appears again just before the screen at the last bend.
export function kiyotakiLane({face},segments,start,end,floor,colliders){
 let last=null;
 for(let i=start;i<end;i++){
  const at=section(segments,i);
  const tone=.812+.089*Math.sin(i*1.4);
  face([at(0,-.65),at(1,-.65),at(1,.65),at(0,.65)],0xaaa395,tone);
  for(const side of [-1,1]){
   const edge=.65*side;
   const width=t=>(.573+.064*Math.cos((i+t)*4.93+side))*side;
   curb(face,at(0,edge),at(1,edge),floor,side===1?0x656150:0x7a7368);
   face([at(0,width(0),.003),at(1,width(1),.003),at(1,edge,.003),at(0,edge,.003)],moss,.71+.094*side);
   for(let j=0;j<2;j++){
    const t=.157+.333*j+.25*Math.sin(i*4.45+side+j)**2;
    const u=(.577-.448*Math.cos(i*2.441+side+j)**8)*side;
    const p=(a,b,h)=>at(t+a*.026,u+b*.032,h);
    face([p(-1,-.4,.007),p(-.36,.48,.013),p(1,.39,.006),p(.23,-.62,.008)],j?0xa57c40:0x6a512c);
   }
  }
  if(i%3===0)face([at(0,-.65,.004),at(.013,-.65,.004),at(.012,.65,.004),at(0,.65,.004)],shade);
  if(i>=67&&i<=72){
   const [x,y,z]=at(0,.784);
   const low=floor(x,z)-.171;
   turnedBands(face,x,z,[[low,.059,shade],[y+.022,.059,0x694536],[y+.082,.039,0x816248],[y+.903,.039]],6);
   const point=[x,y,z];
   if(last){
    for(const h of [.359,.863])pipe(face,lift(last,h),lift(point,h),.043,h>.6?0x916947:0x71543a,4);
    const dx=x-last[0],dz=z-last[2];
    colliders.push({type:'box',args:[x-dx/2,z-dz/2,Math.hypot(dx,dz)/2,.05,Math.atan2(-dz,dx),low,last[1]+.92,'kiyotaki_rail']});
   }
   last=point;
  }
  if(i===segments.length-1){
   // Cap the existing rounded path end. The route stops here.
   const center=at(1,0),dx=center[0]-at(0,0)[0],dz=center[2]-at(0,0)[2];
   const r=.65/Math.hypot(dx,dz);
   const edge=k=>{
    const a=k*Math.PI/12,x=Math.sin(a)*r,z=Math.cos(a)*r;
    return [center[0]+x*dx-z*dz,center[1],center[2]+x*dz+z*dx];
   };
   for(let k=0;k<12;k++){
    face([center,edge(k),edge(k+1)],0x8e816c);
    curb(face,edge(k),edge(k+1),floor,shade);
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

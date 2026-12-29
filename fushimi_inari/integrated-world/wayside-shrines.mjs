import {precinctPanels} from './precinct-timber-panels.mjs';
import {smallShrine} from './near-precinct-shrine-architecture.mjs';
import {finishOffering,sakakiVase,saltDish,cupSake,sakeBottle} from './shrine-offering-set.mjs';

// The names and locations are mapped. The buildings, votives and gestures
// are interpretations. Aim out of the bank towards a clear gap in the trail.
const places=[
 {id:'node/3494102016',title:'Enoki',trail:[596.36,-315.254],scale:1,reach:3.87},
 {id:'node/12934718498',title:'Tenjo',trail:[388.29,141.13],scale:.476,reach:2.22}
];

// Face the exposed downhill part of a plinth with staggered stone courses.
// Build in metres so the joint width is the same at both sites.
function courses({face},scale,foot,width,depth){
 const palette=[0x706e61,0x817c6c,0x706f62,0x898675,0x757464];
 const span=width*scale/2,front=depth*scale/2;
 for(let side=-1;side<=1;side++){
  const w=side?front:span;
  const pos=(x,y,z)=>side?[side*(span+z)/scale,y/scale,x/scale]:[x/scale,y/scale,(front+z)/scale];
  for(let i=0;i<5&&-i*.184>foot*scale;i++){
   const y=-.184*i-.018;
   for(let j=0;j<=3;j++){
    const a=Math.max(-w,-w+(j-(i%2)*.5)*w*2/3)+.003,b=Math.min(w,-w+(j+1-(i%2)*.5)*w*2/3)-.003;
    if(b<=a)continue;
    const d=.017+.006*Math.sin(7*i+j),color=palette[(i*3+j+side+1)%5];
    const quad=(lo,hi,u,v,tint)=>face([pos(a,lo,u),pos(b,lo,u),pos(b,hi,v),pos(a,hi,v)],tint);
    quad(y-.157,y,d,d,color);
    quad(y,y+.017,d,0,i%3?0x888775:0x696f48);
    quad(y-.181,y-.157,0,d,0x4a4a39);
   }
  }
 }
}

function enoki({face,box},foot){
 const stone=0x827f72,cap=0xada999;
 // An uneven granite slab set into a darker socket. The top leans uphill.
 box(0,foot/2,0,1.16,-foot,1.02,0x393931);
 box(0,.052,0,1.25,.128,1.12,cap);
 box(0,.188,-.16,.88,.161,.58,stone);
 const outline=[[-.42,.23],[.408,.23],[.376,1.22],[.287,1.37],[.045,1.45],[-.265,1.411],[-.392,1.292]];
 const pt=([x,y],back)=>[x,y,(back?-.348:.045)-.057*y];
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length];
  face([pt(a,false),pt(b,false),pt(b,true),pt(a,true)],i>=2&&i<6?0x7d825c:stone);
  const inside=([x,y])=>[.887*x,.96*y+.031,.075-.057*y];
  face([pt(a,false),pt(b,false),inside(b),inside(a)],i>=2&&i<=5?0x6c7647:0x6c675b);
  face([inside(a),inside(b),inside([0,.93])],0x8c8a7b,.84+.024*i);
  face([pt(a,true),pt(b,true),pt([0,.93],true)],stone);
 }
 for(const s of [-1,1]){
  box(s*.456,.178,.29,.212,.124,.246,stone);
  sakakiVase(face,s*.456,.24,.29,s+3,1.23);
  box(s*.39,.485,.074,.067,.764,.065,0x8f5834);
  for(const offset of [.109,.28]){
   const x=s*offset,y=.694+.18*offset;
   for(let j=0;j<4;j++){
    const a=x+(.5-j%2)*.031,b=2*x-a,h=y-.064*j;
    face([[a-.034,h,.136],[a+.034,h,.136],[b+.034,h-.063,.136],[b-.034,h-.063,.136]],0xf3eee1);
   }
  }
  face([[0,.681,.115],[s*.39,.756,.115],[s*.39,.79,.115],[0,.715,.115]],0xc9a56b);
 }
 box(0,.167,.343,.592,.104,.29,0x554f44);
 box(0,.234,.343,.616,.047,.313,cap);
 return ()=>{
  for(const s of [-1,1]){
   box(s*.157,.47,.36,.04,.426,.04,0xd93c20);
   box(s*.157,.292,.36,.045,.069,.045,0x282325);
  }
  box(0,.575,.36,.493,.033,.042,0xca381f);
  box(0,.691,.36,.545,.052,.076,0xdc4522);
  box(0,.73,.36,.59,.033,.087,0x29201a);
  box(0,.626,.387,.055,.09,.02,0xd2a452);
 };
}

function tenjo(panels,foot){
 smallShrine(panels,{eave:2.16,eaves:2.78,body:1.41,depth:2.13,plinth:2.19,step:2.36,bays:1},foot);
 const {face,box}=panels;
 for(const s of [-1,1]){
  box(.786*s,.389,.78,.355,.168,.413,0x867f74);
  box(.786*s,.502,.78,.393,.069,.456,0xc3bdb1);
 }
 saltDish(face,-.786,.537,.874);
 cupSake(face,.786,.537,.88);
 sakakiVase(face,-.786,.537,.692,9,1.89);
 return ()=>sakeBottle(face,.786,.537,.702,false);
}

export function buildWaysideShrines(root,features,surfaces,materials,targets,effect){
 const builtIds=[];
 let triangles=0;
 for(const {id,title,trail,scale,reach} of places){
  const poi=features.pois?.find(p=>p.id===id);
  if(!Array.isArray(poi?.point)||poi.point.length!==3||!poi.point.every(Number.isFinite)||!poi.tags?.name)continue;
  const [x,,z]=poi.point;
  const distance=Math.hypot(trail[0]-x,trail[1]-z);
  if(!(distance>1.7&&distance<reach))continue;
  const name=title+' · '+poi.tags.name;
  if(root.getObjectByName(name))continue;
  const nx=(trail[0]-x)/distance,nz=(trail[1]-z)/distance;
  const ground=(u,v)=>surfaces.renderedFloor?.(u,v)??surfaces.height(u,v);
  const y=ground(x,z)+.191;
  const grades=[-.61,.61].flatMap(u=>[-.56,.56].map(v=>ground(x+nz*u+nx*v,z-nx*u+nz*v)));
  const foot=(Math.min(y-.24,...grades)-.19-y)/scale;
  if(!Number.isFinite(foot))continue;
  const stone=title==='Enoki',panels=precinctPanels(root);
  const add=(stone?enoki:tenjo)(panels,foot);
  courses(panels,scale,foot,stone?1.16:2.19,stone?1.02:2.36);
  const batch=finishOffering(panels,root,materials,targets,{
   title:name,reach,focus:{x,y:y+.52,z,nx,nz,halfWidth:.42,halfHeight:.42},
   prompt:stone?'Dedicate a torii':'Offer sake',effect,sound:stone?'seal':'porcelain',
   message:stone?'A small red gate stands before the stone.':'You leave sake beside the porcelain cup.'
  },add);
  const mesh=batch.mesh;
  mesh.position.set(x,y,z);mesh.rotation.y=Math.atan2(nx,nz);mesh.scale.setScalar(scale);
  mesh.castShadow=false;
  builtIds.push(id);triangles+=batch.triangles;
 }
 return {builtIds,triangles};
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

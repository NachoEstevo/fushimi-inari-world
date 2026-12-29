// OpenStreetMap gives three very small open roofs, all much narrower
// than the worship halls. Heights, rafters and supports are interpreted.
// No room, altar, public water point or other use is inferred from a roof.
const ids={summit:'way/1271062687',ninomine:'way/1271063749',sannomine:'way/1273249158'};
const cedar=0x77513b,dark=0x503b31,edge=0x967053;

export function peakWaysideRoof(zone,features,face,ground,nearRoute,colliders){
 const roof=features?.buildings?.find(o=>o.id===ids[zone]);
 if(roof?.tags?.building!=='roof'||roof.points?.length!==5)return null;
 const ring=roof.points.slice(0,4);
 const [a,b,c]=ring;
 const w=Math.hypot(c[0]-b[0],c[2]-b[2]),d=Math.hypot(b[0]-a[0],b[2]-a[2]);
 if(!(w>1.2&&w<1.75&&d>.7&&d<1.7))return null;
 const [x,z]=ring.reduce(([x,z],[u,,v])=>[x+u/4,z+v/4],[0,0]);
 const east=(c[0]-b[0])/w,south=(c[2]-b[2])/w;
 // A corner of Ninomine's footprint intersects a mapped torii foot.
 // Trim the roof 18 cm on its trail side and 10 cm on both short ends.
 const ni=zone==='ninomine',san=zone==='sannomine';
 const u=w/2-(ni?.1:.016),v=d/2-(ni?.09:.016);
 const origin=ni?-.09:0;
 const p=(s,y,t)=>[x+east*s-south*(t+origin),y,z+south*s+east*(t+origin)];
 const center=p(0,0,0);
 if(nearRoute(center[0],center[2],Math.hypot(u,v)))return null;
 for(const {type,args}of colliders){
  if(type!=='cylinder'||args.at(-1)!=='mountain_torii')continue;
  const dx=args[0]-center[0],dz=args[1]-center[2];
  const du=Math.abs(east*dx+south*dz)-u,dv=Math.abs(-south*dx+east*dz)-v;
  if(Math.hypot(Math.max(0,du),Math.max(0,dv))<args[2]+.086)return null;
 }
 const legs=[];
 for(const s of [-1,1])for(const t of san?[-1,1]:[0]){
  const i=s*(u-.174),j=t*(v-.173),[a,,b]=p(i,0,j),y=ground(a,b);
  if(!Number.isFinite(y))return null;
  legs.push({i,j,a,b,y});
 }
 const h=Math.max(...legs.map(o=>o.y))+1.981;
 if(legs.some(o=>h-o.y>2.58))return null;

 function beam(x,y,z,w,height,depth,color){
  const point=(s,t,k)=>p(x+s*w/2,y+t*height/2,z+k*depth/2);
  for(const s of [-1,1]){
   face([point(s,-1,-1),point(s,-1,1),point(s,1,1),point(s,1,-1)],color,.9);
   face([point(-1,-1,s),point(1,-1,s),point(1,1,s),point(-1,1,s)],color);
   face([point(-1,s,-1),point(1,s,-1),point(1,s,1),point(-1,s,1)],color,s>0?1:.69);
  }
 }
 for(const {i,j,a,b,y}of legs){
  beam(i,y+.038,j,.188,.351,.188,0x969186);
  beam(i,(h+y+.1)/2,j,.116,h-y-.24,.116,cedar);
  beam(i,h-.215,j,.149,.067,.149,edge);
  colliders.push({type:'cylinder',args:[a,b,.09,y,h,'peak_roof_post']});
 }
 const rise=v*.47+.061;
 for(const s of [-1,1]){
  if(san||s>0)beam(0,h-.081,s*(san?v-.17:0),u*2-.11,.131,.139,dark);
  const end=(k,y)=>p(k*u,h+y,s*v);
  const peak=(k,y)=>p(k*u,h+rise+y,0);
  face([end(-1,0),end(1,0),peak(1,0),peak(-1,0)],0x616462);
  face([end(-1,-.084),end(1,-.084),peak(1,-.084),peak(-1,-.084)],cedar,.8);
  face([end(-1,0),end(1,0),end(1,-.091),end(-1,-.091)],edge);
  const g=(k,y)=>p(s*(u-.072),h+y,k*v);
  face([g(-1,-.083),g(1,-.083),g(0,rise-.042)],0xa26c49);
  for(const k of [-1,1])face([peak(s,0),p(s*u,h,k*v),p(s*u,h-.084,k*v),peak(s,-.084)],dark);
  beam(s*(u-.171),h-.100,0,.13,.093,1.93*v,cedar);
 }
 beam(0,h+rise+.017,0,u*2,.114,.167,0x484542);
 return roof.id;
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

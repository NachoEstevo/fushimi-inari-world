import * as THREE from 'three';
import {paving} from './kyoto-north-ground.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {points,clamp} from './kyoto-gojo-kamo-profile.mjs';

// Fill only outside of OSM way 546580436. The western end runs into
// a covered culvert under Kawabata-dōri; the water does not cross the road.
export function channelMargins(plan,ground,material){
 const soil=paving(ground);
 const split=plan.bends.at(-1)[1];
 const a=plan.wet.slice(0,split),b=plan.wet.slice(split);
 const north=plan.east?a.concat([[650,-4622],[505,-4445],[471,-4424],[324,-4430]])
  :a.concat([[324,-4434],[151,-4434],[134,-4321],[-60,-4268],[-60,-4236.653]]);
 const south=plan.east?b.concat([[324,-4340],[515,-4322],[768,-4622]])
  :b.concat([[-60,-4229.473],[-60,-4195],[224,-4247],[224,-4350],[324,-4340]]);
 for(const outline of [north,south]){
  const loop=outline.map(([x,z])=>new THREE.Vector2(x,z));
  for(const f of THREE.ShapeUtils.triangulateShape(loop,[]))soil.paint(f.map(i=>outline[i]),-.031,0xbab6a8);
 }
 if(!plan.east)soil.paint([a[0],[-60,-4236.653],[-60,-4229.473],b.at(-1)],-.031,0xbab6a8);
 const m=soil.mesh(material,'Shirakawa · canal margins');
 // This mesh uses the shared city sheet. Fold each GSI tile at its
 // boundaries to stay on the grit swatch without splitting vertices.
 const [x,y,u,v]=cityUV.grit,{position,uv}=m.geometry.attributes;
 const repeat=k=>Math.abs(Math.abs(k+10)%20-10)*.1;
 for(let i=0;i<uv.count;i++){
  uv.setXY(i,x+(u-x)*repeat(position.getX(i)),y+(v-y)*repeat(position.getZ(i)));
 }
 return m;
}

export function embankment(p,rows,ground,start,end){
 for(let i=start+1;i<=end;i++){
  const a=rows[i-1],b=rows[i];
  for(const side of [-1,1]){
   const at=(q,k,d=0)=>{
    const [x,z]=side<0?q.l:q.r;
    return [x-d*q.dz*side,ground(x,z)+k,z+d*q.dx*side];
   };
   const band=(y,d,h,t,ink,tile,lo=.72,hi=.94)=>
    p.quad(at(a,y,d),at(b,y,d),at(b,h,t),at(a,h,t),ink,tile,lo,hi);
   band(-1.459,-.104,.03,0,'#bcb9ab','masonry',.32,1);
   const moss=q=>-.851+Math.sin(q.s*1.318)*.069+Math.sin(q.s*6.924)*.129;
   p.quad(at(a,-1.393,-.169),at(b,-1.393,-.169),at(b,moss(b),-.106),at(a,moss(a),-.105),'#728558','grit',.38,.74);
   band(-.157,-.047,.06,-.05,'#bbb9ad','grit');
   band(.06,-.05,.06,.397,'#c7c4b8','grit',.83,1);
   band(.06,.397,-.077,.439,'#81786d');
   // Planted verge at Shirakawa Minami. Keep both bridge approaches open.
   if(side<0&&a.x>28&&a.x<164.59&&Math.abs(a.x-59.2)>2.3){
    band(.038,.319,.039,1.387,'#858357','grit',.56,.75);
    band(.035,1.368,.041,1.476,'#bfbbad');
    if(a.x>144&&a.x<157||a.x>82&&a.x<92)continue;
    for(const h of [.374,.823]){
     const q=at(a,h,.238),v=at(b,h,.238);
     p.beam(q,v,h>.5?.053:.031,'#625344',4);
    }
    p.beam(at(b,.035,.238),at(b,.864,.238),.064,'#575044',4);
   }
  }
 }
 if(start||rows[0].x>0)return;
 const {l:[x,z],r:[u,v],y}=rows[0];
 p.quad([x,y-.362,z],[u,y-.362,v],[u,y+1.12,v],[x,y+1.12,z],'#1a2a28');
 p.box((x+u)*.5,y+.932,(z+v)*.5,.385,.392,v-z+.764,'#bcbdb5');
}

// Split the pavement so the coarse district asphalt disappears under
// a staggered field of small worn setts. Carry a shared miter through
// both bends of the Shirakawa walk, without spanning intervening water.
function lane(p,ground,line,rise,r,style){
 const seg=[];
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i];
  const d=Math.hypot(u-x,v-z);
  seg.push({x,z,d,dx:(u-x)/d,dz:(v-z)/d});
 }
 const join=(a,b)=>a&&b?(a.dx*b.dz-a.dz*b.dx)/Math.max(.48,1+a.dx*b.dx+a.dz*b.dz):0;
 for(const [i,q]of seg.entries()){
  const lo=join(seg[i-1],q),hi=-join(q,seg[i+1]);
  const n=Math.ceil(q.d/1.692);
  function at(k,t,j=0){
   const d=(q.d+hi*t)*k/n+lo*t*(1-k/n);
   const x=q.x+d*q.dx-t*q.dz,z=q.z+d*q.dz+t*q.dx;
   return [x,ground(x,z)+rise+j,z];
  }
  const strips=Math.max(1,Math.round(r*2/2.87));
  for(let j=0;j<n;j++){
   for(let k=0;k<strips;k++){
    const a=r*(2*k/strips-1),b=r*(2*(k+1)/strips-1);
    p.quad(at(j,a),at(j,b),at(j+1,b),at(j+1,a),style,'paving',.853,.964);
   }
   for(const side of [-1,1]){
    const a=r*side,b=a-side*.16;
    p.quad(at(j,a,.008),at(j,b,.008),at(j+1,b,.008),at(j+1,a,.008),'#a49c8b','grit',.87,.83);
    if(side<0&&(j+3)%8===0){
     const u=a+.172,v=u+.283;
     p.quad(at(j,u,.011),at(j,v,.011),at(j+.286,v,.011),at(j+.286,u,.011),'#605b54','slat');
    }
   }
  }
 }
}

export function promenade(p,paths,ground){
 const print=(id,y,r,style)=>lane(p,ground,points(paths,id),y,r,style);
 print(179736228,.108,2.28,'#c1b9ab');
 print(28412344,.101,2.268,'#d2cbc0');
 print(571020008,.115,1.048,'#dad4c6');
 print(28143362,.117,1.177,'#d1caba');
 print(583926113,.106,1.068,'#d3cab9');
 print(571007318,.113,1.499,'#c4bcac');
 // Wrap the rain gutter behind the small shrine. The last two links
 // are a sidewalk and a short footpath, not a through-road.
 const bend=points(paths,571017982).slice(-2);
 lane(p,ground,bend,.119,1.511,'#bdb8ac');
 print(571017981,.123,1.172,'#d4c8b8');
 for(let j=0;j<8;j++){
  const pt=(j,m)=>{
   const t=j/8,x=148.305+t*17.8,z=-4285.938-2.264*t-4.091*m;
   return [x,ground(x,z)+.101,z];
  };
  for(let k=0;k<3;k++)p.quad(pt(j,k/3),pt(j+1,k/3),pt(j+1,(k+1)/3),pt(j,(k+1)/3),'#dad2c4','paving');
 }
 const a=(x,z)=>[x,ground(x,z)+.131,z];
 // The small triangular space at Tatsumi belongs to the public street.
 for(let j=0;j<6;j++){
  const x=160+j*2.26,u=x+2.26;
  const north=x=>-4296.662+(x-160)*.0795;
  const south=x=>-4291.269+clamp((x-160)/6.182)*1.402-clamp((x-166.182)/7.469)*3.032;
  const pt=(x,k)=>a(x,south(x)+(north(x)-south(x))*k);
  for(const [k,g] of [[0,.5],[.5,1]])p.quad(pt(x,k),pt(u,k),pt(u,g),pt(x,g),'#d8cfc3','paving');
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

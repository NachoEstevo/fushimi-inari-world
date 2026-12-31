// Rigid local frames keep the surveyed axes of the gates, porches and
// galleries while batching them into one mesh per stage.
export function frame(p,x,y,z,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const world=([u,h,v])=>[x+c*u+s*v,y+h,z+c*v-s*u];
 return {
  box:(u,h,v,w,l,d,k,a=0)=>p.box(...world([u,h,v]),w,l,d,k,yaw+a),
  beam:(a,b,...args)=>p.beam(world(a),world(b),...args),
  panel:(u,h,v,w,l,k,t,a=0)=>p.panel(...world([u,h,v]),w,l,k,t,yaw+a),
  quad:(a,b,c,d,...args)=>p.quad(world(a),world(b),world(c),world(d),...args),
  tri:(a,b,c,...args)=>p.tri(world(a),world(b),world(c),...args)
 };
}
export const red='#d94824',deep='#8c2918',ink='#332724',oak='#845937',gold='#d6a957',white='#f4e7ca';
const bark='#625042',copper='#45554d',rim='#76543c';

// A hip roof with swept corners, and a second, curved profile reserved
// for the cypress bark of the main sanctuary. Tile roofs keep straight
// ridge ends and mitre into a finial on each tier of the pagoda.
export function hips(p,width,depth,eave,rise,full,style='tile'){
 const hinoki=style==='bark',spire=style==='spire',x=width/2,z=depth/2;
 const ridge=spire?.16:x*(hinoki?.55:.49);
 const curl=Math.min(1.95,x*(spire?.128:.097)),thick=Math.min(.77,.17+.031*z);
 const rows=hinoki&&full?6:full?3:2;
 function at(side,sign,t,u,lower=0){
  const w=x+(ridge-x)*t,d=z*(1-t);
  const g=hinoki?1-Math.pow(1-t,1.52):t*(.46+.54*t);
  const y=eave+rise*g+curl*Math.abs(u)**3*(1-t)**2-lower;
  return [side?sign*w:w*u,y,side?d*u:sign*d];
 }
 for(const side of [false,true])for(const sign of [-1,1]){
  const n=hinoki?full?10:6:full?4:2;
  const pt=(t,u,lower=0)=>at(side,sign,t,u,lower);
  for(let j=0;j<n;j++){
   const a=2*j/n-1,b=2*(j+1)/n-1;
   for(let i=0;i<rows;i++){
    const u=i/rows,v=(i+1)/rows;
    const tint=hinoki?i%2?'#f0e8dc':'#f7f3e8':'#f2f1ee';
    if(side&&i===rows-1)p.tri(pt(u,a),pt(u,b),pt(1,0),hinoki?bark:'#70777a');
    else p.quad(pt(u,a),pt(u,b),pt(v,b),pt(v,a),tint,hinoki?'bark':'kawara',i?.91:.79);
   }
   const edge=u=>pt(0,u,thick);
   p.quad(edge(a),edge(b),pt(0,b),pt(0,a),hinoki?'#fff3df':'#eee7da',hinoki?'barkRim':'endTiles',.66,1);
   const inner=u=>{
    const [dx,,dz]=edge(u);return [dx*.66,eave-thick-.17,dz*.66];
   };
   p.quad(inner(a),inner(b),edge(b),edge(a),spire?'#e07244':'#d5ab7c','soffit',.48,.91);
   if(full)p.beam(edge(a),edge(b),.089,hinoki?rim:spire?deep:oak);
  }
  if(!side)for(const a of [-1,1])for(let i=0;i<rows;i++){
   const u=i/rows,v=(i+1)/rows;
   p.beam(pt(u,a,-.061),pt(v,a,-.061),hinoki?.18:.125,hinoki?bark:copper);
  }
 }
 p.box(0,eave-thick-.18,0,1.34*x,.11,1.34*z,spire?deep:ink);
 if(spire)return;
 const y=eave+rise;
 p.box(0,y+.13,0,2*ridge+.65,.42,.58,hinoki?bark:copper);
 p.box(0,y+.4,0,2*ridge+1.09,.12,.73,hinoki?rim:'#727974');
 for(const side of [-1,1]){
  const u=(ridge+.49)*side;
  p.box(u,y+.46,0,.58,.95,.74,copper);
  if(full)for(const a of [-1,1])p.beam([u,y+.68,0],[u,y+1.47,.64*a],.15,copper);
 }
}

export function lamp(p,x,h,z,r=.34){
 const a=[x,h-r*1.22,z],b=[x,h+r*1.22,z];
 p.beam(a,b,r,'#eec77c',8);
 p.panel(x,h,z+r*.935,r*1.18,r*2.38,'lantern','#fff5df');
 for(const v of [a,b])p.box(x,v[1],z,1.56*r,.41*r,1.56*r,ink);
}

export function parapet(p,x,z,endX,endZ,y,full,color=oak){
 const length=Math.hypot(endX-x,endZ-z),n=Math.ceil(length/2.59);
 const along=(i,h)=>[x+(endX-x)*i/n,y+h,z+(endZ-z)*i/n];
 for(const h of full?[.29,.64,.94]:[.91])p.beam(along(0,h),along(n,h),h>.86?.108:.067,color);
 for(let i=0;i<=n;i++){
  const end=i===0||i===n;
  p.beam(along(i,0),along(i,1.11),end?.142:.099,color);
  if(full&&end){
   p.beam(along(i,1.07),along(i,1.27),.155,copper,8,true);
   p.beam(along(i,1.23),along(i,1.365),.093,copper,6,true);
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

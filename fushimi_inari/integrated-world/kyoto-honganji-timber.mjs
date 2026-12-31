// Timber axes follow the surveyed east-facing halls. Width runs along
// world Z, depth along X, and eave heights are absolute metres.
export const oak='#8a6249',cedar='#a77d5a',shadow='#513729',bronze='#55493b';
export const slate='#4f5657',clay='#b3a888',granite='#a49f93',plaster='#f0e8d8';

export function column(p,x,y,z,h,r,detailed=false){
 const post=(a,b,w,color,n=6)=>p.beam([x,y+a,z],[x,y+b,z],w,color,n);
 post(.12,h,r,oak,detailed?10:6);
 p.box(x,y+.112,z,2.56*r,.224,2.56*r,granite);
 if(detailed){
  post(.17,.26,r*1.19,bronze,10);
  post(.26,.89,r*1.061,'#464541',10);
  post(.89,.965,r*1.103,'#a18457',10);
  p.box(x,y+h-.35,z,r*2.52,.31,r*3.19,cedar);
 }
 p.box(x,y+h-.07,z,r*3.78,.26,r*2.42,oak);
}

// Four swept fields meet on the sloping hips, then two continue up to
// the ridge. Eave curvature is shared by the tiled skin and its soffit.
// The profile and joinery are interpretive, not a measured restoration.
export function roof(p,x,y,z,width,depth,rise,detail=true){
 const w=width/2,d=depth/2,hip=Math.min(.54*d,.53*w),curl=Math.min(1.71,depth*.063);
 const rim=Math.min(.49,.016*depth+.12),ridge=w-hip;
 const level=(t,u)=>y+rise*t*(.43+.57*t)+curl*Math.abs(u)**3*(1-t)**2;
 const field=(front,side,t,u,lower=0)=>{
  const dx=d*(1-t),dz=w-hip*Math.min(1,2*t);
  return [x+dx*(front?side:u),level(t,u)-lower,z+dz*(front?u:side)];
 };
 const rows=detail?4:2;
 for(const side of [-1,1]){
  for(const front of [true,false]){
   const n=Math.max(2,Math.ceil((front?width:depth)/(detail?6.5:8)));
   for(let j=0;j<n;j++){
    const u=j/n*2-1,v=(j+1)/n*2-1;
    const at=(a,b,c=0)=>field(front,side,a,b,c);
    for(let i=0;i<(front?rows:rows/2);i++){
     const a=i/rows,b=(i+1)/rows;
     p.quad(at(a,u),at(a,v),at(b,v),at(b,u),j%3?'#f7f6f2':'#ebedeb','kawara',.78,1);
    }
    p.quad(at(0,u,rim),at(0,v,rim),at(0,v),at(0,u),'#e0ded3','endTiles',.64,1);
    const inner=u=>[x+(front?.71*side*d:.71*u*d),y-rim-.04,z+(front?.71*u*w:.71*side*w)];
    p.quad(inner(u),inner(v),at(0,v,rim),at(0,u,rim),'#ead5bc','soffit',.53,.95);
   }
  }
  // Plaster gable and split bargeboards above the shorter skirt.
  const t=field(true,1,1,side),a=field(true,1,.5,side),b=field(true,-1,.5,side);
  p.tri(a,t,b,clay);
  p.box(x,a[1],a[2],d,.26,.32,oak);
  p.box(x,(t[1]+a[1])*.5,a[2],.32,t[1]-a[1],.33,oak);
  for(const s of [-1,1]){
   for(let i=0;i<rows/2;i++){
    const start=field(true,s,i/rows,side,-rim*.24);
    const end=field(true,s,(i+1)/rows,side,-rim*.24);
    p.beam(start,end,rim*.67,slate,4);
   }
   if(detail)p.beam(s>0?a:b,t,rim*.89,cedar,4);
  }
 }
 p.box(x,y-rim-.048,z,1.423*d,.13,1.423*w,shadow);
 const cap=Math.max(.28,rim*1.36);
 p.box(x,y+rise+.22*cap,z,cap,cap*.88,2*ridge+2*cap,slate);
 if(detail){
  p.box(x,y+rise+.73*cap,z,cap*1.22,.12,2*ridge+2.61*cap,'#767875');
  for(const side of [-1,1]){
   const a=z+side*(ridge+cap);
   p.box(x,y+rise+.54*cap,a,cap*1.48,1.31*cap,.56,slate);
   for(const s of [-1,1])p.beam([x,y+rise+.74*cap,a],[x+s*cap*.73,y+rise+cap*1.58,a],.17,slate);
  }
 }
}

// Timber parapets with metal end fittings. Keep each full run together
// in the same geometry batch as the hall behind it.
export function rail(p,x,y,z,span,alongX=false){
 const w=alongX?span:.13,d=alongX?.13:span;
 p.box(x,y+.82,z,w,.14,d,oak);
 p.box(x,y+.38,z,w,.105,d,cedar);
 const n=Math.ceil(span/2.3);
 for(let i=0;i<=n;i++){
  const t=(i/n-.5)*span,a=alongX?x+t:x,b=alongX?z:z+t;
  p.box(a,y+.54,b,.143,1.08,.143,oak);
  if(i===0||i===n)p.box(a,y+1.079,b,.188,.17,.188,bronze);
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

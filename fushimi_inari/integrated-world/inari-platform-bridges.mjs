// JR West's plan separates the Kyoto-end stairs from the lift crossing.
// The latter follows the oblique line between the two bays in GSI imagery.
// All coordinates are in the registered track frame, y above the near rail.
const cream='#efeadf',mint='#b7d0c5',steel='#636d70',shade='#3e4546';
const rise=7.11,eave=9.56;
const north=-19.72,depth=1.39;
export const landing=north+depth,foot=-6.93;
export function stairFace(side,v){
 return side<0?-8.07-.05*(v+20)+.955:5.07-.026*(v+13.5)-.615;
}

function crossing(p,u0,u1,v0,v1,half,lift){
 const skew=(v1-v0)/(u1-u0),at=(u,h,d)=>[u,h,v0+(u-u0)*skew+d];
 const web=lift?steel:'#bfd2d2',top=lift?'#545961':'#97988f';
 const line=(a,b,y,d,r,col)=>p.beam(at(a,y,d),at(b,y,d),r,col);
 const band=(u,w,a,b,z,col,print)=>p.quad(at(u,a,z),at(w,a,z),at(w,b,z),at(u,b,z),col,print);
 const post=(u,y,h,d,r,col)=>p.beam(at(u,y,d),at(u,h,d),r,col);
 const bays=lift?6:7,bay=(u1-u0)/bays;
 for(let i=0;i<bays;i++){
  const a=u0+i*bay,b=a+bay;
  p.quad(at(a,6.98,-half),at(b,6.98,-half),at(b,6.98,half),at(a,6.98,half),shade,'rib');
  p.beam(at(a,6.87,-half),at(a,6.87,half),.115,steel);
  for(const s of [-1,1]){
   const d=half*s;
   band(a,b,6.44,7.08,d-.13*s,web);
   post(a,6.42,7.08,d-.088*s,.062,web);
   if(lift){
    p.quad(at(a,6.94,d),at(b,6.94,d),at(b,6.94,d+s*.62),at(a,6.94,d+s*.62),'#d9dfdf','grate');
    p.beam(at(a,6.85,d),at(a,6.85,d+s*.64),.066,steel);
    post(a,6.92,7.98,d+s*.61,.024,steel);
    post((a+b)/2,6.92,7.98,d+s*.61,.024,steel);
   }
   if(!lift&&s>0&&(i===0||i===bays-1)){
    const cut=stairFace(i?1:-1,landing);
    band(i?a:cut,i?cut:b,7.06,eave,d,cream,'rib');
    continue;
   }
   band(a,b,7.06,eave,d,cream,lift?'paper':'rib');
   post(a,7.01,eave,d+s*.012,.018,lift?'#d3d2cc':'#e3e2da');
   if(lift?i===4:i===0||i===bays-1)continue;
   const bottom=lift?8.18:8.36,head=lift?9.23:8.92,edge=lift?.31:.055;
   band(a+edge-.048,b-edge+.048,bottom-.05,head+.05,d+s*.027,'#a3aaab');
   band(a+edge,b-edge,bottom,head,d+s*.04,lift?'#e9f2ff':'#939da2','glass');
   if(!lift)band(a+.281,a+.382,bottom,head,d+s*.051,'#ae4530');
   post((a+b)/2,bottom,head,d+s*.058,.028,'#e0e5e2');
   line(a+edge,b-edge,bottom-.025,d+s*.07,.035,'#edebe2');
  }
 }
 for(const s of [-1,1]){
  const d=half*s;
  line(u0,u1,6.45,d-.13*s,.079,web);
  line(u0,u1,7.03,d-.06*s,.058,steel);
  if(lift){
   line(u0,u1,6.93,d+s*.61,.052,steel);
   post(u1,6.92,7.98,d+s*.61,.028,steel);
   for(const h of [7.44,7.97])line(u0,u1,h,d+s*.61,.026,steel);
  }
  const ridge=lift?9.69:10.03;
  const a=u0-(lift?0:.16),b=u1+(lift?0:.16),z=d+s*.22;
  p.quad(at(a,eave,z),at(b,eave,z),at(b,ridge,0),at(a,ridge,0),top,'rib');
  band(a,b,eave-(lift?.26:.115),eave+.025,z,top,'rib');
  line(a,b,eave-.04,z,.043,top);
  if(!lift)for(const end of [u0,u1]){
   p.quad(at(end,7.05,0),at(end,7.05,d),at(end,eave,d),at(end,eave,0),cream,'rib');
   p.tri(at(end,eave,0),at(end,eave,d),at(end,ridge,0),cream);
   p.beam(at(end,6.92,d),at(end,6.92,0),.14,web);
  }
 }
 line(u0,u1,lift?9.69:10.03,0,.079,top);
}

function stair(p,side){
 const w=side<0?1.91:1.23;
 const at=(v,h,t)=>[stairFace(side,v)+side*t,h,v];
 const run=(foot-landing-1.05)/36,step=(rise-1.112)/36;
 // Each flight shares its exact upper edge with the next riser. Only the
 // visible faces are needed, since the diagonal soffit closes the structure.
 const y=i=>1.112+step*i;
 const z=i=>foot-run*i-(i>=18?1.05:0);
 for(let i=0;i<36;i++){
  const a=z(i),b=z(i+1),h=y(i+1);
  const l=side>0?0:w,r=w-l;
  p.quad(at(a,y(i),l),at(a,y(i),r),at(a,h,r),at(a,h,l),'#fff',i%8===2?'stepArrows':'step');
  p.quad(at(a,h,l),at(a,h,r),at(b,h,r),at(b,h,l),'#e5e2df','step');
  p.quad(at(a,h+.004,0),at(a,h+.004,w),at(a-.042,h+.004,w),at(a-.042,h+.004,0),'#85705d');
 }
 const join=landing;
 p.quad(at(join,rise,0),at(join,rise,w),at(join-.89,rise,w),at(join-.89,rise,0),steel);
 for(const [a,b,h,k]of [[foot,z(18)+1.05,y(0),y(18)],[z(18)+1.05,z(18),y(18),y(18)],[z(18),landing,y(18),rise]]){
  const soffit=(v,y,t)=>at(v,Math.max(1.102,y-.38),t);
  p.quad(soffit(a,h,0),soffit(a,h,w),soffit(b,k,w),soffit(b,k,0),steel,'rib');
  for(const t of [0,w]){
   p.quad(soffit(a,h,t),soffit(b,k,t),at(b,k+.18,t),at(a,h+.18,t),mint);
   p.beam(soffit(a,h,t),soffit(b,k,t),.052,'#9aaba5');
   p.beam(at(a,h+.16,t),at(b,k+.16,t),.043,'#e2e1d6');
   const inset=t===0?.074:w-.074;
   p.quad(at(a,h+.18,t),at(b,k+.18,t),at(b,k+1.162,t),at(a,h+1.162,t),'#c7d8d9');
   p.beam(at(a,h+1.15,t),at(b,k+1.15,t),.04,cream);
   for(const level of [.712,.954]){
    p.beam(at(a,h+level,inset),at(b,k+level,inset),.026,'#966344',6);
    for(const r of [.18,.78]){
     const v=a+(b-a)*r,low=h+(k-h)*r;
     p.beam(at(v,low+level,t),at(v,low+level,inset),.013,steel);
    }
   }
  }
 }
 // Thin black bars close the dark triangular undercroft beside each aisle.
 const end=foot-1.08;
 for(const t of [.067,w-.067]){
  const gate=(v,y)=>at(v,y,t);
  const top=v=>Math.min(3.246,1.109+(foot-v)/run*step-.49);
  const back=z(18)-.12;
  p.beam(gate(back,1.132),gate(end,1.132),.029,shade);
  for(let v=back;v<end-.015;v+=.143){
   p.quad(gate(v,1.113),gate(v+.014,1.113),gate(v+.014,top(v+.014)),gate(v,top(v)),shade);
  }
  for(const h of [1.413,1.814,2.215,2.616,3.017]){
   const edge=foot-(h-1.109+.49)*run/step;
   p.beam(gate(back,h),gate(edge,h),.016,shade);
  }
 }
 // The upper flight is enclosed in corrugated sheet. Red mullions,
 // two brown rails and a low mint parapet remain visible from below.
 const nose=foot-.91,head=v=>4.37+(v-nose)*(eave-4.37)/(landing-nose);
 for(const t of [0,w]){
  p.quad(at(z(18),y(18)+1.15,t),at(landing,rise+1.15,t),at(landing,eave,t),at(z(18),head(z(18)),t),cream,'rib');
  p.beam(at(nose,4.37,t),at(landing,eave,t),.077,steel);
  for(const i of [4,12,18,27,36]){
   const v=z(i);
   p.beam(at(v,y(i)+1.13,t),at(v,head(v),t),.069,'#c63e2d');
  }
  const edge=t===0?-.084:w+.084;
  p.quad(at(nose,4.37,edge),at(landing,eave,edge),at(landing,eave+.18,w/2),at(nose,4.55,w/2),'#888b87','rib');
  const s=t===0?.116:w-.116;
  for(const v of [north-depth+.19,landing-.19,z(18)+.05]){
   const h=v>landing?3.72:6.98,[x,,z0]=at(v,h,s);
   p.box(x,(h+1.102)/2,z0,.213,h-1.102,.213,'#9fafa6');
   p.box(x,1.235,z0,.28,.27,.28,steel);
   p.box(x,h-.15,z0,.31,.25,.33,mint);
   if(v<landing)p.beam(at(v,5.67,s),at(v,6.89,s===.116?s+.65:s-.65),.09,mint);
  }
 }
 p.beam(at(nose,4.55,w/2),at(landing,eave+.18,w/2),.065,steel);
 for(const v of [nose,z(12),z(18),z(27),landing])p.beam(at(v,head(v)-.044,0),at(v,head(v)-.044,w),.072,'#b43a29');
}

function tower(p,side,x,z,base){
 const center=x+side*1.23,face=d=>x-side*d,turn=-side*Math.PI/2;
 p.box(center,(base+9.62)/2,z,2.46,9.62-base,2.66,'#e5dfca');
 p.box(center,9.63,z,2.57,.30,2.79,'#61656d');
 p.box(center,9.81,z,2.65,.08,2.89,'#76787d');
 for(const h of [1.16,3.53,6.87])p.box(center,h,z,2.5,.098,2.71,steel);
 for(const s of [-1,1]){
  p.box(center,5.358,z+s*1.343,.032,8.36,.029,'#a6a79e');
  p.box(face(.028),5.45,z+s*1.31,.075,8.42,.055,'#959c99');
 }
 p.box(face(.065),1.052,z,.28,.105,2.62,'#b2afa4');
 p.box(face(.044),2.194,z,.066,2.17,1.236,shade);
 for(const s of [-1,1]){
  const leaf=z+.29*s;
  p.box(face(.088),2.18,leaf,.038,2.12,.565,'#b12e40');
  p.box(face(.122),2.39,z+.245*s,.039,1.25,.247,shade);
  p.panel(face(.15),2.39,z+.245*s,.174,1.155,'glass','#727f79',turn);
  p.box(face(.119),1.29,leaf,.021,.265,.55,'#b0a6a0');
 }
 const call=z-side*.932;
 p.panel(face(.055),2.847,call,.363,.482,'call','#fff',turn);
 p.box(face(.055),2.17,call,.081,.492,.123,'#999583');
 for(const h of [2.085,2.228])p.box(face(.107),h,call,.049,.064,.065,'#38393b');
}

export function platformBridges(p,spec,surfaces){
 crossing(p,-9.115,5.815,north,north,depth,false);
 crossing(p,-10.72,5.36,1.79,9.99,1.23,true);
 for(const side of [-1,1])stair(p,side);
 tower(p,-1,-10.72,1.79,1.102);
 // East lift is outside the platform edge. Its plinth reaches the rendered
 // terrain, while the door sill overlaps the original slab by a few cm.
 let base=0;
 for(const u of [5.36,6.59,7.82])for(const v of [8.66,9.99,11.32]){
  const q=spec.track.local(u,v);
  const h=surfaces.terrainHeight?.(...q)??surfaces.height(...q);
  if(Number.isFinite(h))base=Math.min(base,h-spec.railTop-.11);
 }
 tower(p,1,5.36,9.99,base);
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

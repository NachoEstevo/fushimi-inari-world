// The P2 train is still wholly owned by keihan-station. Continue its two
// static tracks from the precise v=25 end section to the southward curve.
const up=([x,y,z],h)=>[x,y+h,z];
const metal='#b4b4b2',oxide='#754b35',wire='#32323a',iron='#616466';
function railEnd(road,side,track){
 return offset=>up(road.edge(side,z=>track.xAt(z)+offset),.015);
}

function trackBed(out,track,gauge,a,b,ground,far){
 // Start and end each longitudinal strip on the actual oblique cut. Inside
 // the tract use equal Z sections, with a short easement onto both roads.
 const start=a(0),end=b(0);
 const zs=[start[2],...track.nodes.map(p=>p[1]).filter(z=>z>start[2]+1&&z<end[2]-1),end[2]];
 const rows=[a];
 for(let i=1;i<zs.length;i++){
  const n=Math.ceil((zs[i]-zs[i-1])/(far?8:3.6));
  for(let j=1;j<=n;j++){
   if(j===n&&i===zs.length-1)continue;
   const z=zs[i-1]+(zs[i]-zs[i-1])*j/n,x=track.xAt(z);
   const y=ground(x,z)+.226;
   const point=d=>{
    const [,,za]=a(d),[,,zb]=b(d);
    const k=Math.max(0,1-(z-za)/6),l=Math.max(0,1-(zb-z)/6);
    const w=Math.max(1,k+l);
    return [x+d,y+(k*(a(d)[1]-y)+l*(b(d)[1]-y))/w,z];
   };
   rows.push(point);
  }
 }
 rows.push(b);
 const west=track.u<0?-1.454:(far?-1.98:-1.755);
 const east=track.u===0?1.454:1.634;
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i],top=(r,x)=>up(r(x),-.15);
  out.quad(top(q,west),top(q,east),top(p,east),top(p,west),'#d5cfc8','gravel');
  for(const x of [west,east]){
   const inside=(track.u===0)===(x<0),d=inside?x:x*1.39;
   const toe=r=>{const [u,h,v]=r(d);return [u,inside?h-.34:ground(u,v)+.021,v];};
   out.quad(toe(q),toe(p),top(p,x),top(q,x),'#cdbfae','gravel',.48,.98);
   if(!inside)out.quad(up(toe(q),-.165),up(toe(p),-.165),toe(p),toe(q),'#6b645e');
  }
  for(const sign of [-1,1]){
   const d=sign*gauge/2;
   const l=d-.0325,r=d+.0325;
   out.quad(q(l),q(r),p(r),p(l),metal);
   for(const x of [l,r]){
    out.quad(up(p(x),-.132),up(q(x),-.132),q(x),p(x),oxide,'paper',.32,.8);
    if(!far)out.quad(up(p(x+Math.sign(x-d)*.046),-.091),up(q(x+Math.sign(x-d)*.046),-.091),up(q(x),-.070),up(p(x),-.070),'#654538');
   }
  }
 }
 // Draw only the visible faces of the wooden sleepers. Far beyond the
 // second road their footprint projects to less than a pixel from the gate.
 const step=far?1.04:.78;
 let i=1;
 for(let z=Math.max(a(-1.06)[2],a(1.06)[2])+.24;z<Math.min(b(-1.06)[2],b(1.06)[2])-.16;z+=step){
  while(i<rows.length-1&&rows[i](0)[2]<z)i++;
  const p=rows[i-1](0),q=rows[i](0);
  const y=p[1]+(q[1]-p[1])*(z-p[2])/(q[2]-p[2])-.095;
  const x=track.xAt(z),t=far?1.02:1.09;
  const s=[x-t,y,z+.096],u=[x+t,y,z+.096],v=[x+t,y,z-.096],w=[x-t,y,z-.096];
  out.quad(s,u,v,w,Math.floor((z+310)/step)%3?'#56463e':'#4c413b','plate');
  if(!far)for(const [l,r]of [[s,u],[v,w],[u,v],[w,s]])out.quad(up(l,-.07),up(r,-.07),r,l,'#42352f');
 }
}

function catenary(out,spec,tracks,ground){
 // A trussed portal south of the crossing, then increasingly simple frames.
 // Keep the lattice out of the entrance, market and west building envelopes.
 const spans=[-118.9,-94.4,-70.9,-40,-10,18,28];
 const y=spec.railTop+5.55;
 // The other portals stand on the verge. The first is a lattice frame
 // between the two station roofs, visible over the west entrance.
 const near=-144.18,lo=-318.49,hi=-309.141;
 for(const x of [lo,hi]){
  out.box(x,31.19,near,.242,3.67,.263,'#868686');
  for(const s of [-1,1])out.box(x+s*.174,35.25,near,.067,4.94,.177,'#7c8484');
  for(let i=0;i<10;i++){
   const k=i%2?1:-1;
   out.beam([x+k*.17,32.932+i*.475,near],[x-k*.17,33.407+i*.475,near],.031,iron);
  }
 }
 for(const h of [36.93,37.578])out.box((lo+hi)/2,h,near,hi-lo,.085,.144,iron);
 for(let n=0;n<16;n++){
  const at=i=>[lo+(hi-lo)*i/16,36.93+i%2*.648,near];
  out.beam(at(n),at(n+1),.055,iron);
 }
 for(const t of tracks){
  const [x]=spec.track.local(t.u,(-144.18-spec.track.local(t.u,0)[1])/spec.track.direction[1]);
  out.beam([x,y,near],[x,36.93,near],.026,iron);
  out.beam([x+.54,y+.64,near],[x,y+.06,near],.036,iron);
  for(let j=0;j<4;j++)out.box(x,36.61+j*.077,near,.15,.042,.154,'#b7b6ae');
 }
 for(const [j,z]of spans.slice(0,-1).entries()){
  const x1=tracks[0].xAt(z),x2=tracks[1].xAt(z);
  const lo=x2-(j===3?1.52:2.46),hi=x1+2.18;
  const both=j!==3;
  const h=y+1.72;
  for(const x of both?[hi,lo]:[hi]){
   const base=ground(x,z)-.08;
   out.beam([x,base,z],[x,h+.24,z],j<3?.142:.115,'#82817b',6);
   out.box(x,base+.32,z,.34,.65,.34,'#868582');
   out.beam([x,h-1.16,z],[x+(x===hi?-1:1)*1.33,h-.47,z],.064,iron);
   if(j<3)for(let k=0;k<5;k++)out.box(x,base+3.4+k*.7,z,.26,.027,.26,iron);
  }
  for(const level of [h,h-.48])out.box((lo+hi)/2,level,z,hi-lo+.14,.084,.14,iron);
  const n=j<3?14:8;
  for(let k=0;k<n;k++){
   const p=i=>[lo+(hi-lo)*i/n,h-.48*(i%2),z];
   out.beam(p(k),p(k+1),.04,'#848588');
  }
  for(const x of [x1,x2]){
   out.beam([x,y,z],[x,h-.46,z],.028,wire);
   out.beam([x-.64,y+.58,z],[x,y+.04,z],.034,iron);
   if(j<3)for(let i=0;i<4;i++)out.box(x,y+.92+i*.075,z,.14,.041,.14,'#b1aca0');
  }
 }
 for(const t of tracks){
  const [x,z]=t.start;
  const [,b0]=spec.track.local(t.u,0);
  const v=(-161-b0)/spec.track.direction[1];
  const north=spec.track.local(t.u,v);
  out.beam([north[0],y,-161],[north[0],spec.railTop+7,-161],.035,iron);
  const ends=[north,[x,z],...spans.map(v=>[t.xAt(v),v])];
  for(let i=1;i<ends.length;i++){
   const [a,b]=ends[i-1],[c,d]=ends[i];
   if(i>1)out.beam([a,y,b],[c,y,d],.019,wire);
   const steps=i<4?5:3;
   for(let k=0;k<steps;k++){
    const p=j=>{const t=j/steps;return [a+(c-a)*t,y+.82-1.73*t*(1-t),b+(d-b)*t];};
    out.beam(p(k),p(k+1),.014,wire);
    if(k&&i<4){const [u,,v]=p(k);out.beam([u,y,v],p(k),.008,iron);}
   }
  }
 }
}

export function layKeihanRails(out,spec,tracks,[main,local],ground){
 for(const t of tracks){
  const atStation=d=>{
   const [x,z]=spec.track.local(t.u+d,25);return [x,spec.railTop+.03,z];
  };
  // Continue the aggregate into the visible station throat. Keep the
  // native sleepers and exact track datum under the parked train.
  const at=(d,v)=>{
   const [x,z]=spec.track.local(t.u+d,v);return [x,spec.railTop-.154,z];
  };
  for(let v=-41;v<25;v+=3){
   const a=t.u===0?-1.505:-1.4,b=t.u===0?1.4:1.535;
   out.quad(at(a,v+3),at(b,v+3),at(b,v),at(a,v),'#c8c5be','gravel',.93,.93);
  }
  // The old sleeper series ended at 19.72, short of the bed and rail end.
  for(let v=20.5;v<25;v+=.78){
   const [x,z]=spec.track.local(t.u,v);
   out.box(x,spec.railTop-.15,z,2,.1,.16,'#373937',spec.track.yaw);
  }
  const end=d=>[t.xAt(28)+d,ground(t.xAt(28),28)+.226,28];
  trackBed(out,t,spec.track.gauge,atStation,railEnd(main,'north',t),ground,false);
  trackBed(out,t,spec.track.gauge,railEnd(main,'south',t),railEnd(local,'north',t),ground,false);
  trackBed(out,t,spec.track.gauge,railEnd(local,'south',t),end,ground,true);
 }
 catenary(out,spec,tracks,ground);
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

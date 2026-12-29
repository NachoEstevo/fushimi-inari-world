// Portals and messenger cables as seen from the north Inari crossing.
// Spacing and dimensions are visual estimates. The lower contact wire
// stays level with the 5.35 m collector even where the upper cable sags.
const iron='#4f504f',zinc='#84837d',wire='#252829',ceramic='#d0c9b4';
// Span the narrowing of the east alley (way/223276739) between posts.
// Allow space for all four corners of each concrete base at the edge.
const spans=[-220,-186,-152,-111,-79,-47,-20,12,43,73,91,113];
function northReserve(v){
 if(v===-111)return [2.68,2.061];
 if(v<=-47)return [2.68,2.158];
 return v>=70?[8.42,7]:[2.68,2.68];
}

// The east platform ends first. Bring its support inside the road,
// then step the next pair clear of the service lane on the west.
export const southWires={
 start:0,finish:248,portals:[20,48,77,87,132,164,196,230],
 reserve:v=>v<77?[7.55,6.18]:v===77?[7.55,2.47]:v===87?[2.38,2.47]:[2.68,2.68]
};

function truss(left,right,ground,p,[west,east]){
 const d=left.direction,n=[d[1],-d[0]],q=left.position,r=right.position;
 const a=[q[0]-n[0]*west,q[1],q[2]-n[1]*west];
 const b=[r[0]+n[0]*east,r[1],r[2]+n[1]*east];
 const beam=(t,y,delta=0)=>[
  a[0]+(b[0]-a[0])*t+delta*d[0],
  a[1]+(b[1]-a[1])*t+y,
  a[2]+(b[2]-a[2])*t+delta*d[1]
 ];
 for(const [x,y,z]of [a,b]){
  const low=ground(x,z)-.27,h=Math.max(low+.49,y+.16);
  p.box(x,(low+h)/2,z,.49,h-low,.49,'#80796b');
  p.beam([x,h-.08,z],[x,y+7.36,z],.158,'#85837b',8,true);
  for(const v of [6.34,7.18])p.beam([x,y+v-.07,z],[x,y+v+.07,z],.185,iron,6);
 }
 for(const h of [6.41,7.12]){
  p.beam(beam(0,h),beam(1,h),.074,zinc);
 }
 for(let i=0;i<8;i++){
  const u=i/8,v=(i+1)/8;
  p.beam(beam(u,6.41),beam(u,7.12),.039,iron);
  p.beam(beam(u,i%2?6.41:7.12),beam(v,i%2?7.12:6.41),.04,iron);
 }
 for(const side of [0,1])p.beam(beam(side,5.24),beam(side?.86:.14,6.4),.064,iron);
 // Conductors hang from ribbed porcelain fittings, separate from the truss.
 for(const {position:[x,y,z]}of [left,right]){
  p.beam([x,y+5.35,z],[x,y+6.41,z],.025,wire);
  for(let i=0;i<4;i++){
   const h=y+6.09+i*.061;
   p.beam([x,h,z],[x,h+.037,z],.089,ceramic,6);
  }
 }
}

export function suspendNaraWires(spec,ground,get,{portals=spans,start,finish,reserve=northReserve}={}){
 for(const s of portals){
  const [left,right]=spec.tracks.map(t=>t.at(s));
  truss(left,right,ground,get(left.position[2]),reserve(s));
 }
 for(const track of spec.tracks){
  const stops=[start??-track.crossingDistance,...portals,finish??(track.length-track.crossingDistance)];
  const lift=([x,y,z],h)=>[x,y+h,z];
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i],n=Math.ceil((b-a)/5.5);
   let prev=track.at(a).position,upper=lift(prev,6.06);
   for(let k=1;k<=n;k++){
    const t=k/n,h=6.06-.27*4*t*(1-t),pt=track.at(a+(b-a)*t).position;
    const p=get(prev[2]);
    p.beam(lift(prev,5.35),lift(pt,5.35),.014,wire);
    p.beam(upper,lift(pt,h),.018,wire);
    if(k<n)p.beam(lift(pt,5.35),lift(pt,h),.01,iron);
    prev=pt;upper=lift(pt,h);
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

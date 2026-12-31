import {frame} from './kyoto-kiyomizu-timber.mjs';
import {roof,ash,plaster,cedar,charcoal,iron} from './kyoto-kenninji-timber.mjs';
import {drawBridge} from './kyoto-nijo-moats.mjs';

const gold='#e9b654',ink='#27201b',wood='#553d30',ivory='#fff9e7';
const east=Math.PI/2-.031;

// The East Gate has a white, two-storey guardhouse, not the ornate
// cypress gable used inside the castle. Its opening follows the actual
// pedestrian passage, which is offset from the building centre.
function guardhouse(p,w,d,h,full,gate=0){
 const span=w/2,half=d/2,door=Math.min(3.336,w*.192);
 for(const s of [-1,1]){
  const u=door*s;
  p.box(u,.225,0,.781,.604,d*.879,ash);
  for(const v of [-half*.771,0,half*.771]){
   p.box(u,h*.506,v,.541,h,.584,wood);
   if(full)p.box(u,.699,v,.573,.883,.625,iron);
  }
  p.box(u,h-.631,0,.607,.457,d*.846,wood);
  p.box(u+s*.26,h*.406,0,.172,h*.852,d*.785,ink);
  p.panel(u-s*.014,h*.416,0,d*.774,h*.814,'door','#b4916e',-Math.PI/2*s);
  const end=span*s+gate,left=u+.401*s,len=Math.abs(end-left);
  if(len<.17)continue;
  const mid=(left+end)*.5;
  p.box(mid,h*.411,0,len,h*1.164,d*.763,'#77756b');
  for(const sign of [-1,1]){
   const a=left+.127*s,b=end+.632*s,z=sign*d*.466;
   const n=Math.ceil(len/5.733);
   for(let j=0;j<n;j++){
    const x=a+(b-a)*j/n,k=a+(b-a)*(j+1)/n;
    const at=(x,t)=>[x-.182*s*t,-.38+(h+.38)*t,z*(1-.113*t)];
    for(let i=0;i<3;i++){
     const t=i/3,v=(i+1)/3;
     p.quad(at(x,t),at(k,t),at(k,v),at(x,v),'#e6dfce','ashlar',.817+t*.179,.817+v*.179);
    }
   }
  }
 }
 p.box(0,h-.427,0,door*2+.952,.419,d*.862,charcoal);
 for(const v of [-half*.793,half*.793]){
  p.box(0,h-.758,v,door*2+.573,.366,.519,wood);
  if(full)for(const u of [-door,door])p.box(u,h-.627,v,1.153,.53,.887,ink);
 }
 const upper=Math.max(2.453,Math.min(3.865,w*.149));
 p.box(gate,h+upper*.447,0,w-.361,upper*1.101,d*.83,ivory);
 p.box(gate,h-.083,0,w+.321,.263,d*.91,charcoal);
 for(const sign of [-1,1]){
  const n=Math.max(2,Math.floor(w/4.17)),z=sign*(d*.415+.042);
  for(let j=0;j<n;j++){
   const u=gate+((j+.5)/n-.5)*(w-1.285);
   p.panel(u,h+.451*upper,z,1.536,1.196,'grille');
   if(full){
    p.box(u,h+.451*upper+.686,z+.121*sign,1.944,.146,.417,iron);
    p.box(u,h+.451*upper-.638,z+.055*sign,1.652,.107,.242,'#c7bca5');
   }
  }
  p.box(gate,h+upper-.451,z,w+.024,.236,.283,wood);
 }
 roof(frame(p,gate,0,0,0),w+2.189,d+1.734,h+upper+.251,d*.379,full);
}

export function oteGate(parts,plan,grade,full){
 const p=frame(parts,-1971.86,grade(-1971.86,-5090.796),-5090.796,east);
 guardhouse(p,28.068,9.839,5.211,full,1.718);
 drawBridge(parts,plan,379428636,grade,full);
 const st=frame(parts,-1951.636,grade(-1951.636,-5084.15),-5084.15,east);
 st.box(0,.13,0,1.238,.455,.902,ash);
 st.box(0,1.541,0,.854,2.661,.673,'#c1bba7');
 st.panel(0,1.549,.343,.791,2.56,'stele');
 const sign=frame(parts,-1951.629,grade(-1951.629,-5096.191),-5096.191,east);
 for(const s of [-1,1])sign.box(s*1.063,.905,0,.142,2.152,.142,wood);
 sign.box(0,1.374,0,2.921,1.348,.246,charcoal);
 sign.panel(0,1.376,.138,2.813,1.269,'gate');
}
export function northGate(parts,plan,grade,full){
 const t=plan.plots.get(99019151),p=frame(parts,t.x,grade(t.x,t.z),t.z,Math.PI-.049);
 guardhouse(p,22.231,9.026,4.717,full);
 drawBridge(parts,plan,378095015,grade,full);
}
export function innerGate(parts,plan,grade,full){
 const p=frame(parts,-2199.123,grade(-2199.123,-5207.446),-5207.446,east);
 guardhouse(p,11.886,7.262,4.498,full);
 drawBridge(parts,plan,187143900,grade,full);
}

// Karahafu profile shared by the black lacquer gate, carriage porch
// and the surviving south-west corner tower.
export function karahafu(p,w,d,h,rise,full,bright=true){
 const n=full?16:8;
 function edge(i,v,q){
  const t=i*2/n-1,y=.102+Math.exp(-t*t*5.26)*.897-.126*Math.sin(t*t*3.62);
  return [w*.5*t,h+y*rise+q,v];
 }
 for(let i=0;i<n;i++){
  const a=(z,b=0)=>edge(i,z,b),b=(z,h=0)=>edge(i+1,z,h);
  p.quad(a(-d),b(-d),b(0),a(0),'#70563c','grain');
  p.quad(a(0,-.423),b(0,-.423),b(0),a(0),ink);
  p.quad(a(.028,-.335),b(.028,-.335),b(.028,-.264),a(.028,-.264),bright?gold:ash);
  p.quad(a(.019,-.089),b(.019,-.089),b(.019,-.011),a(.019,-.011),bright?gold:ivory);
  const A=a(-.12,-.398),B=b(-.12,-.398);
  p.quad([A[0],h-.534,-.119],[B[0],h-.534,-.119],B,A,bright?wood:ivory);
  if(full&&i%2===0)p.beam(a(-d,.042),a(0,.042),.054,bright?'#8e7543':'#73746c');
 }
 const t=h+rise;
 p.box(0,t-.098,-d*.467,w*.069,.224,d+.214,ink);
 if(bright){
  p.panel(0,h+rise*.336,.053,rise*.872,rise*.872,'crest');
  for(const s of [-1,1])p.box(s*w*.498,h+.154,.019,.162,.554,.137,gold);
 }
}

export function karamon(parts,plan,grade,full){
 const {x,z}=plan.plots.get(99019140),p=frame(parts,x,grade(x,z),z,-.025);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const u=s*3.311,v=t*2.603;
   p.box(u,.111,v,.946,.426,.993,ash);
   p.beam([u,.298,v],[u,5.592,v],.331,ink,full?10:6);
   for(const h of [.483,4.217,4.643])p.beam([u,h,v],[u,h+.127,v],.373,gold,full?10:5);
   p.box(u,4.934,v,.945,.374,.919,'#59381f');
   if(full){
    p.box(u,5.253,v,1.359,.256,1.158,ink);
    p.box(u,5.317,v,1.398,.047,1.173,gold);
    p.panel(u,1.151,v+.324*t,.317,1.287,'crest');
   }
  }
  const u=s*2.714;
  p.box(u,2.062,0,.218,4.281,4.77,ink);
  p.panel(u-s*.118,2.104,0,4.617,4.049,'door',ivory,-s*Math.PI/2);
  p.box(s*3.313,4.511,0,.424,.327,6.873,ink);
  p.box(s*3.317,5.388,0,.611,.671,9.183,ink);
 }
 p.box(0,4.894,0,7.293,.759,5.242,ink);
 for(const sign of [-1,1]){
  const q=frame(p,0,0,4.951*sign,sign===1?0:Math.PI);
  q.box(0,4.873,-2.328,7.681,1.314,.357,ink);
  q.panel(0,4.873,-2.116,5.818,1.247,'cranes');
  q.box(0,5.428,-2.109,7.72,.128,.19,gold);
  q.box(0,4.205,-2.109,7.72,.093,.13,gold);
  karahafu(q,8.833,4.363,5.751,2.009,full);
 }
 roof(frame(p,0,0,0,Math.PI/2),9.217,11.957,5.883,2.423,full,'gable');
}

// Smaller doors control the north and south garden paths. Keep the
// side leaves against the gateposts so all surveyed passages stay open.
export function partition(parts,plan,grade,id,turn,full){
 const {x,z,w,d}=plan.plots.get(id),p=frame(parts,x,grade(x,z),z,turn);
 const a=Math.max(w,d),b=Math.min(w,d),r=Math.min(2.48,a*.302);
 for(const s of [-1,1]){
  p.box(s*r,1.744,0,.388,3.742,.457,wood);
  p.box(s*r,3.276,0,.519,.311,b*.89,ink);
  p.box(s*r,.213,0,.586,.686,.672,ash);
  if(a>8){
   const len=a*.5-r;
   p.box((r+len*.5)*s,1.49,0,len,3.612,b*.494,plaster);
   p.panel((r+len*.5)*s,1.607,b*.25,len*.793,2.77,'door');
  }
 }
 p.box(0,3.233,0,a*.942,.332,.612,charcoal);
 roof(p,a+.572,b+.417,3.579,b*.352,full,'gable');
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

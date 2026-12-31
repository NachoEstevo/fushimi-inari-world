import {cedar,granite,oak,plaster,roof,shadow,slate} from './kyoto-honganji-timber.mjs';

// Nameplate numbers in the visitor guide are not building IDs. Keep
// the surveyed footprints and span each public passage separately.
// https://www.higashihonganji.or.jp/about/guide/shoseien/midokoro/
const halls=new Map([
 [1107774376,[4.59,4.38,7]], // Rōfū-tei
 [1107397590,[4.98,3.93,5]], // Onrin-dō
 [1107397589,[5.17,1.83,3]], // Rō-an
 [1106368851,[3.48,2.74,4]], // Rinchi-tei
 [1106368852,[3.25,2.02,3]],
 [1107774374,[4.21,2.92,3]],
 [99359784,[3.11,1.97,2]],
 [569473769,[3.22,1.76,3]], // Shukuen-tei
 [1107969848,[3.46,1.66,3]]
]);

export function footprint(points){
 let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
 for(const [x,z] of points){
  l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,z);b=Math.max(b,z);
 }
 return [(l+r)*.5,(a+b)*.5,r-l,b-a];
}

function veranda(p,x,y,z,w,d,[eave,rise,n],island){
 const a=w*.382,b=d*.407,deck=island?.72:.53;
 const walls=island?'#d8b977':plaster;
 p.box(x,y+(deck-.1)/2-.05,z,2*a+.24,deck+.06,2*b+.24,'#403530');
 p.box(x,y+deck+.013,z,2*a+.85,.122,2*b+.81,oak);
 p.box(x,y+(deck+eave)*.5,z,a*1.73,eave-deck,b*1.77,walls);
 for(const s of [-1,1]){
  const u=x+s*a;
  const count=s>0||island?n:2;
  for(let i=0;i<=count;i++){
   const v=z+(2*i/count-1)*b;
   p.box(u,y+eave*.47,v,.157,eave+.26,.166,oak);
   if(island)p.box(u,y+.12,v,.31,.34,.31,granite);
   if(i===count)continue;
   p.panel(x+s*a*.88,y+(deck+eave)*.5-.15,v+b/count,1.77*b/count,eave-deck-.66,
    i%3===1?'door':'lattice',island?'#d7cbb2':'#edddca',s*Math.PI/2);
  }
  p.box(u,y+eave-.36,z,.32,.41,2*b+.7,shadow);
  p.box(x,y+eave-.36,z+s*b,2*a+.5,.41,.32,oak);
  if(island){
   p.box(u,y+deck+.54,z,.092,.11,2*b+.32,cedar);
   p.box(x,y+deck+.54,z+s*b,2*a+.39,.11,.092,cedar);
   p.box(x,y+(deck+eave)*.5,z+s*(b*.885+.02),a*1.9,.17,.093,oak);
   p.panel(x,y+(deck+eave)*.5+.33,z+s*(b*.885+.08),a*1.21,.88,'lattice','#d4c8af',s>0?0:Math.PI);
  }else{
   p.panel(x,y+(deck+eave)*.5,z+s*(b*.885+.025),a*1.42,eave-deck-.77,
    'lattice','#d4c8af',s>0?0:Math.PI);
  }
 }
 roof(p,x,y+eave,z,d+.33,w+.32,rise,false);
}

// A low hip follows the principal axis of the outbuildings. Roof
// overlap is above head height. Keep the walls on their actual outlines.
function leanRoof(p,x,y,z,width,depth,rise){
 const alongX=width>depth,w=Math.max(width,depth)/2+.21,d=Math.min(width,depth)/2+.2;
 const ridge=Math.max(.42,w-d*.72);
 const point=(t,v,h=0)=>alongX?[x+t,y+h,z+v]:[x+v,y+h,z+t];
 const n=Math.ceil(w*.39);
 for(const s of [-1,1]){
  for(let i=0;i<n;i++){
   const a=2*i/n-1,b=2*(i+1)/n-1;
   p.quad(point(w*a,s*d),point(w*b,s*d),point(ridge*b,0,rise),point(ridge*a,0,rise),'#d4d9d4','kawara');
   p.quad(point(w*a,s*d,-.22),point(w*b,s*d,-.22),point(w*b,s*d),point(w*a,s*d),shadow);
  }
  p.tri(point(s*w,d),point(s*w,-d),point(s*ridge,0,rise),slate);
 }
 p.beam(point(-ridge,0,rise),point(ridge,0,rise),.132,slate);
}

function serviceHouse(p,points,x,y,z,w,d,id,grade){
 const eave=w>14&&d>18?5.96:w>10?4.04:3.13;
 if(id===1107969838)points=points.map(([u,v])=>[x+.71*(u-x),z+.71*(v-z)]);
 // Both winding orders occur among the service buildings. Always
 // offset joinery to the yard side of the plaster.
 const area=points.reduce((sum,[x,z],i)=>i?sum+points[i-1][0]*z-points[i-1][1]*x:sum,0);
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[u,v]=points[i];
  const l=Math.hypot(u-a,v-b);
  if(l<.09)continue;
  const p0=[a,grade(a,b)-.24,b],p1=[u,grade(u,v)-.24,v];
  const p2=[u,y+eave,v],p3=[a,y+eave,b];
  p.quad(p0,p1,p2,p3,i%3?'#ded4bd':'#c7b69b','paper',.47,.76);
  if(l<.55)continue;
  const n=Math.ceil(l/4.09),yaw=(area>0?Math.PI:0)-Math.atan2(v-b,u-a);
  const course=(t,h,rise,span,tile,ink,offset=.025)=>{
   p.panel(a+(u-a)*t+offset*Math.sin(yaw),y+h,b+(v-b)*t+offset*Math.cos(yaw),span,rise,tile,ink,yaw);
  };
  for(let j=0;j<n;j++){
   const t=(j+.5)/n;
   course(t,.22,.6,l/n,'stone','#8e8a81');
   course(t,.56,.139,l/n,'grain',shadow);
   course(t,eave-.24,.48,l/n,'grain',oak);
  }
  if(l<1.4)continue;
  for(let j=0;j<n;j++){
   course(j/n,eave*.51,eave-.14,.14,'paper',oak,.051);
   const tall=eave>4.2;
   course((j+.5)/n,eave*(tall?.34:.53),eave*(tall?.43:.59),.84*l/n,'lattice','#d4c1ac',.044);
   if(tall)course((j+.5)/n,eave*.736,eave*.24,.88*l/n,'lattice','#dbcab0');
  }
 }
 leanRoof(p,x,y+eave,z,w,d,Math.min(3.48,.27*Math.min(w,d)));
 if(id===569473776){
  p.box(x,y+2.59,z-d*.5-.13,w+.19,.68,.18,shadow);
  p.panel(x,y+2.59,z-d*.5-.24,2.22,.61,'square','#fff',Math.PI);
 }
}

// Thick thatch slopes from a short timber ridge. Curled corners and
// the deep underside give the upper lookout its characteristic outline.
function thatch(p,x,y,z){
 const pitch=(t,s,d)=>{
  const a=3.37*(1-t),b=3.53-2.47*t;
  return [x+a*s,y+t*(2.27+.62*t)+.33*(1-t)*Math.abs(s*d)**3,z+b*d];
 };
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const a=i*.5-1,b=a+.5;
   for(let j=0;j<3;j++){
    const lo=j/3,hi=(j+1)/3;
    p.quad(pitch(lo,s,a),pitch(lo,s,b),pitch(hi,s,b),pitch(hi,s,a),'#bfb5a3','frieze',.79,1);
    if(j<2)p.quad(pitch(lo,a,s),pitch(lo,b,s),pitch(hi,b,s),pitch(hi,a,s),'#c0b199','frieze',.71,.97);
    else p.tri(pitch(lo,a,s),pitch(lo,b,s),pitch(hi,0,s),'#534e47');
   }
   for(const side of [false,true]){
    const edge=d=>side?pitch(0,s,d):pitch(0,d,s);
    const drop=d=>{const [u,h,v]=edge(d);return [u,h-.36,v];};
    p.quad(drop(a),drop(b),edge(b),edge(a),'#937d60','grain',.55,.97);
    const inside=d=>[x+2.24*(side?s:d),y-.49,z+2.24*(side?d:s)];
    p.quad(inside(a),inside(b),drop(b),drop(a),'#bd9d7a','soffit',.47,.86);
   }
  }
  p.box(x+s*1.84,y-.55,z,.2,.32,5.05,shadow);
 }
 p.box(x,y-.39,z,4.64,.18,4.67,'#624832');
 p.box(x,y+2.89,z,.64,.31,2.82,shadow);
}

// Bōka-kaku's opposed external stairs curve inward to the upper room.
// The upper storey and private tea rooms are visible, never traversable.
function bowers(p,x,y,z){
 const w=2.18;
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   p.box(x+t*1.61,y+1.42,z+s*1.72,.23,3.1,.23,oak);
   p.box(x+t*1.61,y+.07,z+s*1.72,.47,.31,.47,granite);
   p.box(x+t*2.18,y+4.1,z+s*2.19,.17,2.36,.17,oak);
  }
  p.box(x,y+2.74,z+s*1.68,4.37,.31,.43,shadow);
  p.box(x,y+4.74,z+s*2.36,4.97,.32,.41,oak);
  p.panel(x+w*s,y+4.08,z,3.79,2.17,'lattice','#d4c4ad',s*Math.PI/2);
  for(const h of [.11,.42,.79])p.box(x+2.57*s,y+2.97+h,z,.1,.082,5.33,cedar);
  for(let j=-5;j<=5;j++)p.beam([x+s*2.57,y+2.98,z+j*.51],[x+s*2.57,y+3.78,z+j*.51],.042,oak);
  p.panel(x,y+3.89,z+s*(w+.01),3.42,1.65,'lattice','#f1d9ba',s>0?0:Math.PI);
  const step=(t,d,h)=>[x+d,y+.13+2.82*t+h,z+s*(5.04-2.56*t+.26*Math.sin(t*Math.PI))];
  for(let i=0;i<12;i++){
   const t=(i+1)/12;
   const [a,b,c]=step(t,0,-.09);
   p.box(a,b,c,1.43,.17,.285,cedar);
   if(i%3===2)for(const d of [-.72,.72]){
    p.beam(step(t,d,-.19),step(t,d,.7),.079,oak);
    p.beam(step(t-.25,d,.68),step(t,d,.68),.061,oak);
    p.beam(step(t-.25,d,-.14),step(t,d,-.14),.095,shadow);
   }
  }
 }
 p.box(x,y+2.86,z,5.37,.22,5.35,oak);
 p.box(x,y+4.08,z,4.27,2.34,4.25,plaster);
 thatch(p,x,y+5.68,z);
}

function passage(p,x,y,z,w,d,small){
 const eave=small?2.56:3.31;
 if(small){
  for(const s of [-1,1])p.box(x+s*w*.39,y+1.23,z,.38,2.71,d-.23,oak);
  leanRoof(p,x,y+eave,z,w+.37,d+.41,1.23);
  return;
 }
 for(const s of [-1,1]){
  p.box(x,y+(eave-.12)*.5,z+s*d*.376,w-.25,eave+.13,d*.249,'#cbb892');
  for(const t of [-1,1]){
   const a=x+t*(w*.5-.21),b=z+s*d*.26;
   p.box(a,y+eave*.5,b,.265,eave+.1,.29,oak);
   p.box(a,y+.136,b,.371,.411,.421,granite);
   p.box(a,y+eave-.55,b,.51,.25,.79,cedar);
   p.panel(a+t*.12,y+1.46,z+s*d*.395,1.095,2.54,'door','#c9ad8f',t*Math.PI/2);
  }
  p.panel(x,y+1.42,z+s*d*.245,w-.37,2.64,'grain','#966f51',s<0?0:Math.PI);
  p.panel(x+s*(w*.5+.021),y+eave-.28,z,3.12,.29,'bracket','#e7d2b4',s*Math.PI/2);
  p.box(x+s*(w*.5-.21),y+eave-.33,z,.43,.36,d+.56,shadow);
 }
 roof(p,x,y+eave+.17,z,d+.86,w+.69,1.95,false);
}

export function houses(p,plan,grade,east){
 for(const {id,points} of plan.buildings){
  const [x,z,w,d]=footprint(points);
  const n=Number(id.slice(4));
  if((x> -885)!==east||n===1107969842)continue;
  const y=grade(x,z);
  if(n===99359808)bowers(p,x,y,z);
  else if(n===1106368850)passage(p,x,y,z,w,d,false);
  else if(n===1107774373)passage(p,x,y,z,w,d,true);
  else if(n===1107774376)veranda(p,x-.68,y,z,w-1.82,d,halls.get(n),false);
  else if(n===1106368851||n===569473769)veranda(p,x,y,z-.27,w,d-.84,halls.get(n),east);
  else if(halls.has(n))veranda(p,x,y,z,w,d,halls.get(n),east);
  else serviceHouse(p,points,x,y,z,w,d,n,grade);
 }
 // The south island is viewed across the water. The official map shows
 // Garyū-dō in the clearing, without a public bridge to the island.
 if(east){
  p.box(-831.56,32.48,-2626.32,5.23,.45,5.1,granite);
  veranda(p,-831.56,32.68,-2626.32,5.84,5.82,[3.3,2.2,2],true);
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

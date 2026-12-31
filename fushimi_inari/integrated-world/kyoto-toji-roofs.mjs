// A local frame for the four elevations. Length runs left to right when
// facing the facade. Positive depth points out of the building.
export function elevation(x,z,side){
 const u=[1,0,-1,0][side],v=[0,1,0,-1][side];
 return (a,y,d)=>[x+u*a+v*d,y,z+u*d-v*a];
}
export function plane(p,at,offset,y,d,w,h,key,tint=0xffffff,bottom=.94,top=1){
 p.quad(at(offset-w/2,y-h/2,d),at(offset+w/2,y-h/2,d),
  at(offset+w/2,y+h/2,d),at(offset-w/2,y+h/2,d),tint,key,bottom,top);
}

// A hipped roof can end in a platform for the next storey or a ridge.
// For irimoya, stop the hip partway up and insert a vertical gable.
export function tiledRoof(p,x,y,z,w,d,rise,cut,full,options={}){
 const {turn=0,gable=false,sweep=.66,bell=false,raised=false,dark=false}=options;
 const tint=dark?0x8c7e75:0x919da3;
 const bands=full?(gable||rise>4?6:4):2;
 const start=gable?.5:1,endDepth=Math.max(.075,d*.5-cut),endWidth=w*.5-cut;
 const curve=t=>rise*(.5*t+.5*t*t);
 const hipInset=t=>cut*(gable?Math.min(1,t/start):t);
 const lift=(u,t)=>(sweep*Math.abs(u)**3.5)*(1-.86*t);
 const panels=full?Math.max(6,Math.round(w/5)*2):4;
 for(let i=0;i<4;i++){
  const side=(i+turn)%4,short=i%2===1,at=elevation(x,z,side);
  const half=(short?d:w)/2,depth=(short?w:d)/2;
  const count=short?(full?Math.max(4,Math.round(d/5)*2):4):panels;
  function top(u,t,shift=0,dy=0){
   const radius=half-(short?cut*t:hipInset(t));
   const inward=short?hipInset(t):cut*t;
   const up=raised&&i===0?2.3*Math.max(0,1-Math.abs(u)*3.7)*(1-t)**2:0;
   return at(u*(radius+shift),y+curve(t)+lift(u,t)+up+dy,depth-inward+shift);
  }
  const last=short&&gable?bands*start:bands;
  for(let k=0;k<count;k++){
   const u=k*2/count-1,v=(k+1)*2/count-1;
   for(let j=0;j<last;j++){
    const a=j/bands,b=(j+1)/bands;
    p.quad(top(u,a),top(v,a),top(v,b),top(u,b),tint,'roof'+bands+j,1-.21*a,1-.21*b);
   }
   const a=top(u,0),b=top(v,0),c=top(v,0,-.05,-.41),e=top(u,0,-.05,-.41);
   p.quad(e,c,b,a,0xe6ded2,'edge',.69,1);
   const inset=Math.min(1.84,cut*.56);
   const l=top(u,0,-inset,-.76),r=top(v,0,-inset,-.76);
   p.quad(e,c,r,l,0xf3dcc0,'soffit',.86,.54);
   p.quad(l,r,top(v,0,-cut,-.94),top(u,0,-cut,-.94),0xc5a789,'soffit',.55,.4);
   if(full){
    p.quad(top(u,0,-inset,-.82),top(v,0,-inset,-.82),
     top(v,0,-inset,-.58),top(u,0,-inset,-.58),0x604331);
   }
  }
  // One pronounced ridge along each hip. The two end ridges turn
  // upwards at the tips, with a finial and wind bell below them.
  if(full||rise>3){
   const t=start;
   for(let j=0;j<last&&(j+1)/bands<=t;j++){
    p.beam(top(1,j/bands,.01,.058),top(1,(j+1)/bands,.01,.058),.155,0x505359,5);
   }
   p.beam(top(1,0,0,.05),top(1,0,.18,.48),.122,0x4c5153,5,true);
   if(full)p.beam(top(.99,0,-.13,.052),top(.99,0,.01,.35),.082,0x737370,5);
  }
  if(bell&&full){
   const atBell=h=>top(1,0,-.49,h);
   p.beam(atBell(-.43),atBell(-1.16),.035,0x574938,4);
   p.beam(atBell(-.92),atBell(-1.21),.149,0x70624b,6);
   p.beam(atBell(-1.2),atBell(-1.26),.204,0x706451,6,true);
   p.beam(atBell(-1.22),atBell(-1.52),.037,0xa8833e,4);
  }
  if(!short||!gable)continue;
  const halfGable=d/2-cut*start;
  const foot=y+curve(start),peak=y+rise-.18;
  const end=(u,h,out=0)=>at(u,h,endWidth-.38+out);
  const A=end(-halfGable,foot),B=end(halfGable,foot),C=end(0,peak);
  p.tri(A,B,C,0xbcaf9c);
  for(const s of [-1,1]){
   for(let j=last;j<bands;j++){
    const a=j/bands,b=(j+1)/bands;
    const point=t=>end(s*(d/2-cut*t),y+curve(t)+lift(1,t),.44);
    p.beam(point(a),point(b),.255,0x464748,5);
   }
  }
  p.beam(end(0,foot,.1),end(0,peak,.1),.24,0x62432e);
  p.beam(end(-halfGable,foot,.1),end(halfGable,foot,.1),.21,0x583c2e);
  if(full){
   for(let j=-4;j<=4;j++){
    const u=halfGable*j/5,h=peak-(peak-foot)*Math.abs(j/5);
    p.beam(end(u,foot,.08),end(u,h,.08),.094,0x715139);
   }
   p.beam(end(-halfGable*.6,foot+(peak-foot)*.36,.18),end(halfGable*.6,foot+(peak-foot)*.36,.18),.14,0x684834);
  }
 }
 if(endDepth>.18)return;
 const at=elevation(x,z,turn);
 const ridge=(u,t)=>at(u,y+rise+t,0);
 p.beam(ridge(-endWidth,0),ridge(endWidth,0),.46,0x454849,6,true);
 p.beam(ridge(-endWidth,.4),ridge(endWidth,.4),.23,0x707270,6,true);
 for(const s of [-1,1]){
  p.beam(ridge(s*endWidth,.02),ridge(s*(endWidth+.13),.86),.3,0x4a5053,6,true);
  p.beam(ridge(s*(endWidth-.55),.47),ridge(s*(endWidth+.31),.96),.17,0x505454,6,true);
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

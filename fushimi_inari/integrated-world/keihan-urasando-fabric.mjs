// Folds follow the established merchant frame (+Z towards the road). A
// panel carries a single print across the creases, including the underside
// of the eave's shadow. All edges hang still, without an animation pass.
export function shopNoren(d,x,y,z,width,h,count,tint,print='linen'){
 const pitch=width/count;
 for(let j=0;j<count;j++){
  const phase=j*2.31+x+width;
  const a=x-width/2+pitch*j+.009,b=a+pitch-.018;
  const bottom=y-h+.013*Math.sin(phase);
  const cuts=[0,.23+.054*Math.sin(phase),.73+.061*Math.cos(phase),1];
  const seams=cuts.map((u,i)=>{
   const along=a+(b-a)*u;
   const drape=[-.012,.032,-.003,.014][i]+.009*Math.cos(phase+i);
   const hem=bottom+.014*Math.cos(phase+u*3.2);
   return [[along,hem,z+drape],[along,y+.012,z+.2*drape]];
  });
  for(let i=0;i<3;i++){
   const [l,lt]=seams[i],[r,rt]=seams[i+1];
   const light=[.73,1,.83][i];
   d.quad(l,r,rt,lt,tint,print,light,light*.58,tint,cuts[i],cuts[i+1]);
  }
 }
}

// The blue canvas at the north corner has a pale bound edge. Opposite
// it a standing-seam metal hood folds down over the timber fascia.
export function awningTrim(d,s,m,bays){
 const w=s.width+.14,north=s.kind==='entry-north',south=s.kind==='entry-south';
 const tea=s.kind==='sando-chaya',color=m.awning;
 const border=north?'#eee4c8':south?'#97a59a':tea?'#ac8054':color;
 const front=south?.678:.661;
 const count=south?bays*4:bays;
 const edge=i=>{
  const x=w*(i/count-.5),low=2.714+(south||tea?0:.009*Math.sin(i*2));
  return [[x,low,front],[x,low+.021,front+.002],[x,2.855,.633]];
 };
 let prev=edge(0);
 for(let i=1;i<=count;i++){
  const [a,b,c]=prev,next=edge(i),[p,q,r]=next;
  d.quad(a,p,q,b,border,'linen',.52,1);
  d.quad(b,q,r,c,color,'linen',i%3?.96:1.05,1.2);
  if(south&&i!==count){
   // The standing joint returns down the front face. The uphill end
   // is seated behind the upper-storey rail at wall level.
   const x=p[0],left=[x-.012,2.881,.653],right=[x+.012,2.881,.653];
   d.quad([x-.009,p[1],front+.011],[x+.009,p[1],front+.011],right,left,'#648678');
   d.quad(left,right,[x+.012,3.053,.01],[x-.012,3.053,.01],'#658477');
  }
  prev=next;
 }
 // Close the visible lip below from both ends and from underneath.
 const [a,,b]=edge(0),[p,,q]=edge(count);
 d.quad([a[0],2.712,.604],[p[0],2.712,.604],p,a,color,'paper',.3,.55);
 d.quad([a[0],2.712,.604],a,b,[a[0],2.855,.604],color);
 d.quad(p,[p[0],2.712,.604],[p[0],2.855,.604],q,color);
 if(north)d.panel(0,2.759,.662,w,.008,'linen','#e7e6cc');
 // Isolated shop lamps at the doors, separate from seasonal strings.
 if(south||m.sign==='mochi'||m.sign==='inariya'){
  const x=m.sign==='inariya'?-w*.5+.43:w*.5-s.width/bays-.315;
  d.lantern(x,2.265,.317,'#eb4837',.156,2.644);
 }
}

// Fold the red felt over the street side of the bench. Break the seat
// into four shallow pads on the original solid, clear of the tea-room path.
export function benchCover(d,x,width){
 const color='#ca372d',left=x-width*.5;
 const lip=(u,y,z)=>[left+u*width,y,z];
 for(const [y,z,t,f,tint]of [
  [.394,-.288,.459,-.283,color],[.459,-.283,.468,-.283,'#ecad60'],
  [.468,-.283,.53,-.292,color],[.53,-.292,.533,-.944,color]
 ]){
  d.quad(lip(0,y,z),lip(1,y,z),lip(1,t,f),lip(0,t,f),tint,'linen',.63,.88);
 }
 for(let j=0;j<4;j++){
  const cx=left+width*(j+.5)/4;
  const pad=(w,z,y)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>[cx+sx*w,y,-.614+sz*z]);
  const seat=pad(width/8-.022,.278,.528),top=pad(width/8-.052,.241,.58);
  const tint=j%2?'#d34034':'#bd312d';
  for(let i=0;i<4;i++){
   const k=(i+1)%4;
   d.quad(seat[i],seat[k],top[k],top[i],tint,'linen',.52,.93);
  }
  d.quad(...top,tint,'linen',.96,.85);
 }
}

export function teaParasol(d,x,z,ribs){
 const edge=i=>[x+1.14*Math.cos(i*2*Math.PI/ribs),2.106,z+1.14*Math.sin(i*2*Math.PI/ribs)];
 const tip=[x,2.521,z];
 for(let i=0;i<ribs;i++){
  const a=edge(i),b=edge(i+1);
  const pigment=i%2?'#d54a31':'#c73828';
  d.triangle(a,b,tip,pigment,'linen');
  d.triangle(b,a,tip,pigment,'linen');
  d.quad([b[0],2.082,b[2]],[a[0],2.082,a[2]],a,b,'#492f2c');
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

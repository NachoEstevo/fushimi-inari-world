import {shopPrintUv} from './trail-shop-signs.mjs';

// The Suginoya supplier's own photo shows six sleeve pockets, cedar postcards
// and a handwritten tea/coffee list: https://www.kihara-wood.jp/blog/post-2235.php
// The tableware is a small interpretation of the service, measured in metres.
export function appendSuginoyaCounter({P,quad,append,x}){
 const tri=(kind,p,q,r)=>{for(const [point,uv] of [[p,[0,0]],[q,[1,0]],[r,[.5,1]]])append(kind,point,uv);};
 function vessel(cx,cz,profile,segments=12){
  for(let i=0;i<segments;i++){
   const a=2*Math.PI*i/segments,b=2*Math.PI*(i+1)/segments;
   const at=(radius,h,theta)=>P(cx+Math.cos(theta)*radius,.78+h,cz+Math.sin(theta)*radius);
   for(let j=1;j<profile.length;j++){
    const [r0,h0]=profile[j-1],[r1,h1,kind]=profile[j];
    if(r1===0)tri(kind,at(r0,h0,a),at(r0,h0,b),at(0,h1,0));
    else quad(kind,at(r0,h0,a),at(r0,h0,b),at(r1,h1,b),at(r1,h1,a));
   }
  }
 }
 for(const [cx,cz,kind] of [[x,.48,'glazing'],[x+.28,.58,'plaster']]){
  vessel(cx,cz,[[.039,.002],[.08,.012,'timber'],[.083,.018,kind],[.077,.023,kind],[.045,.011,kind]]);
  vessel(cx,cz,[[.026,.012],[.027,.024,'timber'],[.037,.033,kind],[.044,.084,kind],[.044,.093,kind],[.0395,.093,kind],[.031,.042,kind],[0,.038,kind]]);
 }
 // One cup is filled, the adjacent one shows its glazed interior and foot.
 const cx=x,cz=.48,r=.0388;
 for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12,b=2*Math.PI*(i+1)/12;
  const uv=shopPrintUv('tea',.5,.5);
  for(const p of [P(cx,.862,cz),P(cx+r*Math.cos(a),.862,cz+r*Math.sin(a)),P(cx+r*Math.cos(b),.862,cz+r*Math.sin(b))])append('shop-print',p,uv);
 }
}

// The shop's own kindawara reference shows three tied golden rice bales on a
// red cushion: https://ganrikisya.com/kindawara.html . The rear is inferred.
export function appendGanrikiCounter({P,quad,append,x}){
 const center=.48;
 const oval=[[.78,-1],[1,-.64],[1,.64],[.78,1],[-.78,1],[-1,.64],[-1,-.64],[-.78,-1]];
 const pad=(i,y,scale)=>P(x+oval[i][0]*.24*scale,y,center+oval[i][1]*.17*scale);
 for(let i=0;i<oval.length;i++){
  const j=(i+1)%oval.length;
  quad('shop-print',pad(i,.724,.92),pad(j,.724,.92),pad(j,.749,1),pad(i,.749,1),'cushion');
  quad('shop-print',pad(i,.749,1),pad(j,.749,1),pad(j,.760,.89),pad(i,.760,.89),'cushion');
  const uv=shopPrintUv('cushion',.5,.5);
  for(const p of [P(x,.760,center),pad(i,.760,.89),pad(j,.760,.89)])append('shop-print',p,uv);
 }
 // At 15 cm across the two cords read as narrow bands. Share the rim
 // vertices instead of modelling a separate crest on each cord.
 const r=.075,sides=8,turn=Math.PI*2/sides;
 for(const [cx,cy] of [[x-r,.760+r],[x+r,.760+r],[x,.760+r*2.72]]){
  const ring=(i,v,radius)=>P(cx+radius*Math.cos(i*turn),cy+radius*Math.sin(i*turn),center+v);
  const profile=[[-.11,.8],[-.089,1],[-.064,1.02],[-.05,1.02],[.05,1.02],[.064,1.02],[.11,.8]];
  for(let i=0;i<sides;i++){
   for(let j=1;j<profile.length;j++){
    const [v0,s0]=profile[j-1],[v1,s1]=profile[j],kind=j===3||j===5?'cord':'straw';
    quad('shop-print',ring(i,v0,r*s0),ring(i+1,v0,r*s0),ring(i+1,v1,r*s1),ring(i,v1,r*s1),kind);
   }
   for(const v of [-.11,.11]){
    const points=[P(cx,cy,center+v),ring(i,v,r*.8),ring(i+1,v,r*.8)];
    for(const [j,p] of points.entries()){
     const angle=(i+j-1)*turn,uv=shopPrintUv('straw',j?.5+.45*Math.cos(angle):.5,j?.5+.45*Math.sin(angle):.5);
     append('shop-print',p,uv);
    }
   }
  }
 }
 // The 2019 shop photograph also shows miniature torii and wrapped
 // candles. Keep them on the inset shelf, clear of the public lane.
 // https://4travel.jp/dm_shisetsu_tips/13645633
 for(const u of [x-.88,x-.534]){
  const scale=u<x-.7?.91:1.04;
  const p=(dx,y,v=0)=>P(u+scale*dx,.72+scale*y,center+v);
  for(const side of [-1,1]){
   const foot=side*.078,neck=side*.064;
   quad('shop-print',p(foot-.016,0),p(foot+.016,0),p(neck+.016,.22),p(neck-.016,.22),'cushion');
   for(const edge of [-.016,.016])quad('shop-print',p(foot+edge,0),p(foot+edge,0,.03),
    p(neck+edge,.22,.03),p(neck+edge,.22),'cushion');
  }
  quad('shop-print',p(-.111,.145,-.01),p(.111,.145,-.01),p(.111,.171,-.01),p(-.111,.171,-.01),'cushion');
  quad('shop-print',p(-.01,.159),p(.01,.159),p(.01,.222),p(-.01,.222),'cushion');
  quad('joinery',p(-.141,.22,-.01),p(.141,.22,-.01),p(.141,.242,-.01),p(-.141,.242,-.01));
  quad('joinery',p(-.141,.242,-.01),p(.141,.242,-.01),p(.141,.242,.04),p(-.141,.242,.04));
 }
 for(const [offset,h] of [[.4,.17],[.49,.21],[.58,.24]]){
  const u=x+offset,lo=.72,hi=lo+h,front=center-.061,back=center+.061;
  for(const side of [-1,1]){
   const v=center+side*.061;
   quad('mineral',P(u-.039,lo,v),P(u+.039,lo,v),P(u+.034,hi,v),P(u-.034,hi,v));
   quad('mineral',P(u+side*.039,lo,front),P(u+side*.039,lo,back),P(u+side*.034,hi,back),P(u+side*.034,hi,front));
  }
  for(const v of [front,back])quad('mineral',P(u-.034,hi,v),P(u+.034,hi,v),P(u+.033,hi+.028,center),P(u-.033,hi+.028,center));
  for(const side of [-1,1])for(const [v,y] of [[front,hi],[back,hi],[center,hi+.028]]){
   append('mineral',P(u+side*(v===center?.033:.034),y,v),[v,y]);
  }
  quad('shop-print',P(u-.037,hi-.07,front-.002),P(u+.037,hi-.07,front-.002),P(u+.037,hi-.05,front-.002),P(u-.037,hi-.05,front-.002),'cord');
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

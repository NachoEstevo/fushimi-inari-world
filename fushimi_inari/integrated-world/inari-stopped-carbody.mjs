import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {fitSeats} from './inari-stopped-saloon.mjs';
import {stoppedUV} from './inari-stopped-art.mjs';

const seal='#252a2c',inlay='#d1cfc9',reveal='#777675',lintel=2.112;
const pane=(p,x,y,z,w,h,key,face=1,tint='#fff')=>p.panel(x,y,z,w,h,key,tint,face*Math.PI/2);

// Two separate skins around an actual opening. Both the tenons of the
// sliding leaf and its glass run inside the opaque pocket beyond the jamb.
function windowCut(p,g,x0,x1,z,width,b,t,r,lip,finish){
 const a=z-width*.5,d=z+width*.5;
 function strip(x,k){
  const l=a+k,q=d-k,u=b+k,v=t-k,j=k?r:0;
  return [[x,u,l+j],[x,u,q-j],[x,u+j,q],[x,v-j,q],
   [x,v,q-j],[x,v,l+j],[x,v-j,l],[x,u+j,l]];
 }
 const left=strip(x0,lip),right=strip(x1,lip);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  p.quad(left[i],right[i],right[j],left[j],i===0?finish:seal);
 }
 for(const [x,inner]of [[x0,left],[x1,right]]){
  const edge=strip(x,0);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   if(i%2)p.tri(edge[i],inner[i],inner[j],seal);
   else p.quad(edge[i],inner[i],inner[j],edge[j],seal);
  }
 }
 pane(g,(x0+x1)*.5,(t+b)*.5,z,width-lip,t-b-lip,'glass',Math.sign(x0)||1);
}

function leaf(p,g,s,x,z,w,half){
 const b=.894,t=1.947,windowWidth=w-.12;
 const cap=(w-windowWidth)*.5;
 for(const face of [-1,1]){
  const a=x+face*.023,edge=z-half*(w*.5-.008),tint=face===s?'#fff':'#ffe6c7';
  pane(p,a,b*.5,z,w,b,'leaf',face,tint);
  pane(p,a,(t+lintel)*.5,z,w,lintel-t,'steel',face,tint);
  for(const dir of [-1,1])pane(p,a,(b+t)*.5,z+dir*(w-cap)*.5,cap,t-b,'pillar',face,tint);
  pane(p,a+face*.002,lintel*.5,edge,.016,lintel,'paper',face,seal);
  pane(p,a+face*.003,.912,z-half*(w*.5-.045),.032,.096,'grip',face);
  pane(p,a+face*.003,2.019,z,.329,.078,half===s?'warning':'rush',face);
 }
 pane(p,x+s*.003,1.049,z+half*.11,.091,.091,'glove',s);
 windowCut(p,g,x-.023,x+.023,z,windowWidth,b,t,.036,.022,inlay);
 for(const dir of [-1,1]){
  const a=z+dir*w*.5;
  p.quad([x-.023,0,a],[x+.023,0,a],[x+.023,lintel,a],[x-.023,lintel,a],dir===half?reveal:seal);
 }
}

function doorway(bins,profile,car,index,s,d){
 const {shell:p,cabin:q,display,glass:g,doors,host,metal,glazing}=bins;
 const {train,inside,outside}=profile,t=train.doorWidth*.5;
 const selected=car===train.selectedCar&&index===train.selectedDoor&&s===1;
 const x=s*train.carWidth*.5,a=s*inside,o=s*outside;
 for(const half of [-1,1]){
  const z=d+t*half*.5;
  if(selected){
   const node=new THREE.Group(),body=railParts(stoppedUV),pane=railParts(stoppedUV);
   node.name='Car '+(car+1)+' door '+(index+1)+' '+s+' '+half;node.position.set(x,0,z);
   leaf(body,pane,s,0,0,t,half);
   body.flush(node,metal,'205 · sliding stainless leaf');
   pane.flush(node,glazing,'205 · clear leaf glass').castShadow=false;
   host.add(node);doors.push({leaf:node,base:z,half});
  }else leaf(p,g,s,x,z,t,half);
  const edge=d+half*t,j=edge+half*.035;
  for(const [left,right] of [[o,x+s*.028],[a,x-s*.028]])
   p.quad([left,0,edge],[right,0,edge],[right,lintel,edge],[left,lintel,edge],seal);
  pane(p,o+s*.004,lintel*.5,j,.063,lintel,'paper',s,'#656665');
  pane(q,a-s*.006,lintel*.5,j,.067,lintel,'paper',-s,'#f1c42d');
  pane(q,a-s*.011,1.64,j,.043,.043,'glove',-s);
 }
 // Each face has its own sign or printed route strip and a dark bottom reveal.
 p.quad([a,lintel,d-t],[a,lintel,d+t],[o,lintel,d+t],[o,lintel,d-t],seal);
 pane(p,o,2.146,d,2*t,.068,'paper',s,'#717171');
 pane(p,o,2.285,d,2*t,.21,'high',s);
 q.box(a-s*.026,2.251,d,.06,.278,2*t+.14,'#c8c6bd');
 pane(display,a-s*.058,2.306,d,.974,.134,'header',-s);
 pane(q,a-s*.058,2.176,d,1.195,.114,'route',-s);
 p.box(s*((inside+outside)*.5),-.031,d,outside-inside+.028,.066,2*t,inlay);
 for(const u of [inside+.018,inside+.052,outside-.016]){
  const l=s*u,h=s*(u+.007);
  p.quad([l,.004,d-t],[l,.004,d+t],[h,.004,d+t],[h,.004,d-t],reveal);
 }
}

function passengerBay(bins,profile,car,s,lo,hi,crew,index){
 const {shell:p,cabin:q,glass:g,display}=bins;
 const a=s*profile.inside,o=s*profile.outside;
 const span=hi-lo,mid=(lo+hi)/2,b=.869,t=1.956;
 const left=lo+(index===0?.15:.703),right=hi-(index===profile.train.doorOffsets.length?.15:.703);
 const wid=right-left,center=(left+right)/2;
 // The shallow pressed flutes break reflected light along an 80 m train.
 pane(p,o,b*.5,mid,span,b,'lower',s);
 for(const y of [.12,.232,.347]){
  const x=s*profile.train.bodyHalfWidth;
  p.quad([o,y,lo],[o,y,hi],[x,y+.012,hi],[x,y+.012,lo],'#707273');
  p.quad([x,y+.012,lo],[x,y+.012,hi],[o,y+.028,hi],[o,y+.028,lo],'#d7d7d3');
 }
 pane(p,o,(t+2.18)*.5,mid,span,2.18-t,'steel',s);
 pane(p,o,2.285,mid,span,.21,'high',s);
 pane(q,a,b*.5,mid,span,b,'paper',-s,'#a5a4a0');
 pane(q,a,(t+2.39)*.5,mid,span,2.39-t,'paper',-s,inlay);
 for(const [l,r]of [[lo,left],[right,hi]]){
  pane(p,o,(b+t)*.5,(l+r)*.5,r-l,t-b,'pillar',s);
  pane(q,a,(b+t)*.5,(l+r)*.5,r-l,t-b,'paper',-s,'#ccc9bf');
 }
 windowCut(p,g,a,o,center,wid,b,t,.028,.031,inlay);
 const sill=b-.025;
 p.box(o+s*.006,sill,center,.016,.023,wid+.034,inlay);
 const m=(a+o)*.5;
 if(crew){
  // Narrow crew door behind the driving end. The band falls behind its trim.
  const door=center-crew*.34,darkPost='#484e51';
  for(const dir of [-1,1]){
   const z=door+dir*.415;
   pane(p,o+s*.009,1.087,z,.028,2.174,'paper',s,seal);
   p.box(m,1.412,z,.084,t-b-.062,.048,darkPost);
  }
  pane(p,o+s*.011,2.16,door,.85,.024,'paper',s,seal);
  pane(p,o+s*.012,.819,door-crew*.30,.13,.038,'grip',s);
 }else{
  // Recess the two sliding sashes. Set the meeting rail slightly
  // behind the mullion instead of crossing two coplanar black strips.
  p.box(m,1.412,center,.059,t-b-.062,.039,'#65696c');
  p.box(m,1.367,center,.035,.031,wid-.062,reveal);
  for(const face of [-1,1]){
   pane(p,m+face*.032,1.412,center,.021,t-b-.062,'paper',face,inlay);
   pane(p,m+face*.021,1.374,center,wid-.062,.011,'paper',face,'#e2e4e3');
  }
 }
 if(index===1||index===3)pane(display,o+s*.005,2.061,center,.78,.165,'local',s);
 if(index===3||index===0)pane(p,o+s*.006,1.788,hi-.175,.115,.138,'car'+(car+1),s);
}

export function addCarSides(bins,profile,car,front,zLo,zHi){
 const {train}=profile;
 const doors=train.doorOffsets.map(v=>train.carCenters[car]+v);
 const edges=[zLo,...doors.flatMap(z=>[z-train.doorWidth/2,z+train.doorWidth/2]),zHi];
 for(const side of [-1,1]){
  for(const [i,d]of doors.entries())doorway(bins,profile,car,i,side,d);
  for(let i=0;i<edges.length;i+=2){
   const crew=(i===0&&front===-1)||(i===edges.length-2&&front===1)?front:0;
   passengerBay(bins,profile,car,side,edges[i],edges[i+1],crew,i/2);
   if(!crew)fitSeats(bins,profile,car,side,edges[i],edges[i+1],i/2);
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

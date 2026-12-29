import {merchantDisplay} from './keihan-merchant-display.mjs';
import {inariStreetFacade} from './inari-street-facades.mjs';
import {npcGable,npcReturn,npcRoofRise} from './npc-parking-returns.mjs';

// The five-sided clinic and the gap between the two mapped hedges fix the
// location of the recessed entrance. The two merchant photographs establish
// the cream siding, metal blinds, raised brown sign, porch lights and cycad.
const frame='#393636',stucco='#ebe8df',wood='#74503d';
const records={
 'way/305215313':{edges:[2,3,1,4,0],anchor:[-125.5,2.1],clinic:true,rear:[4,0]},
 'way/305215314':{edges:[0,5,3,1],anchor:[-95.0,1.0],timber:true,rear:[3,1]},
 'way/305215282':{edges:[8,6,9],anchor:[-107.2,-10.4],timber:true,rear:[9]},
 'way/305214940':{edges:[0,3,1],anchor:[-128.5,-15.7],rear:[1]},
 'way/305215295':{edges:[3,0],anchor:[-119.7,-6.4],rear:[0]},
 'way/795552055':{edges:[3,2],anchor:[-146.9,-23],rear:[3,2]},
 'way/795552054':{edges:[2,3],anchor:[-137.84,-23.84],rear:[2,3]}
};
function windowBay(d,x,y,w,h,z,id='blinds',n=3){
 d.block(x,y,z,w+.14,h+.14,.135,frame,'board');
 const gap=w/n;
 for(let i=0;i<n;i++){
  const u=x-w/2+(i+.5)*gap;
  d.panel(u,y,z+.071,gap-.028,h,id);
  d.block(u+gap/2,y,z+.079,.036,h+.05,.034,'#4d4a46','paper','post');
 }
 d.block(x,y-h/2-.069,z+.06,w+.23,.049,.197,'#7f7d72','paper','rail');
}

function cycad(d,x,z,y){
 const pot='#916044';
 d.block(x,y+.185,z,.51,.37,.48,pot,'tile');
 d.block(x,y+.358,z,.558,.07,.54,'#a96d50','board');
 d.block(x,y+.588,z,.125,.46,.115,'#654d2e','board','post');
 for(let i=0;i<15;i++){
  const a=2.4*i,dx=Math.cos(a),dz=Math.sin(a),size=.45+.055*(i%5),h=.49-.061*(i%6);
  const at=(t,s)=>[x+dx*size*t+dz*s,y+.76+h*t+.21*Math.sin(3.14*t),z+dz*size*t-dx*s];
  const green=i%3?'#668337':'#8a9834';
  for(let j=0;j<3;j++){
   const l=j/3,r=l+1/3;
   d.quad(at(l,-.047),at(l,.047),at(r,.036),at(r,-.036),green,'slats',.74,1.15);
  }
 }
}

function clinicEntrance(d,w,h){
 const left=-1.61,right=2.43,c=(left+right)/2,span=right-left;
 // Actual aperture under the existing upper floor. Walk ownership ends at
 // the original footprint and the glazed front doors stay shut.
 for(const [a,b]of [[-w*.5,left],[right,w*.5]]){
  d.block((a+b)/2,1.21,-.023,b-a,3.31,.20,stucco,'linen');
  d.block((a+b)/2,.22,.052,b-a,.41,.094,'#c7c2b2','tile','rail');
  windowBay(d,(a+b)/2,1.71,b-a-.95,1.37,.116);
 }
 d.panel(0,(h+2.835)/2,.077,w,h-2.835,'linen',stucco);
 for(const [x,width]of [[-4.27,3.86],[.17,2.55],[4.42,2.68]])windowBay(d,x,4.32,width,1.57,.12,x>0?'window':'blinds',2);
 d.block(0,h-.046,.134,w+.14,.124,.301,'#999e9c','paper','rail');
 d.block(w*.5-.12,h*.5,.128,.083,h-.12,.096,'#b6b8ac','paper','post');

 d.block(c,1.45,-1.29,span,2.91,.20,'#adaba4','linen');
 for(const x of [left,right])d.block(x,1.47,-.568,.141,2.92,1.334,'#8e8680','linen','post');
 d.block(c,2.835,-.551,span,.15,1.29,'#918478','linen','rail');
 for(const x of [-.38,.42,1.22]){
  d.block(x,1.425,-1.116,.797,2.20,.14,'#807968','paper','post');
  d.panel(x,1.426,-1.032,.67,1.87,'blinds','#c0bcaf');
 }
 d.block(0,1.29,-.95,.031,.39,.084,'#c4b8a0');
 d.panel(-1.19,1.66,-1.169,.659,.251,'clinic');
 d.block(right-.118,1.58,.006,.183,2.667,.19,'#956f5f','board','post');
 for(const x of [-.81,.21,1.25])d.block(x,2.712,-.405,.141,.174,.14,'#f4e0be');
 d.block(c,.234,-.124,span,.40,2.47,'#9d654a','brick');
 d.block(c,.133,1.33,span,.32,.49,'#bb7b56','brick');
 d.block(c,.039,1.995,span,.256,.87,'#b17758','tile');
 cycad(d,1.879,.436,.44);

 // The brown projecting box carries the name on its long cheeks and the
 // single tooth character on its narrow street-facing end.
 const px=left-.145;
 d.block(px,2.993,.537,.314,.405,.928,'#463335');
 d.panel(px,2.993,1.006,.289,.362,'dentist');
 for(const sign of [-1,1]){
  const x=px+sign*.161,a=sign<0?.12:.98,b=1.10-a;
  d.quad([x,2.815,a],[x,2.815,b],[x,3.172,b],[x,3.172,a],'#ffffff','clinic');
 }
}

function house(d,w,h,timber){
 const n=Math.max(2,Math.round(w/2.73)),mid=h-1.03;
 d.panel(0,h*.5,.068,w-.025,h-.09,'linen',timber?'#cab69c':'#d5d4c6');
 d.block(0,.23,.104,w,.42,.08,'#817a70','tile','rail');
 d.block(0,2.46,.129,w,.127,.24,timber?wood:'#777871','board','rail');
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5),bw=w/n;
  windowBay(d,x,1.31,bw-.44,1.63,.115,timber?'lattice':'blinds',2);
  if(h>=4)windowBay(d,x,mid,bw-.37,.984,.13,timber?'reed':'glass',2);
  d.block(x-bw/2+.091,h*.5,.114,.08,h-.09,.122,timber?wood:'#777870','board','post');
 }
 if(timber){
  const margin=w/2+.10;
  d.quad([-margin,h-.437,.55],[margin,h-.437,.55],[margin,h-.06,-.06],[-margin,h-.06,-.06],'#818282','shutter');
  d.block(0,h-.485,.488,w+.21,.129,.21,'#645342','board','rail');
  for(let x=-margin+.105;x<margin;x+=.224){
   d.quad([x-.046,h-.418,.57],[x+.046,h-.418,.57],[x+.046,h-.034,-.06],[x-.046,h-.034,-.06],'#a29f94');
  }
 }
}

// townphoto.net/kyoto/k01/k01202.jpg shows timber on the shop's south
// gable. Carry that material around the two blind service returns toward
// the guardhouse. Siding rhythm and gutter details are estimates.
export function minamiReturn(points,floor,height){
 const parts=[];
 for(const side of [6,7]){
  const [ax,,az]=points[side],[bx,,bz]=points[(side+1)%points.length];
  const dx=bx-ax,dz=bz-az,w=Math.hypot(dx,dz),span=w/2;
  const d=merchantDisplay([(ax+bx)/2,(az+bz)/2],[dz/w,-dx/w],floor);
  const n=side===6?3:8,bay=w/n;
  for(let j=0;j<n;j++){
   const u=-span+bay*(j+.5);
   d.panel(u,.99,.081,bay,3.02,'wall',j%3===1?'#827263':'#786554');
   if(side===6)d.panel(u,3.802,.082,bay,2.59,'wall','#8c7965');
   d.block(u-bay/2,2.268,.105,.094,height+.36,.092,'#574335','board','post');
   d.block(u,height-.24,.219,.093,.162,.375,wood,'board');
  }
  d.block(0,-.47,.094,w,.133,.13,'#554638','board','rail');
  d.block(0,2.511,.116,w,.151,.177,'#594739','board','rail');
  d.block(0,height-.098,.209,w+.291,.153,.451,'#47433e','board');
  d.block(0,height+.017,.404,w+.32,.103,.139,'#7a827c','shutter');
  const x=side===6?-span+.18:span-.23;
  d.block(x,1.911,.176,.079,6.353,.096,'#4e4c46','paper','post');
  d.block(x,height-.135,.27,.124,.178,.325,'#403b35');
  for(const y of [.53,2.884,4.795])d.block(x,y,.169,.129,.049,.154,'#88877d');
  parts.push(d.finish());
 }
 return parts;
}

export function approachBuilding(s,floor){
 const study=records[s.id];if(!study)return inariStreetFacade(s,floor);
 const {points,height}=s,edge=study.edges[0],a=points[edge],b=points[(edge+1)%points.length];
 if(!a||!b||Math.hypot((a[0]+b[0])/2-study.anchor[0],(a[2]+b[2])/2-study.anchor[1])>.16)return null;
 if(study.clinic&&(Math.abs(height-6)>.01||Math.abs(b[0]-a[0]-14)>.23))return null;
 const parts=[],eaveHeight=s.id==='way/795552055'&&height===8.6?height-npcRoofRise:undefined;
 for(const i of study.edges){
  const p=points[i],q=points[(i+1)%points.length];
  if(!p||!q)continue;
  const cx=(p[0]+q[0])/2,cz=(p[2]+q[2])/2,dx=q[0]-p[0],dz=q[2]-p[2],w=Math.hypot(dx,dz);
  if(w<1.4)continue;
  const scale=((cx-s.center[0])*dz-(cz-s.center[1])*dx>0?1:-1)/w;
  const d=merchantDisplay([cx,cz],[dz*scale,-dx*scale],floor);
  if(study.rear.includes(i)){
   if(eaveHeight&&i===3)npcGable(d,w,height,eaveHeight);
   npcReturn(d,s.id,i,w,eaveHeight??height);
  }
  else if(study.clinic&&i===edge)clinicEntrance(d,w,height);
  else if(study.clinic){
   d.panel(0,height/2,.073,w,height-.08,'linen',stucco);
   windowBay(d,0,4.31,w*.46,1.45,.13);
   d.block(-w/2+.11,2.86,.112,.098,5.66,.10,'#aaa99d','paper','post');
  }else house(d,w,height,study.timber);
  parts.push(d.finish());
 }
 return {parts,eaveHeight,openEdge:study.clinic?edge:null,
  evidence:{id:s.id,edges:study.edges,reference:study.clinic?'https://www.nozoeshikaiin.net/':'iqK2tg-TxbY 00:27–00:42 and pzqrZKD0eR8 13:14, 14:52–15:06',
   inferred:'Visible materials and approximate window rhythm. Opening sizes, door setback and roof trim inferred. No new public entrance.'}};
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

import {stairFace,foot} from './inari-platform-bridges.mjs';

const red='#cd3827',dark='#393a39',iron='#a4a293',black='#282a2b';
const notch=-21.12,join=foot-.91;
function span(section,side,v,cut){
 const {edge,back}=section(v);
 const near=edge+.196*side;
 const far=cut?stairFace(side,v)-side*.045:side<0?Math.max(-10.59,back-.036):back+.015;
 const x=t=>near+t*(far-near);
 return {v,near,far,x,at:(t,h)=>[x(t),h,v]};
}

function column(p,x,v,side,caution,head){
 p.beam([x,1.106,v],[x,head,v],.104,red,8);
 for(const [a,b,r,c]of [[1.107,1.246,.108,black],[1.27,1.343,.116,red],[3.85,3.942,.114,'#b63222']]){
  p.beam([x,a,v],[x,b,v],r,c,8);
 }
 if(caution){
  p.panel(x-side*.098,2.665,v,.092,.435,'stop','#fff',-side*Math.PI/2);
  p.panel(x,2.565,v+.098,.091,.445,'post','#fff');
  p.panel(x,2.565,v-.098,.091,.445,'post','#fff',Math.PI);
 }else{
  for(const s of [-1,1])p.panel(x,2.828,v+.099*s,.092,.094,'stripes','#fff',s>0?0:Math.PI);
 }
}

// Two downward-facing fluorescent strips per fitting share the existing
// station light batch and its day/night switch.
function tubes(p,lamps,x,v){
 p.box(x,4.017,v,.212,.092,2.258,'#888779');
 for(const s of [-1,1]){
  p.beam([x,4.053,v+.836*s],[x,4.255,v+.836*s],.034,dark);
  const a=x+s*.046-.026,b=a+.052,h=3.966,m=v-1.074,n=v+1.074;
  lamps.push(a,h,m,b,h,m,b,h,n,a,h,m,b,h,n,a,h,n);
 }
}

function portal(p,row,next,side,cut,index){
 const {v}=row;
 const t=cut?.84:[4,5,7].includes(index)?.888:.665;
 const x=row.x(t);
 const center=row.x(.48);
 column(p,x,v,side,index%3!==1,4.225+.422*(t-.5));
 p.beam([x,3.644,v],[center-side*.382,4.211,v],.074,red);
 p.beam([x,3.835,v],[row.far,4.363,v],.058,red);
 // End the knee on the centre beam, including the last short bay
 // where the roof narrows alongside the stair enclosure.
 const r=Math.min(.85,.646/(next.v-v));
 const joint=[row.x(.5)+r*(next.x(.5)-row.x(.5)),4.215,v+r*(next.v-v)];
 p.beam([x,3.962,v],joint,.052,'#af3026');
 for(const s of [0,1]){
  p.beam(row.at(.5,4.225),row.at(s,4.436),.113,red);
  p.beam(row.at(.5,4.322),row.at(s,4.531),.051,iron);
 }
}

function roof(p,a,b){
 const beam=(t,h,r,c)=>p.beam(a.at(t,h),b.at(t,h),r,c);
 // Shallow inverted fold, exposed cross struts and longitudinal gussets.
 for(const t of [0,1]){
  p.quad(a.at(t,4.595),b.at(t,4.595),b.at(.5,4.381),a.at(.5,4.381),'#b9b5a9','rib');
  p.quad(a.at(t,4.445),b.at(t,4.445),b.at(t,4.598),a.at(t,4.598),iron,'rib');
  beam(t,4.45,.047,'#d5d1c1');
  beam(.107+.786*t,4.487,.046,'#8d8b81');
 }
 beam(.5,4.279,.101,red);beam(.5,4.183,.047,'#a53027');
 beam(.345,4.254,.026,'#46443c');
 p.beam(a.at(.144,4.331),b.at(.856,4.331),.016,'#969382');
 p.beam(a.at(.856,4.331),b.at(.144,4.331),.016,'#969382');
}

function hang(p,row,x,z,y,w,h,front,back,yaw=0){
 const u=Math.sin(yaw),v=Math.cos(yaw);
 if(!yaw){
  p.beam([x-w*.423,4.318,z],[x+w*.423,4.318,z],.038,iron);
  for(const s of [-1,1]){
   const l=x+s*w*.361,t=(l-row.near)/(row.far-row.near);
   const roof=4.381+.428*Math.abs(t-.5);
   p.beam([l,4.318,z],[l,roof+.008,z],.029,iron);
  }
 }
 p.box(x,y,z,w+.065,h+.07,.116,dark,yaw);
 for(const s of [-1,1]){
  const l=x+s*.349*w*v,d=z-s*.349*w*u;
  p.beam([l,y+h/2,d],[l,front==='exit'?4.236:4.34,d],.022,dark);
  const print=s>0?front:back;
  if(print)p.backlit(x+s*.064*u,y,z+s*.064*v,w,h,print,'#ffffff',s>0?yaw:yaw+Math.PI);
 }
}

function label(p,section,side,v,suspended){
 const x=section(v).back-side*(suspended?.29:.187);
 const yaw=-side*Math.PI/2,y=suspended?3.431:2.734;
 p.box(x,y,v,1.884,.645,.123,'#615e57',yaw);
 const panel=suspended?p.backlit:p.panel;
 panel(x-side*.069,y,v,1.82,.591,side>0?'naraName':'kyotoName','#fff',yaw);
 for(const s of [-1,1]){
  const z=v+s*.704;
  p.beam([x,y+(suspended?.32:-.32),z],[x,suspended?4.573:1.106,z],suspended?.024:.054,'#444440');
 }
}

function seats(p,x,z,side){
 // Joined moulded backs and tilted seats. The narrow slotted gaps stay
 // open so the continuous rack and two feet show through from the train.
 const at=(u,h,v)=>[x+u*side,h,z+v];
 for(const end of [-1,1]){
  p.beam(at(0,1.1,.635*end),at(0,1.516,.635*end),.055,dark);
  p.beam(at(-.193,1.146,.635*end),at(.182,1.146,.635*end),.039,dark);
 }
 p.beam(at(0,1.45,-.824),at(0,1.45,.824),.06,black);
 for(const d of [-.567,0,.567]){
  const a=d-.26,b=d+.26;
  const line=(u,h,x,y,c)=>p.quad(at(u,h,a),at(u,h,b),at(x,y,b),at(x,y,a),c);
  line(-.264,1.51,-.238,1.563,'#293039');
  line(-.238,1.563,.174,1.527,'#49515a');
  line(.174,1.527,.195,1.64,'#383f47');
  line(.195,1.64,.235,1.952,'#515b65');
  line(.235,1.952,.205,1.984,'#83888a');
  for(const k of [a,b])p.beam(at(.168,1.467,k),at(.251,1.952,k),.025,'#676b6b');
 }
 for(const d of [-.849,.849]){
  p.beam(at(-.17,1.455,d),at(-.17,1.696,d),.025,dark);
  p.beam(at(-.17,1.696,d),at(.186,1.68,d),.031,dark);
 }
}

function refreshmentBay(p,section,side){
 // The photographed white drink units and the three sorting bins are
 // shallow scenic inserts against the existing, closed edge of the slab.
 const v=side>0?22.536:-3.24,x=section(v).back;
 const yaw=-side*Math.PI/2+Math.atan(section(v+.5).back-section(v-.5).back);
 const u=Math.sin(yaw),z=Math.cos(yaw);
 const block=(t,h,d,w,height,depth,tint)=>p.box(x+u*d+z*t,h,v+z*d-u*t,w,height,depth,tint,yaw);
 const face=(t,h,d,w,height,tile)=>p.backlit(x+u*d+z*t,h,v+z*d-u*t,w,height,tile,'#fff',yaw);
 block(0,2.054,.203,1.194,1.802,.294,'#dedede');
 block(0,1.155,.219,1.124,.11,.259,'#303739');
 block(-.092,2.381,.353,.906,1.036,.026,'#686e70');
 const drinks=['water','tea','coffee','citrus'];
 for(let i=0;i<3;i++){
  const y=2.718-i*.327;
  for(let j=0;j<9;j++)face(-.488+.099*j,y,.371,.0995,.282,drinks[(i+j+Math.floor(j/3))%4]);
  block(-.092,y-.152,.377,.934,.026,.031,'#959e9e');
  block(-.092,y+.154,.377,.926,.023,.032,i===0?'#c64b2d':'#3e7fbd');
 }
 block(-.091,1.458,.365,.757,.183,.026,'#263038');
 block(-.091,1.509,.38,.722,.054,.032,'#80878b');
 for(const t of [-.56,.375])block(t,2.386,.376,.032,1.097,.037,'#cdccc5');
 face(-.426,1.728,.355,.176,.207,'notice');
 block(.251,1.707,.367,.357,.167,.026,'#373e40');
 block(.154,1.707,.387,.092,.107,.013,'#376f80');
 block(.313,1.733,.385,.152,.018,.012,'#99c58b');
 block(.48,2.238,.36,.11,.267,.015,'#767f80');
 block(.49,2.28,.373,.024,.059,.019,'#2c343c');
 block(.49,2.167,.377,.062,.034,.024,'#d46938');
 for(let i=0;i<3;i++){
  const z=(side>0?1.422:-.672)+.493*i;
  const x=section(z).back;
  const color=['#9c463b','#426e93','#369275'][i];
  p.box(x-side*.204,1.641,z,.335,1.072,.482,'#a0a3a4');
  p.box(x-side*.213,2.181,z,.365,.094,.48,'#c7c8c4');
  p.box(x-side*.396,2.059,z,.031,.089,.266,'#292c2c');
  p.panel(x-side*.386,1.603,z,.335,.515,'glass','#899392',yaw);
  p.panel(x-side*.395,1.733,z,.199,.071,'paper',color,yaw);
 }
}

function gateRoof(p){
 // Same slope in plan as the six-step cut through P2. Only the shelter
 // and suspended direction board are part of the platform mesh.
 const a=[4.759,4.532,4.021],b=[10.661,3.933,5.697];
 const c=[9.75,3.933,8.925],d=[3.843,4.532,7.248];
 p.quad(a,b,c,d,'#aaa99f','rib');
 p.beam(a,b,.09,red);p.beam(c,d,.09,red);p.beam(a,d,.08,red);
 p.beam([7.118,4.201,4.694],[6.202,4.201,7.922],.059,red);
 p.beam([9.725,3.945,5.431],[8.813,3.945,8.662],.059,red);
 const x=6.66,z=6.379,y=3.431,yaw=Math.PI/2-.276;
 hang(p,null,x,z,y,2.635,.412,'exit',null,yaw-Math.PI);
 // Looking from the ticket gates, P2 is straight ahead and the stair for
 // Kyoto lies to the right. The source board carries both coloured strips.
 const face=(t,h,w,d,print,col,depth=.073)=>p.backlit(
  x+depth*Math.sin(yaw)+t*Math.cos(yaw),h,z+depth*Math.cos(yaw)-t*Math.sin(yaw),w,d,print,col,yaw
 );
 for(const s of [-1,1]){
  face(s*.65,y+.017,1.292,.373,'paper','#fff',.064);
  face(s*.586,y+.017,1.142,.267,s<0?'nara':'kyoto');
  if(s>0)face(1.223,y+.017,.132,.159,'stair');
  face(s*.65,y-.191,1.292,.032,'paper',s<0?'#4ca460':'#348bb7');
 }
}

export function platformShelters(p,{section,side},lamps){
 const east=side===1;
 const posts=[-24.42,-18.69,-12.782,-8.153,-1.84,3.587,9.034,15.62,20.26,26.46];
 const start=-25.97,end=east?29.48:27.913;
 const nodes=[start,...posts,notch,join,end].sort((a,b)=>a-b);
 for(let i=1;i<nodes.length;i++){
  const a=nodes[i-1],b=nodes[i],v=(a+b)/2;
  const cut=v>notch&&v<join;
  const row=span(section,side,a,cut),next=span(section,side,b,cut);
  const index=posts.indexOf(a);
  if(index!==-1)portal(p,row,next,side,cut,index);
  roof(p,row,next);
 }
 for(let i=0;i<posts.length-1;i++){
  const v=(posts[i]+posts[i+1])/2;
  const row=span(section,side,v,v>notch&&v<join);
  tubes(p,lamps,row.x(.5),v);
 }
 const line=east?'nara':'kyoto',number=east?'two':'one';
 const signAt=(x,v,...rest)=>hang(p,span(section,side,v,v>notch&&v<join),x,v,...rest);
 for(const v of [-22.924,17.398]){
  const x=span(section,side,v,false).x(.48);
  signAt(x,v,3.516,2.274,.448,line,line);
 }
 for(const v of [-16.112,12.31,24.24]){
  const x=section(v).edge+side*.645;
  signAt(x,v,3.755,.304,.411,number,number);
 }
 for(const v of [-35.227,39.197,59.18])label(p,section,side,v,false);
 const sign=east?13.182:11.143;
 label(p,section,side,sign,true);
 for(const v of [sign,east?18.062:14.131])seats(p,section(v).back-side*.416,v,side);
 refreshmentBay(p,section,side);
 const stair=stairFace(side,-7.362)+side*(east?.615:.955);
 signAt(stair,-7.362,3.711,east?1.585:1.287,.357,east?'kyoto':'upExit',null);
 if(east){
  p.box(stair-.907,3.711,-7.362,.225,.427,.115,dark);
  p.backlit(stair-.904,3.711,-7.298,.196,.357,'arrow');
  gateRoof(p);
 }
 signAt(east?3.312:-8.128,-.516,3.569,1.827,.409,line,'lift');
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

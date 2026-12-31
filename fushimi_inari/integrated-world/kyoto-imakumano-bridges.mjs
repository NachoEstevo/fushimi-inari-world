import {avenueRoad,westDeck,northEdge,southEdge,railLevel} from './kyoto-imakumano-cut.mjs';

const concrete='#a6a59e',stone='#cbc3b5',dark='#414648',steel='#717c78';
const [[a,b],[c,d]]=avenueRoad;
const roadX=z=>a+(c-a)*(z-b)/(d-b);

function surface(p,ground){
 const at=(s,z,h=.121)=>{
  const x=roadX(z)+s;
  return [x,ground(x,z)+h,z];
 };
 function stripe(l,r,start,end,h,tone,print,step=2.35){
  const n=Math.ceil((end-start)/step);
  for(let i=0;i<n;i++){
   const z=start+(end-start)*i/n,w=start+(end-start)*(i+1)/n;
   p.quad(at(l,z,h),at(l,w,h),at(r,w,h),at(r,z,h),tone,print,.974,1);
  }
 }
 const l=-2089.4,r=-2059.8;
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)stripe(s*2*i,s*2*(i+1),l,r,.083,'#747e85','grit');
  for(const x of [.06,6.29])stripe(s*x,s*(x+.12),l,r,.093,'#f9f6ed');
  for(let z=l;z<r-1;z+=5.9)stripe(s*3.16,s*3.28,z,Math.min(z+2.59,r),.1,'#fdfaf2');
  stripe(8*s,11.12*s,l,r,.116,'#c7c4bc','grit',1.51);
  stripe(9.48*s,9.81*s,l,r,.124,'#f1d995','tactile',.49);
  stripe(8.01*s,8.28*s,l,r,.123,'#928e82');
  for(let j=0;j<14;j++){
   const z=l+(r-l)*j/14,v=l+(r-l)*(j+1)/14;
   for(const k of [8.02,11.119]){
    const low=k===8.02?.072:-1.18;
    p.quad(at(k*s,z,low),at(k*s,v,low),at(k*s,v,.114),at(k*s,z,.114),concrete);
   }
   p.quad(at(8*s,z,-1.14),at(11.14*s,z,-1.14),at(11.14*s,v,-1.14),at(8*s,v,-1.14),steel);
   for(const h of [0,1])p.beam(at(8.23*s,z,.24+h*.42),at(8.23*s,v,.24+h*.42),.041,'#5a5550');
   p.beam(at(8.23*s,z,.09),at(8.23*s,z,.78),.056,dark);
   stripe(s*8.23,s*11.07,z,z+.043,.121,'#85817c');
  }
 }
 return at;
}

// The city chose a curved inuyarai motif with warm light below and a
// clear upper screen. Model the slender perimeter frames, leaving the
// views of the trains open without a second transparent render pass.
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000149/149842/hashishirube23.pdf#page=2
export function imakumanoBridge(p,ground,full){
 const at=surface(p,ground);
 for(const s of [-1,1]){
  const start=-2087.32-s*1.66,end=-2061.86-s*.99;
  const post=(z,h,offset=10.99)=>at(s*offset,z,h+.119);
  const n=12;
  for(let i=0;i<n;i++){
   const z=start+(end-start)*i/n,v=start+(end-start)*(i+1)/n;
   p.beam(post(z,0),post(z,2.09),.059,'#514a42',5);
   for(const h of [.22,1.05,2.09])p.beam(post(z,h),post(v,h),.044,'#615749');
   p.quad(post(z,0),post(v,0),post(v,.19),post(z,.19),'#766756');
   const panel=(y,dx)=>[post(z,y,dx),post(v,y,dx)];
   p.quad(...panel(.19,10.919),post(v,.29,10.937),post(z,.29,10.937),'#ffcf7c','lamp');
   if(!full)continue;
   for(let j=0;j<10;j++){
    const a=z+.095+(v-z-.19)*j/10,b=a+.05;
    for(const [l,h,x,u] of [[.12,.57,10.76,10.804],[.57,1.04,10.804,10.973]]){
     p.quad(post(a,l,x),post(b,l,x),post(b,h,u),post(a,h,u),j%2?'#534435':'#6d5d4c');
    }
   }
  }
  for(const z of [start,end]){
   const [x,y]=post(z,.58);
   p.box(x,y,z,.49,1.26,.62,'#877664');
   p.box(x,y+.66,z,.59,.11,.68,'#484239');
   p.box(x-s*.251,y+.16,z,.024,.44,.46,'#393936');
  }
 }
}

export function footbridge(p,ground,full){
 for(let i=1;i<westDeck.length;i++){
  const [x,z]=westDeck[i-1],[u,v]=westDeck[i];
  const d=Math.hypot(u-x,v-z),central=i===2,n=Math.ceil(d/1.92);
  function at(t,s,h){
   const a=x+(u-x)*t+s*(v-z)/d,b=z+(v-z)*t-s*(u-x)/d;
   return [a,ground(a,b)+h,b];
  }
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n,y=central?.103:.098;
   p.quad(at(a,-1.29,y),at(b,-1.29,y),at(b,1.29,y),at(a,1.29,y),stone,'grit');
   if(!central)continue;
   for(const s of [-1,1]){
    const atSide=(t,h)=>at(t,s*1.18,h);
    p.quad(at(a,1.285*s,-.49),at(b,1.285*s,-.49),at(b,1.285*s,.102),at(a,1.285*s,.102),steel);
    p.quad(atSide(a,.106),atSide(b,.106),atSide(b,.249),atSide(a,.249),dark);
    if(s>0&&(j===0||j===n-1))continue;
    for(const h of [.26,1.18,2.17])p.beam(atSide(a,h),atSide(b,h),.049,'#55736c');
    for(const h of [a,b])p.beam(atSide(h,.16),atSide(h,2.19),.056,steel);
    if(full)for(let k=1;k<8;k++){
     const t=a+(b-a)*k/8;
     p.beam(atSide(t,.27),atSide(t,1.18),.026,'#4e6463',3);
     p.beam(atSide(t,1.21),atSide(t,2.14),.0095,'#7a867b',3);
    }
   }
  }
  if(central)for(const t of [0,1]){
   const [a,y,b]=at(t,0,.112);
   p.box(a,y-.34,b,2.63,.635,2.63,concrete);
   const rim=t===0?-.061:1.061;
   for(const s of [.27,1.17])p.beam(at(rim,-1.18,s),at(rim,1.18,s),.058,steel);
  }
 }
}

// Use the same rail levels as the north and central buffers. The southern
// pair make the shallower curve. Three open trusses frame the view west.
const centres=x=>{
 const low=northEdge(x)+2.33,high=southEdge(x)-2.33;
 return [low,low+4.08+(x>95?.48:0),high-4.12,high];
};
export function cutting(p,ground,full){
 const xs=full?[-63,-27,12,62,98,155,191,222]:[-27,12,62,98,155,191];
 let last;
 for(const x of xs){
  const z0=northEdge(x)+.64,z1=southEdge(x)-.67,y=railLevel(x)+5.91;
  for(const z of [z0,z1])p.box(x,y-2.61,z,.154,5.89,.21,steel);
  for(const h of [0,.42])p.box(x,y+h,(z0+z1)*.5,.118,.093,z1-z0+.09,dark);
  if(full)for(let j=0;j<14;j++){
   const end=k=>[x,y+.42*(k%2),z0+(z1-z0)*k/14];
   p.beam(end(j),end(j+1),.042,steel,3);
  }
  const tips=centres(x).map(z=>[x,y-.62,z]);
  for(let i=0;i<4;i++){
   const [,h,z]=tips[i];
   p.box(x,h+.327,z,.075,.76,.084,dark);
   if(!last)continue;
   const prev=last[i];
   for(const delta of [0,.32]){
    const at=(pt,k)=>[pt[0],pt[1]+delta+k,pt[2]];
    p.quad(at(prev,0),at(tips[i],0),at(tips[i],.028),at(prev,.028),'#322f2e');
   }
  }
  last=tips;
 }
 for(const s of [-1,1])for(let x=-60;x<224;x+=4){
  const edge=s===1?southEdge:northEdge;
  const z=edge(x),y=ground(x,z),h=y-railLevel(x);
  const end=edge(x+4);
  const bottom=(x,z)=>[x,railLevel(x)+.12,z-s*.42],top=(x,z)=>[x,ground(x,z)-.135,z-s*.36];
  p.quad(bottom(x,z),bottom(x+4,end),top(x+4,end),top(x,z),x%12?'#8d8c82':'#86847d','masonry',.45,.93);
  if(full)p.box(x,y-h/2,z-s*.413,.24,h,.21,steel);
  if(x>33&&x<48||x>114&&x<148)continue;
  p.beam([x,y+.95,z],[x+4,ground(x+4,end)+.95,end],.054,dark);
  p.box(x,y+.45,z,.087,1.06,.088,steel);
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

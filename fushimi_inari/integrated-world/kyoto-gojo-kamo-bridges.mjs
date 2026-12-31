import {roadHeight} from './kyoto-gojo-kamo-crossings.mjs';
import {waterY} from './kyoto-gojo-kamo-profile.mjs';

const concrete='#bbb6a8',slate='#5e6663',metal='#354447',black='#293638';
const amber='#efbf69',gold='#d8ad64',cream='#e0dacc';
const schemes=[
 ['#b9a382','#76604b','#45564d'],['#ad9583','#805541','#785548'],
 ['#ccc5b8','#576c66','#4b635a'],['#c4b9a3','#4c5347','#556358']
];
function deck(p,b,at){
 const {d,lo,hi,road,index}=b;
 const [stone,rail,girder]=schemes[index];
 const pavement=index===3?'#d3c5ac':'#bfb9ac';
 const n=Math.ceil(d/3.4),west=index===1?lo+.144:-road;
 const span=(u,v,a,h,c,y,color,tile='paper',base=.97,top=1)=>{
  p.quad(at(u,a,h),at(v,a,h),at(v,c,y),at(u,c,y),color,tile,base,top);
 };
 for(let i=0;i<n;i++){
  const u=d*i/n,v=d*(i+1)/n;
  const strip=(a,h,c,y,color,tile,base,top)=>span(u,v,a,h,c,y,color,tile,base,top);
  const base=roadHeight(b,1)-.013;
  for(let a=west;a<road-.01;a+=5.58)strip(a,base,Math.min(a+5.58,road),base,'#777976','grit');
  strip(lo,-.49,hi,-.49,'#575e5b');
  for(const t of [lo+.68,(lo+hi)/2,hi-.68]){
   strip(t,-.49,t,-.958,girder);
   strip(t-.185,-.958,t+.185,-.958,slate);
  }
  for(const s of [-1,1]){
   const edge=s<0?lo:hi,kerb=s<0?west:road;
   if(s>0||index!==1){
    if(b.id===27794399){
    for(let j=0;j<2;j++)strip(kerb+(edge-kerb)*j*.5,-.009,kerb+(edge-kerb)*(j+1)*.5,-.009,'#fafafa','ichimatsu');
   }else strip(kerb,-.009,edge,-.009,i%3?pavement:'#c4baa8','grit');
    strip(kerb,-.015,kerb,-.082,concrete);
    strip(kerb,.016,kerb+s*.195,.016,stone);
    if(index===0||index===3){
     strip(kerb+s*.843,.002,kerb+s*1.141,.002,'#ddac56','tactile');
     strip(kerb+s*.292,.005,kerb+s*.382,.005,'#978879');
    }
   }
   strip(kerb-s*.205,base+.008,kerb-s*.31,base+.008,cream);
   strip(edge,-.504,edge,.124,stone,'paper',.63,1);
   strip(edge,.124,edge-s*.358,.124,concrete);
   strip(edge-s*.358,.124,edge-s*.358,-.01,slate);
   strip(edge+s*.028,-.315,edge+s*.028,-.215,rail);
   strip(edge+s*.044,-.393,edge+s*.044,-.321,slate);
  }
  if(index!==1){
   strip(-.047,base+.01,.047,base+.01,index===3?amber:cream);
   if(index===0){
    strip(-.8,.034,.8,.034,concrete);
    for(const s of [-1,1])strip(s*.8,base,s*.8,.034,slate);
   }
  }
 }
 const lanes=[4,1,1,2][index];
 for(const s of [-1,1])for(let j=1;j<lanes;j++){
  const t=s*(j*road/lanes+(index===0?.382:0));
  for(let u=.7;u<d-1;u+=5.83)span(u,Math.min(u+2.56,d-.8),t-.065,-.065,t+.065,-.065,cream);
 }
 for(const u of [.361,d-.394])span(u,u+.146,lo+.405,.012,hi-.405,.012,'#69695e','vent');
}

function curb(p,b,at,s){
 const {index,d}=b,[stone,rail]=schemes[index];
 const t=s<0?b.lo+.157:b.hi-.157;
 const n=Math.round(d/(index===3?3.264:2.726));
 const band=(u,v,a,h,w,c)=>p.quad(at(u,a,h),at(v,a,h),at(v,a,h+w),at(u,a,h+w),c);
 const giboshi=(u,h)=>{
  let from=at(u,t,h);
  for(const [y,r] of [[.12,.174],[.19,.111],[.28,.159],[.361,.099],[.429,.041]]){
   const q=at(u,t,h+y);
   p.beam(from,q,r,'#46574d',6);from=q;
  }
 };
 for(let i=0;i<=n;i++){
  const u=d*i/n,end=i===0||i===n;
  const major=end||index===0&&i%4===0||index===3&&i%3===0;
  const post=(h,y,r,c)=>p.beam(at(u,t,h),at(u,t,y),r,c,4);
  post(.088,1.211,major?(index===2?.15:.231):.093,major?stone:rail);
  if(major){
   post(.147,.368,index===2?.167:.275,slate);post(1.15,1.264,index===2?.166:.274,stone);
   if(index===0)giboshi(u,1.246);
  }
  if(!i)continue;
  const v=d*(i-1)/n;
  p.beam(at(u,t,1.118),at(v,t,1.118),.078,rail,4);
  band(v,u,t,.239,.093,rail);band(v,u,t,.909,.068,rail);
  if(index===0||index===3)band(v,u,t,.733,.037,rail);
  for(let j=1;j<=9;j++){
   const m=u+(v-u)*j/10;
   band(m-.021,m+.021,t,.298,.64,j%3?rail:slate);
  }
  if(index===3){
   const mid=(v+u)*.5;
   for(const dir of [-1,1]){
    const x=mid+dir*.321;
    p.beam(at(mid,t,.303),at(x,t,.586),.035,rail,3);
    p.beam(at(mid,t,.916),at(x,t,.586),.035,rail,3);
   }
  }
 }
 const lamps=index===1?2:index===2?3:4;
 for(let i=0;i<lamps;i++){
  const u=.61+(d-1.22)*i/(lamps-1),k=t-s*(index===2?.015:.111);
  const pole=(a,c,r,ink,n=6)=>p.beam(at(u,k,a),at(u,k,c),r,ink,n,true);
  pole(.072,.64,index===2?.129:.207,slate);pole(.531,3.871,.087,metal);
  pole(3.466,3.837,.146,rail);pole(3.812,3.914,.203,gold);
  if(index===3||index===0){
   pole(3.91,4.023,.315,metal,4);pole(4.023,4.69,.284,cream,4);
   pole(4.699,4.821,.358,rail,4);
   pole(4.821,5.069,.085,black,5);
   for(const f of [-1,1]){
    const q=k+f*.209;
    p.quad(at(u-.185,q,4.052),at(u+.185,q,4.052),
     at(u+.185,q,4.661),at(u-.185,q,4.661),'#ffe8ad','lamp');
   }
  }else{
   p.beam(at(u,k,3.779),at(u,k-.791*s,4.257),.065,rail);
   p.beam(at(u,k-.626*s,4.229),at(u,k-1.328*s,4.303),.138,cream,5,true);
  }
 }
}

function piers(p,b,at){
 const {index,lo,hi}=b;
 // The spans narrow on the dry embankments. Keep the piers in the
 // river where the east-bank path bends away from the water.
 const slots=b.slots??[[.333,.665],[.306,.532,.754],[.335,.675],[.333,.67]][index];
 for(const t of slots){
  const u=b.d*t,[x,y,z]=at(u,0,0),foot=(b.water??waterY)(z)-y-.86;
  const col=(a,h,w,c)=>{
   const q=(side,j,l)=>at(u+side*w,j,l);
   for(const s of [-1,1]){
    p.quad(q(s,lo+.29,a),q(s,hi-.29,a),q(s,hi-.29,h),q(s,lo+.29,h),c,'masonry',.68,1);
    const d=s<0?lo+.289:hi-.289;
    p.quad(q(-1,d,a),q(1,d,a),q(1,d,h),q(-1,d,h),c,'grit');
   }
  };
  col(foot,-1.189,.684,'#958e7f');col(-1.189,-.916,.937,'#c3b8a7');
  col(foot,foot+1.067,.846,'#6c7062');
  for(const t of [lo+.65,hi-.65])p.beam(at(u,t,-.963),at(u,t,-.48),1.048,slate,4,true);
 }
}
export function riverBridge(p,b,ground,rail=curb){
 const at=(s,t,h)=>{
  const [x,z]=b.pt(s,t);
  return [x,b.height(x,z,s,ground)+h,z];
 };
 deck(p,b,at);piers(p,b,at);
 for(const side of [-1,1])rail(p,b,at,side);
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

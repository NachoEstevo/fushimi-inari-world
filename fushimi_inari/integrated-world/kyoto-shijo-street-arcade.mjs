import {footway} from './kyoto-shijo-street-plan.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';

const patina='#35584c',shadow='#2f443c',seam='#627267',gold='#b59665',brass='#a3834e';
const red='#c43224',milk='#ffe9bc',ink='#272423';

// One continuous awning on each block. Posts and welcome signs stay
// clear of curb cuts, alley mouths and the six signalised crossings.
const spans=[
 [1,-9.12,31.45],[1,42.57,80],[1,80,115.52],[1,115.52,151],[1,151,182.52],[1,182.52,205.23],
 [1,251.22,296.86],[1,307.68,324],[1,324,348.85],[1,348.85,377.89],[1,382.91,389.11],
 [-1,-40.57,-15.04],[-1,2.11,31.91],[-1,44.51,80],[-1,80,115.52],[-1,115.52,154.67],
 [-1,159.28,183],[-1,183,209.75],[-1,234,262],[-1,262,297],[-1,297,324],
 [-1,324,360.12],[-1,360.12,390.24]
];
const clear=[-35.3,25.67,48.55,155.94,205.34,234.02,303.46,380.99,390.38];
const joins=new Set(spans.map(([s,l])=>s*l));
const wall=(x,s)=>footway(x,s)+s*(s>0&&x>303?3.966:3.015);
const curb=(x,s)=>footway(x,s)-s*2.14;
export function shijoRows(east,ground,cover,block){
 const rows=[];
 for(const [s,l,r]of spans){
  if((l>=324)!==east)continue;
  const n=Math.max(1,Math.round((r-l)/6.97)),dx=(r-l)/n;
  const posts=[],xs=[];
  for(let j=0;j<=n;j++){
   const x=l+j*dx;
   xs.push(x);
   if(j===n&&joins.has(s*r))continue;
   const a=j===0&&!spans.some(([d,,q])=>s===d&&q===l)?x+.42:j===n?x-.41:x;
   const z=footway(a,s)-s*1.722;
   if(clear.some(k=>Math.abs(a-k)<2.39))continue;
   posts.push({x:a,z,index:j});
   block(a,z,.19,.21);
  }
  const pts=[...xs.map(x=>[x,curb(x,s)]),...xs.slice().reverse().map(x=>[x,wall(x,s)])];
  const points=pts.map(([x,z])=>[x,ground(x,z),z]),ys=points.map(p=>p[1]);
  cover.push({id:'gion-'+s+'-'+l,floor:Math.min(...ys)-.186,roofY:Math.max(...ys)+3.91,points});
  rows.push({s,l,r,xs,posts});
 }
 return rows;
}

function streetLamp(f,x,z,redLantern,full){
 const {pt,p}=f;
 const tone=redLantern?red:milk;
 const point=(i,h,r)=>pt(x+r*Math.sin(i*Math.PI/3),h,z+r*Math.cos(i*Math.PI/3));
 for(let i=0;i<6;i++){
  const a=point(i,2.615,.153),b=point(i+1,2.615,.153),c=point(i+1,2.939,.153),d=point(i,2.939,.153);
  p.quad(a,b,c,d,tone,'lamp',.92,1.11);
  if(full){
   p.quad(point(i,2.542,.091),point(i+1,2.542,.091),b,a,tone,'lamp',.59,.89);
   p.quad(d,c,point(i+1,3.009,.091),point(i,3.009,.091),tone,'lamp',1,.69);
  }
 }
 const width=full?.186:.245;
 if(full)p.quad(pt(x-.089,2.54,z-.077),pt(x+.089,2.54,z-.077),pt(x+.089,2.54,z+.077),pt(x-.089,2.54,z+.077),ink);
 for(const yaw of [Math.PI/2,0]){
  p.panel(...pt(x,3.074,z),.026,.207,'paper',ink,yaw);
  p.panel(...pt(x,full?2.546:2.609,z),width,.068,'paper',ink,yaw);
 }
 if(!full)return;
 for(const sign of [1,-1]){
  const a=pt(x+sign*.135,2.778,z);
  p.panel(...a,.146,.146,redLantern?'badge':'crest','#fff',sign*Math.PI/2);
  p.panel(...pt(x+sign*.135,2.923,z),.139,.012,'paper',redLantern?'#792a1d':'#8d6642',Math.PI/2);
  p.panel(...pt(x+sign*.135,2.624,z),.139,.012,'paper',redLantern?'#792a1d':'#8d6642',Math.PI/2);
 }
}

function post(f,full,j,side){
 const {box,face,pt,p}=f;
 box(0,1.641,0,.155,3.368,.178,patina);
 if(full){
  box(0,.283,0,.209,.416,.216,shadow);
  face(0,.534,.106,.219,.043,brass);
  box(0,2.156,0,.176,.059,.199,gold);
  box(0,3.173,.374,.133,.132,1.21,patina);
  f.shaft([0,2.595,0],[0,3.19,.767],.079,patina,4);
 }
 if(j%3!==1){
  streetLamp(f,0,.502,j%3===2,full);
  if(full)streetLamp(f,0,.867,j%3!==2,true);
 }else{
  const x=pt(0,2.731,.846);
  for(const yaw of [-Math.PI/2,Math.PI/2])p.panel(x[0]+.016*Math.sign(yaw),x[1],x[2],1.03,.54,'welcome','#fff',yaw);
  if(full){
   box(0,2.439,.846,.046,.044,1.054,shadow);
   box(0,3.095,1.279,.036,.219,.039,ink);
  }
 }
 if(full&&j%3===2){
  const x=pt(0,1.713,-.105);
  p.panel(...x,.176,.771,'gion','#fff',side>0?Math.PI:0);
 }
}

export function awning(p,ground,{s,xs,posts},full){
 const corner=(x,z,t)=>[x,ground(x,z)+t,z];
 function between(l,r,z,h,v,k,color,key='paper',a=.87,b=1){
  p.quad(corner(l,z(l),h),corner(r,z(r),h),corner(r,v(r),k),corner(l,v(l),k),color,key,a,b);
 }
 for(let j=1;j<xs.length;j++){
  const l=xs[j-1],r=xs[j],at=d=>x=>footway(x,s)+s*d;
  const out=at(-2.14),back=x=>wall(x,s);
  // Warm main panels, patinated fascia and rolled edges, restrained
  // light on the walking surface, with a slip-resistant granite curb.
  between(l,r,out,3.424,back,3.836,'#e1dfd3','roof',.738,.835);
  between(l,r,out,3.197,out,3.501,patina);
  between(l,r,out,3.197,at(-1.424),3.197,shadow);
  between(l,r,at(-1.424),3.204,at(-1.424),3.516,patina);
  between(l,r,at(-2.15),3.361,at(-2.15),3.405,gold);
  between(l,r,out,.041,out,.149,'#847f71');
  between(l,r,out,.149,at(-1.903),.149,'#aea99d');
  between(l,r,at(-1.903),.145,back,.145,'#ece8d9','floor',1.03,.721);
  between(l,r,at(-.483),.159,at(-.213),.159,'#c9a441');
  if(!full)continue;
  between(l,r,at(-.306),.163,at(-.286),.163,'#f4cf6b');
  between(l,r,at(-.401),.163,at(-.38),.163,'#f4cf6b');
  between(l,r,at(.585),3.58,at(.585),3.696,seam);
  between(l,r,at(.578),3.58,at(.733),3.58,seam);
  between(l+.51,r-.51,at(.593),3.565,at(.72),3.565,'#ffedbd','lamp');
  for(const x of [l,(l+r)/2]){
   between(x,x+.058,at(-1.489),3.407,back,3.782,patina);
   between(x,x+.078,at(-1.488),3.318,back,3.718,shadow);
   const a=corner(x,at(-1.489)(x),3.32),b=corner(x,back(x),3.72);
   p.quad(a,b,[b[0],b[1]+.099,b[2]],[a[0],a[1]+.124,a[2]],seam);
  }
 }
 for(const {x,z,index}of posts){
  const a=s>0?0:Math.PI;
  post(shopFrame(p,{x,z,a},ground(x,z)),full,index,s);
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

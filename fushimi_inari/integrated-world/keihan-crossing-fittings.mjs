import {southCurveX} from './keihan-rail-traces.mjs';

const rail='#a64726',black='#24262a',yellow='#dda137',mild='#717878';
const add=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function signal(out,road,side,x,east){
 const [,,edgeZ]=road.edge(side,()=>x);
 const north=side==='north',sign=north?-1:1,s=east?1:-1;
 const z=edgeZ+.39*sign,y=road.edge(side,()=>x)[1];
 const yaw=(east?Math.PI/2:-Math.PI/2)-(road.main?.46:0);
 const p=(dx,h,d=0)=>[x+dx*Math.cos(yaw)+d*Math.sin(yaw),y+h,z-dx*Math.sin(yaw)+d*Math.cos(yaw)];
 const box=(a,b,c,w,h,d,tint)=>out.box(...p(a,b,c),w,h,d,tint,yaw);
 const detailed=road.main,full=north!==east;
 const top=full?3.91:3.43,intervals=full?15:13;
 // Two hooded red lenses with unlit cores. The train stays in the station.
 out.box(x,y-.08,z,.35,.52,.37,'#7d7d76');
 for(let i=0;i<intervals;i++){
  const a=.16+(top-.16)*i/intervals,b=.16+(top-.16)*(i+1)/intervals;
  out.beam(p(0,a),p(0,b),.082,i%2?yellow:black,detailed?8:4);
 }
 out.beam(p(0,top-.035),p(0,top+.057),.101,black,6,true);
 if(full){
  for(const slope of [-1,1]){
   const center=.97*top-.17,length=1.56;
   const pt=(l,v)=>p(.81*l-.587*v,center+slope*(.587*l+.81*v),.105+slope*.012);
   for(let i=0;i<7;i++){
    const a=(i/7-.5)*length,b=a+length/7;
    out.quad(pt(a,-.1),pt(b,-.1),pt(b,.1),pt(a,.1),i%2?black:yellow);
   }
   if(detailed)out.beam(pt(-.77,0),pt(.77,0),.046,black);
  }
 }
 const mid=full?2.84:2.6;
 const inner=-sign*s;
 for(const sign of [-1,1]){
  const u=full?sign*.363:.40*inner,h=full?mid:mid+.31*sign;
  out.beam(p(0,h+.11),p(u,h+.11),.031,black);
  out.beam(p(u,h,-.074),p(u,h,.058),.165,black,8,true);
  out.beam(p(u,h,.06),p(u,h,.09),.119,'#6a1725',10,true);
  box(u,h+.135,.11,.302,.035,.215,black);
  // The back faces the pedestrian strip when approaching from the tracks.
  out.beam(p(u,h,-.103),p(u,h,-.073),.092,'#45474b',6,true);
  if(!detailed)continue;
  box(u,h+.025,.093,.058,.076,.006,'#962439');
  box(u-.035,h+.043,.096,.018,.048,.008,'#d46061');
  out.beam(p(0,h-.152),p(u,h-.073),.013,black);
 }
 if(detailed){
  if(full){
   box(0,2.42,0,.65,.166,.185,'#e8d7c5');
   out.panel(...p(0,2.421,.097),.62,.14,'platform','#e9e0db',yaw);
  }
  box(.149,1.74,.068,.438,.492,.092,black);
  out.panel(...p(.149,1.74,.118),.416,.471,'warning','#fff',yaw);
  box(0,1.055,.045,.243,.312,.19,'#b35331');
  out.panel(...p(0,1.055,.144),.215,.28,'intercom','#fff',yaw);
 }
 // Raised arms leave the whole street clear. Narrow coloured sleeves give
 // a readable silhouette against the shop fronts and the pale sky.
 const X=x-.58*s,[,base,Z]=road.edge(side,()=>X),pivot=Z+.32*sign;
 out.box(X,base+.24,pivot,.416,.79,.39,'#c67524');
 out.box(X,base+.654,pivot,.437,.09,.412,black);
 out.box(X,base+.75,pivot,.231,.18,.27,'#ad5c21');
 const low=[X,base+.76,pivot],high=[X-.22*s,base+(full?5.88:4.8),pivot-.17*sign];
 const n=detailed?13:9;
 for(let i=0;i<n;i++)out.beam(add(low,high,i/n),add(low,high,(i+1)/n),.041-.014*i/n,i%2?yellow:i%4?black:'#bb3b2c');
}

function edgeFence(out,a,b,ground,h,tint,far=false,sharedStart=false){
 const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/(far?2.92:2.25));
 const point=(i,u)=>{
  const [x,z]=add(a,b,i/n);
  return [x,ground(x,z)+u,z];
 };
 for(let i=0;i<=n;i++){
  const x=point(i,0);
  if(i||!sharedStart)out.box(x[0],x[1]+h*.5-.02,x[2],.061,h+.14,.058,tint);
  if(i===n)continue;
  out.quad(point(i,-.164),point(i+1,-.164),point(i+1,.22),point(i,.22),'#7d7b78','paper',.33,.83);
  for(const u of [.26,h])out.beam(point(i,u),point(i+1,u),.039,tint);
  const bars=far?7:9;
  for(let j=1;j<bars;j++){
   const v=i+j/bars;
   out.quad(point(v-.009,.26),point(v+.009,.26),point(v+.009,h),point(v-.009,h),tint);
  }
 }
}
// A lower rail along the distant curve. Follow the same centre lines as
// the mineral verges. The fence and weeds are static, outside both roads.
function southFence(out,ground){
 for(const [k,xAt]of southCurveX.entries()){
  const side=k?-1:1;
  const x=z=>xAt(z)+(k?-2.53:2.32);
  const sections=[-60.76,-44.5,-26.26,-9.585,9.228];
  for(let j=1;j<sections.length;j++){
   const a=sections[j-1],b=sections[j];
   edgeFence(out,[x(a),a],[x(b),b],ground,1.26,'#727974',true,j>1);
  }
  // Isolated tussocks lean into the shoulder at the tight end of the bend.
  for(let j=0;j<27;j++){
   const z=-60.68+j*.73+Math.sin(j*31.12+k)*.32;
   const u=x(z)-side*(.15+.07*Math.sin(j*.73)),y=ground(u,z)-.065;
   if(j%8<3)continue;
   for(let i=0;i<12;i++){
    const a=i*2.4+j*.8,v=Math.cos(a),w=Math.sin(a);
    const dx=.09*v,dz=.105*w,h=.3+.15*Math.sin(3.4*i+.55*j);
    out.tri([u+dx-.036,y,z+dz-.03],[u+dx+.036,y,z+dz+.03],[u+dx*2.9,y+h,z+dz*2.1],i%3?'#7b8053':'#9d985c');
   }
  }
 }
}
export function crossingFurniture(out,[main,local],ground){
 for(const side of ['north','south']){
  signal(out,main,side,-317.97,false);
  signal(out,main,side,side==='north'?-308.74:-309.64,true);
  signal(out,local,side,-318.47,false);
  signal(out,local,side,-310.22,true);
 }
 southFence(out,ground);
 edgeFence(out,[-319.04,-126.76],[-319.04,-66.64],ground,1.36,mild);
 edgeFence(out,[-309.21,-87.54],[-309.22,-66.28],ground,1.45,mild);
 // The existing Yataimura back fence owns the eastern stretch in between.
 for(const [a,b]of [[[-319,-126.76],[-316.92,-125.62]],[[-310.39,-121.97],[-309.28,-121.64]],
  [[-319.09,-135.1],[-317.08,-135.67]],[[-310.03,-132.56],[-309.59,-131.99]]]){
  edgeFence(out,a,b,ground,1.05,rail);
 }
 // The western utility pole and an anchor on the upper return of the Owl
 // building hold the service wires clear of the oblique crossing.
 const X=-326.92,Z=-138.4,base=ground(X,Z)-.07;
 out.beam([X,base,Z],[X,38.68,Z],.143,'#717679',8,true);
 out.box(X-.26,36.36,Z,.34,.71,.46,'#70797d');
 out.box(-295.86,37.53,-122.119,.124,1.24,.18,'#485053');
 for(let i=0;i<6;i++){
  const a=[X,36.68+i*.22,Z+i*.16-.45],b=[-295.86,37.01+i*.19,-122.05];
  out.box(X,a[1],Z,.11,.065,1.17,black);
  for(let j=0;j<5;j++){
   const at=k=>{const t=k/5,p=add(a,b,t);p[1]-=1.16*t*(1-t);return p;};
   out.beam(at(j),at(j+1),i%3?.013:.026,black);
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

import {turnedBands} from './peak-worship.mjs';

const red=0xd44121,shade=0x7b2b19,timber=0x74523c,honey=0x9a7250;
const ink=0x312a25,black=0x232324,brass=0xe8b859,paper=0xfbf6ee;

// The first three roofs sweep down farther towards the viewer. The last
// shrine has a straight gabled roof, crossed chigi and three katsuogi.
function ridgeEnds({box,face},half,ridge,top){
 for(const s of [-1,1]){
  const x=s*(half-.256);
  for(const v of [-1,1]){
   const point=(j,t,k)=>[x+.047*j,top+t,ridge+v*(.77*t+.035*k)];
   for(const j of [-1,1]){
    face([point(j,-.26,-1),point(j,-.26,1),point(j,.62,1),point(j,.62,-1)],honey);
    face([point(-1,-.26,j),point(1,-.26,j),point(1,.62,j),point(-1,.62,j)],timber);
    face([point(j,.52,-1),point(j,.52,1),point(j,.623,1),point(j,.623,-1)],brass);
   }
   face([point(-1,.623,-1),point(-1,.623,1),point(1,.623,1),point(1,.623,-1)],brass);
  }
 }
 for(const x of [-half*.4,0,half*.4]){
  box(x,top+.132,ridge,.103,.104,.752,honey);
  for(const v of [-1,1])box(x,top+.132,ridge+.365*v,.108,.108,.041,brass);
 }
}

function cypressRoof({box,face},p){
 const half=p.eaves/2,d=p.depth/2,ridge=p.dark?0:-d*.368;
 const surface=(x,z)=>{
  const t=z>ridge?(z-ridge)/(d-ridge):(ridge-z)/(d+ridge);
  return p.eave+(p.dark?.677*(1-t):.844*(1-t)**1.96+.113*(x/half)**6);
 };
 const top=surface(0,ridge),fascia=p.dark?timber:shade,skin=p.dark?0x655747:0x494138;
 const xSteps=[-1,-.925,-.81,-.61,0,.61,.81,.925,1].map(u=>u*half);
 const stations=[-d,(-d+ridge)/2,ridge];
 for(const t of [.168,.338,.526,.712,.861,1])stations.push(ridge+(d-ridge)*t);
 // Sweep the skin, its shadowed underside and all edge bands through the
 // same stations. Closed plaster cheeks under the verges hide the roof void.
 const q=(x,z,drop=0)=>[x,surface(x,z)-drop,z];
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i];
  for(let j=1;j<xSteps.length;j++){
   const l=xSteps[j-1],r=xSteps[j];
   face([q(l,a),q(l,b),q(r,b),q(r,a)],skin,.94+.06*Math.cos(7.5*i+j));
   face([q(l,a,.127),q(l,b,.127),q(r,b,.127),q(r,a,.127)],ink);
  }
  for(const s of [-1,1]){
   const u=half*s,cheek=p.body*.5*s;
   face([q(u,a),q(u,b),q(u,b,.091),q(u,a,.091)],ink);
   face([q(u,a,.091),q(u,b,.091),q(u,b,.147),q(u,a,.147)],fascia);
   const l=Math.max(a,-.68*d),r=Math.min(b,.453*d);
   if(r<=l)continue;
   face([[cheek,p.eave-.261,l],[cheek,p.eave-.261,r],q(cheek,r,.11),q(cheek,l,.11)],p.dark?timber:paper,.77);
   face([q(cheek+s*.009,l,.113),q(cheek+s*.009,r,.113),q(cheek+s*.009,r,.184),q(cheek+s*.009,l,.184)],p.dark?honey:red);
  }
 }
 for(const z of [-d,d])for(let j=1;j<xSteps.length;j++){
  const l=xSteps[j-1],r=xSteps[j];
  for(const [a,b,c] of [[0,.021,0x726553],[.021,.112,ink],[.112,.178,fascia]]){
   face([q(l,z,a),q(r,z,a),q(r,z,b),q(l,z,b)],c);
  }
 }
 for(const z of [-d*.675,d*.448]){
  const y=surface(0,z)-.113;
  box(0,(y+p.eave-.253)/2,z,p.body+.015,y-p.eave+.253,.048,p.dark?timber:shade);
 }
 const rafters=Math.round(p.eaves/.147);
 for(let j=0;j<rafters;j++){
  const x=half*(2*(j+.5)/rafters-1),y=surface(x,d)-.184;
  box(x,y,d*.677,.051,.078,d*.581,p.dark?timber:red);
  box(x,y,d*.966,.053,.069,.016,p.dark?honey:paper);
 }
 box(0,top+.022,ridge,p.eaves-.33,.154,.212,p.dark?timber:0x47494a);
 box(0,top+.098,ridge,p.eaves-.289,.046,.233,p.dark?honey:0x72716b);
 if(p.dark)ridgeEnds({box,face},half,ridge,top);
 else{
  const n=Math.floor((p.eaves-.42)/.112);
  for(let i=0;i<n;i++){
   const x=(p.eaves-.43)*((i+.5)/n-.5),y=top+.031,z=ridge+.107;
   face([[x-.035,y,z],[x,y-.033,z],[x+.035,y,z],[x,y+.033,z]],black);
  }
  for(const s of [-1,1])box(s*(half-.172),top+.026,ridge,.081,.23,.268,0x565656);
 }
 return top+(p.dark?.623:.141);
}

function worshipDoors({face,box},x,w,z,bottom,beam){
 const middle=(beam+bottom)*.5,h=beam-bottom;
 const front=(u,y,v,r,tint,t)=>face([[x+u,y,z+t],[x+v,y,z+t],[x+v,r,z+t],[x+u,r,z+t]],tint);
 for(const s of [-1,1]){
  front(.009*s,bottom,w*.49*s,beam,s===1?timber:0x83583b,.012);
  for(const t of [.2,.64,.91]){
   const y=bottom+h*t;
   front(w*.24*s,y-.012,w*.49*s,y+.012,black,.017);
   face([[x+w*.272*s,y-.031,z+.018],[x+w*.315*s,y,z+.018],[x+w*.272*s,y+.031,z+.018],[x+w*.215*s,y,z+.018]],black);
   front(w*.272*s-.007,y-.008,w*.272*s+.007,y+.008,brass,.02);
  }
  const u=s*Math.min(.101,w*.138);
  front(u-.032,middle-.067,u+.032,middle+.068,black,.025);
  face([[x+u-.048,middle,z+.026],[x+u,middle-.098,z+.026],
   [x+u+.048,middle,z+.026],[x+u,middle+.098,z+.026]],black);
  front(u-.012,middle-.018,u+.012,middle+.027,brass,.028);
  for(const k of [-1,1])front(u-.007,middle+k*.057-.006,u+.007,middle+k*.057+.006,brass,.028);
  front(.012*s,bottom,.04*s,beam,shade,.015);
 }
 const stem=beam-.135;
 turnedBands(face,x,z+.103,[[stem-.036,.018,ink],[stem-.025,.056,brass],
  [stem-.008,.071,0x97551d],[stem+.024,.066,brass],[stem+.079,.029,ink],[beam+.022,.012]],8);
}

export function smallShrine(panels,p,base){
 const {box,face}=panels,h=p.eave,d=p.depth/2,w=p.body,bays=p.bays;
 const frame=p.dark?timber:red,trim=p.dark?honey:shade;
 const beam=h-.299,sill=.28+(h-.28)*.402,z=.45*d;
 const plinth=p.plinth,step=p.step;
 box(0,(base+.115)/2,0,plinth,.115-base,step,0x837e74);
 box(0,.121,0,plinth+.044,.072,step+.016,0xbcb9af);
 box(0,.215,0,plinth-.159,.143,step-.113,0x96938d);
 box(0,.284,0,plinth-.099,.056,step-.075,0xd0cfc4);
 for(let i=0;i<plinth/.097-2;i++){
  const u=-plinth/2+.096+i*.097,v=step/2-.055;
  face([[u,.152,v],[u+.009,.152,v],[u+.009,.259,v],[u,.259,v]],0x6a6a62);
 }
 box(0,.334,-.11*d,w+.127,.104,1.241*d,black);
 box(0,(sill+.38)/2,-.11*d,w,sill-.38,d*1.111,p.dark?timber:paper);
 box(0,(beam+sill)/2,-.227*d,w,beam-sill,.908*d,p.dark?timber:paper);
 box(0,(beam+sill)/2,.233*d,w-.027,beam-sill,.04,ink);
 box(0,sill,-.094*d,w+.135,.081,d*1.241,frame);
 box(0,beam,-.102*d,w+.193,.131,d*1.237,frame);
 box(0,h-.203,-.099*d,w+.25,.093,d*1.301,trim);
 const bay=w/bays;
 for(let i=0;i<=bays;i++){
  const x=-w/2+bay*i;
  box(x,(beam+.377)/2,z,.087,beam-.377,.089,frame);
  box(x,beam+.016,z,.154,.114,.197,frame);
  box(x,beam-.071,z+.049,.119,.072,.079,trim);
  box(x,beam+.034,z+.1,.049,.049,.009,brass);
  box(x,h-.19,z,.24,.072,.238,frame);
  box(x,sill,z+.054,.068,.072,.017,brass);
  if(i===0||i===bays)box(x,(beam+.38)/2,-d*.673,.076,beam-.38,.091,frame);
  if(i<bays)worshipDoors(panels,x+bay/2,bay-.073,.26*d,sill+.045,beam-.055);
 }
 // Slotted offering chest, two short feet and a dark recess behind the lid.
 const cz=.65*d,cw=Math.min(.634,w*.367);
 for(const s of [-1,1])box(s*cw*.363,.439,cz,.052,.286,.132,ink);
 box(0,.711,cz,cw,.335,.37*d,0x5f483b);
 for(const s of [-1,1])box(s*cw*.448,.711,d*.839,.043,.28,.022,0x735741);
 face([[-.041,.711,d*.843],[0,.671,d*.843],[.041,.711,d*.843],[0,.751,d*.843]],brass);
 box(0,.879,cz,cw+.039,.064,.429*d,ink);
 for(const s of [-1,0,1])box(0,.913,cz+d*s*.144,cw+.019,.027,.029,timber);
 for(const s of [-1,1])box(0,.706+s*.144,d*.838,cw+.012,.036,.027,honey);
 return cypressRoof(panels,p);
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

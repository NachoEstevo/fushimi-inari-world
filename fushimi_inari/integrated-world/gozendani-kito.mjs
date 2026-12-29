import {valleyCurtain} from './valley-textiles.mjs';

const red=0xe15023,beam=0xbc3d1c,wood=0x7c4026,gold=0xe0a258;
const cream=0xf6ecd5,dark=0x362f2c,purple=0x4d2154,copper=0x54706b;

// Gozendani Kitoden, purple side valances and a raised copper gable.
// https://cdn-ak.f.st-hatena.com/images/fotolife/h/hayabusa8823/20210319/20210319002904.jpg
function sweptRoof({box,face}){
 const half=2.254,edge=2.149;
 const y=u=>2.937+1.085*(1-u)**1.46+.157*u**6;
 for(const s of [-1,1]){
  const p=(u,v,h)=>[s*half*u,y(u)+h,v*edge];
  for(let i=0;i<9;i++){
   const l=i/9,r=(i+1)/9;
   face([p(l,-1,0),p(l,1,0),p(r,1,0),p(r,-1,0)],i%2?copper:0x59716c);
   face([p(l,-1,-.159),p(r,-1,-.159),p(r,1,-.159),p(l,1,-.159)],cream);
   for(const k of [-1,1]){
    const strip=(a,b,tint)=>face([p(l,k,a),p(l,k,b),p(r,k,b),p(r,k,a)],tint);
    strip(.018,-.076,0x384e4e);strip(-.076,-.168,0x293b3b);strip(-.168,-.236,beam);
   }
  }
  const g=(a,h,z)=>[s*a*1.645,h,z];
  for(const k of [-1,1]){
   // Recess the infill and expose the ends of the overhanging purlins.
   const z=k*1.576;
   face([g(0,2.761,z),g(1,2.761,z),g(0,3.863,z)],cream);
   for(let i=0;i<4;i++){
    const w=.25*i,a=3.821-.252*i;
    face([g(w,a,z+k*.021),g(w+.259,a-.251,z+k*.021),g(w+.259,a-.326,z+k*.021),g(w,a-.075,z+k*.021)],red);
   }
   for(let i=1;i<=5;i++){
    const u=.171*i,h=y(u)-.161;
    box(s*u*half,h-.04,k*1.825,.094,.125,.629,red);
   }
   if(s>0)box(0,3.173,z,.123,.952,.109,red);
   box(s*1.625,2.749,k*1.422,.293,.312,.306,beam);
  }
  for(let j=-8;j<=8;j++){
   const v=j*.241;
   box(s*1.966,2.853,v,.554,.112,.082,red);
   box(s*2.243,2.841,v,.037,.084,.083,gold);
  }
  box(s*half,2.977,0,.127,.226,4.354,0x36504e);
  box(s*1.699,2.737,0,.257,.165,3.583,red);
 }
 box(0,4.059,0,.176,.137,4.439,0x3f5550);
 box(0,3.781,2.119,.235,.301,.213,red);
 // Lower pendant on the face of the ridge beam.
 for(let i=0;i<12;i++){
  const pt=(j,r,v)=>[Math.sin(j*Math.PI/6)*r,3.723+Math.cos(j*Math.PI/6)*r,v];
  face([pt(i,.089,2.238),pt(i+1,.089,2.238),pt(i+1,.058,2.242),pt(i,.058,2.242)],gold);
  face([pt(i,.06,2.241),pt(i+1,.06,2.241),[0,3.723,2.249]],wood);
 }
}

function valances({face,box}){
 for(const s of [-1,1]){
  const p=(v,h,r)=>[s*r,h,v];
  for(let i=0;i<20;i++){
   const a=i*.156-1.56,b=a+.156;
   const h=u=>1.412+.013*Math.cos(12*u)+.061*(u/1.56)**4;
   face([p(a,2.27,1.712),p(b,2.27,1.712),p(b,h(b),1.742),p(a,h(a),1.742)],i%3?purple:0x512854);
   const lo=1.937+.055*Math.sin(i*2.1);
   for(const j of [0,.056]){
    const u=a+j+.034,t=u+.023*Math.sin(i*6.8+j*93);
    face([p(u,2.294,1.738),p(u+.009,2.294,1.738),p(t+.005,lo,1.761),p(t,lo,1.761)],gold);
   }
  }
  box(1.708*s,2.306,0,.078,.097,3.32,beam);
  for(let i=-5;i<=5;i++){
   const v=.257*i;
   box(s*1.654,.634,v,.096,.771,.113,red);
   box(s*1.654,1.044,v,.106,.097,.119,dark);
  }
  box(s*1.654,.31,0,.134,.094,3.166,beam);
  box(s*1.654,.972,0,.119,.095,3.166,red);
  for(let i=0;i<3;i++){
   box(s*(1.061+.204*i),.612,1.59,.097,.75,.119,red);
   box(s*(1.061+.204*i),1.028,1.59,.107,.094,.125,dark);
  }
  box(s*1.283,.306,1.587,.63,.091,.134,beam);
  box(s*1.283,.949,1.587,.63,.085,.154,red);
  // Light straw below the transom leaves the folds and the crest clear.
  for(let j=0;j<13;j++){
   const x=s*(.079+j*.128),t=x+.027*Math.sin(3.6*j),h=1.957+.076*Math.cos(5.25*j);
   face([[x,2.268,1.688],[x+.008,2.268,1.688],[t+.006,h,1.707],[t,h,1.707]],0xc38e5b);
  }
  // Paired paper offerings in front of the hem.
  for(let i=0;i<5;i++){
   const x=s*(.589+(i%2)*.048),h=2.273-i*.063;
   face([[x-.051,h,1.719],[x+.053,h,1.719],[x+.016,h-.073,1.732],[x-.09,h-.073,1.732]],cream);
  }
 }
}

export function kitoden(group,panels,atlas){
 const {box}=panels;
 box(0,-.314,0,3.326,.949,3.071,0x76685b);
 // A single stone tread leads from the landing to the door sill.
 box(0,-.094,1.694,1.873,.352,.376,0x998879);
 box(0,.175,0,3.371,.161,3.116,0x9a8c7a);
 box(0,.984,0,3.079,1.482,2.928,0x715741);
 box(0,2.106,0,3.123,1.024,2.916,0x665141);
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   box(s*1.58,1.524,k*1.48,.171,2.642,.171,red);
   box(s*1.58,.226,k*1.48,.192,.148,.188,wood);
  }
  box(s*1.586,2.538,0,.124,.327,2.79,0xb29972);
  // Tinted sliding panes set well behind the openwork sill.
  for(let i=-2;i<=2;i++){
   const v=i*.526;
   box(s*1.542,1.108,v,.028,.824,.519,i%2?0x685a4a:0x584c42);
   box(s*1.568,1.113,v-.25,.059,.854,.034,red);
   const p=(u,h)=>[s*1.559,h,v+u];
   panels.face([p(-.208,1.112),p(.216,1.177),p(.216,1.283),p(-.208,1.217)],0x918369);
  }
  box(s*1.584,.788,0,.116,.052,2.711,red);
  box(s*1.576,1.305,0,.078,.046,2.733,red);
  box(s*1.239,1.223,1.477,.682,.943,.052,0x695c4a);
  for(let i=-1;i<=1;i++)box(s*1.622,2.522,i*.736,.156,.421,.072,red);
  box(0,2.286,s*1.533,3.374,.112,.191,red);
  box(0,2.745,s*1.533,3.451,.144,.229,red);
  box(s*.422,1.044,1.491,.819,1.657,.117,red);
  box(s*.423,1.477,1.558,.693,.544,.028,0x594230);
  box(s*.856,1.512,1.521,.092,2.464,.129,beam);
  box(s*.062,1.29,1.571,.043,.105,.024,0xad7641);
  for(const u of [1.059,1.298])box(u*s,1.268,1.533,.06,.692,.119,wood);
  box(s*.685,1.471,1.574,.022,.547,.021,wood);
  const q=(u,h)=>[u*s,h,1.576];
  for(let i=0;i<5;i++){
   const x=.123+i*.111;
   panels.face([q(x,1.254),q(x+.081,1.254),q(x+.077,1.319),q(x,1.319)],i%2?0xc18754:0xbbae91);
  }
  box(s*1.038,1.796,-1.469,.886,1.331,.072,red);
  box(s*.428,1.802,-1.481,.799,1.25,.076,red);
  for(const u of [.461,1.006])box(s*u,1.812,-1.531,.489,.712,.047,0x826b4d);
 }
 box(0,2.516,1.558,1.687,.281,.111,wood);
 box(0,2.536,1.621,1.48,.188,.051,0x453931);
 for(let i=-2;i<=2;i++)box(.282*i,2.551,1.65,.221,.066,.012,0xa58865);
 box(0,1.381,-1.542,3.121,.099,.054,beam);
 box(0,2.207,-1.549,3.012,.071,.061,beam);
 box(0,1.252,1.565,.095,2.026,.053,beam);
 box(0,1.133,1.556,1.713,.069,.073,beam);
 for(const s of [-1,1])box(-1.188+s*.259,-.13,1.796,.054,1.51,.071,wood);
 box(-1.184,.632,1.826,.705,.073,.319,0xae8056);
 box(-1.172,.819,1.831,.313,.378,.042,cream);
 for(const s of [-1,1]){
  const p=(x,h,v)=>[1.183+s*x,h,v];
  panels.face([p(0,1.612,1.946),p(.309,1.475,1.946),p(.309,1.475,1.702),p(0,1.612,1.702)],0x464340);
  panels.face([p(0,1.623,1.946),p(.309,1.484,1.946),p(.309,1.433,1.946),p(0,1.57,1.946)],gold);
  panels.face([p(0,1.597,1.858),p(.262,1.473,1.858),p(0,1.471,1.858)],wood);
 }
 box(1.183,.253,1.796,.095,2.059,.084,wood);
 box(1.183,1.237,1.814,.516,.475,.099,0x9f7651);
 box(0,2.274,1.671,3.437,.064,.066,0x99542f);
 sweptRoof(panels);valances(panels);
 return atlas?valleyCurtain(group,atlas,2,{width:3.414,top:2.328,height:.873,z:1.655,pull:.298}):0;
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

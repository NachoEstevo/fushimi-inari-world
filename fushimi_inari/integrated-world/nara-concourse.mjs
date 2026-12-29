import {railParts} from './keihan-rail-parts.mjs';
import {concourseUV,concourseFinish} from './nara-concourse-art.mjs';

const steel='#acb1af',dark='#222528',red='#ab2c1c',stone='#bcb6aa',cream='#e2e0d4',white='#fff';
const east=Math.PI/2,west=-east;
export const ticketCases=[-2.25,-.75,.75,2.25];

function floor(p,x0,x1,z0,z1,y,print,tint=white,a=1,b=1){
 p.quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],tint,print,a,b);
}

function handrail(p,side){
 const z=side*1.445;
 const slope=x=>.24+.9*Math.max(0,Math.min(1,(-4.2-x)/4.6));
 const paint='#1d2124';
 const at=(x,h)=>[x,slope(x)+h,z];
 for(const u of [-8.78,-6.42,-4.23]){
  p.beam(at(u,-.04),at(u,.797),.031,paint,7);
  p.beam(at(u,0),at(u,.086),.051,'#55534c',7,true);
 }
 for(const h of [.482,.796]){
  const points=[[-9.05,h-.13],[-9.05,h-.06],[-9.034,h-.021],[-8.982,h],[-8.8,h],
   [-4.2,h],[-4.013,h],[-3.967,h-.02],[-3.942,h-.074],[-3.942,h-.139]];
  let a=at(...points[0]);
  for(const q of points.slice(1)){
   const b=at(...q);p.beam(a,b,h>.6?.029:.021,paint,6);a=b;
  }
 }
 for(const u of [-8.18,-5.24]){
  p.beam(at(u,.796),at(u+.34,.796),.032,'#244dac',7);
  for(const x of [u,u+.33])p.beam(at(x,.796),at(x+.016,.796),.033,steel,7);
 }
}

function stair(p,parts,palette,spec){
 const {count,rise,width}=spec.stair;
 const half=width/2,x0=-8.8,run=4.6/count;
 for(let i=0;i<count;i++){
  const a=x0+i*run,b=a+run,top=(count-i-1)*rise;
  // Keep actual support at the six original treads. Looking toward the
  // hall only the nosing is visible. Direction marks face people climbing.
  floor(p,a,b,-half,half,top,'steps',white,.66,.99);
  p.panel(a+(i===0?.002:0),top+rise/2,0,width,rise,'riser',white,east);
 }
 floor(p,-9.084,-8.811,-1.285,1.285,.905,'landing');
 floor(p,-4.133,-3.721,-1.284,1.284,.006,'landing');
 for(const s of [-1,1]){
  const side=s*half;
  // Splayed concrete cheeks support the rail feet. Tie each into the old
  // platform and the hall landing with a broad, shaded return underneath.
  const pt=(x,y,z)=>[x,y,s*z];
  p.quad(pt(x0,-.36,half),pt(-4,-.36,half),pt(-4,.24,half),pt(x0,1.14,half),white,'retaining',.29,.97);
  p.quad(pt(x0,1.14,half),pt(-4,.24,half),pt(-4,.24,1.59),pt(x0,1.14,1.59),stone);
  p.quad(pt(-4,-.36,half),pt(x0,-.36,half),pt(x0,1.14,1.59),pt(-4,.24,1.59),'#625e56','retaining');
  p.quad(pt(-4,-.37,1.59),pt(-4,-.37,half),pt(-4,.24,half),pt(-4,.24,1.59),stone);
  p.quad(pt(-9.38,-.4,1.35),pt(-8.8,-.4,1.35),pt(-8.8,1.12,1.35),pt(-9.38,.86,1.35),stone,'service');
  const depth=s>0?4.70:5.04;
  for(const [a,b,h]of [[-9.36,-4.2,-.021],[-4.2,-3.361,-.004]]){
   floor(p,a,b,Math.min(side,s*depth),Math.max(side,s*depth),h,'retaining','#918c84',.52,.86);
  }
  p.box(-6.355,-.313,s*depth,6,.588,.044,'#555354');
  p.box(-6.35,-.312,side,6,.58,.046,'#736a5b');
  handrail(p,s);
  // Closed light fitting, column, rain pipe and pairs of conduit clamps.
  for(const x of [-8.43,-4.52]){
   const z=s<0?-1.75:1.603,h=x< -7?4.241:3.86;
   p.beam([x,-.22,z],[x,h,z],.078,red,9);
   p.beam([x,-.2,z],[x,.241,z],.088,'#302d2a',9,true);
   for(const y of [h-.335,h-.205])p.beam([x,y,z],[x,y+.025,z],.091,'#60392c',9,true);
  }
  const point=(x,y)=>[x,3.73-(x+3.24)*.097+y,.996*s];
  p.beam(point(-9.2,-.267),point(-3.3,-.267),.039,steel,6);
  for(const x of [-6.906,-4.195])p.beam(point(x,-.27),point(x,-.056),.024,dark,6);
  for(const x of [-8.23,-5.334]){
   for(const z of [s*.645,s*.722]){
    const a=point(x-.807,-.386),b=point(x+.807,-.386);
    a[2]=b[2]=z;parts.beam(a,b,.023,palette.light,.023,6);
   }
   // The tray follows the roof pitch along the stair. Hang it from
   // the parallel pipe on two straps so the tubes stay in their sockets.
   const at=(d,y,v)=>[x+d,point(x+d,y)[1],v*s];
   const rim=d=>[at(d,-.292,.573),at(d,-.292,.81),at(d,-.363,.81),at(d,-.363,.573)];
   const a=rim(-.861),b=rim(.861);
   for(let i=0;i<4;i++)p.quad(a[i],b[i],b[(i+1)%4],a[(i+1)%4],dark);
   for(const d of [-.835,.835]){
    p.box(x+d,point(x+d,-.353)[1],.69*s,.076,.128,.239,'#656663');
    p.box(x+d,point(x+d,-.28)[1],.842*s,.044,.036,.36,steel);
   }
  }
  if(s<0){
   p.box(-6.285,.077,-3.51,5.854,.721,.32,stone);
   p.quad([-9.22,.425,-3.35],[-3.41,.425,-3.35],[-3.41,1.16,-3.35],[-9.22,1.16,-3.35],white,'retaining',.42,.9);
   p.beam([-9.2,1.187,-3.33],[-3.4,1.187,-3.33],.046,steel,6);
   for(let i=0;i<28;i++){
    const x=-9.21+i*.214;
    p.box(x,1.711,-3.424,.026,1.19,.026,dark);
   }
   p.box(-6.323,2.303,-3.43,5.835,.044,.046,dark);
  }
 }
}

function ticketCase(p,v){
 // A continuous stainless skin folded over the reader and service doors.
 const edge=.209,x0=-.625,x1=.925;
 for(const s of [-1,1]){
  const z=v+s*edge;
  p.quad([x0,.076,z],[x1,.076,z],[x1,.857,z],[x0,.857,z],white,'steel',.8,1);
  for(const x of [-.36,.184,.598])p.panel(x,.434,z+.002*s,.012,.696,'paper','#3a4546');
  p.panel(.15,.056,z+.002*s,1.54,.11,'paper',dark);
  p.quad([x0,.857,z],[x1,.857,z],[x1,.925,z-s*.038],[x0,.925,z-s*.038],steel);
 }
 p.box(.15,.87,v,1.537,.109,.332,dark);
 p.panel(x0,.463,v,.415,.917,'gate',white,west);
 p.panel(x1+.004,.466,v,.414,.92,'incoming',white,east);
 const orange='#e7611b';
 p.box(.715,.901,v,.413,.098,.369,orange);
 p.box(.803,.944,v,.132,.031,.29,dark);
 for(const s of [-1,1]){
  const z=v+s*.202;
  p.box(.797,.678,z,.255,.395,.014,orange);
  p.box(.849,.395,z,.098,.139,.02,'#444543');
  p.box(.855,.403,z+s*.012,.031,.056,.015,'#aca99c');
 }
 p.box(-.391,.924,v,.409,.077,.341,'#111f29');
 floor(p,-.578,-.208,v-.143,v+.143,.965,'reader');
 p.box(.543,.941,v,.218,.035,.28,'#183a43');
 floor(p,.646,.441,v+.113,v-.113,.96,'reader');
 p.box(.075,.951,v,.149,.067,.263,'#27373b');
 p.box(.019,.984,v,.041,.009,.208,'#e0b755');
 p.box(-.614,.588,v,.046,.041,.31,'#34332e');
}

// Green payphone in the street booth. The layout follows the NTT West
// examples. Height, keypad and shell are fitted to this existing enclosure.
function streetPhone(p,base){
 const green='#78b547',receiver='#93c954';
 const at=(x,y,z)=>[x,base+y,z-4.7];
 const profile=[[3.623,.895],[3.915,.895],[3.915,1.046],[3.829,1.394],[3.806,1.417],[3.623,1.417]];
 const shell=(j,s)=>at(...profile[j],s*.175);
 for(let j=0;j<profile.length;j++){
  const k=(j+1)%profile.length;
  p.quad(shell(j,1),shell(j,-1),shell(k,-1),shell(k,1),green);
  if(j>0&&k)for(const s of [-1,1])p.tri(shell(0,s),shell(j,s),shell(k,s),green);
 }
 const pad=(t,v)=>at(3.918-.086*t,1.046+.348*t,v);
 p.quad(pad(.038,.161),pad(.038,-.161),pad(.977,-.161),pad(.977,.161),white,'phone',1,1);
 p.panel(3.917,base+.966,-4.739,.194,.108,'return',white,east);
 p.box(3.878,base+1.179,-4.612,.022,.017,.126,'#929b93');
 // Receiver and armoured cord on the caller's left. Seat the cable
 // outside the shelf edge before returning it to the side socket.
 p.box(3.769,base+1.263,-4.506,.133,.199,.071,'#447a38');
 const rings=[
   [3.815,1.009,.026],[3.824,1.018,.055],[3.83,1.082,.055],[3.849,1.106,.033],
   [3.854,1.234,.027],[3.831,1.287,.051],[3.816,1.348,.054],[3.81,1.363,.03]
 ];
 const rim=(i,j)=>{
   const [x,y,r]=rings[i],a=(j+.5)*Math.PI/3;
   return at(x+r*1.28*Math.cos(a),y,.219+r*Math.sin(a));
 };
 for(let i=1;i<rings.length;i++)for(let j=0;j<6;j++){
  p.quad(rim(i-1,j),rim(i-1,j+1),rim(i,j+1),rim(i,j),receiver);
 }
 for(const i of [0,rings.length-1])for(let j=1;j<5;j++)p.tri(rim(i,0),rim(i,j),rim(i,j+1),receiver);
 const cord=[[3.815,1.011,.226],[3.824,.965,.269],[3.849,.765,.311],[3.841,.674,.333],
  [3.802,.637,.341],[3.758,.647,.344],[3.718,.713,.341],[3.694,.945,.328],[3.698,1.012,.266],[3.71,1.015,.17]];
 for(let j=1;j<cord.length;j++)p.beam(at(...cord[j-1]),at(...cord[j]),.009,'#939788',4);
 p.panel(4.394,base+1.928,-4.70,.694,.156,'public',white,east);
}

function concourse(p,spec){
 const {halfWidth:w,halfLength:d}=spec.building;
 floor(p,-w,w,-3.17,3.17,0,'floor');
 for(const [l,r]of [[-d,-3.17],[3.17,d]])floor(p,-w,w,l,r,0,'service','#99998e',.67,.76);
 for(const [a,b]of [[-4.2,-w],[w,3.7]]){
  floor(p,a,b,-1.35,1.35,0,a>0?'sill':'steps',white,.92,a>0?1:.8);
  floor(p,a,b,-.19,.19,.002,'tactile');
 }
 for(const v of ticketCases)ticketCase(p,v);
 // One housing, with a yellow exit face toward the platform and the
 // direction board with a central analogue dial toward the street.
 p.panel(.185,2.684,0,3.531,.642,'exit',white,west);
 p.panel(.376,2.684,0,3.531,.749,'departures',white,east);
 for(const x of [-2.886,-1.275,2.695]){
  p.box(x,3.198,0,.104,.14,3.844,red);
  for(const z of [-1.477,1.477])p.box(x,3.302,z,.072,.184,.08,dark);
 }
 for(const s of [-1,1]){
  p.box(.387,2.684,s*.332,.034,.769,.03,'#2b2b28');
  for(let j=0;j<6;j++)p.box(-2.84+j,.077,2.414*s,.93,.154,.056,dark);
  const v=s*2.696;
  // Tell the two sides apart. The glazed office has a pass-through tray,
  // the opposite side carries a notice and a locked service door.
  p.box(2.234,1.694,v,2.171,3.39,.688,'#bcbcaf');
  p.box(2.245,.504,v-s*.377,2.17,.965,.114,'#75544a');
  p.box(2.245,.152,v-s*.396,2.182,.245,.107,dark);
  const face=v-s*.409,dir=s<0?0:Math.PI;
  p.box(2.245,2.714,v-s*.398,2.182,.349,.117,s>0?red:'#5f6662');
  p.panel(2.241,1.753,face-s*.014,2.113,1.526,s>0?'wicket':'glass',white,dir);
  p.box(2.244,.988,face-s*.056,2.17,.083,.317,steel);
  for(const x of [1.226,2.302,3.23])p.box(x,1.764,face-s*.047,.064,1.577,.075,dark);
  if(s>0){
   p.box(1.939,1.036,face-.108,.529,.047,.201,'#404947');
   p.box(1.939,1.06,face-.104,.49,.014,.17,'#b3a89b');
  }else{
   p.panel(2.719,1.738,face+.025,.617,1.007,'notice');
  }
  p.box(1.156,1.687,v-s*.235,.17,3.345,.764,'#afa99b');
  if(s<0)p.panel(1.067,1.727,v-s*.235,.586,1.302,'guide',white,west);
  p.box(-2.19,1.683,s*5.12,2.112,3.377,.213,cream);
  p.box(-1.86,1.295,s*4.99,1.121,2.599,.131,'#737b7d');
  if(s>0)p.panel(-1.93,1.631,s*4.89,.803,1.296,'notice',white,dir);
 }
 // A narrow double-legged station guide stands south of the handrail.
 const base=spec.streetFloor-spec.publicFloor;
 for(const v of [2.376,3.028])p.box(5.086,base+1.041,v,.078,2.129,.052,dark);
 p.box(5.09,base+1.293,2.703,.115,1.596,.662,'#595b58');
 p.panel(5.155,base+1.304,2.703,.626,1.499,'guide',white,east);
 p.panel(4.251,base+.969,-3.38,.45,.554,'post',white,east);
 streetPhone(p,base);
 p.panel(-2.25,.968,-3.932,.71,1.225,'yellow');
 for(const u of [-2.535,-1.964])p.box(u,1.02,-3.91,.026,.462,.071,'#634729');
 p.box(-2.25,1.262,-3.902,.617,.038,.105,'#504d47');
 for(const s of [-1,1]){
  const v=s*4.52;
  p.box(-.28,1.53,v,1.62,3.059,.24,cream);
  p.box(-.28,1.503,v-s*.14,1.431,2.732,.067,'#4b5657');
  p.panel(-.276,1.37,v-s*.182,1.232,2.403,'glass',white,s<0?0:Math.PI);
  p.box(-.27,1.283,v-s*.186,1.326,.05,.036,steel);
  p.box(-.27,1.369,v-s*.186,.054,2.611,.036,steel);
  p.box(.93,1.684,v-s*.54,.18,3.36,1.48,cream);
  // The opening returns are visible between the office and the stair.
  p.box(-3.217,.154,s*2.703,.189,.311,1.339,'#4b4d48');
  p.box(-3.189,1.528,s*2.64,.215,2.466,.997,'#777a72');
  p.panel(-3.074,1.644,s*2.64,s<0?.803:.902,1.77,s<0?'guide':'notice',white,east);
  p.box(-3.274,2.936,s*2.656,.196,.257,1.298,red);
  p.box(-3.256,1.482,s*1.969,.204,2.974,.106,red);
  p.box(-3.178,1.58,s*3.541,.243,3.152,.205,'#8f8f86');
  p.box(2.339,1.344,s*3.576,1.712,2.681,.124,'#626963');
  p.box(2.339,1.783,s*3.494,1.559,1.374,.044,steel);
  p.box(2.339,1.781,s*3.454,1.471,1.256,.043,'#263336');
  p.box(2.339,.944,s*3.446,1.633,.147,.221,red);
  p.box(2.339,2.867,s*3.47,1.765,.182,.162,red);
 }
}

export function buildNaraConcourse(building,parts,palette,spec){
 const p=railParts(concourseUV);
 stair(p,parts,palette,spec);concourse(p,spec);
 const material=concourseFinish();
 const body=p.flush(building,material,'JR Inari · ticket hall fittings and descent');
 return {material,stats:{batches:1,triangles:body.geometry.index.count/3}};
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

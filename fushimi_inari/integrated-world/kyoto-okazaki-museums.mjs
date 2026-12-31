import {frame,red,lacquer,gold,ink,granite,cream,inscription,ashlar} from './kyoto-okazaki-timber.mjs';
import {canopy} from './kyoto-okazaki-gardens.mjs';

const torii=[913.36,-5056.83],orientation=-1.50132;
const halves=[-1,1];

// The tall steel torii faces Jingū-michi. Its upper lintel curves up at
// the tips and tapers into a dark copper cap over the vermilion beams.
function otorii(p,o,full){
 const [x,z]=torii;
 const q=frame(p,x,o.ground(x,z)+.082,z,orientation);
 for(const sign of halves){
  const col=(k,h,t=0)=>[t,h,sign*(9.146-.031*h)+k];
  const post=(a,b,r,c)=>q.beam(col(0,a),col(0,b),r,c,full?24:14,true);
  post(-1.627,.612,1.929,granite);
  post(.489,.821,1.782,'#d7cdbc');
  post(.768,2.154,1.492,'#313730');
  post(2.151,21.372,1.294,red);
  for(const h of [.918,1.857,2.132,20.278])post(h,h+.114,1.53,ink);
  post(20.273,20.923,1.764,lacquer);
  post(20.854,21.128,1.868,red);
  q.box(0,16.264,sign*13.035,1.035,1.301,.571,ink);
 }
 q.box(0,16.279,0,.988,1.23,25.993,lacquer);
 q.box(0,18.838,0,1.054,4.466,2.051,red);
 for(const s of halves)inscription(q,.613*s,18.926,0,1.442,4.012,'heian',s);
 for(const [h,k,w,l,c]of [[20.922,1.007,1.611,31.202,red],[21.927,.808,2.009,32.058,lacquer],
  [22.727,.347,2.371,32.386,ink],[23.068,.182,2.429,32.403,'#37564b']]){
  const pt=(t,s,r)=>[s*w/2,h+.956*Math.abs(t)**3.325+r,t*l/2];
  for(let i=0;i<16;i++){
   const a=i/8-1,b=a+.125;
   for(const j of halves)q.quad(pt(a,j,0),pt(b,j,0),pt(b,j,k),pt(a,j,k),c,'paper',.731,1);
   for(const r of [0,k])q.quad(pt(a,-1,r),pt(b,-1,r),pt(b,1,r),pt(a,1,r),c,'paper',.722,.821);
  }
  for(const j of halves)q.quad(pt(j,-1,0),pt(j,1,0),pt(j,1,k),pt(j,-1,k),ink);
 }
}

function copper(q,x,y,z,w,d,h){
 const top=(a,b,k)=>[x+d*a*(.5-.189*k),y+h*k,z+w*b*(.5-.119*k)];
 for(const s of halves){
  for(let i=0;i<6;i++){
   const a=i/3-1,b=a+1/3;
   q.quad(top(s,a,0),top(s,b,0),top(s,b,1),top(s,a,1),'#e6eddb','copper');
   q.quad(top(a,s,0),top(b,s,0),top(b,s,1),top(a,s,1),'#d4ddca','copper');
  }
 }
 q.box(x,y+h,z,d*.645,.21,w*.775,'#436f63');
 q.box(x,y-.157,z,d+.231,.329,w+.325,'#465e55');
}

function arcade(q,x,z,w,h,n,rich,level=0){
 const step=w/n;
 for(let i=0;i<n;i++){
  const v=z+(i-(n-1)*.5)*step;
  q.panel(x,h*.532+level,v,step*.687,h*.757,'sash','#d3d7cc',Math.PI/2);
  q.box(x+.172,h*.099+level,v,.612,.194,step*.749,cream);
  if(!rich)continue;
  q.box(x+.213,h*.489+level,v-step*.444,.483,h,.311,'#c2ab87');
  q.box(x+.219,h*.879+level,v,.574,.31,step*.839,'#f4dfb4');
 }
}

// A stepped entrance bay, long stone galleries and flanking copper roofs
// follow the unequal setbacks of Kyoto City Kyocera Museum of Art.
function kyocera(p,o,full){
 const y=o.ground(958.477,-5088.97);
 const q=frame(p,995.93,y,-5088.97,Math.PI-.005);
 const sand='#b59a71',stone='#ddcba3';
 ashlar(q,0,0,.891,104.172,48.033);
 q.box(0,7.6,0,47.958,13.645,103.719,sand);
 for(const h of [1.319,6.941,13.737,14.378])q.box(0,h,0,48.875,.411,104.87,stone);
 for(const s of halves){
  arcade(q,24.025,31.387*s,38.973,5.444,11,full,1.432);
  arcade(q,24.025,31.387*s,38.973,6.227,11,full,7.337);
  q.box(0,8.386,s*46.737,47.99,15.112,10.316,stone);
  q.box(0,15.869,s*46.737,48.461,.306,10.731,sand);
  for(let i=-5;i<=5;i++)q.panel(i*4.031,8.217,s*51.986,3.179,9.829,'sash',cream,s>0?0:Math.PI);
  copper(q,0,16.141,46.737*s,11.107,49.31,2.602);
 }
 q.box(24.317,8.903,0,26.299,18.046,24.106,stone);
 q.box(24.318,18.292,0,26.852,.916,24.749,sand);
 q.box(24.317,19.637,0,21.463,2.159,21.269,stone);
 copper(q,24.317,20.941,0,23.748,23.257,3.979);
 arcade(q,37.498,0,20.321,10.539,7,true,6.134);
 q.panel(37.532,2.44,0,23.661,4.641,'sash',cream,Math.PI/2);
 q.box(38.857,4.781,0,4.642,.418,24.411,'#746c57');
 q.panel(37.771,5.842,0,10.368,2.177,'museum',cream,Math.PI/2);
 for(let i=-3;i<=3;i++)q.box(37.601,2.308,i*3.303,.272,4.573,.181,'#9d9279');
}

function western(p,o){
 for(const [x,z,yaw,w,d,h,key]of [[847.35,-5033.203,0,32.028,62.002,18.988,'modern'],
  [852.185,-5100.54,.061,46.208,27.709,17.74,'library']]){
  const q=frame(p,x,o.ground(x,z),z,yaw),library=key==='library';
  q.box(0,h/2-.96,0,d,h+2,w,library?'#dcc5a3':'#b2b5ad');
  q.box(0,h+.033,0,d+.734,.413,w+.578,'#85867f');
  for(const j of halves){
   for(let i=0;i<3;i++){
    const v=(i+.5)*h/3;
    q.box(0,v+h/6-.134,0,d+.271,.224,w+.347,'#cfc9b7');
    for(let k=-5;k<=5;k++)q.panel(k*d/11,v,j*(w/2+.029),d/11*.761,3.622,'sash',cream,j>0?0:Math.PI);
   }
  }
  const f=d/2;
  for(let i=0;i<3;i++)arcade(q,f+.025,0,w,h/3,library?11:8,library,i*h/3);
  if(library){
   copper(q,0,h+.398,0,w+.089,d,3.042);
   q.box(f+.643,6.746,0,1.863,13.832,10.633,'#e2cfab');
   for(let j=-1;j<=1;j++)q.panel(f+1.609,5.214,j*2.984,2.199,8.959,'sash',cream,Math.PI/2);
   q.panel(f+1.622,11.498,0,4.837,2.524,key,cream,Math.PI/2);
  }else{
   q.box(f+.65,4.923,0,2.891,.413,18.036,'#aba9a0');
   q.panel(f+.521,6.451,0,10.357,2.231,key,cream,Math.PI/2);
  }
 }
}

function avenue(p,o){
 const trees=[];
 for(const [x,z,u,v]of [[884,-5199,876,-5311],[919,-5199,911,-5313],[883,-5028,874,-5141],[940,-5027,932,-5147]]){
  for(let j=0;j<=10;j++){
   const a=x+(u-x)*j/10,b=z+(v-z)*j/10,y=o.ground(a,b);
   trees.push([a,b,3.897,y,y+5.924,Math.round(b*56),true]);
  }
 }
 const q=frame(p,953.041,o.ground(953,-5155),-5155,Math.PI);
 q.box(0,3.661,0,13.631,9.371,13.295,'#b9ae93');
 arcade(q,6.839,0,12.754,7.197,5,false);
 q.panel(6.874,5.798,0,3.784,1.037,'museum',cream,Math.PI/2);
 return canopy(p,o,trees,true,'Jingū-michi');
}

export function museumsSite(o){
 for(const s of halves)o.block(torii[0]+s*9.124,torii[1]-s*.644,3.421,3.437);
 return [
  ['Ōtorii',913,-5057,17,3,258,(p,f)=>otorii(p,o,f),63],
  ['Kyocera',992,-5089,38,59,187,(p,f)=>kyocera(p,o,f),83],
  ['Kyoto Library and MoMAK',852,-5072,34,56,159,p=>western(p,o)],
  ['Okazaki Park',911,-5182,43,169,116,p=>avenue(p,o)]
 ];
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

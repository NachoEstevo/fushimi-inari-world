// Four boat-shaped stones at Nijō, turtles at Kōjin and plovers at
// the delta. Shapes follow the prefecture's guide to the Kamo fords.
// https://www.pref.kyoto.jp/shinhakken/2407.html
import {riverY} from './kyoto-upper-kamo-profile.mjs';

const light='#c1bfaf',dark='#848779',edge='#6d7065';
const oval=(a,b,n=10)=>Array.from({length:n},(_,j)=>[a*Math.cos(Math.PI*2*j/n),b*Math.sin(Math.PI*2*j/n)]);
const square=[[-.5,-.46],[-.43,-.52],[.46,-.52],[.5,-.45],[.5,.49],[.45,.55],[-.44,.55],[-.5,.47]];

function block(p,at,outline,y,ink,base=-.42){
 const top=[0,y,0],n=outline.length;
 const point=(i,h,k)=>[outline[i%n][0]*k,h,outline[i%n][1]*k];
 for(let i=0;i<n;i++){
  const a=point(i,y,.93),b=point(i+1,y,.93);
  p.tri(at(...top),at(...a),at(...b),ink);
  p.quad(at(...point(i,y-.046,1)),at(...point(i+1,y-.046,1)),at(...b),at(...a),light,'grit');
  p.quad(at(...point(i,base,1.02)),at(...point(i+1,base,1.02)),
   at(...point(i+1,y-.046,1)),at(...point(i,y-.046,1)),dark,'grit',.51,.98);
 }
}
function turtle(p,at){
 const shift=(a,b)=>(x,y,z)=>at(x+a,y,z+b);
 block(p,shift(0,-.941),oval(.213,.339,8),-.053,dark);
 for(const s of [-1,1]){
  for(const z of [-.487,.49])block(p,shift(s*.544,z),oval(.158,.226,6),-.092,dark);
  block(p,shift(.108*s,-1.078),oval(.048,.058,5),-.021,'#494a41',-.089);
 }
 block(p,at,oval(.675,.912,14),-.023,'#9c9f91');
 for(const [k,h] of [[0,0],[-1,0],[1,0],[-.5,-1],[-.5,1],[.5,-1],[.5,1]]){
  const tile=shift(.356*k,.401*h);
  block(p,tile,oval(.194,.245,6),.016,light,-.024);
 }
}
function plover(p,at){
 const wing=[[0,-.72],[.221,-.608],[.257,-.297],[.59,-.498],[.71,-.214],[.522,.083],
  [.302,.154],[.206,.427],[.275,.704],[0,.61]];
 const body=wing.concat(wing.slice(1,-1).reverse().map(([x,z])=>[-x,z]));
 block(p,at,body,0,light);
 for(const s of [-1,1]){
  p.tri(at(.218*s,.003,-.16),at(.599*s,.003,-.285),at(.471*s,.003,.003),dark);
  p.tri(at(.044*s,.004,-.485),at(.132*s,.004,-.475),at(.118*s,.004,-.42),edge);
 }
}
function boat(p,at){
 const shell=[[-.49,.99],[-.49,-.84],[-.314,-1.37],[0,-1.798],[.314,-1.37],[.49,-.84],[.49,.99],[.382,1.412],[-.382,1.412]];
 block(p,at,shell,-.012,light);
 for(let j=0;j<shell.length;j++){
  const [x,z]=shell[j],[u,v]=shell[(j+1)%shell.length];
  const y=k=>.039+.248*Math.max(0,-k-.909);
  p.quad(at(x,y(z),z),at(u,y(v),v),at(u*.82,y(v),v*.92),at(x*.82,y(z),z*.92),light,'grit');
  for(const k of [1,.82]){
   const h=k===1?1:.92;
   p.quad(at(x*k,-.046,z*h),at(u*k,-.046,v*h),at(u*k,y(v),v*h),at(x*k,y(z),z*h),dark);
  }
 }
 for(const z of [-.76,.873])p.quad(at(-.42,.028,z),at(.42,.028,z),at(.42,.028,z+.24),at(-.42,.028,z+.24),'#a69f88','grit');
}
function approach(p,c,a,b,end){
 const sections=4;
 const at=(s,t,y)=>{const [x,z]=c.at(s,t);return [x,y,z];};
 for(let j=0;j<sections;j++){
  const u=a+(b-a)*j/sections,v=a+(b-a)*(j+1)/sections,h=c.height((u+v)*.5)-.009;
  const side=end?u:v;
  p.quad(at(u,-1.19,h),at(u,1.19,h),at(v,1.19,h),at(v,-1.19,h),j%2?light:'#b2ae9b','grit');
  p.quad(at(side,-1.19,h-.192),at(side,1.19,h-.192),at(side,1.19,h),at(side,-1.19,h),dark);
  for(const t of [-1.19,1.19])p.quad(at(u,t,h-.817),at(v,t,h-.817),at(v,t,h),at(u,t,h),dark,'masonry');
 }
}

export function steppingStones(p,c){
 const n=Math.round((c.end-c.start)/c.step);
 approach(p,c,0,c.start+.421,false);approach(p,c,c.end-.421,c.distance,true);
 for(let i=0;i<=n;i++){
  const d=c.start+(i+.5)*c.step;
  if(d>c.end)break;
  const at=(s,h,t)=>{
   const [x,z]=c.at(d+s,t);
   return [x,c.height(d)+h,z];
  };
  let length=.53;
  if(c.kind==='boats'&&[4,12,21,30].includes(i)){boat(p,at);length=1.37;}
  else if((c.kind==='turtles'||c.kind==='delta')&&i%6===2||c.kind==='plovers'&&i%11===7){
   turtle(p,at);length=.97;
  }else if((c.kind==='boats'||c.kind==='plovers'||c.kind==='delta')&&i%4===1){
   plover(p,at);length=.66;
  }else block(p,at,square,0,i%4===2?'#adaea4':'#bbb7a7');
  // A ripple gathers at the upstream face of each stone.
  const rim=(a,t)=>{
   const [x,z]=c.at(d+a,t);
   return [x,riverY(z)+.016,z];
  };
  for(const s of [-1,1])p.quad(rim(.56*s,.16),rim(.593*s,.188),rim(.44*s,-length),rim(.374*s,-length),'#badbd1');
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

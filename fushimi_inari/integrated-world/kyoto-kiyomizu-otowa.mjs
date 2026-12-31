import {frame,hips,oak,lamp} from './kyoto-kiyomizu-timber.mjs';

const dark='#3b392f',rock='#857d6c',bronze='#40574e';
function spout(q,x){
 // The upper lip, collars and a shadow inside the mouth keep each
 // stream distinct when viewed from directly under the stone beam.
 for(const [z,r,d,c] of [[.86,.199,.163,dark],[1,.135,.25,bronze],[1.26,.11,.132,'#638074']]){
  q.beam([x,3.27,z],[x,3.23,z+d],r,c,8,true);
 }
 q.beam([x,3.246,1.329],[x,3.15,1.403],.119,bronze,8,true);
 q.beam([x,3.169,1.4],[x,3.135,1.403],.093,dark,8,true);
}

function trough(q){
 const flat='#a79e8c';
 for(const h of [-.033,.353,.783]){
  const length=h<0?5.18:h<.4?4.297:3.26;
  q.box(0,h,-1.631,length,.522,1.55,rock);
  q.box(0,h+.234,-1.631,length+.05,.103,1.559,flat);
  q.box(0,h+.056,-.849,length,.29,.046,dark);
 }
 // Racks of long-handled ladles set off the edge of the stone lip.
 for(const s of [-1,1]){
  const u=2.417*s,z=1.479;
  q.box(u,-.07,z,.896,.19,1.44,rock);
  q.box(u,.48,z,.66,.97,.514,dark);
  for(const d of [-.31,.31])q.box(u+d,.59,z,.056,1.18,.659,bronze);
  q.box(u,.93,z,.77,.095,.669,'#738579');
  for(let j=0;j<4;j++){
   const x=u-.23+j*.154;
   q.beam([x,.132,z+.22],[x,1.493,z-.275],.019,'#b7c0b1');
   q.beam([x,1.442,z-.298],[x,1.585,z-.272],.093,'#adb9b1',6,true);
   q.beam([x,1.579,z-.272],[x,1.6,z-.272],.081,'#516369',6,true);
  }
 }
}

function stoneWall(p,x,z,w,h,rows,front){
 for(let j=0;j<rows;j++){
  const y=h*j/rows,n=Math.ceil(w/.95),shift=j%2*.5;
  for(let i=0;i<n+(shift?1:0);i++){
   const a=x+w*(Math.max(0,i-shift)/n-.5),b=x+w*(Math.min(n,i+1-shift)/n-.5);
   const d=z+.032*Math.cos(13.12*i+7.89*j),v=h/rows;
   const tint=['#777164','#717059','#8f826e','#726961','#636558','#5b6551'][(i+3*j)%6];
   p.quad([a,y,d],[b,y,d],[b,y+v,d],[a,y+v,d],tint,'stone',.717,1.042);
   p.quad([a,y+v,d],[b,y+v,d],[b,y+v,z-.128],[a,y+v,z-.128],'#958d7a','stone');
   p.quad([a,y,d],[a,y,z-.128],[a,y+v,z-.128],[a,y+v,d],dark,'stone');
   if(!front&&i%2===j%3)for(let k=0;k<4;k++){
    const t=a+k*.145;
    p.tri([t,y+v,d+.039],[t+.21,y+v,d+.039],[t+.13,y+v*(.32+.237*k),d+.051],k%2?'#616f38':'#45572d');
   }
  }
 }
}

export function waterfall(p,full){
 const q=frame(p,1146.55,99.73,-3037.08,-1.756);
 q.box(0,-.432,-.96,5.57,.44,5.04,'#456059');
 q.box(0,1.562,-2.95,5.76,3.7,.61,dark);
 q.box(0,3.34,-1.32,6.17,.62,4.31,rock);
 q.box(0,3.751,-1.29,6.48,.23,4.52,'#afaa92');
 q.box(0,3.041,-1.13,6.36,.17,4.181,dark);
 for(const x of [-2.59,2.59]){
  q.box(x,1.37,-1.21,.39,3.39,.412,rock);
  q.box(x,4.49,-1.09,.227,1.51,.231,oak);
  q.box(x,.31,-1.21,.578,.672,.61,dark);
  q.box(x,2.823,-1.21,.732,.362,.69,'#998a75');
 }
 if(full){
  stoneWall(q,0,-2.574,5.51,3.24,7,false);
  stoneWall(frame(q,0,3.101,0,0),0,.891,6.21,.48,1,true);
  // A damp embankment on either side of the spring hides the seam
  // between the level basin and the much steeper forested hillside.
  for(const s of [-1,1]){
   const x=s*5.41;
   const wall=frame(q,x,-.463,-4.857,.094*s);
   wall.box(0,1.75,-.42,5.69,4.42,.78,dark);
   stoneWall(wall,0,.029,5.72,4.31,7,false);
   wall.box(0,4.29,-.13,5.76,.159,.78,'#83806c');
   for(let j=0;j<6;j++)wall.box(-2.39+j*.955,4.72,-.11,.151,.991,.166,oak);
   wall.box(0,5.16,-.11,5.79,.16,.206,oak);
   q.box(2.585*s,4.33,-.84,.42,.22,.52,oak);
  }
  q.box(0,4.67,-1.91,5.38,1.72,2.73,'#443324');
  for(const x of [-1.84,-.92,0,.92,1.84]){
   q.panel(x,4.32,-.511,.86,1.09,'lattice');
   q.box(x+.46,4.39,-.49,.106,1.16,.194,oak);
  }
  for(const x of [-2.07,2.07])lamp(q,x,4.24,-.21,.223);
  trough(q);
 }
 hips(frame(q,0,0,-1.08,0),7.83,5.61,5.273,1.95,full,'bark');
 for(const x of [-1.65,0,1.65]){
  spout(q,x);
  q.beam([x,3.132,1.413],[x,.012,1.451],.033,'#b0d8dc',5);
  if(!full)continue;
  q.beam([x-.011,3.11,1.436],[x+.023,.021,1.474],.013,'#ecfafa');
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,r=.161+.036*Math.sin(5.76*j);
   const pt=(a,h=0)=>[x+Math.cos(a)*r,h-.055,1.444+Math.sin(a)*r];
   q.tri([x,.011,1.451],pt(a),pt(a+.51,.032),'#e7faff');
  }
 }
 q.panel(0,3.793,1.026,1.89,.647,'amida');
}

// A single rigid displacement for the narrow highlights and foam keeps the
// animation independent of frame rate without rewriting buffers or UVs.
export function spray(p){
 const q=frame(p,1146.55,99.73,-3037.08,-1.756);
 for(const x of [-1.65,0,1.65]){
  for(let i=0;i<16;i++){
   const t=i*.386+1.26*x,r=.073+.184*Math.abs(Math.cos(t*5));
   const pt=(a,h,k=1)=>[x+k*Math.cos(a)*r,h,1.444+Math.sin(a)*r*k];
   q.tri(pt(t,-.048),pt(t+.331,-.039),pt(t,.139*Math.sin(t*2.83),.635),'#e1f8ff');
   const h=.15+i*.172;
   q.beam([x+.018*Math.sin(5*t),h,1.462],[x,h+.089,1.464],.011,'#f3ffff',3);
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

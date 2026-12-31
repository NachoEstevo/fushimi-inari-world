import {frame,ink,oak,white,gold} from './kyoto-kiyomizu-timber.mjs';
import {lamps,benches} from './kyoto-maruyama-walk.mjs';
const dark='#43504a',stone='#9c9584',pine='#845432';
const signs=[
 [602.917,-4036.446,-1.323,'gate'],[707.173,-4053.676,.939,'shidare'],
 [726.117,-4048.686,-2.21,'hyotan'],[751.56,-4048.017,-2.257,'falls'],
 [849.37,-4034.52,2.724,'falls'],[692.53,-4076.516,-2.967,'shidare']
];
function bench(p,full){
 for(const s of [-1,1]){
  const x=s*.731;
  p.box(x,.201,0,.199,.63,.389,dark);
  if(full)p.beam([x,.196,-.146],[x,.972,-.317],.057,dark);
 }
 if(!full){p.box(0,.561,0,1.998,.12,.584,oak);return;}
 p.box(0,.514,0,1.98,.081,.527,ink);
 for(let j=0;j<4;j++){
  const z=-.209+j*.142;
  p.quad([-1.01,.565,z-.064],[1.01,.565,z-.064],[1.01,.565,z+.064],[-1.01,.565,z+.064],pine,'grain');
 }
 for(let j=0;j<2;j++)p.box(0,.842+j*.166,-.233-j*.05,2.016,.143,.086,oak);
}

function lantern(p,x,y,z,full){
 p.beam([x,y-.13,z],[x,y+.476,z],.168,stone,6);
 p.beam([x,y+.43,z],[x,y+2.955,z],.087,dark,6);
 p.box(x,y+2.896,z,.481,.107,.494,dark);
 p.box(x,y+3.203,z,.335,.521,.342,'#ffe4a4');
 for(let j=0;j<4;j++){
  const a=Math.PI*.5*j;
  p.panel(x+.176*Math.sin(a),y+3.21,z+.176*Math.cos(a),.311,.456,'lantern',white,a);
  if(full){
   const edge=k=>[x+.437*Math.sin(a+k),y+3.533,z+.437*Math.cos(a+k)];
   p.tri(edge(-.7854),edge(.7854),[x,y+3.867,z],dark);
  }
 }
 p.box(x,y+3.498,z,.657,.089,.661,dark);
}

function yukimi(q){
 for(const x of [-.314,.314])for(const z of [-.314,.314])q.beam([x*1.391,0,z*1.391],[x,.763,z],.158,stone,5);
 q.box(0,.764,0,1.33,.227,1.211,stone);
 q.box(0,1.161,0,.803,.621,.811,'#675f51');
 const pt=j=>[1.339*Math.sin(j*.7854),1.593,1.339*Math.cos(j*.7854)];
 for(let i=0;i<8;i++){
  q.tri(pt(i),pt(i+1),[0,2.01,0],stone);
  q.beam(pt(i),pt(i+1),.112,'#797762');
  if(i%2)continue;
  const a=i*.7854;
  q.panel(.411*Math.sin(a),1.165,.411*Math.cos(a),.56,.412,'lantern',white,a);
 }
 q.beam([0,1.927,0],[0,2.25,0],.21,stone,6,true);
}
export function parkObjects(p,grade,full,left,right){
 const here=x=>x>=left&&x<right;
 for(const [x,z,a] of benches)if(here(x))bench(frame(p,x,grade(x,z),z,a),full);
 for(const [x,z] of lamps)if(here(x))lantern(p,x,grade(x,z),z,full);
 for(const [x,z,a,key] of signs){
  if(!here(x))continue;
  const q=frame(p,x,grade(x,z),z,a);
  q.box(0,1.268,0,2.588,.644,.151,ink);
  q.panel(0,1.268,.097,2.471,.573,key);
  for(const s of [-1,1])q.box(.978*s,.756,-.137,.138,1.831,.148,oak);
 }
 for(const [x,z] of [[752.75,-4031.54],[732.52,-4046.58],[780.66,-4051.36],[845.99,-4049.31]]){
  if(here(x))yukimi(frame(p,x,grade(x,z)-.077,z,.266));
 }
 const x=727.875,z=-4070.819,y=grade(x,z);
 if(!here(x))return;
 p.box(x,y+1.521,z,.671,3.062,.62,stone);
 p.box(x,y+3.31,z,1.81,.929,.578,dark);
 p.panel(x,y+3.331,z+.314,1.764,.822,'clock');
 p.box(x,y+3.838,z,2.129,.16,.723,gold);
}
export function gardenBounds(block,trees){
 for(const {x,z,r} of trees)if(r>2)block(x,z,r*.126,r*.126);
 for(const [x,z] of lamps)block(x,z,.327,.327);
 for(const [x,z,a] of benches)block(x,z,1.827*Math.abs(Math.cos(a))+.316,1.827*Math.abs(Math.sin(a))+.316);
 for(const [x,z,a] of signs)block(x,z,2.159*Math.abs(Math.cos(a))+.164,2.159*Math.abs(Math.sin(a))+.164);
 for(const [x,z] of [[752.75,-4031.54],[732.52,-4046.58],[780.66,-4051.36],[845.99,-4049.31],[727.875,-4070.819]]){
  block(x,z,1.46,1.46);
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

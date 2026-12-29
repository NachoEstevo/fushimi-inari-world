import {clayDisplays} from './hommachi-tanka-clay.mjs';

const timber='#513427',rail='#372822',stone='#a8a5a1',lacquer='#832526';

// The three inset plaster panels have notched corners. Model the bevel
// instead of adding painted lines to the shared stucco field.
function moulding(d,x,w){
 const rim=(r,z)=>{
  const s=w/2+r,t=.426+r,u=.078;
  return [[-s+u,t],[s-u,t],[s,t-u],[s,-t+u],[s-u,-t],[-s+u,-t],[-s,-t+u],[-s,t-u]].map(
   ([a,b])=>[x+a,.665+b,z]);
 };
 const inner=rim(0,.044),edge=rim(.015,.076),outer=rim(.039,.044);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  d.quad(inner[i],inner[j],edge[j],edge[i],'#b4b0ae','paper',.51,.87);
  d.quad(edge[i],edge[j],outer[j],outer[i],'#dfdedd','paper',.96,.41);
 }
}

function displayCase(d,pane,a,b,panels){
 const w=b-a,x=(a+b)*.5;
 d.block(x,.532,-.441,w,1.25,.97,'#dfdfdd','limewash');
 d.block(x,.087,-.44,w,.12,.993,stone,'paving');
 for(let j=0;j<panels;j++)moulding(d,a+w*(j+.5)/panels,w/panels-.186);
 d.block(x,1.156,-.473,w,.108,1.126,'#593e31','board');
 d.block(x,1.222,-.452,w-.029,.044,.941,'#cc985c','board');
 d.block(x,1.253,-.419,w-.084,.018,.542,lacquer,'linen');
 d.block(x,1.194,.077,w-.016,.022,.047,'#966441','paper','rail');
 d.panel(x,1.868,-.94,w,1.473,'wall','#683c25');
 d.block(x,2.402,-.432,w,.107,1.027,timber,'board');
 d.block(x,2.333,-.412,w-.087,.044,.058,'#ffe7b7','opal');
 for(const s of [-1,1]){
  d.block(x+s*(w/2-.04),1.777,-.88,.08,1.146,.16,timber,'board','post');
  d.block(x+s*(w/2-.018),1.768,.027,.041,1.182,.048,rail,'board','post');
 }
 const div=panels===1?[a,b]:[a,1.253,2.695,b];
 for(let i=0;i<div.length-1;i++){
  const l=div[i],r=div[i+1];
  const u=(l+r)*.5;
  d.panel(u,1.802,-.924,r-l-.049,1.149,'screen','#805737');
  pane(u,1.198,.011,r-l-.017,1.165,div.length<3?.886:0);
  if(i)d.block(l,1.787,.022,.027,1.173,.042,'#725a47','paper','post');
 }
 if(panels>1){
  // Close the glass return alongside the recessed doorway.
  const y=1.787;
  d.quad([a,1.185,.012],[a,1.185,-.928],[a,2.337,-.928],[a,2.337,.012],timber,'wall');
  d.block(a-.009,y,-.404,.047,1.143,.054,'#795038','paper','post');
 }
}

function curtain(p){
 const left=-2.292,w=1.397,top=2.383;
 // Three free drops share the vertical lettering. Fold the dye around
 // each ridge, leaving the top stitched edge aligned with the rod.
 for(let j=0;j<3;j++){
  const a=left+j*w/3+.005,b=a+w/3-.01;
  const section=(k,t)=>{
   const u=k/6;
   const x=a+u*(b-a)+(1-t)*.014*Math.sin(j*3.54+k*.776);
   const z=.137+.055*Math.cos(u*5.84-j*2.1)*(1-t*.895)+.014*t;
   const low=.932+.045*Math.sin(j*4.34+u*2.21);
   return [x,low+(top-low)*t,z];
  };
  for(let k=0;k<6;k++){
   const color=k===0||k===5?'#e2b3a8':'#fff';
   p.quad(section(k,0),section(k+1,0),section(k+1,1),section(k,1),color,'curtain',1.19,.61,color,(j+k/6)/3,(j+(k+1)/6)/3);
  }
 }
 for(let j=0;j<11;j++){
  const x=(j-5)*.734;
  for(const [a,b,l,r]of [[-.365,-.072,0,.05],[-.072,.072,.05,.95],[.072,.365,.95,1]]){
   p.quad([x+a,2.341,.314],[x+b,2.341,.314],[x+b,2.621,.306],[x+a,2.621,.306],'#fff','valance',1.21,.63,'#fff',l,r);
  }
 }
}

export function tankaFront(d,p,{pane}){
 d.panel(0,1.312,-1.97,8.13,2.886,'wall','#2d201d');
 d.block(0,2.618,-.542,8.123,.292,1.654,timber,'board');
 d.block(0,2.658,.302,8.153,.086,.166,rail,'board');
 d.block(0,2.364,.145,8.09,.027,.068,timber,'board');
 for(const x of [-4.014,4.014])d.block(x,1.285,-.536,.092,2.698,1.197,rail,'board','post');
 displayCase(d,pane,-3.997,-2.464,1);
 displayCase(d,pane,-.754,3.997,2);
 clayDisplays(d,p);
 // Shaded threshold seen below the noren. The OSM street edge remains
 // the limit of the exterior scene, with no invented public interior.
 d.block(-1.609,.024,-.923,1.72,.107,2.173,'#79695b','paper');
 d.quad([-2.468,.081,.063],[-.75,.081,.063],[-.75,.081,-1.979],[-2.468,.081,-1.979],'#65564c','tile',.78,.13);
 for(const x of [-2.47,-.75]){
  d.block(x,1.282,-1.459,.115,2.495,1.171,'#55352a','board','post');
  d.block(x,1.771,-.854,.09,1.221,.132,timber,'board','post');
 }
 for(const x of [-2.051,-1.167]){
  d.panel(x,1.185,-1.915,.842,2.16,'lattice','#795239');
  d.block(x,.333,-1.792,.858,.58,.084,timber,'wall');
 }
 d.block(-1.61,.111,-1.407,1.713,.104,1.074,'#3e261e','board');
 curtain(p);
 d.block(-.004,1.559,.183,.428,1.68,.116,timber,'board');
 p.panel(-.004,1.559,.246,.385,1.627,'tablet');
 // A small red box at the left jamb is visible in the municipal photograph.
 d.block(-3.995,.54,.127,.152,.749,.176,'#bd2d1e');
 d.block(-3.994,.807,.222,.126,.029,.021,rail);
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

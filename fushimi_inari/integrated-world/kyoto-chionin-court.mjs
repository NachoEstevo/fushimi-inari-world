import {annexes} from './kyoto-chionin-access.mjs';
import {accent,bracket,copper,cornice,dark,deep,end,frame,lotFrame,oak,paper,
 paperLamp,pillar,sign,spandrel,stone,tile} from './kyoto-chionin-timber.mjs';

// The low four-sided skirts on the pagoda and the courtyard wash stand
// share swept corners. All faces stay in the opaque timber batch.
function skirt(q,y,w,d,h,m,paint='#c0c9bd'){
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
  const pt=(t,v,drop=0)=>[(s*t+c)*w*.5*(1-v),
   y+v*h*(.59+.41*v)+.046*w*Math.abs(t)**3*(1-v)-drop,(c*t-s)*d*.5*(1-v)];
  for(let i=0;i<m;i++){
   const u=i*2/m-1,v=(i+1)*2/m-1;
   q.quad(pt(u,0),pt(v,0),pt(v,.493),pt(u,.493),paint,'kawara');
   q.quad(pt(u,.493),pt(v,.493),pt(v,.939),pt(u,.939),paint,'kawara');
   q.quad(pt(u,0,.228),pt(v,0,.228),pt(v,0),pt(u,0),'#c4c8c5','endTiles');
   q.quad(pt(u,0,.228),pt(v,0,.228),pt(v,.37,.33),pt(u,.37,.33),end,'soffit',.62,.84);
  }
  q.beam(pt(1,0,-.044),pt(1,.514,-.053),.131,tile,5);
  q.beam(pt(1,.514,-.053),pt(1,1,-.053),.128,tile,5);
 }
 q.box(0,y-.17,0,w*.716,.276,d*.716,deep);
 q.box(0,y+h-.091,0,w*.073,.213,d*.073,tile);
}

function reito(p,plan,ground){
 const {q}=lotFrame(p,plan,191036871,1,2,ground);
 const chalk='#ebe3d0';
 q.box(0,-.612,0,9.77,2.977,9.61,stone);
 q.box(0,.927,0,10.068,.223,9.903,'#d9d3bf');
 q.box(0,3.073,0,7.77,4.107,7.77,chalk);
 for(const s of [-1,1]){
  for(let i=-1;i<=1;i++){
   q.panel(3.901*s,2.734,i*2.314,2.093,2.892,'lattice','#c4b8a2',s*Math.PI/2);
   q.panel(i*2.314,2.734,3.901*s,2.093,2.892,'lattice','#c4b8a2',s>0?0:Math.PI);
  }
  for(const t of [-1,1])q.box(3.864*s,2.923,3.864*t,.461,4.091,.461,'#9d8a6e');
 }
 q.box(0,4.231,0,8.29,.342,8.29,oak);
 q.box(0,4.757,0,8.807,.519,8.807,'#b49978');
 skirt(q,5.36,12.081,11.92,2.968,6,'#aac1ab');
 q.beam([0,6.579,0],[0,7.528,0],3.183,chalk,16,true);
 q.beam([0,7.528,0],[0,10.361,0],2.812,chalk,16);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,x=2.797*Math.sin(a),z=2.797*Math.cos(a);
  q.beam([x,7.447,z],[x,10.197,z],.091,oak);
  q.panel(x,8.784,z,.832,1.957,'lattice','#c8a87d',a);
 }
 q.beam([0,9.948,0],[0,10.488,0],3.338,deep,16,true);
 skirt(q,10.787,10.812,10.812,3.546,6,'#a7bba6');
 q.beam([0,14.079,0],[0,19.319,0],.115,copper,8,true);
 for(let i=0;i<9;i++)q.beam([0,14.847+i*.393,0],[0,14.951+i*.393,0],.646-i*.039,copper,9,true);
 q.beam([0,14.048,0],[0,14.462,0],.753,copper,8,true);
 q.beam([0,18.461,0],[0,18.726,0],.221,accent,8,true);
}

function purification(p,ground){
 const x=930.42,z=-4199.32;
 const q=frame(p,x,ground(x,z)+.104,z,-.029);
 q.box(0,-.138,0,5.656,.49,6.588,stone);
 q.box(0,.199,0,3.476,.23,3.902,'#8f8676');
 q.box(0,.536,0,2.858,.589,3.241,'#8d887b');
 q.box(0,.904,0,3.06,.188,3.452,'#c6bcaa');
 q.box(0,1.002,0,2.692,.019,3.098,'#71978a');
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   pillar(q,2.29*s,2.528*t,.071,2.864,.159);
   bracket(q,2.29*s,2.927,2.528*t,.228,s,2);
  }
  q.box(0,2.995,2.516*s,5.312,.267,.24,deep);
  q.box(2.319*s,3.123,0,.297,.243,5.766,oak);
  q.beam([s*.974,1.136,-1.731],[s*.974,1.136,1.731],.048,'#ab945b',6);
  for(let j=-2;j<=2;j++){
   q.beam([s*.706,1.192,j*.476],[s*1.629,1.192,j*.476-.069],.019,'#ddbc7a');
   q.beam([s*.792,1.194,j*.476],[s*.792,1.302,j*.476],.084,'#bb8e59',7,true);
  }
 }
 // The bronze spout bends down over the water line.
 q.beam([0,1.006,0],[0,1.529,-.068],.117,copper,8);
 q.beam([0,1.522,-.062],[.251,1.627,-.066],.123,copper,7);
 q.beam([.172,1.627,-.066],[.427,1.556,-.071],.073,'#496951',7);
 q.beam([.427,1.562,-.071],[.451,1.009,-.071],.017,'#b0dce2',4);
 skirt(q,3.631,6.689,7.448,1.582,3);
}

function rest(p,ground){
 const x=910.7,z=-4181.27;
 const q=frame(p,x,ground(x,z)+.109,z,-1.585);
 q.box(0,-.227,0,3.366,.548,14.179,stone);
 for(let i=-2;i<=2;i++){
  for(const s of [-1,1])q.box(s*1.303,1.492,i*3.116,.144,2.987,.144,oak);
  if(i===2)continue;
  const u=(i+.5)*3.116;
  q.box(0,.49,u,.765,.113,2.896,oak);
  for(const s of [-1,1])q.box(0,.274,u+s*1.169,.562,.387,.113,deep);
 }
 q.box(0,2.849,0,2.994,.253,13.402,dark);
 cornice(q,0,3.193,0,14.804,4.03,1.091);
}

function pavilion(p,plan,ground,id,i,j,h){
 const {q,w,d}=lotFrame(p,plan,id,i,j,ground);
 const main=id===171683188,stamp=id===479511412,n=Math.max(2,Math.floor(w/3.053));
 const face=main?4.531:d*.276,back=main?-7.11:-d*.389;
 q.box((back+face)/2,-1.607,0,face-back+.531,4.319,w*.853,stone);
 q.box((back+face)/2,h*.49,0,face-back,h-.304,w*.821,main?deep:'#d9c7a6');
 for(const s of [-1,1]){
  const x=s>0?face+.019:back-.019;
  for(let i=0;i<n;i++){
   const z=((i+.5)/n-.5)*w*.808;
   q.panel(x,h*.459,z,w*.808/n-.054,h*.508,i%3?'lattice':'door',paper,s*Math.PI/2);
   if(s>0)q.box(x+.082,h*.478,z-w*.403/n,.17,h-.402,.179,oak);
  }
  for(let i=0;i<3;i++){
   q.panel((back+face)/2+(i-1)*(face-back)/3,h*.434,s*(w*.411+.025),
    (face-back)/3-.11,h*.476,'lattice','#bca47d',s>0?0:Math.PI);
  }
  q.box((back+face)/2,h-.557,s*w*.409,face-back+.281,.27,.176,dark);
  q.box(x,h-.517,0,.24,.34,w*.862,oak);
 }
 if(stamp){
  q.box(face+.261,1.056,0,.745,.151,w*.761,end);
  sign(q,face+.274,2.311,0,1.178,.742,'stamp');
  for(const s of [-1,1])paperLamp(q,face+.397,2.018,w*.359*s,.143);
 }
 if(main){
  spandrel(q,face+.202,h-.915,0,w*.811,.774);
  for(const s of [-1,1])pillar(q,7.871,s*3.84,.071,h-1.371,.218);
  cornice(q,6.639,h-.81,0,9.991,6.211,1.815);
 }
 cornice(q,main?-1.127:0,h,0,w,main?d-2.351:d,h*.518);
}

export function precinct(p,plan,ground){
 reito(p,plan,ground);purification(p,ground);rest(p,ground);
 pavilion(p,plan,ground,479511412,1,2,3.036);
 pavilion(p,plan,ground,171683188,7,0,6.711);
 pavilion(p,plan,ground,328903259,0,1,5.244);
}

export function annex(p,plan,ground,side){
 if(side===0)pavilion(p,plan,ground,428018310,1,2,3.338);
 for(const [x,z,w,d,yaw,h]of annexes){
  if((x<897?0:x<1022?1:2)!==side)continue;
  const q=frame(p,x,ground(x,z)+.054,z,yaw);
  q.box(0,(h-3.67)*.5,0,d*.787,h+2.877,w*.813,'#c3af90');
  q.box(0,.119,0,d*.796,.881,w*.826,'#8d8069');
  for(const s of [-1,1]){
   const n=Math.max(1,Math.round(w/3.429));
   for(let i=0;i<n;i++){
    const u=(i+.5)/n-.5;
    q.panel(s*d*.397,h*.461,u*w*.81,w*.792/n-.105,h*.418,'lattice','#ddc49d',s*Math.PI/2);
   }
   q.box(0,h*.66,s*w*.41,d*.793,h*.027,.209,oak);
   q.box(0,h-.487,s*w*.396,d*.813,.284,.227,deep);
   q.box(s*d*.414,h-.463,0,.284,.227,w*.83,deep);
   const k=d*.244;
   for(let i=0;i<n;i++){
    const a=i/n-.5,b=(i+1)/n-.5;
    const pt=(v,y)=>[s*(1-y)*d*.506,h+y*k,v*w];
    q.quad(pt(a,0),pt(b,0),pt(b,1),pt(a,1),paper,'kawara');
   }
   q.tri([-.506*d,h,w*.5*s],[.506*d,h,w*.5*s],[0,h+k,w*.5*s],'#cec1ad');
  }
  q.box(0,h-.112,0,d,.223,w,tile);
  q.box(0,h+d*.248,0,.172,.263,w+.146,tile);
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

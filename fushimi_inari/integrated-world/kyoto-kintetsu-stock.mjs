import {cityUV} from './kyoto-central-prints.mjs';

// An original short Kyoto-line commuter. The faceted glazing, corner
// lights and cream/red livery refer to the contemporary four-car units.
// https://www.kintetsu.jp/kouhou/Train/8a-1a-6a.html
const cream='#f0edda',red='#b53330',dark='#202e35',iron='#45535b';
const metal='#a6b1b1',black='#17252d',blue='#577586',silver='#d6d8d1';
// Crop the bilingual destination from the station heading on the shared
// sheet, omitting its JR mark. The materials remain owned by the street.
export const kintetsuUV={...cityUV,destination:[204/2048,1-135/1024,693/2048,1-16/1024]};

function cab(p,dir){
 const at=(h,w,t=0)=>[dir*(10.196+t),h,-dir*w];
 const mask=[[-.841,3.68],[.841,3.68],[1.308,3.24],[1.308,1.742],
  [.951,1.109],[-.951,1.109],[-1.308,1.742],[-1.308,3.24]];
 const q=(i,k=1,t=0)=>at(2.4+(mask[i][1]-2.4)*k,mask[i][0]*k,t);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  p.tri(q(i),q(j),at(2.4,0),dark);
  p.quad(q(i,1,-.461),q(j,1,-.461),q(j),q(i),i===0||i===4?metal:red);
  p.quad(q(i),q(j),q(j,.945,.024),q(i,.945,.024),i===0||i===4?cream:red);
 }
 const face=(h,u,w,b,ink,t=.034,key='paper')=>p.panel(...at(h,u,t),w,b,key,ink,dir*Math.PI/2);
 face(2.33,0,.607,1.928,iron);
 face(2.472,0,.512,1.169,black,.052);
 face(2.829,0,.457,.414,blue,.058);
 face(3.364,0,1.067,.255,'#fff',.056,'destination');
 for(const s of [-1,1]){
  const x=.734*s;
  face(2.492,x,.709,1.178,black);
  face(2.649,x,.659,.791,blue,.046);
  p.quad(at(2.879,.422*s,.052),at(2.694,1.054*s,.052),
   at(3.015,1.054*s,.052),at(3.015,.422*s,.052),'#7895a0');
  p.beam(at(2.027,1.054*s,.078),at(2.539,.503*s,.078),.021,dark,3);
  face(1.662,x,.602,.362,black,.047);
  face(1.464,x,.592,.047,silver,.052);
  for(const u of [.637,.88]){
   face(1.692,u*s,.178,.144,dir>0?'#fff2ca':'#e23725',.052,dir>0?'lamp':'beacon');
  }
  face(2.398,1.179*s,.047,1.465,dir>0?'#fdf0dd':'#d84b32',.041,dir>0?'lamp':'beacon');
  p.quad(at(1.128,1.381*s,-.39),at(1.816,1.381*s,-.39),at(1.734,1.306*s),at(1.118,.955*s),cream);
  face(.647,.782*s,.625,.182,metal,.012,'vent');
 }
 p.box(dir*9.976,.781,0,.432,.657,2.434,iron);
 p.box(dir*10.203,.698,0,.256,.26,.57,black);
 p.box(dir*10.298,.728,0,.104,.15,.351,metal);
}

function fittings(p,cab){
 for(const s of [-1,1]){
  const x=s*6.84;
  p.box(x,.491,0,3.19,.713,1.938,dark);
  for(const t of [-1,1]){
   p.box(x,.401,.7175*t,2.972,.802,.175,iron);
   p.box(x,.631,1.045*t,2.83,.266,.156,metal);
   p.panel(x,.343,1.038*t,2.625,.281,'vent',iron);
  }
  if(s!==cab)p.box(s*10.16,2.337,0,.389,2.519,1.621,dark);
  p.box(s*3.6,3.815,0,4.729,.392,1.961,metal);
  for(const side of [-1,1]){
   p.panel(s*3.6,3.89,side*.989,4.11,.181,'vent',silver);
   const u=3.6*s+side*1.08;
   p.quad([u-.91,4.017,.8],[u+.91,4.017,.8],[u+.91,4.017,-.8],[u-.91,4.017,-.8],silver,'vent');
  }
 }
 if(cab)return;
 for(const s of [-1,1]){
  p.box(7.997,3.828,s*.604,1.816,.194,.164,iron);
  p.beam([7.295,3.89,s*.604],[8.775,4.473,0],.065,dark,4);
  p.beam([8.775,4.473,0],[7.473,5.082,s*.491],.055,iron,4);
 }
 p.box(7.473,5.127,0,.181,.104,1.818,black);
}

export function kintetsuCar(p,end){
 const centre=-end*.117,span=end?19.739:19.98;
 p.box(0,.812,0,19.55,.541,2.289,iron);
 p.box(centre,2.367,0,span,2.626,2.769,cream);
 p.box(centre,2.466,0,span+.01,1.283,2.781,red);
 p.box(centre,3.692,0,span,.119,2.395,metal);
 p.quad([-9.903,-.059,1.393],[9.903,-.059,1.393],[9.903,-.059,-1.393],[-9.903,-.059,-1.393],dark);
 for(const side of [-1,1]){
  const panel=(u,h,w,b,c,k=.014,print='paper')=>p.panel(u,h,(1.39+k)*side,w,b,print,c,side<0?Math.PI:0);
  const start=centre-span/2,finish=centre+span/2;
  p.quad([start,3.563,1.39*side],[finish,3.563,1.39*side],
   [finish,3.752,1.196*side],[start,3.752,1.196*side],silver);
  panel(centre,1.139,span,.139,red);
  panel(centre,1.729,span,.051,red);
  panel(centre,3.339,span,.107,red);
  for(let j=0;j<4;j++){
   const u=(j-1.5)*4.745;
   panel(u,2.209,1.572,2.118,iron);
   panel(u,2.224,1.478,2.013,cream,.024);
   for(const s of [-1,1]){
    const x=u+.344*s;
    panel(x,2.494,.587,1.115,black,.038);
    panel(x,2.554,.471,.874,blue,.046);
   }
   panel(u,2.196,.035,2.001,dark,.053);
   if(j===3)continue;
   const a=u+2.37;
   panel(a,2.497,2.926,1.149,dark);
   panel(a,2.532,2.824,1.013,blue,.021);
   panel(a,2.928,2.777,.175,'#a5b7b1',.03);
   panel(a,2.483,.064,1.094,dark,.039);
   panel(a,2.986,2.667,.048,'#fff1d4',.044,'lamp');
   // Occluded seat backs and a few passenger silhouettes are in the
   // window plane, without independent meshes behind the glass.
   for(let k=0;k<3;k++){
    const x=a-.88+k*.848;
    panel(x,2.202,.511,.317,k%2?iron:'#394a52',.041);
    if((j+k+end+side)%3===0)panel(x+.058,2.432,.218,.266,dark,.044);
   }
  }
  for(const s of [-1,1]){
   panel(s*8.782,2.493,1.272,1.141,dark);
   panel(s*8.782,2.534,1.16,.931,blue,.027);
   if(s===end)panel(s*8.782,3.224,.896,.215,'#fff',.035,'destination');
  }
 }
 fittings(p,end);
 if(end)cab(p,end);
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

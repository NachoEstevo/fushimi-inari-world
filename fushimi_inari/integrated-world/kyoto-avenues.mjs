import {railParts} from './keihan-rail-parts.mjs';
import {streetUV,shopSigns} from './kyoto-avenue-prints.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';

const ink='#253335',silver='#acaea4',cedar='#61402b',copper='#a97b51',paper='#e3d9bc';
const shopColors=new Map(shopSigns.map(([id,,,tint])=>[id,tint]));

function front(p,ground,{x,z,w,a,style,clearance}){
 const sin=Math.sin(a),cos=Math.cos(a),y=ground(x,z)+.042;
 const pt=(u,h,v)=>[x+cos*u+sin*v,y+h,z+cos*v-sin*u];
 const box=(u,h,v,b,l,d,c)=>p.box(...pt(u,h,v),b,l,d,c,a);
 const panel=(u,h,v,b,l,key,tint='#fff')=>p.panel(...pt(u,h,v),b,l,key,tint,a);
 const seed=Math.abs(Math.round(x*31+z*179)),s=seed%2?1:-1;
 const color=shopColors.get(style);
 if(!color){
  if(style==='lobby'){
   box(0,1.44,.097,w,2.96,.21,ink);
   const n=Math.max(3,Math.floor(w/1.34));
   for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5);
    panel(u,1.39,.21,w/n-.094,2.58,'glass');
    box(u,1.22,.249,w/n-.092,.034,.039,silver);
   }
   box(0,2.94,.54,w+.11,.17,1.26,'#46423b');
   box(0,2.83,1.05,w*.68,.09,.095,ink);
   panel(0,2.84,1.106,w*.64,.071,'lamp');
   panel(-s*w*.32,1.74,.217,.58,.33,'map');
  }else if(style==='shade'){
   const u=s*w*.26;
   box(u,.34,.196,.84,.61,.426,'#bcb9aa');
   panel(u,.347,.414,.494,.49,'cooler');
   box(u,.64,.209,.89,.085,.459,'#d6d4c9');
   box(u+s*.46,1.38,.058,.064,2.872,.12,'#b4aba1');
   box(-u,1.21,.09,.388,.576,.167,'#aba99a');
   box(-u,1.49,.12,.422,.061,.212,'#7a8079');
  }else{
   const end=1.57;
   box(0,1.16,.105,end,2.42,.23,cedar);
   panel(0,1.131,.236,1.41,2.21,'lattice');
   box(0,2.41,.27,1.91,.13,.69,'#46443f');
   box(s*.99,1.44,.09,.279,.48,.18,ink);
   panel(s*.99,1.461,.194,.23,.127,'map');
  }
  return;
 }
 const wood=['tea','grill','noodle','hotel'].includes(style);
 const edge=wood?cedar:'#423e38',half=w*.5,retail=style==='store'||style==='fruit';
 box(0,1.47,.089,w,2.97,.184,edge);
 box(0,.069,.199,w,.17,.43,'#86867d');
 const n=Math.max(3,Math.round(w/1.32)),bay=w/n,door=s<0?1:n-2;
 for(let i=0;i<n;i++){
  const u=(i-(n-1)*.5)*bay;
  panel(u,1.19,.192,bay-.074,2.19,wood&&i===door?'lattice':'glass',wood?'#f5c698':'#e8f2ea');
  box(u-bay*.47,1.17,.197,.065,2.34,.081,edge);
  if(i===door){
   box(u+s*bay*.29,1.05,.24,.032,.59,.081,copper);
   continue;
  }
  box(u,.406,.223,bay-.047,.5,.066,edge);
  if(retail||i%2){
   panel(u,1.067,.22,bay-.117,.57,'rows',retail?'#fff':'#dbba93');
   box(u,.759,.276,bay-.051,.084,.21,copper);
  }
 }
 const b=Math.min(w-.12,4.18),wide=retail||seed%3===1;
 if(wide){
  const v0=.12,v1=clearance?1.05:.74;
  for(let j=0;j<12;j++){
   const left=-half+w*j/12,r=left+w/12,shade=j%2||!retail?color:paper;
   p.quad(pt(left,2.83,v0),pt(r,2.83,v0),pt(r,2.484,v1),pt(left,2.484,v1),shade);
   p.quad(pt(left,2.484,v1),pt(r,2.484,v1),pt(r,2.32,v1),pt(left,2.32,v1),shade);
  }
  box(0,3.078,.157,b+.106,b/5.33+.092,.156,ink);
  panel(0,3.078,.243,b,b/5.33,style);
 }else{
  box(0,2.42,.28,w+.12,.177,.772,edge);
  box(0,2.757,.19,b+.114,b/5.33+.106,.262,ink);
  panel(0,2.757,.334,b,b/5.33,style);
  for(let j=0;j<6;j++){
   const u=(j-2.5)*b/6;
   box(u,2.056,.362,b/6-.034,.55,.035,color);
   box(u,1.83,.386,b/6-.034,.032,.021,paper);
   if(j===2||j===3)panel(u,2.11,.391,.159,.159,'round');
  }
 }
 if(!clearance)return;
 const u=-s*(half-.42);
 if(style==='fruit'){
  const shades=['#c46929','#689143','#d9942f','#bc4338','#d8ab49'];
  const width=Math.min(w*.42,2.45),center=u*.52;
  box(center,.408,.71,width,.65,.76,cedar);
  for(let j=0;j<3;j++){
   const px=center+width*(j-1)/3;
   box(px,.735,.71,width/3-.07,.199,.702,wood?cedar:copper);
   for(let k=0;k<6;k++)box(px+width*(k%3-1)/11,.867,.571+.246*Math.floor(k/3),.137,.135,.145,shades[(j+seed)%5]);
  }
 }else if(retail||style==='tea'){
  p.beam(pt(u,.03,.67),pt(u,2.36,.67),.025,silver);
  box(u,.093,.67,.38,.16,.39,ink);
  panel(u+.23,1.39,.694,.435,1.805,retail?'banner':'banner2');
 }else{
  box(u,.65,.593,.61,1.07,.21,cedar);
  panel(u,.66,.71,.54,.816,'menu');
  for(const sign of [-1,1])box(u+sign*.201,.21,.57,.07,.36,.52,edge);
  // Folded paper lantern, with a painted centre panel.
  const v=-u;
  p.beam(pt(v,1.87,.58),pt(v,2.27,.58),.184,'#be4c34',9,true);
  for(const h of [1.87,2.27])box(v,h,.58,.264,.046,.258,ink);
  panel(v,2.07,.77,.24,.24,'round');
 }
}

function lamp(p,{x,z,a},ground){
 const y=ground(x,z),dx=Math.sin(a),dz=Math.cos(a);
 const at=(d,h)=>[x+dx*d,y+h,z+dz*d];
 p.beam(at(0,-.16),at(0,6.13),.087,ink,7,true);
 p.beam(at(0,-.18),at(0,.72),.124,'#596260',7,true);
 p.beam(at(0,5.36),at(.87,6.19),.067,ink,6);
 p.beam(at(0,6.13),at(1.47,6.22),.081,ink,6);
 p.box(...at(1.53,6.217),.46,.17,1.05,ink,a);
 p.box(...at(1.53,6.11),.39,.11,.91,silver,a);
 p.lens(...at(1.53,6.04),.19);
 if(Math.round(z*x)%2){
  p.box(...at(.42,4.67),.88,.055,.062,ink,a+Math.PI/2);
  for(const sign of [-1,1])p.panel(...at(.423,3.67),.49,1.99,sign===1?'banner2':'banner','#fff',a+sign*Math.PI/2);
 }
}

export function dressBlock(group,sites,ground,material,solids){
 if(!sites)return;
 const p=railParts(streetUV);
 function block(x,z,r){solids.push({p:[[x-r,z-r],[x-r,z+r],[x+r,z+r],[x+r,z-r]]});}
 for(const row of sites.fronts??[])front(p,ground,row);
 for(const row of sites.lamps??[]){lamp(p,row,ground);block(row.x,row.z,.134);}
 const mesh=p.flush(group,material,'Kyoto · shops and avenue lights');
 if(mesh)mesh.castShadow=false;
 const gardens=sites.gardens??[];
 for(const {x,z,r,kind}of gardens)block(x,z,r*(kind==='tree'?.26:.51));
 const plants=buildNorthGardens({gardens,ground});
 group.add(plants.group);
 return plants;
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

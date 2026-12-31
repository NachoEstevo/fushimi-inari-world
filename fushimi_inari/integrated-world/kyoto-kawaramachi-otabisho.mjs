import {shopFrame,vessel} from './kyoto-shop-wares.mjs';

const wood='#643a24',beam='#38241c',bark='#804c2c',cream='#fae3ae',brass='#c99a43';
const tile='#42474b',patina='#326552',stone='#a79e8d',black='#292320';

// At street grade the crossbar, rather than a roof vertex, supports the
// animated suzu. Do not draw static ropes through it. Coordinates here
// are the pivot axis and the level of the approach, respectively.
export const otabisho=[
 {name:'冠者殿社',x:-511.4,z:-4060.347,a:Math.PI-.017,w:6.95,y:40.149},
 {name:'八坂神社御旅所',x:-482.95,z:-4061.224,a:Math.PI-.028,w:6.528,y:40.02}
];

export function shrineBounds(o,block,cover){
 const {x,y,z,w,name}=o;
 block(x,z+1.724,w-.045,3.817);
 cover.push({id:'otabisho-'+name,floor:y-.23,roofY:y+4.33,
  points:[[x-w/2,y,z-.406],[x+w/2,y,z-.406],[x+w/2,y,z+5.821],[x-w/2,y,z+5.821]]});
}

function lantern(f,u,h,v,small,full){
 const r=small?.136:.245;
 if(full){
  vessel(f,u,h,v,[[.01,r*.62],[.106,r*.64,black],[.186,r,cream,'lamp'],
   [r*2.8,r,cream,'lamp'],[r*2.8+.069,r*.65,cream,'lamp'],[r*2.8+.114,r*.65,black]],black,6);
 }
 f.panel(u,h+.072+r*1.418,v+r*.887,r*1.67,r*2.391,'donor');
}

function stoneFlank(f,d){
 const x=d*2.501;
 f.box(x,.221,-.089,.676,.438,.534,'#8b817a');
 f.box(x,.44,-.089,.553,.122,.422,stone);
 f.box(x,1.206,-.089,.411,1.483,.389,'#b5a691');
 f.panel(x,1.246,.111,.283,1.147,'vertical');
 f.box(x,1.979,-.087,.489,.144,.455,stone);
}


function ceremony(f,wide){
 const {face,shelf,box,panel,pt,p,shaft}=f;
 const stem=wide?'#814024':'#4b2e21';
 for(const d of [-1,1]){
  const u=d*(wide?1.129:1.209);
  // Two small lights on tall bronze stands behind the offering box.
  box(u,.932,-1.687,.067,1.369,.074,stem);
  shelf(u,1.425,-1.687,.212,.229,brass);
  face(u,1.533,-1.671,.172,.218,cream,'lamp');
  if(wide){
   const center=d*2.36;
   face(center,2.36,-.295,1.429,.405,'#542b57','room');
   face(center,2.226,-.287,1.427,.023,'#f4e7c9');
   panel(center,2.377,-.276,.229,.221,'festival');
   for(let i=-2;i<=2;i++)face(center+i*.285,1.604,-.448,.027,1.321,wood);
  }else{
   const center=d*1.282;
   box(center,.561,-.047,.338,.589,.358,stem);
   vessel(f,center,.847,-.047,[[0,.081],[.124,.124,patina],[.213,.077,'#9a814c']],black,6);
   for(let i=-1;i<=1;i++){
    const a=pt(center,.961,-.038),b=pt(center+i*.168,1.307+.086*(1-Math.abs(i)),-.046);
    p.tri(a,pt(center+.077+i*.189,1.147,-.059),b,i?'#668246':'#729d55','room');
    p.tri(a,pt(center-.068+i*.153,1.194,-.046),b,i?'#4a6327':'#517432','room');
   }
  }
 }
 // A shimenawa spans the entrance without intersecting the moving bell.
 if(!wide)for(const d of [-1,1]){
  shaft([d*.282,2.424,.089],[d*1.667,2.56,.031],.042,'#d6a958',5);
  for(const j of [0,1]){
   const x=d*(.521+j*.399),h=2.462+.044*j;
   for(let k=0;k<3;k++){
    const a=x+.047*(k%2),y=h-k*.101;
    p.quad(pt(a,y,.066),pt(a+.087,y,.066),pt(a+.036,y-.121,.062),pt(a-.05,y-.121,.062),cream,'room');
   }
  }
 }
 if(wide){
  for(let i=-4;i<=4;i++)face(i*.194,.757,-.233,.046,.421,'#ad6835','room');
  panel(0,.757,-.216,.296,.296,'festival');
 }else{
  face(0,.744,-.239,1.079,.41,'#5d3920','room');
  panel(0,.744,-.226,.871,.304,'奉納');
 }
}

function notice(f){
 f.box(2.493,1.127,-.233,.116,2.349,.166,wood);
 f.box(2.493,1.441,-.165,1.071,1.141,.153,wood);
 f.face(2.493,1.447,-.078,.969,1.03,'#e4d0a3','room');
 f.panel(2.493,1.776,-.063,.881,.312,'冠者殿社');
 for(let i=-4;i<=4;i++)f.face(2.493+i*.081,1.309,-.065,.023,.431+.079*(i%3),beam);
 f.shelf(2.493,2.048,-.169,1.314,.553,patina,'paper');
 f.face(2.493,2.019,.117,1.314,.068,beam);
}

export function drawOtabisho(p,o,full){
 const {w,y,name}=o;
 const f=shopFrame(p,o,y),{face,panel,box,jamb,shelf,shaft,pt}=f;
 const wide=name==='八坂神社御旅所',roof=wide?tile:patina;
 // The shrine timber and white walls continue to the rear plots.
 face(0,2.846,-5.822,w,6.016,beam);
 shelf(0,5.839,-3.313,w+.017,5.188,roof);
 shelf(0,.021,-2.071,w,4.641,'#ccc5b7','tiles');
 for(const d of [-1,1]){
  jamb(w/2*d,2.827,-2.973,5.943,5.77,'#8a7660');
  box(d*(w/2-.21),1.641,-.159,.347,3.44,.381,wood);
  panel(d*2.13,1.517,-2.84,1.894,2.796,'fins');
  box(d*1.678,1.387,-1.056,.226,2.844,.253,wood);
  box(d*1.678,.264,-1.057,.326,.538,.356,stone);
  box(d*1.678,2.449,-1.042,.421,.118,.452,brass);
  box(d*1.678,2.609,-.264,.253,.21,1.689,beam);
  if(wide||d===-1)stoneFlank(f,d);else notice(f);
  lantern(f,d*1.281,1.449,.019,false,full);
  if(full){
   shaft([d*1.281,2.631,.013],[d*1.281,2.213,.013],.021,beam,4);
   for(let j=0;j<6;j++)box(d*(1.909+j*.224),.655,-.572,.086,1.254,.119,wood);
   box(d*2.448,.992,-.531,1.293,.088,.149,bark);
   box(d*2.448,.412,-.531,1.293,.096,.149,bark);
   for(let i=0;i<3;i++)box(d*(1.681+.172*i),2.597+i*.112,-.173,.348+i*.216,.09,.317,brass);
  }
 }
 for(let j=0;j<3;j++)box(0,.054+j*.124,-.388-j*.379,3.225,.124,.396,stone);
 box(0,.392,-1.973,3.437,.123,1.879,wood);
 face(0,1.501,-2.665,3.062,2.676,beam);
 panel(0,1.509,-2.476,2.883,2.161,'fins');
 face(0,1.494,-2.459,.254,.254,brass,'lamp');
 box(0,.727,-.634,1.753,.64,.679,wide?bark:beam);
 face(0,.807,-.278,1.808,.332,bark);
 face(0,.755,-.263,.445,.176,brass);
 face(0,1.062,-.259,1.884,.144,beam);
 shelf(0,1.124,-.655,1.901,.749,'#271914');
 box(0,2.765,0,w-.283,.276,.37,beam);
 box(0,2.992,-.303,w-.102,.212,.803,wood);
 box(0,3.197,-.214,w+.107,.164,1.173,roof);
 p.quad(pt(-w/2,3.251,.361),pt(w/2,3.251,.361),pt(w/2,3.844,-1.696),pt(-w/2,3.844,-1.696),roof);
 panel(0,2.881,.201,wide?1.828:1.605,.587,name);
 if(!full)return;
 ceremony(f,wide);
 for(let j=0;j<11;j++){
  const u=(j-5)*.16;
  box(u,1.135,-.631,.052,.079,.714,wood);
  if(j===5)continue;
  lantern(f,u*2.391,2.036,-1.158,true,false);
 }
 for(let j=0;j<5;j++)for(const d of [-1,1]){
  if(!wide)lantern(f,d*(1.83+j*.254),1.871,-.455,true,false);
  lantern(f,d*(1.83+j*.254),1.349,-.455,true,false);
 }
 for(let j=-9;j<=9;j++)shaft([j*.347,3.257,.365],[j*.337,3.861,-1.694],.038,roof,4);
 shelf(0,2.607,-.996,2.127,.197,'#f4bb7e','lamp');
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

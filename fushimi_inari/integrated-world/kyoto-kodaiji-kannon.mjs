import {frame} from './kyoto-kiyomizu-timber.mjs';
import {roof,cedar,ash,plaster,charcoal} from './kyoto-kenninji-timber.mjs';
import {axis} from './kyoto-kodaiji-access.mjs';

const turn=axis-Math.PI/2,base=80.84;
const white='#f5f2e8',fold='#deded5',shadow='#989990',brow='#777b70';

// An interpretation of the white-robed figure as seen from the
// public forecourt. The memorial's own guide provides the 24 m
// height, the six metre face and the dimensions of its features.
// https://ryozen-kannon.sakura.ne.jp/shisetsu.html
export function kannon(parts,plots,full){
 const {x,z}=plots.get(801400579);
 const p=frame(parts,x,base,z,turn);
 function surface(rows,n,tint,arc=0){
  let prev;
  for(const [h,u,v,w,d] of rows){
   const slice=[];
   for(let i=0;i<=n;i++){
    const a=arc+i*(2*Math.PI-arc*2)/n;
    const c=Math.cos(a),s=Math.sin(a);
    slice.push([u+s*w,h,v+c*d]);
    if(prev&&i)p.quad(prev[i-1],prev[i],slice[i],slice[i-1],tint,'paper',.941,.996);
   }
   prev=slice;
  }
 }
 function line(r,pts,color){
  for(let j=1;j<pts.length;j++)p.beam(pts[j-1],pts[j],r,color,full?6:4);
 }
 const n=full?18:10;
 // Folded knees, robe, cascading sleeves and the cowl share the
 // same profile construction with open front arcs around the face.
 surface([[0,0,0,7.21,5.86],[.3,0,.134,7.64,6.15],[1.11,0,.32,7.65,6.133],
  [2.91,0,.83,7.63,5.95],[4.04,0,.989,6.888,5.566],[5.361,0,.528,5.61,4.977],
  [8.758,0,-.495,4.822,3.971],[12.741,0,-.71,4.916,3.657],[13.942,0,-.629,4.456,3.163],
  [15.603,0,-.481,2.383,2.334],[17.12,0,.12,1.847,1.785]],n,white);
 surface([[.411,0,3.623,.8,.5],[1.233,.113,3.572,5.623,2.229],
  [2.971,.212,3.792,6.869,2.714],[4.287,.682,3.536,6.329,2.275],
  [5.274,1.091,3.217,3.582,1.61],[5.515,1.111,3.421,1.882,.13]],n,fold);
 surface([[15.351,0,1.323,.312,.434],[15.811,0,1.01,1.193,1.492],
  [16.815,0,.787,1.993,2.063],[18.295,0,.68,2.448,2.471],
  [19.413,0,.682,2.494,2.512],[20.919,0,.412,2.363,2.462],
  [21.351,0,.093,2.029,2.117],[22.017,0,.083,1.312,1.02]],n,white);
 surface([[11.926,0,-.461,4.883,4.43],[14.533,0,-.492,4.813,4.06],
  [16.271,0,-.23,3.981,3.761],[18.746,0,.167,3.526,3.278],
  [20.912,0,.276,3.374,3.076],[22.111,0,.071,2.814,2.693]],n,white,.799);
 surface([[20.733,0,.322,3.223,2.938],[21.936,0,.273,2.92,2.634],
  [23.361,0,.063,1.723,1.991],[23.942,0,-.074,.628,.707],[24,0,0,0,0]],n,white);
 for(const s of [-1,1]){
  const pt=(u,h,v)=>[u*s,h,v];
  const sleeve=[[3.771,4.014*s,.941,2.011,2.123],[5.142,4.633*s,1.041,1.821,2.071],
   [8.644,4.241*s,.684,1.653,2.146],[12.39,4.042*s,-.518,1.538,1.951],
   [13.514,3.637*s,-.982,.863,1.002],[14.307,3.014*s,-.861,.383,.97]];
  surface(sleeve,full?12:7,fold);
  line(.416,[pt(3.428,12.346,2.347),pt(2.627,16.304,2.489),pt(2.359,19.461,2.156),
   pt(2.12,21.141,2.367),pt(1.752,21.727,2.553),pt(.788,22.044,2.637),pt(0,22.108,2.626)],white);
  line(.281,[pt(.083,9.819,3.117),pt(2.139,13.319,2.412),pt(2.081,15.627,2.033)],fold);
  line(.171,[pt(4.026,6.373,2.927),pt(4.106,9.672,2.599),pt(3.633,12.113,2.348)],white);
  if(full){
   line(.088,[pt(.462,18.539,3.103),pt(.974,18.427,2.991),pt(1.447,18.558,2.762)],brow);
   line(.103,[pt(.401,19.151,3.213),pt(.802,19.341,3.112),pt(1.236,19.337,2.871),pt(1.589,19.136,2.607)],shadow);
   line(.099,[pt(0,16.897,2.878),pt(.205,16.918,2.865),pt(.455,16.998,2.831)],shadow);
   for(let i=0;i<3;i++){
    const h=4.81+i*.483;
    line(.239,[pt(.123,h+.583,4.999),pt(1.887,h+.625,4.311),pt(4.932,h+.7,3.178),pt(5.83,h+1.041,1.762)],white);
   }
  }
 }
 surface([[17.502,0,2.817,.342,.271],[17.763,0,3.129,.413,.459],[18.956,0,3.013,.159,.283]],full?8:5,fold);
 line(.113,[[0,19.791,3.184],[0,19.928,3.187]],shadow);
 // The hand raised in front of the robe and the small vase resting
 // in the other palm read separately against the white sleeves.
 line(.993,[[-4.132,7.242,2.072],[-3.767,8.493,3.489],[-3.291,10.714,3.424]],fold);
 surface([[10.126,-3.292,3.423,.621,.429],[10.926,-3.162,3.526,.824,.483],
  [12.361,-3.083,3.487,.691,.322],[13.281,-3.248,3.41,.187,.128]],8,white);
 line(.278,[[-2.521,11.281,3.624],[-2.159,11.789,3.731],[-2.455,12.091,3.798]],white);
 line(.791,[[4.078,7.657,2.211],[2.718,6.581,3.413],[.912,6.583,4.038]],white);
 line(.497,[[1.268,6.594,4.212],[-.081,6.667,4.311],[-.931,6.867,4.031]],white);
 surface([[6.918,.061,4.163,.519,.531],[7.657,.128,4.141,.792,.748],
  [8.543,.179,4.001,.307,.328],[9.248,.202,3.992,.578,.573]],full?10:6,fold);
}

// Smooth the joined rings only on the figure, leaving sharp eaves on
// the hall and hard edges on the podium. There is no per-frame cost.
export function sculpt(geometry){
 const {position,normal}=geometry.attributes,groups=new Map();
 for(let j=0;j<position.count;j++){
  if(position.getY(j)<base-.005)continue;
  const k=position.getX(j)+','+position.getY(j)+','+position.getZ(j);
  let t=groups.get(k);
  if(!t){t={x:0,y:0,z:0,ids:[]};groups.set(k,t);}
  t.x+=normal.getX(j);t.y+=normal.getY(j);t.z+=normal.getZ(j);t.ids.push(j);
 }
 for(const t of groups.values()){
  const len=Math.hypot(t.x,t.y,t.z)||1;
  for(const i of t.ids)normal.setXYZ(i,t.x/len,t.y/len,t.z/len);
 }
}

export function memorial(parts,plots,grade,full){
 const {x,z}=plots.get(801400580),p=frame(parts,x,base,z,turn);
 p.box(0,-3.041,0,18.972,5.878,18.669,plaster);
 p.box(0,-.31,0,20.628,.62,20.416,'#c0c1b3');
 p.box(0,-.768,0,20.463,.298,20.339,charcoal);
 p.box(0,-2.477,9.617,15.136,3.411,1.051,'#39271e');
 for(let i=-3;i<=3;i++)p.box(i*2.412,-2.76,10.426,.307,4.781,.297,cedar);
}

export function memorialGate(parts,plots,grade){
 const gate=plots.get(801400582),q=frame(parts,gate.x,grade(gate.x,gate.z),gate.z,turn);
 for(const u of [-6.143,-2.814,2.814,6.143])for(const v of [-1.997,1.991]){
  q.box(u,-.019,v,.702,.969,.7,ash);
  q.beam([u,.361,v],[u,4.591,v],.288,cedar,7);
  q.box(u,4.146,v,.741,.397,.743,charcoal);
 }
 for(const u of [-4.478,4.478]){
  q.box(u,1.823,0,3.346,4.187,3.924,plaster);
  q.panel(u,1.719,1.978,2.932,1.841,'lattice');
 }
 q.box(0,3.746,1.998,14.482,.324,.231,charcoal);
 roof(q,15.66,8.461,4.543,2.183,false,'gable');
 for(const s of [-1,1]){
  q.box(s*12.535,.603,.11,12.835,2.842,.411,plaster);
  q.box(s*12.535,.128,.11,12.835,1.593,.579,'#71685b');
  q.box(s*12.535,2.041,.11,12.995,.189,.753,charcoal);
  for(let j=0;j<4;j++)q.panel(s*(8.252+j*2.889),2.079,.504,2.91,.271,'endTiles');
 }
 const pond=plots.get(186984769).outline;
 for(const [i,[x,z]]of pond.entries()){
  const [u,v]=pond[(i+1)%pond.length];
  const a=grade(x,z)+.245,b=grade(u,v)+.245;
  parts.beam([x,a,z],[u,b,v],.197,ash);
  parts.tri([x,a-.105,z],[u,b-.105,v],[806.9,grade(806.9,-3652.1)+.108,-3652.1],'#4a7975');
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

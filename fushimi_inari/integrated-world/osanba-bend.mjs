import {offeringBox,shimenawa} from './azumamaro-carpentry.mjs';
import {pottedPlant,smallTorii} from './mountain-stall-fittings.mjs';
import {banner,gate,memorial,tableGuardian} from './osanba-shrines.mjs';
import {awning,longRoof,sash} from './osanba-houses.mjs';

const wood='#835637',dark='#432c1f',cedar='#a77245',tile='#424a46';
const red='#cc3923',stone='#a6a28f',slate='#84856e',plaster='#e3d5c2';

function terrace(d,x,w,front,back,low){
 const l=x-w/2,r=x+w/2;
 for(const u of [l,r])d.quad([u,low,front],[u,low,back],[u,0,back],[u,0,front],stone,'ashlar',.21,.78);
 d.quad([l,low,front],[r,low,front],[r,0,front],[l,0,front],stone,'ashlar',.25,.81);
 d.quad([l,0,front],[r,0,front],[r,0,back],[l,0,back],'#c4bda9','timber',.91,.52);
 for(const u of [l+.184,r-.184])d.block(u,.038,(front+back)/2,.345,.084,front-back,slate,'ashlar');
}

// The paired court on the east side of the descending spur. Set the
// roof and the stone return inside the two intersecting stair ribbons.
export function koshigami(d,{depth,low}){
 const x=-.26,front=-.689,back=-depth+.212;
 terrace(d,x,4.793,front,back,low);
 d.block(x,1.147,-5.86,4.45,2.298,3.41,red,'boards');
 d.panel(x,1.36,back+.051,4.42,2.732,'boards',red);
 longRoof(d,x,4.704,-3.361,4.153,2.516,.872,tile);
 awning(d,x,2.414,-3.882,4.956,3.04);
 d.panel(x,1.276,-4.147,2.13,2.152,'lattice','#efb36e');
 d.block(x,2.247,-3.988,4.506,.222,.266,wood,'timber');
 for(const side of [-1,1]){
  for(const z of [-1.103,-4.014]){
   const u=x+side*1.91;
   d.block(u,1.232,z,.174,2.497,.197,wood,'timber','post');
   d.block(u,.127,z,.297,.258,.317,slate,'timber');
  }
  for(const i of [0,1])d.lantern(x+1.397*side,1.162+.572*i,-3.672,'#fff2df',.204,2.408);
  const u=x+side*1.853;
  d.block(u,.791,-2.66,.191,.107,2.876,wood,'timber');
  for(let i=0;i<4;i++)d.block(u,.37,-1.468-.596*i,.114,.737,.129,red,'timber','post');
  memorial(d,x+side*1.283,-1.427,1.021);
 }
 shimenawa(d,2.121,2.112,-3.928,.741);
 offeringBox(d,.932,0,-3.065,.972);
 d.block(x,1.097,-3.594,1.995,.131,.37,cedar,'timber');
 for(const u of [-1.668,-.282,1.075])banner(d,u,-.906,'fudo');
}

// The small red pavilion and the office stand opposite the covered
// court. The recess between them faces down the transverse staircase.
export function hirotake(d,{width,depth,low,plan}){
 const left=plan[0][0],right=width/2,back=-depth;
 terrace(d,(left+right)/2,right-left,.314,back,low);
 d.block(0,1.372,back/2,width,2.744,depth,plaster,'timber');
 d.panel(0,1.433,back-.015,width,2.862,'boards',dark);
 longRoof(d,0,width+.058,.136,depth+.143,2.812,1.044,tile);
 sash(d,.315,1.498,.071,2.122,1.259,true);
 awning(d,0,2.218,.067,width,.567);
 const x=left+2.816;
 longRoof(d,x,5.706,-.376,3.99,2.518,.869,tile);
 for(const s of [-1,1]){
  const u=x+s*2.054;
  d.block(u,1.235,-1.108,.177,2.451,.182,red,'timber','post');
  d.block(u,1.284,-3.849,.156,2.559,.143,wood,'timber','post');
  d.block(u,.539,-2.548,.076,.88,2.919,red,'boards');
  d.lantern(x+s*.94,1.636,-1.814,'#e5341e',.168,2.436);
  pottedPlant(d,x+s*1.426,.073,-1.539,.149,dark);
 }
 d.panel(x,1.32,-4.04,4.215,2.685,'boards',red);
 d.panel(x,1.269,-2.171,1.581,1.653,'lattice','#e48143');
 d.block(x,2.318,-1.073,4.415,.187,.203,wood,'timber');
 d.block(x,.471,-1.699,1.785,.917,.634,red,'boards');
 for(const y of [.921,1.262])d.block(x,y,-1.717,1.771,.07,.584,cedar,'timber');
 for(let i=-1;i<=1;i++)smallTorii(d,x+i*.423,.958,-1.476,.367);
 for(let i=0;i<6;i++)d.block(left+.268+i*.39,.327,.075,.142,.677,.165,stone,'timber');
}

// A shallow bell-shaped copper gable projects over Toyokawa's offering
// box. It has its own soffit, layered edges and timber end underneath.
function curvedPorch(d){
 const a=-.236,b=-3.374;
 const edge=(t,z,offset)=>[2.26*t,2.747+offset+.421*Math.cos(t*Math.PI*.87)+.27*t**6,z];
 for(let j=0;j<16;j++){
  const l=j/8-1,r=l+.125;
  d.quad(edge(l,a,0),edge(r,a,0),edge(r,b,0),edge(l,b,0),'#64897e','copper');
  d.quad(edge(l,a,-.252),edge(r,a,-.252),edge(r,b,-.252),edge(l,b,-.252),wood,'boards');
  for(const [lo,hi,tint]of [[-.252,-.118,dark],[-.118,-.055,'#dec497'],[-.055,0,'#769b93']]){
   d.quad(edge(l,a,lo),edge(r,a,lo),edge(r,a,hi),edge(l,a,hi),tint);
  }
  d.quad(edge(l,a-.233,-.247),edge(r,a-.233,-.247),[r*2.26,2.162,a-.233],[l*2.26,2.162,a-.233],wood,'timber');
 }
 for(const s of [-1,1]){
  d.quad(edge(s,a,0),edge(s,b,0),edge(s,b,-.252),edge(s,a,-.252),dark);
  d.block(s*1.405,1.234,-.766,.181,2.468,.181,wood,'timber','post');
  d.block(s*1.405,2.239,-1.835,.222,.142,2.786,dark,'timber');
 }
 d.block(0,2.167,-.816,3.415,.142,.161,dark,'timber');
}

export function toyokawa(d,{width,depth,low}){
 terrace(d,0,width,2.689,-depth,low);
 d.block(0,1.631,-depth/2-1.466,width-.186,3.288,depth-2.941,plaster,'timber');
 d.panel(0,1.609,-depth-.006,width-.182,3.221,'boards',wood);
 longRoof(d,0,width,-2.161,depth-2.092,3.428,1.332,tile);
 d.panel(0,1.423,-2.912,3.77,2.86,'lattice');
 for(const s of [-1,1]){
  d.block(s*1.88,1.58,-2.841,.183,3.282,.166,dark,'timber','post');
  d.block(s*1.986,.444,.29,.728,.888,.751,stone,'ashlar');
  d.block(s*1.986,.952,.29,.836,.132,.84,slate,'timber');
  d.block(s*1.986,1.225,.29,.612,.465,.651,stone,'ashlar');
  tableGuardian(d,s*1.986,1.452,.29);
  const u=s*(width/2-.069);
  for(let j=0;j<=4;j++){
   const z=-2.942-(depth-2.96)*j/4;
   d.block(u,1.685,z,.136,3.363,.169,wood,'timber','post');
   if(j===4)continue;
   const a=z-.138,b=z-2.324;
   d.quad([u,.056,a],[u,.056,b],[u,.917,b],[u,.917,a],wood,'boards',.43,.86);
   d.quad([u,1.277,a],[u,1.277,b],[u,2.343,b],[u,2.343,a],'#ceb997','lattice');
  }
  d.block(u,3.193,-(depth+2.82)/2,.197,.23,depth-2.629,dark,'timber','rail');
  for(let i=0;i<3;i++)memorial(d,s*2.515,1.465-i*1.288,.825+.22*i);
 }
 curvedPorch(d);
 d.block(0,1.535,-1.874,.034,1.709,.036,'#a06244','timber','post');
 d.block(0,.77,-1.874,.101,.215,.099,'#f3d299');
 offeringBox(d,.964,0,-1.76,1.109);
 d.block(-.894,.433,-1.889,.643,.863,.641,'#983129','boards');
 gate(d,.792,3.858,1.438,true,false);
 gate(d,2.064,3.183,1.197,false,false);
 shimenawa(d,2.366,2.591,2.256,1.177);
 for(const s of [-1,1])banner(d,s*1.878-.166,2.251,'toyokawa');
}

// The next two courts have surveyed point locations but no footprints.
// Their open stone enclosures follow the photographed stagger of gates.
export function westAltar(d,stoneGate){
 terrace(d,0,3.215,1.262,-1.592,-1.206);
 gate(d,1.061,stoneGate?2.817:2.622,.968,!stoneGate,false);
 if(stoneGate)gate(d,-.132,2.536,.768,true,false);
 for(const s of [-1,1]){
  memorial(d,1.249*s,-.624,s<0?1.008:1.23);
  d.block(1.356*s,.272,.635,.179,.544,.919,slate,'ashlar');
 }
 d.block(0,.344,-1.133,1.936,.683,.652,stone,'ashlar');
 memorial(d,0,-1.105,1.32);
 for(const x of stoneGate?[-.338,.338]:[0])smallTorii(d,x,.675,-.813,stoneGate?.446:.698);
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

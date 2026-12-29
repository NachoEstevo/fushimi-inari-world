import {graniteFaces} from './ichinomine-granite.mjs';

// https://assets.st-note.com/img/1672473299929-4rfXXD2rl0.jpg?width=1200
// https://blog-imgs-124-origin.fc2.com/u/m/a/umayato/blog_import_5ca8292023b64.jpeg
// The paired stone lanterns have lobed brackets under a square capital,
// a deep iron grille and a short sculpted ridge. The carving is inferred.
function plinth(){
 const {profile,finish}=graniteFaces(.225);
 // Leave the flat front at z=.31 behind the elevation notice.
 profile([[0,.31,.31,.085],[.147,.31,.31,.69],[.426,.31,.31,.94],
  [.45,.289,.289,1.06],[.45,.143,.143,.47],[.463,.134,.134,.41]],0xd9d8cc);
 return finish();
}

function shaft(){
 const {profile,face,finish}=graniteFaces(1.25);
 // The dressed shaft continues up the face of the brackets. Only the
 // four narrow chamfers catch light between its broad faces and the curls.
 const post=[[.462,.126,.56],[.658,.125,.92],[1.491,.114,1.06],[2.01,.114,.86]];
 for(const p of sides){
  let lower;
  for(const [y,r,l] of post){
   const a=r-.012,edge=[p(-a,y,r,l),p(a,y,r,l),p(r,y,a,l)];
   if(lower){
    face([lower[0],lower[1],edge[1],edge[0]],0xf4f1e6);
    face([lower[1],lower[2],edge[2],edge[1]],0xd8d6c8);
   }
   lower=edge;
  }
 }
 const scroll=[[1.445,.112],[1.471,.19],[1.505,.215],[1.548,.216],[1.575,.19],[1.596,.204],
  [1.628,.249],[1.667,.259],[1.702,.242],[1.745,.209],[1.794,.21],[1.835,.266],
  [1.874,.29],[1.915,.293],[1.949,.274],[1.982,.287],[2.039,.326]];
 profile(scroll.map(([y,w])=>[y,w,.089,.84-(y-1.445)*.42]),0xe6e3d8);
 profile([[1.627,.076,.014,.54],[1.728,.076,.11,.85],[2.02,.076,.176,.64]],0xe1ded1,0,-.103);
 return finish();
}

function capital(){
 const {profile,finish}=graniteFaces(2.12);
 profile([[1.959,.141,.141,.38],[2.057,.342,.342,.63],[2.085,.357,.357,.96],
  [2.128,.352,.352,.87],[2.17,.294,.294,1.01],[2.196,.285,.285,.72]],0xefeee2);
 return finish();
}

const sides=[
 (u,y,d,l)=>[u,y,d,l],(u,y,d,l)=>[d,y,-u,l],
 (u,y,d,l)=>[-u,y,-d,l],(u,y,d,l)=>[-d,y,u,l]
];
function firebox(){
 const {face,finish}=graniteFaces(2.45);
 for(const p of sides){
  const ring=(r,h,d,lo,hi)=>[p(-r,2.45-h,d,lo),p(r,2.45-h,d,lo),p(r,2.45+h,d,hi),p(-r,2.45+h,d,hi)];
  const edge=[p(-.252,2.194,.252,.74),p(.252,2.194,.252,.74),p(.252,2.754,.252,.41),p(-.252,2.754,.252,.41)];
  const lip=ring(.181,.181,.252,1,.95);
  const rebate=ring(.166,.166,.224,.76,.41),screen=ring(.16,.16,.18,.44,.32);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face([edge[i],edge[j],lip[j],lip[i]],0xeee9dd);
   face([lip[i],lip[j],rebate[j],rebate[i]],0xc4bfb3);
   face([rebate[i],rebate[j],screen[j],screen[i]],0x57514b);
  }
  // The existing .36 m luminous core closes all four openings. Narrow
  // flat bars sit inside the recess and leave the centre entirely clear.
  for(const u of [-.134,-.107,.107,.134]){
   const a=u-.0055,b=u+.0055;
   face([p(a,2.286,.202),p(b,2.286,.202),p(b,2.614,.202),p(a,2.614,.202)],0x443c34);
   face([p(-.164,2.45+a,.205),p(.164,2.45+a,.205),p(.164,2.45+b,.205),p(-.164,2.45+b,.205)],0x433c37);
  }
 }
 return finish();
}

function roof(){
 const {profile,face,finish}=graniteFaces(2.82);
 const fall=x=>2.73+.054*(x/.468)**4;
 // Section through the gable. Turn up the stone tips independently of
 // the shoulder, keeping the underside closed from the low stair view.
 const half=[[0,3.064],[.095,3.027],[.194,2.904],[.278,2.843],[.399,2.841],[.468,2.897]];
 const curve=[...half.slice(1).reverse().map(([x,y])=>[-x,y]),...half];
 function slice([x,y]){
  const h=fall(x),l=Math.abs(x)>.41?.64:.91;
  return [[x,h,.463,.64],[x,y,.463,l],[x,y,-.463,l],[x,h,-.463,.64]];
 }
 let last;
 for(const sample of curve){
  const next=slice(sample);
  if(!last)face(next,0xc4c1b6);
  else for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face([last[i],next[i],next[j],last[j]],[0xe9e6d8,0xc0bfb2,0xe0ded5,0x939081][i]);
  }
  last=next;
 }
 face([...last].reverse(),0xc4c1b6);
 profile([[2.692,.401,.401,.53],[2.763,.401,.401,.32]],0x7d7968,0,0,true);
 for(const [i,p] of sides.entries()){
  const y=u=>fall(i%2?.418:u);
  const tip=(u,h,d)=>p(u,y(u)+h,d);
  const count=i===0?11:7;
  for(let j=0;j<count;j++){
   const u=((j+.5)/count-.5)*.80,a=u-.021,b=u+.021;
   const left=tip(a,-.043,.421),right=tip(b,-.043,.421);
   face([left,right,tip(b,.007,.421),tip(a,.007,.421)],0xe1dece);
   face([tip(a,-.043,.397),tip(b,-.043,.397),right,left],0xbab29e);
  }
 }
 return finish();
}

function ridge(){
 const {profile,face,finish}=graniteFaces(3.04);
 profile([[3.01,.078,.494,.51],[3.099,.078,.494,.93],[3.123,.052,.494,.76]],0xe4e0d2,0,0,true);
 for(const p of [sides[0],sides[2]]){
  const point=(i,r,d)=>p(Math.cos(i*Math.PI/4)*r,2.926+Math.sin(i*Math.PI/4)*r,d);
  for(let i=0;i<8;i++){
   face([point(i,.064,.462),point(i+1,.064,.462),point(i+1,.043,.476),point(i,.043,.476)],0x6e6658);
   face([point(i,.043,.476),point(i+1,.043,.476),p(0,2.926,.501)],0xc1bda9);
  }
 }
 return finish();
}

// Child four is the light controller's own mesh. The replacement roof and
// ridge no longer match the later generic box/cone replacement in peakApproach.
export function toroStones(){
 return [plinth(),shaft(),capital(),firebox(),null,roof(),ridge()];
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

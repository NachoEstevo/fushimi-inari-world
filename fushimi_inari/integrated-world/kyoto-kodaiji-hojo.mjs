import {frame} from './kyoto-kiyomizu-timber.mjs';
import {roof,cedar,plaster,ash,charcoal,ridge,frontage,cappedWall} from './kyoto-kenninji-timber.mjs';
import {dryGarden} from './kyoto-kenninji-courts.mjs';
import {lantern} from './kyoto-kenninji-halls.mjs';
import {cobble} from './kyoto-maruyama-shore.mjs';
import {atHojo,axis,terrace,veranda} from './kyoto-kodaiji-access.mjs';

const cherry=[-8.491,15.811],rise=veranda-terrace;
const rocks=[[-8.493,15.799,2.224,2.032],[9.041,20.476,1.079,.74],[-3.519,23.79,.788,.511]];
const gravel=[[-11.684,13.219,8.164,26.974,terrace-.011,0,0,512,352,rocks]];
export function hashinTei(root){
 return dryGarden(root,gravel,[[...cherry,4.719,6.098]],[784.1,0,-3742.7,axis]);
}

// A single trailing cherry beside the white gravel and closed imperial
// gate, with a lower and broader spread than the tree in Maruyama.
// https://www.kodaiji.com/guide/kodaiji_hashintei.html
export function hashinCherry(){
 const [x,z]=atHojo(...cherry),y=terrace;
 const tip=(x0,y0,z0)=>[x+x0,y+y0,z+z0],wood=[],crowns=[],trails=[];
 function branch(a,b,r){wood.push([a,b,r]);return b;}
 const foot=tip(0,-.081,0),fork=branch(foot,tip(.21,1.553,.173),.313);
 const mid=branch(fork,tip(.432,2.984,-.208),.249);
 const high=branch(mid,tip(-.08,4.592,-.243),.174);
 for(let i=0;i<15;i++){
  const a=i*2.39996+.69,L=i<11?4.08+.613*Math.sin(i):3.81-(i-10)*.71;
  const h=4.118+i*.211+.286*Math.cos(i*1.322);
  const pt=(t,k,b=0)=>tip(L*t*Math.cos(a+b),k,L*t*Math.sin(a+b));
  const arm=branch(i<5?fork:i<10?mid:high,pt(.498,h-.986,.14),.111);
  const palm=branch(arm,pt(.78,h+.048,-.106),.069);
  crowns.push([palm[0],palm[1]+.154,palm[2],1.319,.769]);
  for(let j=-1;j<=1;j++){
   const q=branch(palm,pt(.992+.091*Math.cos(j+i),h+.152*j,.19*j),.032);
   crowns.push([...q,.827,.671]);
   trails.push({tip:q,angle:a+.19*j,length:1.776+.577*Math.cos(i*2.211+j)+j*.32,phase:i*3.711+j});
  }
 }
 return {wood,crowns,trails};
}
function cypressWalls(p,full){
 const f=frame(p,-1.827,0,28.463,0);
 f.box(0,1.968,0,5.652,4.483,.38,charcoal);
 for(const s of [-1,1]){
  f.panel(0,1.701,.207*s,4.942,3.568,'door','#ede2d4');
  f.box(2.41*s,1.984,0,.383,4.45,3.284,cedar);
  f.box(2.408*s,3.798,0,.453,.375,5.293,charcoal);
 }
 roof(f,7.943,6.419,4.28,2.428,full,'shingle');
 f.panel(0,2.346,-.229,.837,.837,'drape','#fbea9e',Math.PI);
 cappedWall(p,-8.248,26.794,7.58,2.078,full);
 cappedWall(p,7.484,26.794,11.988,2.078,full);
 cappedWall(p,-11.962,17.633,18.627,2.069,full,true);
 cappedWall(p,13.371,17.925,18.021,2.08,full,true);
}

export function hojo(parts,tree,full){
 const p=frame(parts,784.1,terrace,-3742.7,axis);
 const q=frame(p,.543,0,-.264,0);
 q.box(0,rise-.63,0,21.821,1.164,12.331,'#534437');
 q.box(0,2.468,0,20.293,3.861,10.846,plaster);
 frontage(q,20.337,10.954,rise,3.684,7,4,false,'shoji');
 roof(q,25.973,17.732,4.683,5.722,full);
 for(const v of [-7.863,7.979]){
  p.box(0,3.959,v,23.667,.296,.267,charcoal);
  for(let j=0;j<=7;j++){
   const x=-10.776+j*3.016;
   p.box(x,2.385,v,.178,3.497,.187,cedar);
   if(full)p.box(x,3.727,v,.397,.117,.344,charcoal);
  }
 }
 // Deck on the public side of the screens. The west and east
 // buildings retain their surveyed setbacks at the end of this deck.
 p.box(-.366,rise-.236,6.97,21.506,.458,2.744,charcoal);
 for(let j=0;j<7;j++){
  const a=-11.119+j*21.506/7,b=a+21.506/7;
  p.quad([a,rise,8.33],[b,rise,8.33],[b,rise,5.529],[a,rise,5.529],'#ebcaa3','square',1.083,.674);
 }
 for(let j=0;j<5;j++){
  const x=10.387+(j+.5)*2.999/5,y=rise*(1-(j+.5)/5);
  p.box(x,y-.111,6.933,.604,.222,2.303,ash);
  p.quad([x-.301,y+.006,8.084],[x+.301,y+.006,8.084],[x+.301,y+.006,5.782],[x-.301,y+.006,5.782],'#e9dcc6','stone');
 }
 cypressWalls(p,full);
 const [x,z]=cherry;
 p.beam([x,-.185,z],[x,.013,z],2.113,'#78864d',17,true);
 for(const [i,[u,v,r]] of rocks.entries())if(i)cobble(p,u,-.071,v,r,.96-i*.141,563+i,full);
 if(full){
  for(let j=0;j<17;j++){
   const a=j*2*Math.PI/17;
   cobble(p,x+1.979*Math.sin(a),0,z+1.967*Math.cos(a),.388,.292+.165*Math.sin(j),42+j);
  }
  lantern(p,10.618,22.644,.032,.798);
  lantern(p,-8.141,21.622,.032,.871);
 }
 for(const [a,b,r] of tree.wood)if(full||r>.046)parts.beam(a,b,r,'#614334',r>.137?6:4);
}

// The opening in the covered walk at Kangetsudai spans the north–
// south public footpath. Only the folding screen behind it is closed.
export function moonPavilion(parts,full){
 const p=frame(parts,784.1,terrace,-3742.7,axis);
 const q=frame(p,9.262,0,-18.494,0);
 roof(q,9.73,4.728,3.273,2.071,full,'shingle');
 for(const u of [4.915,9.871,13.561])for(const v of [-19.987,-16.893]){
  p.box(u,1.437,v,.212,3.276,.208,cedar);
  p.box(u,.118,v,.418,.315,.406,ash);
 }
 p.box(11.221,.196,-18.431,5.796,.472,3.071,charcoal);
 for(let i=0;i<2;i++){
  const u=8.312+2.943*i;
  p.quad([u,.447,-16.874],[u+2.94,.447,-16.874],[u+2.94,.447,-20.022],[u,.447,-20.022],'#f5dec6','square');
 }
 const link=frame(p,20.248,0,-22.318,0);
 roof(link,17.106,4.39,3.084,1.082,false,'gable');
 link.box(0,.514,0,17.11,.311,3.22,'#704534');
 for(const s of [-1,1]){
  link.box(0,.989,s*1.41,17.11,.093,.112,cedar);
  link.box(0,2.633,s*1.497,17.11,.268,.242,cedar);
  for(let j=0;j<=6;j++){
   const x=-8.294+2.767*j;
   link.box(x,1.458,1.429*s,.118,3.319,.119,charcoal);
   link.box(x,.136,1.429*s,.25,.752,.25,ash);
  }
 }
 p.box(13.128,.371,-20.143,2.526,.392,1.233,cedar);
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

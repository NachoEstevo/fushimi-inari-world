import {offeringBox,shimenawa,shrineGable} from './azumamaro-carpentry.mjs';
import {tableGuardian} from './osanba-shrines.mjs';

const dark='#3d2921',wood='#805938',gold='#dbb66e',tile='#454848',paper='#f4edd9';
const red='#d9522d',rock='#8b8778',plaster='#ded2be';

// The path-facing gables of the dance stage and the connecting worship
// shelter are separate. Their posts and beams are visible from below.
function canopy(d,front,back,eave,width,rise){
 const w=width/2;
 for(const s of [-1,1]){
  const p=(u,z,y=0)=>[s*w*u,eave+y+rise*(1-u)**1.43+.032*u**6,z];
  for(let j=0;j<5;j++){
   const a=j*.2,b=a+.2;
   d.quad(p(a,front),p(b,front),p(b,back),p(a,back),tile,'copper');
   d.quad(p(a,front,-.154),p(b,front,-.154),p(b,back,-.154),p(a,back,-.154),dark,'boards');
   for(const z of [front,back]){
    d.quad(p(a,z,-.058),p(b,z,-.058),p(b,z,-.204),p(a,z,-.204),dark,'timber',.62,.96);
    d.quad(p(a,z,-.058),p(b,z,-.058),p(b,z,.041),p(a,z,.041),tile,'copper');
    const inside=z+(z===front?-.215:.215);
    d.quad(p(a,inside,-.173),p(b,inside,-.173),[b*s*w,eave-.228,inside],[a*s*w,eave-.228,inside],wood,'timber');
    if(j===0||j===4)d.block(s*(a+.046)*w,p(a,z,-.136)[1],z+.016,.116,.09,.043,gold);
   }
   const x=s*w*(j+.357)/5;
   d.block(x,eave-.247,front-.202,.158,.176,.406,wood,'timber','post');
  }
  d.block(w*s,eave-.073,(front+back)/2,.094,.144,front-back+.062,dark,'timber');
  for(let j=0;j<8;j++){
   const z=front+(back-front)*(j+.54)/8;
   d.block(s*(w-.313),eave-.167,z,.745,.116,.109,wood,'timber');
  }
 }
 d.block(0,eave+rise,(front+back)/2,.19,.158,front-back+.237,tile);
 d.block(0,eave-.226,front-.326,width-.551,.197,.213,dark,'timber');
}

function splitCurtain(d,z,y,w,n){
 const step=w/n;
 d.block(0,y+.092,z,w+.18,.103,.125,dark,'timber');
 for(let j=0;j<n;j++){
  const x=(j+.5)*step-w/2,v=z+.041*Math.sin(3.2*j);
  d.panel(x,y-.238,v,step-.026,.526,'plain',paper);
  d.panel(x,y-.243,v+.008,.213,.387,'courtSeal');
  d.panel(x-step/2,y-.216,z+.061,.028,.553,'paper','#914837');
 }
}

function sideLanterns(d,x){
 d.block(x,2.906,-2.727,.085,.084,3.463,dark,'timber');
 for(let j=0;j<5;j++){
  const z=-1.311-j*.689;
  const p=(i,y,r)=>[x+r*Math.sin(i*Math.PI/3),y,z+r*Math.cos(i*Math.PI/3)];
  for(let i=0;i<6;i++){
   const k=(i+1)%3;
   d.quad(p(i,2.446,.124),p(i+1,2.446,.124),p(i+1,2.873,.124),p(i,2.873,.124),
    '#e1dac6','sideLantern',.849,1.046,'#e1dac6',k/3,(k+1)/3);
   d.triangle(p(i,2.446,.124),p(i+1,2.446,.124),[x,2.413,z],dark);
  }
 }
}

export function kaguraden(d,{width,depth,low}){
 const front=-.266,half=width/2-.358;
 const br=-5.472,walk=-6.143;
 canopy(d,front,br,3.422,width+.369,1.317);
 canopy(d,br+.307,-depth-.103,2.857,width-.414,.871);
 d.block(0,.184+low/2,-depth/2,width-.395,.376-low,depth-.478,rock,'ashlar');
 d.block(0,.412,-2.883,width-.418,.124,5.18,wood,'boards');
 for(let i=0;i<6;i++){
  const z=br-i*.728;
  d.quad([-half,.376,z],[half,.376,z],[half,.376,z-.712],[-half,.376,z-.712],i%2?'#b6b3a6':'#b9b6ac','timber',.811,.916);
 }
 for(let i=0;i<5;i++)d.block((i-2)*1.163,-.097,-.311,.181,.901,.166,wood,'timber','post');
 for(let i=0;i<14;i++){
  const x=(i/14-.5)*(width-.511);
  d.quad([x,.477,-.364],[x+.012,.477,-.364],[x+.012,.477,br],[x,.477,br],dark);
 }
 for(const side of [-1,1]){
  const x=side*(half-.416);
  for(const z of [-1.121,-4.761,walk,-depth+.148]){
   const h=z< -5?2.694:3.231;
   d.block(x,h/2+.225,z,.172,h-.413,.168,dark,'timber','post');
   d.block(x,.528,z,.287,.139,.303,rock,'timber');
   d.block(x,h-.353,z,.247,.141,.357,gold,'timber','rail');
   d.block(x,h-.155,z,.309,.221,.719,wood,'timber');
  }
  for(const [top,a,b]of [[3.109,-.706,-5.009],[2.576,-5.464,-depth]]){
   d.block(x,top,(a+b)/2,.234,.226,a-b,dark,'timber');
   d.block(x,top-.124,(a+b)/2,.249,.033,a-b,gold,'timber');
  }
  for(const z of [-.432,-2.921,br+.139]){
   d.block(side*half,.75,z,.081,.676,.077,wood,'timber','post');
   d.block(side*half,1.105,z,.094,.078,.09,gold);
  }
  for(const y of [.552,.718,1.013]){
   d.block(0,y,-.443,2*half+.108,.049,.071,y===.718?gold:wood,'timber','rail');
   d.block(side*half,y,-2.877,.068,.055,4.852,y===.718?gold:wood,'timber','rail');
  }
  d.lantern(x,2.159,-.778,'#efe3cb',.269,3.041);
  sideLanterns(d,side*(half-.191));
 }
 splitCurtain(d,-1.119,2.924,4.164,10);
 shimenawa(d,4.139,2.418,-5.715,.744);
 d.panel(0,.761,-.495,.494,.484,'paper',paper);
 d.panel(0,.752,-.486,.223,.411,'courtSeal');
}

export function arakiMainHall(d,{width,depth,low}){
 const base=width-.395;
 d.block(0,.245+low/2,-depth/2,base,.49-low,depth,rock,'ashlar');
 d.block(0,1.735,-1.903,base,2.659,3.733,plaster,'timber');
 d.panel(0,1.721,-.023,base-.504,2.234,'lattice');
 for(let j=0;j<=6;j++){
  const x=(j/6-.5)*(base-.18);
  d.block(x,1.631,.029,.184,2.891,.144,wood,'timber','post');
 }
 canopy(d,.386,-3.839,3.216,width,.932);
 splitCurtain(d,.108,2.68,base-.157,14);
 offeringBox(d,1.435,.467,.318,1.348);
 const h=4.349;
 shrineGable(d,6.192,-3.007,-depth-.283,h,1.097,1.239);
 d.block(0,2.275,-7.4,5.114,3.75,7.902,paper,'timber');
 d.panel(0,2.272,-11.36,5.11,3.741,'timber',paper);
 for(const s of [-1,1]){
  const x=s*2.563;
  for(const z of [-4.023,-7.361,-11.234])d.block(x,2.278,z,.216,3.833,.22,red,'timber','post');
  for(const y of [.612,3.496,3.936])d.block(x,y,-7.39,.276,.165,7.949,red,'timber');
  d.block(s*3.336,1.124,-4.574,.614,1.308,.61,rock,'ashlar');
  tableGuardian(d,s*3.336,1.775,-4.574);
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

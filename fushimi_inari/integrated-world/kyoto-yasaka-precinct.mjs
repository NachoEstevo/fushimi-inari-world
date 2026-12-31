import {frame,hips,red,deep,ink,oak,white,gold,lamp} from './kyoto-kiyomizu-timber.mjs';
import {shopRoof} from './kyoto-seiryuen-shops.mjs';
import {smallHalls,hallLevel,forecourt} from './kyoto-yasaka-access.mjs';
import {courtYaw} from './kyoto-yasaka-heart.mjs';

const granite='#998f80',pine='#4f604e',timber='#805735',amber='#a3734e';
const west=-Math.PI/2+courtYaw,north=Math.PI+courtYaw;
const pair=[-1,1];
function torii(p,x,z,w,h){
 for(const s of pair){
  const u=x+w*.5*s;
  p.beam([u,0,z],[u-.14*s,h,z],.175,red,7);
  p.beam([u,0,z],[u-.027*s,.563,z],.198,ink,7,true);
  p.beam([x,h+.259,z],[x+w*.782*s,h+.439,z],.198,ink);
 }
 p.box(x,h-.531,z,1.371*w,.198,.188,red);
 p.box(x,h+.079,z,1.42*w,.264,.29,red);
 p.box(x,h-.223,z,w*.161,.716,.219,ink);
 p.panel(x,h-.239,z+.124,.256,.493,'chochin3');
}
function auxiliary(p,o,grade,id,full){
 const {x,z}=o;
 const turn=[288051962,328903341,328903333,328903222].includes(id);
 const yaw=turn?west:[328903342,328903221,328903337].includes(id)?north:courtYaw;
 const q=frame(p,x,grade(x,z),z,yaw);
 const w=turn?o.d:o.w,d=turn?o.w:o.d,h=w>6?3.942:3.138;
 const k=w*.342,v=d*.317,small=w<4.1;
 q.box(0,-.722,0,w*.76,2.114,d*.74,granite);
 q.box(0,h*.516,0,2*k,h-.589,2*v,deep);
 const n=Math.max(1,Math.floor(w*.422));
 for(let i=0;i<n;i++)q.panel(k*((2*i+1)/n-1),h*.491,v+.013,k*1.89/n,h*.734,'lattice');
 for(const s of pair)q.box(s*k,h*.507,v,.192,h,.18,red);
 q.box(0,h*.818,v,2*k+.447,.279,.311,red);
 if(!small)q.panel(0,h-.411,v+.163,1.974*k,.583,'bracket');
 if(small||!full&&id!==288051962&&id!==328903341){shopRoof(q,w+.3,d+.61,h+.347);return;}
 hips(q,w+.717,d+.822,h+.487,w*.167+.31,false,'bark');
 if(id===328903341)q.panel(0,h-.778,v+.314,1.888,.603,'amida');
 if(id===288051962||id===328903221||id===328903341)torii(q,0,v+1.713,3.022,h-.426);
 if(!full)return;
 q.box(0,.592,v+.298,1.811,.747,.566,oak);
 q.box(0,.991,v+.298,1.94,.108,.654,ink);
 q.beam([0,.962,v+.492],[0,h-.781,v+.492],.05,'#cfaa6c');
 for(const s of pair){
  const u=k*.813;
  q.beam([u,.079,v+.465],[u,h-.635,v+.465],.117,red,6);
  q.box(u,h-.673,v+.397,.567,.269,.821,red);
  lamp(q,u*.763,h-.926,v+.433,.217);
 }
}
// Open ablution shelter. The small trough at Utsukushi-gozen has no
// roof and faces the passage to the east of the main sanctuary.
function temizu(p,w,d,full){
 p.box(0,.118,0,w-.745,.267,d-.613,granite);
 for(const s of pair)for(const j of pair){
  const x=s*w*.336,z=j*d*.297;
  p.box(x,1.793,z,.208,3.314,.221,oak);
  if(full)p.beam([x,2.427,z],[x-.741*s,3.121,z],.133,timber);
 }
 for(const s of pair)p.box(0,3.131,s*d*.297,w-.466,.247,.279,oak);
 hips(p,w,d,3.831,1.428,false);
 basin(p,2.178,full);
}
function basin(p,width,full){
 p.box(0,.513,0,width-.43,.737,.93,'#807d73');
 p.box(0,.876,0,width,.347,1.148,granite);
 p.box(0,1.051,0,width-.22,.022,.965,'#568581');
 p.beam([0,.732,-.514],[0,1.424,-.514],.096,pine,6);
 p.beam([0,1.425,-.514],[0,1.313,.032],.087,pine,6,true);
 p.beam([0,1.321,.032],[0,1.061,.04],.021,'#acd0c8');
 if(!full)return;
 for(const s of pair)p.beam([s*width*.233,1.086,-.527],[s*width*.233,1.086,.545],.04,oak);
 for(let j=-1;j<=1;j++){
  p.beam([-.674,1.139,j*.281],[.493,1.16,j*.281],.02,gold);
  p.beam([.493,1.094,j*.281],[.493,1.243,j*.281],.089,amber,6,true);
 }
}

function row(p,width,depth,h,full,shop=false){
 const k=depth*.5,w=width*.5;
 p.box(0,-1.981,0,width,4.099,depth,granite);
 p.box(0,h*.503,0,width,h,depth,shop?ink:timber);
 p.box(0,h-.213,0,width+.379,.412,depth+.331,ink);
 const n=Math.ceil(width/3.321),b=width/n;
 for(let j=0;j<n;j++){
  const u=-w+(j+.5)*b;
  p.panel(u,1.631,k+.013,b-.019,2.909,shop?'lattice':'door');
  if(!full)continue;
  p.box(u-b*.5,1.713,k,.161,3.427,.21,shop?red:oak);
  if(shop&&j%3!==2){
   p.panel(u,2.896,k+.159,b*.772,.717,'frieze');
   p.box(u,.526,k+.361,b-.17,.856,.732,amber);
   p.box(u,.956,k+.395,b-.12,.086,.813,gold);
   const dyes=['#c84031','#885771','#9ab29e','#e6cd8b'];
   for(let i=0;i<4;i++){
    const x=u+(i-1.5)*.493;
    p.box(x,1.089,k+.416,.362,.183,.481,dyes[(j+i)%4]);
    p.box(x,1.191,k+.416,.057,.026,.415,white);
   }
  }
 }
 if(shop){
  const a=w+.655;
  p.quad([-a,3.277,k+1.988],[a,3.277,k+1.988],[a,4.101,k],[-a,4.101,k],white,'kawara');
  p.box(0,3.188,k+1.937,2*a,.204,.261,ink);
  if(full)for(const s of pair)lamp(p,s*(w-.183),2.647,k+.913,.293);
 }
 shopRoof(p,width+1.309,depth+1.506,h+.217);
}

function noh(p,full){
 // Open Noh platform, with a roofed passage toward the east wing.
 const q=frame(p,547.84,hallLevel,-4009.681,north);
 q.box(0,.45,0,8.661,1.274,9.736,timber);
 q.box(0,1.148,0,8.743,.177,9.779,'#be9365');
 q.box(0,2.87,-4.376,8.661,3.274,.31,oak);
 for(const s of pair){
  q.box(s*4.047,2.832,-.546,.231,3.459,7.774,white);
  for(const j of pair){
   q.box(s*4.044,2.797,j*4.29,.317,3.456,.339,oak);
   if(full)q.box(s*4.044,4.316,j*4.29,.706,.307,.721,amber);
  }
  q.box(0,4.536,s*4.267,9.384,.361,.321,oak);
 }
 q.box(-7.628,2.685,-2.637,6.832,3.933,3.832,white);
 hips(q,11.031,12.743,5.078,2.803,full,'bark');
}
export function precinctWest(p,plan,grade,full){
 for(const id of smallHalls.slice(0,4))auxiliary(p,plan.plots.get(id),grade,id,full);
 const {x,z,w,d}=plan.plots.get(455316049);
 temizu(frame(p,x,grade(x,z),z,courtYaw),w,d,full);
 row(frame(p,475.57,grade(475.57,-4104.23),-4104.23,.165),24.667,8.662,4.517,full);
 const porch=frame(p,473.789,forecourt,-4046.622,-.174);
 for(const s of pair)porch.box(s*2.645,1.476,0,.246,3.265,.856,timber);
 shopRoof(porch,6.613,3.539,3.646);
 row(frame(p,473.478,grade(473.478,-4000.929),-4000.929,Math.PI*.5),34.169,15.236,7.234,false);
}
export function precinctCourt(p,plan,grade,full){
 const {x,z,w,d}=plan.plots.get(455316058);
 temizu(frame(p,x,grade(x,z),z,courtYaw),w,d,full);
 row(frame(p,502.75,hallLevel,-4063.011,Math.PI*.5+courtYaw),26.671,8.578,4.736,full);
 row(frame(p,498.852,hallLevel,-4022.17,north),29.837,14.521,4.714,full,true);
 row(frame(p,511.86,grade(511.86,-4001.492),-4001.492,courtYaw),15.917,11.354,5.192,full);
 row(frame(p,497.51,grade(497.51,-3984.252),-3984.252,courtYaw),18.212,16.104,6.815,false);
 row(frame(p,568.01,grade(568.01,-4015.119),-4015.119,north),20.334,16.712,5.321,full);
 noh(p,full);
}
export function precinctEast(p,plan,grade,full){
 for(const id of smallHalls.slice(4))auxiliary(p,plan.plots.get(id),grade,id,full);
 for(const id of [328903217,328903219,328903220,328903335,328903338])auxiliary(p,plan.plots.get(id),grade,id,false);
 const {x,z}=plan.plots.get(328903340);
 basin(frame(p,x,grade(x,z),z,west),1.787,full);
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

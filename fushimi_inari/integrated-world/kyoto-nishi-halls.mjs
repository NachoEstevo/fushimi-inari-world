import {column,roof,rail,oak,cedar,shadow,slate,bronze,granite} from './kyoto-honganji-timber.mjs';
import {gable} from './kyoto-sanjusangendo-reception.mjs';
import {terrace as y} from './kyoto-nishi-access.mjs';

const copper='#527266',teak='#704b3a',gold='#d2b76b',east=Math.PI/2;

// The surveys include the projecting worship porches. Place the centre
// ridge between the long eaves, not the centroid of the irregular ring.
// https://kunishitei.bunka.go.jp/bsys/maindetails/102/1824 and /1823
export function hallShape(plot,amida){
 const {x,z,w,d,points:p}=plot,l=x-d/2;
 const front=amida?(p[3][0]+p[9][0])*.5:(p[5][0]+p[13][0])*.5;
 const span=amida?45.2:62.1,depth=amida?42.1:48;
 const width=amida?21.2:26.4;
 return {x:(l+front)*.5,z,w,d:front-l,span,depth,front,amida,
  width,peak:amida?25:29,cap:amida?10.3:11.64,deck:amida?1.95:2.21,
  lip:x+d/2,foot:amida?-1888.38:-1884.55};
}

function steps(p,shape,full){
 const {z,x,depth,width,deck,amida,foot}=shape;
 const count=amida?11:13,w=width-5.62;
 const length=foot-x-depth/2+.17;
 for(let i=0;i<(full?count:4);i++){
  const n=full?count:4,h=deck/n;
  p.box(foot-length*(i+.5)/n,y+(i-1)*h*.5,z,length/n+.02,h*(i+3),w,i%3?granite:'#b0a897');
  if(full)p.box(foot-length*i/n,y+(i+1)*h-.071,z,.061,.095,w+.046,'#cec8b9');
 }
 if(!full)return;
 for(const s of [-1,1])for(const f of [.1667,.5]){
  const a=z+w*s*f,k=f>.4?.205:.097,tint=f>.4?oak:bronze;
  for(let i=0;i<=3;i++){
   const u=foot-.17-length*i/3,h=y+deck*i/3;
   p.beam([u,h-.27,a],[u,h+1.014,a],k,tint,6);
   if(i===0||i===3)p.beam([u,h+.95,a],[u,h+1.24,a],k*1.31,copper,8,true);
  }
  for(const h of [.453,.966])p.beam([foot+.15,y+h-.16,a],[foot-length-.42,y+deck+h+.117,a],k*.87,tint,6);
 }
}

// Three bays under a shallow continuation of the tiled field. Each run
// of the lower edge curls up into the projecting corner brackets.
function canopy(p,shape,full){
 const {front,lip,z,cap,amida,width,foot}=shape;
 const n=full?12:6,base=cap-2.09,w=width*.5;
 const at=(a,t,h)=>[
  lip+(front-lip-4.9)*t,y+base+3.746*t+.879*t*t+.67*a**6+h,z+a*w
 ];
 for(let j=0;j<n;j++){
  const a=2*j/n-1,b=2*(j+1)/n-1;
  for(const t of [0,.5]){
   p.quad(at(a,t,0),at(b,t,0),at(b,t+.5,0),at(a,t+.5,0),'#ececea','kawara');
   p.quad(at(a,t,-.438),at(b,t,-.438),at(b,t+.5,-.438),at(a,t+.5,-.438),'#e0c6a2','soffit',.88,.54);
  }
  p.quad(at(a,0,-.438),at(b,0,-.438),at(b,0,0),at(a,0,0),'#f0efed','endTiles');
  if(full){
   p.beam(at(a,0,-.5),at(a,.61,-.5),.161,teak);
   p.beam(at(a,0,-.42),at(b,0,-.42),.067,copper);
  }
 }
 for(const s of [-1,1])for(const t of [0,.5]){
  p.beam(at(s,t,0),at(s,t+.5,0),.237,slate,5);
  p.beam(at(s,t,-.46),at(s,t+.5,-.46),.213,cedar);
 }
 const h=y+base,x=foot-.836,span=(width-5.62)/3;
 for(const [u,k,d,w,t] of [[0,-.78,.44,.47,teak],[.07,-1.34,.51,.51,oak],[.17,-1.73,.29,.66,shadow]]){
  p.box(x+u,h+k,z,w,d,3*span+1.53,t);
 }
 for(let i=0;i<4;i++){
  const a=z+(i-1.5)*span;
  column(p,x,y,a,base-1.17,amida?.346:.397,full);
  p.box(x+.23,h-1.04,a,1.816,.391,.934,cedar);
  if(!full)continue;
  p.box(x+.48,h-.7,a,2.241,.273,.691,teak);
  p.box(x+1.06,h-.97,a,.212,.306,.414,bronze);
  for(const s of [-1,1]){
   p.beam([x+.226,h-1.85,a],[x+.237,h-1.24,a+s*1.05],.192,cedar);
   p.beam([x,h-1.72,a],[x+s*1.22,h-.55,a],.183,oak);
  }
 }
 for(let i=-1;i<=1;i++)p.panel(x+.516,h-1.357,z+i*span,span-1.1,.401,'frieze','#b6a682',east);
 p.box(x+.41,h-1.01,z,1.04,1.313,3.162,shadow);
 p.panel(x+.956,h-1.013,z,3.06,1.199,amida?'amida':'hall','#fff',east);
 if(!full)return;
 for(const s of [-1,1]){
  const a=z+s*span*.93;
  p.beam([x-.76,h-1.71,a],[x-.76,h-2.87,a],.045,bronze);
  p.box(x-.76,h-3.21,a,.746,.931,.746,bronze);
  p.panel(x-.372,h-3.21,a,.636,.786,'lantern','#f2e5ce',east);
  p.box(x-.76,h-2.684,a,.958,.134,.958,copper);
  p.box(x-.76,h-3.81,a,.431,.256,.431,gold);
 }
}

function veranda(p,shape,full){
 const {x,z,d,w,span,depth,cap,deck,amida}=shape;
 const eastX=x+depth/2,back=eastX-4.29,west=x-depth/2;
 const n=amida?11:15,step=(span-.92)/n,top=y+deck;
 p.box(x,y+deck*.39,z,depth-.783,deck*1.16,span-.735,shadow);
 p.box(x,top-.297,z,depth,.648,span,teak);
 p.box(x,top-.078,z,depth+.345,.17,span+.342,cedar);
 p.box(x,top+(cap-deck)/2,z,depth-8.6,cap-deck+.09,span-7.83,'#483225');
 p.box(x,y+cap-1.135,z,depth-1.87,1.43,span-2.01,teak);
 for(const [h,r,k,tint] of [[cap-1.78,1.04,.456,oak],[cap-1.94,.823,.132,shadow],[cap-2.39,.912,.17,cedar]]){
  p.box(eastX-r,y+h,z,.532,k,span-1.014,tint);
 }
 for(let j=0;j<n;j++){
  const a=z+(j+.5-n/2)*step;
  p.panel(back+.038,top+2.235,a,step-.119,4.476,'lattice',amida?'#b7c3ae':'#e7c1a8',east);
  p.panel(eastX-.66,y+cap-1.25,a,step-.093,.658,'bracket','#d9b98b',east);
  if(!full)continue;
  p.panel(back+.08,top+5.229,a,step-.07,1.397,'window','#d4c1a1',east);
  p.panel(eastX-.363,y+.41,a,step-.04,.674,'stone','#a7a195',east);
  p.panel(eastX-.361,y+1.134,a,step-.037,.714,'soffit','#c09973',east);
  if(Math.abs(j-(n-1)/2)<1.8)continue;
  p.panel(back+.126,top+3.859,a,step-.13,.958,'window',amida?'#b5c7ac':'#c5b89d',east);
 }
 for(let j=0;j<=n;j++){
  const a=z+(j-n/2)*step;
  column(p,eastX-1.081,top,a,cap-deck-1.644,.274,false);
  if(!full)continue;
  p.box(eastX-.201,y+.872,a,.468,1.48,.47,teak);
  p.box(eastX-.213,y+.24,a,.642,.354,.618,granite);
  p.box(eastX-.754,y+cap-1.561,a,1.779,.34,1.162,cedar);
  p.box(eastX-.43,y+cap-1.12,a,2.67,.394,.686,oak);
  p.box(eastX+.88,y+cap-1.124,a,.13,.291,.487,amida?copper:bronze);
 }
 for(const s of [-1,1]){
  const b=z+s*(span/2-.579);
  for(let i=0;i<(full?10:5);i++){
   const r=(depth-1.36)/(full?10:5),u=west+.731+(i+.5)*r,a=b-3.25*s;
   p.panel(u,top+2.522,a,r-.167,5.093,'lattice','#e5cfb8',s>0?0:Math.PI);
   p.beam([u-r/2,top,b],[u-r/2,y+cap-1.42,b],.277,oak,6);
  }
  if(!full)continue;
  const run=(span-shape.width)*.5+1.75;
  rail(p,eastX-.197,top,z+s*(span-run-.41)*.5,run);
  rail(p,x,top,b,depth-.7,true);
  for(const q of [-1,1]){
   const u=x+q*(d/2-1.6),v=z+s*(w/2-1.3);
   p.beam([u,y+cap+.62,v],[u,y+cap-.782,v],.073,copper);
   p.beam([u,y+cap-.67,v],[u,y+cap-1.091,v],.257,copper,6,true);
   p.beam([u,y+cap-1.08,v],[u,y+cap-1.8,v],.042,gold);
  }
 }
}

export function mainHall(p,plot,amida,full){
 const shape=hallShape(plot,amida);
 const {x,z,d,w,cap,peak}=shape;
 roof(p,x,y+cap,z,w,d,peak-cap-1.053,full);
 veranda(p,shape,full);steps(p,shape,full);canopy(p,shape,full);
}

export function hallLink(p,{x,z,d,w},full){
 p.box(x,y+.932,z,d-2.77,2.13,w+5.49,shadow);
 p.box(x,y+1.99,z,d-2.28,.254,w+5.49,oak);
 roof(p,x,y+6.24,z,w+3.49,d,2.12,false);
 for(const s of [-1,1]){
  const u=x+s*(d/2-1.45);
  p.box(u,y+5.516,z,.323,.45,w+4.91,teak);
  for(let i=-3;i<=3;i++)column(p,u,y+2.05,z+i*4.53,3.51,.201);
  if(full)rail(p,u+s*.122,y+2.071,z,w+3.16);
 }
}

export function northWing(p,plot,full){
 const {x,d}=plot,z=plot.z-1.421,w=plot.w-2.842;
 p.box(x,y+3.111,z,d-1.88,6.33,w-2.24,'#d9ceb6');
 p.box(x,y+5.256,z,d-1.27,1.39,w-1.79,teak);
 gable(p,x,y+6.46,z,d+.42,w+.19,4.53);
 for(let j=-5;j<=5;j++){
  const u=x+j*4.016;
  p.panel(u,y+2.881,z+w/2-1.094,3.86,3.76,'lattice');
  if(full)p.box(u+2.01,y+3.127,z+w/2-.913,.263,5.663,.314,oak);
 }
 p.box(x-6.19,y+2.125,z+w/2+.274,14.25,4.291,3.269,oak);
 p.panel(x-6.19,y+2.183,z+w/2+1.934,13.76,3.77,'lattice');
 gable(p,x-6.19,y+4.83,z+w/2+.26,17.34,5.77,2.37);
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

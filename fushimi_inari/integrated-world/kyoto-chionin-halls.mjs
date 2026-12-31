import {rail} from './kyoto-honganji-timber.mjs';
import {accent,bracket,copper,cornice,dark,deep,end,lotFrame,oak,paper,paperLamp,
 pillar,rowRail,sign,spandrel,stone,tile} from './kyoto-chionin-timber.mjs';

function veranda(q,x,z,base,w,d){
 q.box(x,(base-4.51)/2-.35,z,d-.218,base+3.81,w-.247,'#8f897c');
 q.box(x,base-.391,z,d-.117,.331,w-.09,dark);
 q.box(x,base-.198,z,d+.153,.146,w+.134,oak);
 q.box(x,base-.061,z,d+.289,.122,w+.306,end);
 const n=Math.ceil(w/4.21);
 for(let i=0;i<n;i++)q.panel(x+d/2-.103,base-1.525,z+((i+.5)/n-.5)*w,
  (w-.247)/n,1.896,'stone','#bda992',Math.PI/2);
}

// Keep each wide tread level, sinking the lowest one into the gravel.
// Risers are hidden behind the next step, so a strip uses just two faces.
function entry(q,x,z,h,w,d,n,full){
 if(!full){q.box(x+d/2,h*.21,z,d,h*1.539,w,stone);return;}
 for(let i=0;i<n;i++){
  const a=x+i*d/n,b=x+(i+1)*d/n,top=h*(1-i/n);
  const bottom=i===n-1?-.91:top-h/n;
  const p=(u,v,y=top)=>[u,y,z+v*w/2];
  q.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),'#eee5ce','gravel');
  q.quad(p(b,1,bottom),p(b,-1,bottom),p(b,-1),p(b,1),'#b3ab9b','grain',.91,.62);
 }
 for(const s of [-1,1]){
  const v=z+s*w*.497;
  q.quad([x,-.91,v],[x+d,-.91,v],[x+d,.21,v],[x,h,v],stone,'stone');
  q.beam([x,h+.11,v],[x+d,.238,v],.16,stone);
  for(let i=0;i<=4;i++){
   const a=x+d*i/4,b=h*(1-i/4);
   q.beam([a,b,v],[a,b+1.039,v],.055,copper,5);
  }
  q.beam([x,h+1.04,v],[x+d,1.04,v],.068,copper,5,true);
 }
}

function screens(q,front,w,d,base,h,n,m,full,red=false){
 const back=front-d;
 q.box(front-d/2,base+h/2,0,d,h,w,red?'#a34a34':deep);
 for(const side of [-1,1]){
  const x=(side>0?front:back)+side*.029;
  for(let i=0;i<n;i++){
   const z=((i+.5)/n-.5)*w,door=Math.abs(z)<w/4;
   q.panel(x,base+h*.382,z,w/n-.065,h*.731,door?'door':'lattice',
    red?'#e1bfac':side<0?'#af9c85':'#d4bda2',side*Math.PI/2);
   if(full)q.panel(x,base+h*.827,z,w/n-.077,h*.177,'bracket','#a68c73',side*Math.PI/2);
  }
  for(let i=0;i<m;i++){
   const u=front-(i+.5)*d/m,v=(w/2+.042)*side;
   q.panel(u,base+h*.441,v,d/m-.08,h*.809,i%4===2?'door':'lattice','#bea88c',side>0?0:Math.PI);
   if(full){
    q.box(u+d/m*.5,base+h*.495,v,.212,h,.242,oak);
    q.panel(u,base+h*.92,v,d/m-.036,h*.137,'frieze',paper,side>0?0:Math.PI);
   }
  }
  q.box(front-d/2,base+h-.42,side*(w/2+.06),d+.36,.448,.457,oak);
 }
}

// Projecting southern kōhai at the middle of the long facade. Its six
// spans follow the jog in the surveyed roofline. The carved screen and
// silk beneath the finials remain legible from the far end of the court.
function mieidoPorch(q,full){
 const front=24.221,w=30.062,dx=4.43,base=2.106;
 entry(q,20.57,0,base,29.174,6.986,15,full);
 for(let i=-3;i<=3;i++){
  const z=i*w/6;
  if(full){
   pillar(q,front,z,.89,5.876,.302,true);
   bracket(q,front,6.85,z,.701);
   q.box(front-1.82,6.814,z,6.633,.212,.442,oak);
  }else q.box(front,3.824,z,.591,5.791,.591,oak);
  if(i<3){
   q.panel(front+.43,5.617,z+w/12,w/6-.046,1.534,'cloth',paper,Math.PI/2);
   if(full)q.box(front+.477,5.612,z,.045,1.61,.086,'#362332');
  }
 }
 q.box(front+.013,6.569,0,1.427,.31,w+1.954,deep);
 q.box(front+.225,6.817,0,1.912,.299,w+2.077,oak);
 q.box(front+1.097,7.371,0,2.056,.861,w+1.987,dark);
 spandrel(q,front+2.144,7.411,0,w+1.807,.795);
 q.box(front+1.318,7.949,0,3.078,.32,w+2.708,oak);
 const edge=(v,t,u=0)=>[front+dx-7.291*t,
  8.406+1.704*t+.863*Math.abs(v)**3+.067*(1-t)+u,v*(w/2+1.474)];
 for(let i=-6;i<6;i++){
  const a=i/6,b=(i+1)/6;
  q.quad(edge(a,0),edge(b,0),edge(b,1),edge(a,1),'#e2ded9','kawara');
  q.quad(edge(a,0,-.44),edge(b,0,-.44),edge(b,0),edge(a,0),'#bebcb3','endTiles');
  q.quad(edge(a,0,-.44),edge(b,0,-.44),edge(b,.83,-.49),edge(a,.83,-.49),end,'soffit',.61,.917);
  if(full)q.beam(edge(a,0,-.519),edge(b,0,-.519),.118,deep,5);
 }
 for(const side of [-1,1]){
  q.beam(edge(side,0,.078),edge(side,1,.078),.24,tile,6);
  if(!full)continue;
  for(const v of [5.022,10.041]){
   const z=side*v;
   q.beam([front+.857,6.772,z],[front+.857,5.15,z],.031,accent,5);
   paperLamp(q,front+.857,4.811,z,.289);
   q.beam([front+.857,4.431,z],[front+.857,4.093,z],.073,'#bd7939',6);
  }
 }
 sign(q,front+2.29,7.07,0,3.274,1.163,'hall');
}

// Main structure 45 × 35 m with a broad veranda. The published eaves
// and post dimensions control the proportions inside the OSM roof plan.
// https://www.chion-in.or.jp/en/highlight/building/mieido.php
export function mieido(p,plan,ground,full){
 const {q,w}=lotFrame(p,plan,171683187,0,1,ground);
 const base=2.106;
 veranda(q,0,0,base,51.29,41.118);
 screens(q,17.5,45,35,base,6.777,9,7,full);
 for(const s of [-1,1]){
  rowRail(q,20.487,base,s*20.265,10.406,full);
  rail(q,0,base,s*25.519,40.748,true);
  q.box(18.25*s,8.497,0,3.161,1.039,49.426,deep);
  q.box(18.98*s,7.949,0,2.096,.323,50.123,oak);
  spandrel(q,s*19.878,8.471,0,49.394,.895,s);
  for(let i=0;i<=9;i++){
   const z=(i-4.5)*5;
   if(full){
    pillar(q,18.251*s,z,base,5.888,.298);
    bracket(q,18.444*s,8.079,z,.617,s,2);
   }else q.box(18.251*s,5.138,z,.606,6.082,.606,oak);
  }
 }
 mieidoPorch(q,full);
 cornice(q,0,9.61,0,w,48.076,16.676,full);
}

export function amida(p,plan,ground,full){
 const {q,w}=lotFrame(p,plan,171683185,5,6,ground);
 const base=1.63;
 veranda(q,-2.021,0,base,22.578,21.034);
 screens(q,6.041,18.557,16.124,base,5.128,5,5,full);
 entry(q,8.553,0,base,12.957,4.87,11,full);
 for(const s of [-1,1]){
  rowRail(q,8.277,base,s*8.849,4.334,full);
  q.box(7.203*s-1.87,6.471,0,3.878,.829,21.581,deep);
 }
 for(let i=0;i<6;i++){
  const z=(i-2.5)*3.73;
  if(full){
   pillar(q,7.18,z,base,4.331,.225);
   bracket(q,7.18,6.101,z,.446,1,2);
  }else q.box(7.18,3.968,z,.44,4.555,.44,oak);
 }
 cornice(q,-1.967,7.254,0,w,25.91,7.923,full);
 for(let i=-2;i<=2;i++){
  if(full)pillar(q,11.539,i*3.307,.486,4.538,.211);
  else q.box(11.539,2.757,i*3.307,.403,4.538,.403,oak);
 }
 q.box(11.749,5.179,0,2.471,.869,14.717,oak);
 spandrel(q,13.013,5.199,0,14.728,.732);
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const at=(v,t)=>[14.812-t*6.107,6.119+1.984*t+2.454*(1-v/5)**1.652,s*v*1.565];
  q.quad(at(j,0),at(j+1,0),at(j+1,1),at(j,1),'#e6e7e1','kawara');
  q.tri(at(j,0),at(j+1,0),[14.77,5.727,0],'#dccdb0');
  q.beam(at(j,0),at(j+1,0),.151,tile,5);
 }
 sign(q,14.901,6.453,0,2.48,.892,'amida');
 if(full)for(const s of [-1,1])paperLamp(q,12.219,4.493,s*3.317,.222);
}

// The three hillside halls have distinct bay counts, scales and palettes.
// Each margin follows its own surveyed rectangle rather than the grid.
export function hillsideHall(p,plan,ground,id,full){
 const sutra=id===171683184,monks=id===456122941;
 const {q,w,d}=lotFrame(p,plan,id,sutra?2:0,sutra?3:1,ground);
 const porch=monks?3.123:0,depth=d-porch,axis=-porch/2;
 const base=monks?1.93:sutra?1.74:1.951,eave=monks?10.18:sutra?7.139:6.27;
 const face=axis+depth*.347;
 veranda(q,axis,0,base,w*.828,depth*.827);
 screens(q,face,w*.686,depth*.694,base,eave-base-.28,monks?7:5,monks?11:5,full,sutra);
 if(monks){
  q.box(axis,6.46,0,depth*.746,.989,w*.757,oak);
  q.box(axis,6.117,0,depth*.732,.279,w*.744,paper);
 }
 const n=monks?7:5;
 for(let i=0;i<=n;i++){
  const z=((i/n)-.5)*w*.701;
  const faceX=face+.53;
  q.beam([faceX,base,z],[faceX,eave-.646,z],.213,sutra?'#aa5232':oak,6);
  if(full)bracket(q,faceX,eave-1.01,z,.334,1,2);
 }
 q.box(face+.472,eave-.796,0,1.588,.621,w*.799,dark);
 spandrel(q,face+1.287,eave-.78,0,w*.793,.577);
 if(sutra){
  q.box(axis,base+.32,0,depth*.779,.638,w*.784,'#97382a');
  q.box(axis,base+3.509,0,depth*.741,.318,w*.729,'#bf5632');
 }
 cornice(q,axis,eave,0,w,depth,monks?9.142:sutra?6.022:6.656,full);
 if(monks)cornice(q,face+4.119,5.266,0,8.41,8.661,2.061);
 else entry(q,axis+.412*depth,0,base,w*.379,d*.088,9,full);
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

import {boxedStock} from './keihan-merchant-display.mjs';
import {pottedPlant,wainscot} from './mountain-stall-fittings.mjs';
import {awning,gableWindow,longRoof,sash} from './osanba-houses.mjs';
import {foxTrio} from './araki-offerings.mjs';

const ochre='#d5a363',paper='#ecdfca',tile='#525756',cedar='#97643f';
const dark='#453228',wood='#75513a',stone='#918979',copper='#63887e';

export function arakiReception(d,{low,depth}){
 // The first corner is pulled back from the incoming public steps.
 const left=-2.717,right=3.197,w=right-left,x=(left+right)/2;
 d.block(x,low/2,-depth/2-.134,w,-low,depth-.265,stone,'ashlar');
 d.block(x,1.263,-depth/2-.783,w,2.531,depth-1.574,wood,'boards');
 d.block(x,3.853,-depth/2-.159,w,2.704,depth-.318,ochre,'timber');
 d.panel(x,2.572,-depth-.009,w,5.13,'timber',ochre);
 longRoof(d,x,w,-.273,depth-.202,5.258,1.189,tile);
 sash(d,x,4.208,-.271,4.361,1.056);
 for(const s of [-1,1]){
  const u=x+s*w/2;
  d.block(u,1.226,-.938,.107,2.46,1.242,wood,'boards');
  d.block(u,1.172,-.297,.162,2.384,.203,wood,'timber','post');
  gableWindow(d,u+s*.049,-3.736,4.587,1.837);
  d.block(x+s*1.209,4.208,-.175,.076,1.134,.084,dark,'timber','post');
 }
 awning(d,x,2.352,-.372,w+.057,.663);
 d.block(x,2.186,-.357,w,.317,.146,dark,'boards');
 for(const [u,b]of [[-1.897,.945],[.439,3.42],[2.666,.764]])sash(d,u,1.381,-1.439,b,1.499,true);
 for(const u of [-2.408,-1.406,2.216,3.106])d.block(u,1.13,-.526,.091,2.222,.117,cedar,'timber','post');
 d.block(-1.946,1.075,-.493,.91,2.114,.18,dark,'boards');
 d.panel(-1.947,1.411,-.392,.776,1.246,'lattice');
 d.block(.453,.458,-.84,3.59,.905,.901,wood,'boards');
 wainscot(d,.453,0,-.374,3.64,.887);
 d.block(.453,.913,-.797,3.745,.069,.928,cedar,'timber');
 for(let j=0;j<10;j++){
  const u=-1.084+j*.326,tint=['#973b28','#305f54','#db924a','#685478'][j%4];
  d.block(u,1.966,-1.028,.011,.309,.014,'#b58a5d','timber','post');
  d.panel(u,1.791,-1.026,.139,.207,'brocade',tint);
 }
 for(const u of [-.866,1.681])boxedStock(d,u,.946,-.683,.789,4,['#ffead1','#687995','#bd712f','#9c5745']);
 d.block(.393,.971,-.796,1.502,.055,.502,dark,'timber');
 for(const u of [-.089,.374,.837])foxTrio(d,u,.993,-.683);
 for(const s of [-1,1]){
  const u=2.691+s*.241;
  d.block(u,1.246,-.609,.041,1.907,.064,wood,'timber','post');
 }
 for(let j=0;j<3;j++)boxedStock(d,2.695,.689+j*.392,-.631,.579,3,['#e4bf84','#a2513c','#77987e'],'brocade');
 pottedPlant(d,-2.477,0,-.591,.138,'#b86a4b');
}

// The numbered roof by the roadside is a very short outline. Its function
// cannot be read at this scale, so use a capped, unlettered display case.
export function roadsideCase(d,{width,depth,low}){
 for(const s of [-1,1])d.block(s*width*.404,.758+low/2,-depth/2,.064,1.527-low,.069,wood,'timber','post');
 d.block(0,.937,-depth/2,width,.994,depth,dark,'boards');
 d.panel(0,.991,.012,width-.071,.777,'lattice');
 longRoof(d,0,width,.027,depth+.027,1.563,.213,tile);
}

// The three small roofs on the far bank have no individual names in the
// survey. Backboards and fence rails close the view from the lower trail.
export function southernShelter(d,{width,depth,low}){
 const n=Math.ceil(width/2.827),h=n===1?1.998:2.212;
 longRoof(d,0,width,0,depth,h,.584,tile);
 d.block(0,low/2,-depth/2,width,-low,depth,stone,'ashlar');
 d.panel(0,low/2,-depth,width,-low,'ashlar',stone);
 d.panel(0,h/2,-depth,width,h,'boards',wood);
 for(let i=0;i<=n;i++){
  const x=(i/n-.5)*(width-.22);
  for(const z of [-.115,-depth+.122])d.block(x,h/2,z,.115,h,.127,dark,'timber','post');
  if(i===0||i===n)d.quad([x,0,0],[x,0,-depth],[x,h,-depth],[x,h,0],wood,'boards');
 }
 d.block(0,.293,-.783,width-.242,.585,.681,stone,'ashlar');
 for(const y of [.082,.849,h-.154])d.block(0,y,-.083,width,.091,.084,cedar,'timber','rail');
}

// The office and reception house meet two different path alignments.
// Keep the stepped outline at the back, split its long faces at the posts,
// and return the window and foundation bands around every bend.
function wingWalls(d,ring,low,y,paint){
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const dx=u-x,dz=v-z,w=Math.hypot(dx,dz),n=Math.ceil(w/2.453);
  const p=(t,h,s=0)=>[x+dx*t+dz*s/w,h,z+dz*t-dx*s/w];
  for(let j=0;j<n;j++){
   const l=j/n,r=(j+1)/n;
   d.quad(p(l,low),p(r,low),p(r,.201),p(l,.201),stone,'ashlar',.31,.83);
   d.quad(p(l,.201),p(r,.201),p(r,y),p(l,y),paint,'timber',.66,.91);
   const a=l+.104/n,b=r-.089/n;
   if(w/n>1.695&&j%3!==2){
    const h=y-1.362;
    d.quad(p(a,h,.018),p(b,h,.018),p(b,h+.943,.018),p(a,h+.943,.018),'#bdbaac','glass');
    d.quad(p(a,h-.057,.037),p(b,h-.057,.037),p(b,h+.018,.037),p(a,h+.018,.037),wood);
   }
   if(w/n>1.667){
    d.quad(p(l,.224,.013),p(r,.224,.013),p(r,.94,.013),p(l,.94,.013),wood,'boards');
    d.quad(p(l,.942,.034),p(r,.942,.034),p(r,1.038,.034),p(l,1.038,.034),cedar);
   }
  }
  d.block(x,y/2,z,.105,y,.112,dark,'timber','post');
 }
}

// Low, unlettered roofs visible through the trees beyond the precinct.
export function backgroundWing(d,{width,depth,plan,low}){
 const wing=plan.length===8,h=wing?2.716:2.547;
 wingWalls(d,plan,low,h,wing?'#cdba95':'#cabda4');
 longRoof(d,0,width,.036,wing?3.436:depth,h+.021,wing?.672:.912,tile);
 if(wing)longRoof(d,-5.047,6.616,-1.737,2.681,h+.025,.683,tile);
}

export function arakiHouse(d,{plan,low,width}){
 const ring=plan.map(([x,z])=>[x,Math.min(z,-.493)]);
 wingWalls(d,ring,low,4.297,ochre);
 longRoof(d,0,width,-.439,11.887,4.339,1.351,tile);
 longRoof(d,-7.05,6.987,-3.259,12.842,4.367,1.212,tile);
 longRoof(d,-11.529,2.167,-8.564,1.881,4.297,.326,tile);
 sash(d,-.461,1.746,-.375,2.822,.909,true);
 sash(d,2.143,1.733,-.375,1.635,.896,true);
 awning(d,0,2.491,-.413,width,.516);
 d.block(-3.085,1.067,-.424,.947,2.131,.168,wood,'boards');
 d.panel(-3.085,1.493,-.327,.661,.805,'lattice');
 for(let i=0;i<5;i++)d.block(3.847,1.109,-1.201-2.612*i,.106,2.229,.127,wood,'timber','post');
}

export function arakiOffice(d,{plan,low,width}){
 wingWalls(d,plan,low,2.843,paper);
 longRoof(d,0,width,.162,15.116,2.929,1.208,tile);
 longRoof(d,-4.61,3.671,-4.366,8.873,2.883,.664,tile);
 longRoof(d,-8.81,5.119,-6.764,6.403,2.925,.91,tile);
 longRoof(d,-13.132,3.649,-10.935,1.346,2.844,.345,tile);
 longRoof(d,-17.387,3.675,-5.562,8.799,2.853,.651,tile);
 longRoof(d,3.39,1.202,-5.247,4.772,2.916,.439,copper);
 sash(d,-1.594,1.61,.086,1.704,.936);
 sash(d,.598,1.61,.086,1.706,.936,true);
 awning(d,0,2.259,.032,width,.364);
 // Lower green roof on the west side facing the courtyard.
 const x=3.997,a=-4.76,b=-10.391;
 d.quad([x,2.812,a],[x,2.812,b],[x+.847,2.367,b],[x+.847,2.367,a],copper,'copper');
 d.block(x+.848,2.344,(a+b)/2,.081,.113,a-b,dark,'timber');
 for(let i=0;i<5;i++){
  const z=-5.628-1.023*i;
  d.block(x+.04,1.199,z,.102,2.44,.086,wood,'timber','post');
  if(i===4)continue;
  d.quad([x+.024,.167,z],[x+.024,.167,z-.983],[x+.024,2.204,z-.983],[x+.024,2.204,z],'#bf947b','lattice');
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

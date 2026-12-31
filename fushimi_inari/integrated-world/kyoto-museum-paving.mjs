import {gardenFinish,textureFloor as applyFloor} from './kyoto-garden-paving.mjs';
import {basin,benches,courtTrees,southWallZ,westGateX,wingFront} from './kyoto-museum-access.mjs';
import {thinker} from './kyoto-museum-fountain.mjs';
import {turnstiles} from './kyoto-museum-modern.mjs';

export const bollards=[
 [-67.48,-2537.09],[-70.01,-2562.47],[-27.93,-2534.49],[-27.7,-2557.88],
 [-22.6,-2578.4],[-54.3,-2578.1],[-66.14,-2494.92],[-46.94,-2479.66],[-35.57,-2472.06]
];

export function pavingFinish(stones,shrubs){
 return gardenFinish('museum',-109,-2593,144,mark=>{
  for(const [x,z,r] of courtTrees){
   mark(x-r*.53,z+r*.42,r*1.68,r*1.31,.49,0,.6);
   mark(x,z,r*.83,r*.82,.72);
  }
  for(const [x,z,r] of shrubs)mark(x,z,r*1.79,r*1.73,.71);
  for(const [x,z] of stones)mark(x-.26,z+.32,2.43,1.97,.61);
  for(const [x,z] of benches){
   const a=Math.atan2(basin.x-x,basin.z-z);
   mark(x-.14,z+.14,2.16,.92,.84,0,a);
   for(const s of [-.88,.88])mark(x+s*Math.cos(a),z-s*Math.sin(a),.5,.57,.62);
  }
  for(const [x,z] of bollards){mark(x,z,5.55,5.51,0,.91);mark(x,z,.52,.54,.89);}
  mark(...thinker,1.36,1.31,.76);
  mark(thinker[0]-1,thinker[1]+.69,2.17,.88,.48,.2,.64);
  for(let j=0;j<30;j++){
   const a=j*Math.PI/15;
   mark(basin.x+9.48*Math.cos(a),basin.z+9.48*Math.sin(a),1.62,3.22,.66,j%3?0:.55,-a);
  }
  for(let z=-2585;z<=-2470;z+=3)mark(westGateX(z),z,3.97,5.4,.63);
  for(let x=-94;x<-5;x+=4)mark(x,wingFront(x),5.92,6.59,.7,.28);
  for(let x=-99;x< -44;x+=4)mark(x,southWallZ(x),6.14,3.67,.77);
  for(let z=-2500;z< -2460;z+=3)mark(-31.2,z,4.17,5.51,.83,.16);
  for(let z=-2578;z<=-2508;z+=6)mark(19,z,8.1,7.63,.57,.49);
  for(const [x,z] of turnstiles)mark(x,z,.97,1.98,.94);
  mark(13.88,-2542.82,5.93,13.23,.75,.74);
  mark(-39.6,-2466.61,14.24,6.19,.76,.79);
  mark(-42.1,-2467,1.85,4.24,.95,.12);
 });
}

export function textureFloor(geometry){
 applyFloor(geometry,(x,z,r,g,b)=>g>r?'turf':r-b<.147||z< -2576||x>3?'stone':'sand');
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

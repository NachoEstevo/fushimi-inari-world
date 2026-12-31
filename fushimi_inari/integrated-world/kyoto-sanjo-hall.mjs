import {shopFrame,vessel} from './kyoto-shop-wares.mjs';

const walnut='#643d24',mahogany='#45251a',honey='#bc844b',ivory='#f8e2bb';
const gold='#ca9956',stone='#b3977f',bronze='#715036';

// Local frames face into the room. The street-side balcony bridges
// the entrance, leaving the whole 3.86 m vestibule open.
function elevation(f,n,pitch,entrance=false){
 const {face,shelf}=f,w=n*pitch;
 face(0,8.213,0,w,7.54,ivory,'room');
 if(!entrance){
  face(0,2.26,0,w,4.598,'#ffe9c6','room');
  face(0,.744,.057,w,1.527,walnut,'room');
 }
 for(let i=0;i<n;i++){
  const u=(i+.5)*pitch-w/2;
  if(entrance&&Math.abs(u)>2){
   face(u,2.266,0,pitch+.01,4.584,ivory,'room');
   face(u,.74,.057,pitch,1.532,walnut,'room');
  }
  if(!entrance||Math.abs(u)>2){
   face(u,2.882,.112,pitch*.691,2.718,mahogany);
   face(u,2.878,.126,pitch*.613,2.385,ivory,'amber');
   face(u,.765,.109,pitch*.922,1.092,honey,'lattice');
  }
  face(u,8.362,.111,pitch*.78,4.046,walnut,'room');
  face(u,8.332,.14,pitch*.731,3.861,'#fff7e0','amber');
  for(const d of [-1,1]){
   face(u+d*pitch*.365,8.416,.178,.378,4.509,'#9e422c','room');
   face(u+d*pitch*.384,8.416,.184,.065,4.515,gold,'room');
  }
  face(u,5.149,1.801,pitch+.013,1.051,'#f7dcac','grille');
  face(u,4.27,1.804,pitch+.01,.279,honey,'lattice');
 }
 shelf(0,4.089,.923,w,1.85,honey,'coffer');
 shelf(0,4.624,.923,w,1.85,honey,'timber');
 for(const [h,b,col]of [[4.086,.153,walnut],[4.565,.191,walnut],[4.697,.049,honey],[5.686,.102,mahogany],[5.751,.039,gold]]){
  face(0,h,1.852,w,b,col,'room');
 }
 face(0,11.18,.168,w,.489,walnut,'room');face(0,10.943,.174,w,.078,gold,'room');
}

function chandelier(f,u,v){
 const {shaft}=f;
 shaft([u,7.179,v],[u,11.748,v],.046,bronze,5);
 vessel(f,u,6.432,v,[[.09,.051],[.186,.166,gold],[.312,.242,bronze],[.781,.087,bronze],[.927,.173,gold]],gold,6);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*.4,dx=Math.cos(a),dz=Math.sin(a);
  const x=u+dx*.911,z=v+dz*.911;
  shaft([u,6.763,v],[x,6.94,z],.045,bronze,4);
  shaft([x,6.94,z],[u+dx*.11,7.378,v+dz*.11],.024,gold,3);
  vessel(f,x,6.94,z,[[.041,.098],[.109,.238,gold],[.313,.222,ivory,'lamp'],
   [.481,.107,'#fff6da','lamp']],ivory,6);
 }
}

function desk(f,u,v,w){
 const {box,face}=f;
 box(u,.481,v,w,.935,.695,walnut);
 face(u,.515,v+.365,w-.129,.71,honey,'lattice');
 box(u,.957,v,w+.132,.104,.88,mahogany);
 face(u,.943,v+.452,w,.041,gold);
 box(u,.063,v,w+.049,.13,.768,stone);
 if(w<3){
  box(u,1.433,v-.08,.727,.683,.146,bronze);
  f.panel(u,1.431,v,.681,.567,'display');
  f.p.panel(...f.pt(u,1.431,v-.164),.681,.567,'display','#fff',Math.PI);
  return;
 }
 for(const x of [-4.8,-2.4,0,2.4,4.8]){
  box(x,1.543,v,.079,1.107,.133,walnut);
  face(x,1.137,v+.071,.091,.049,gold);
  if(x!==4.8)face(x+1.2,1.765,v,2.37,.532,ivory,'lattice');
 }
 box(u,2.081,v,w+.1,.093,.17,mahogany);
 for(const x of [-3.6,-1.2,1.2,3.6]){
  f.shelf(x,1.026,v+.164,.35,.352,'#f6e9bd','room');
  face(x+.087,1.188,v+.127,.033,.255,walnut);
  face(x+.089,1.234,v+.138,.036,.042,gold);
  vessel(f,x-.398,1.018,v+.172,[[0,.095],[.019,.116,gold],[.043,.094,mahogany],[.121,.048,gold]],gold,5);
 }
 f.face(0,3.098,v-1.741,4.742,.962,mahogany);
 f.panel(0,3.114,v-1.727,4.43,.787,'museum');
}

export function bankHall(f){
 const {shelf,box,face,pt,shaft}=f;
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){
  const u=(i-3)*3.171,v=-6.875-j*3.161;
  shelf(u,0,v,3.175,3.163,'#edcfaa','timber',.86,.86);
  const central=i>=2&&i<=4&&j>=1&&j<=3;
  shelf(u,11.573,v,3.177,3.169,central?'#fff5d1':'#f9d3a6',central?'vault':'coffer');
 }
 for(let i=-2;i<=2;i++)box(i*3.171+1.586,11.511,-13.195,.135,.212,15.866,walnut);
 for(let j=0;j<4;j++)box(0,11.513,-8.45-j*3.161,22.194,.246,.136,walnut);
 const wall=(u,v,a)=>shopFrame(f.p,{x:pt(u,0,v)[0],z:pt(u,0,v)[2],a},pt(u,0,v)[1]);
 elevation(wall(0,-5.315,Math.PI),7,3.162,true);
 elevation(wall(0,-21.014,0),7,3.162);
 for(const s of [-1,1]){
  elevation(wall(s*10.991,-13.17,-s*Math.PI/2),4,3.932);
  for(const v of [-7.6,-12.4,-17.2]){
   const u=s*8.41;
   box(u,.521,v,.777,1.069,.777,mahogany);
   for(const [h,w,b,col]of [[.169,.879,.301,stone],[1.086,.862,.137,honey],[4.067,.794,.19,mahogany],
    [4.577,.748,.223,honey],[10.656,.719,.164,honey],[10.881,.832,.265,mahogany],[11.135,1.151,.26,honey]]){
    box(u,h,v,w,b,w,col);
   }
   shaft([u,1.14,v],[u,10.747,v],.33,walnut,8);
  }
  desk(f,s*6.048,-9.787,2.46);
  chandelier(f,s*3.171,-13.215);
  face(s*2.95,1.833,-4.995,1.966,3.784,walnut);
  f.jamb(s*1.985,1.827,-4.973,3.738,.453,mahogany,'paper');
 }
 desk(f,0,-19.086,11.76);
 face(0,4.153,-5.399,4.326,.768,mahogany);
 box(0,4.125,-5.207,4.14,.694,.515,walnut);
 f.p.panel(...pt(0,3.99,-5.48),3.836,.683,'museum','#eddaa2',Math.PI);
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

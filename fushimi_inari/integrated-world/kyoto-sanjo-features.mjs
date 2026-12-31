import {vessel} from './kyoto-shop-wares.mjs';
import {aspect} from './kyoto-sanjo-paint.mjs';
const charcoal='#26282a',red='#c72d16',vermilion='#f24f1b',ivory='#faedd3',pale='#fff1bf';
const teal='#2d5152',brass='#ca9652',plum='#652b27',timber='#4e2d1c';

// Sanjō's large mechanical crab. The armature and shell are continuous
// with the sign batch, including the two lifted pincers above the eyes.
export function crab(f,full){
 const {face,shelf,shaft,pt,p}=f;
 const h=5.208;
 face(0,h+.208,.277,9.174,3.776,ivory,'lattice');
 face(0,h+.166,.283,7.936,3.698,ivory,'room');
 shelf(0,3.73,.576,9.372,1.147,'#584d42','slate');
 face(0,3.727,1.154,9.372,.181,timber);
 const point=(i,d)=>pt(.954*Math.cos(i*Math.PI/6)*d,h+.671*Math.sin(i*Math.PI/6)*d,1.323-.448*d*d);
 for(let i=0;i<12;i++){
  p.tri(pt(0,h,1.343),point(i,.738),point(i+1,.738),i<6?vermilion:red,'lamp');
  p.quad(point(i,.738),point(i,1),point(i+1,1),point(i+1,.738),i<6?red:'#ad291a','lamp');
 }
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const knee=[s*(2.344-i*.28),h+.673-i*.449,.955],elbow=[s*(3.382-i*.467),h+.238-i*.457,.772];
   const toe=[s*(3.663-i*.564),h-.41-i*.368,.672];
   shaft([s*.663,h+.28-.165*i,.948],knee,.139-i*.009,red,full?5:3);
   shaft(knee,elbow,.112,vermilion,full?5:3);
   shaft(elbow,toe,.064,red,3);
  }
  shaft([s*.53,h+.272,.913],[s*1.469,h+1.133,.969],.147,red,5);
  shaft([s*1.469,h+1.128,.962],[s*1.384,h+1.634,1.017],.24,vermilion,6);
  shaft([s*1.308,h+1.51,1.009],[s*1.059,h+1.918,1.032],.093,red,4);
  shaft([s*1.515,h+1.51,.982],[s*1.509,h+1.973,1.053],.106,red,4);
  if(full){
   shaft([s*.457,h+.48,1.034],[s*.404,h+.709,1.092],.089,red,6);
   shaft([s*.407,h+.707,1.078],[s*.401,h+.75,1.226],.104,charcoal,6);
   face(s*.406,h+.747,1.236,.081,.079,charcoal);
   for(const x of [1.85,2.936])shelf(s*x,3.711,.78,.238,.223,pale,'lamp');
  }
 }
}

export function cinema(f,{w,name},full){
 const {face,panel,shelf,jamb}=f;
 face(0,3.49,.084,w,7.42,charcoal);
 face(0,4.599,.26,w,2.375,'#401f25');
 face(0,5.878,.26,w,.088,brass,'lamp');
 for(const s of [-1,1]){
  panel(s*7.884,4.659,.287,7.192,7.192/aspect(name),name);
  jamb(s*w*.5,3.35,-.551,7.623,1.666,charcoal);
 }
 for(let i=0;i<15;i++){
  const u=(i-7)*1.829,poster=Math.abs(i-7)>3;
  panel(u,1.611,.129,1.747,2.818,poster?(i%2?'film':'film2'):'glass');
  if(full){
   face(u+.907,1.431,.38,.079,3.232,brass);
   if(poster){
    face(u,.11,.308,1.819,.287,charcoal);
    shelf(u,3.081,.312,.913,.176,pale,'lamp');
   }
  }
 }
 face(0,3.361,.698,w,.415,charcoal);
 shelf(0,3.165,.317,w,.762,ivory,'coffer');
 face(0,3.209,.708,w,.034,ivory,'lamp');
 if(full)for(let i=-28;i<=28;i++)face(i*.469,3.405,.707,.126,.085,pale,'lamp');
}

export function arcadeGames(f,{name,w},full){
 const {face,panel,shelf,jamb,shaft}=f;
 const blue='#0a67cb';
 face(0,3.327,.026,w,7.685,blue);
 face(0,4.122,.069,w-.12,1.962,ivory);
 panel(0,4.133,.088,4.238,4.238/aspect(name),name);
 const n=Math.round(w/1.62),b=w/n;
 for(let i=0;i<n;i++){
  const u=(i+.5-n*.5)*b,c=i%2?'#d64178':'#04569e';
  face(u,1.477,.136,b-.045,2.909,'#c8edf9','room');
  panel(u,1.166,.17,b-.172,1.076,'shelf_crane');
  face(u,.328,.572,b-.14,.614,c,'room');
  face(u,2.552,.572,b-.066,.38,c,'room');
  if(!full)continue;
  panel(u,2.59,.599,1.082,1.082/aspect(name),name);
  for(const d of [-1,1]){
   const x=u+d*(b/2-.046);
   face(x,1.446,.583,.105,2.996,ivory,'lamp');
   jamb(x,1.557,.318,2.777,.518,'#7fb4d2');
   shaft([u,1.946,.402],[u+d*.149,1.808,.41],.02,grey,4);
   face(u+d*.149,1.763,.406,.034,.125,grey);
  }
  shaft([u,1.964,.397],[u,2.464,.397],.023,grey,4);
  face(u,2.03,.405,.19,.173,c,'room');
  shelf(u,.729,.5,b-.13,.61,ivory);
  face(u,.674,.803,b-.097,.117,ivory);
  face(u,.235,.61,b*.534,.257,charcoal);
  for(const d of [-1,1])face(u+d*.15,.765,.697,.156,.074,c,'lamp');
 }
}
const grey='#576171';

export function mishima(f,{w,name},full){
 const {face,panel,jamb,shelf,pt,p}=f;
 face(0,3.699,.01,w,8.831,timber);
 face(0,5.502,.06,w-.121,2.974,'#c9aa75','lattice');
 for(const s of [-1,1]){
  jamb(s*w*.5,3.571,-.482,8.268,1.762,timber);
  face(s*3.871,1.618,.089,3.568,2.913,'#baa87d','sash');
  face(s*3.871,1.689,.105,2.177,1.531,'#d6a675','shelf_meal');
  shelf(s*3.871,.915,.411,2.366,.66,brass);
  face(s*3.871,.899,.738,2.384,.072,timber);
  face(s*3.871,.435,.195,3.62,.917,'#7a5844','lattice');
  if(full){
   const u=s*2.269;
   f.shaft([u,2.844,.615],[u,3.719,.626],.039,timber);
   vessel(f,u,1.893,.622,[[.01,.191],[.082,.216,charcoal],[.251,.337,ivory,'lamp'],
    [.766,.328,ivory,'lamp'],[.884,.205,ivory,'lamp'],[.991,.18,charcoal]],charcoal,9);
   face(u,2.347,.965,.232,.256,plum);
   face(u,2.363,.973,.115,.106,ivory,'lamp');
  }
 }
 for(let i=-2;i<=2;i++){
  face(i*.734,1.21,.11,.703,2.445,'#bf986c','lattice');
  face(i*.734,1.864,.284,.697,1.267,plum,'room');
  face(i*.734,1.336,.312,.696,.041,ivory);
  face(i*.734,1.779,.296,.232,.228,ivory,'lamp');
 }
 for(const h of [3.804,7.296]){
  p.quad(pt(-w/2,h-.433,1.029),pt(w/2,h-.433,1.029),pt(w/2,h,0),pt(-w/2,h,0),'#9b9691','slate');
  face(0,h-.482,1.041,w,.127,charcoal);
  shelf(0,h-.519,.483,w,1.062,timber,'lattice');
 }
 face(0,3.004,.511,3.67,.967,charcoal);
 panel(0,3.017,.52,2.91,2.91/aspect(name),name);
}

export function periodFacade(f,o,full){
 const {x,w,name}=o,idx=Math.round(x);
 const historic=idx===-714?'sacra':idx===-559?'modern':idx===-807?'hotel':name==='明治屋'?'meiji':null;
 if(!historic)return false;
 const {face,shelf,panel,jamb}=f;
 const stone=historic==='modern',burgundy=historic==='meiji';
 const bays=historic==='sacra'?5:4,span=w/bays;
 const tone=stone?'#d0bfa6':burgundy?'#923a2b':historic==='hotel'?'#b5a58f':'#a3846c';
 face(0,5.994,.164,w,12.692,tone,burgundy?'brick':'paper');
 for(let i=0;i<bays;i++){
  const u=(i+.5-bays*.5)*span;
  for(const h of [1.71,6.033,9.879]){
   face(u,h,.22,span*.764,2.878,stone?'#645950':ivory);
   panel(u,h,.26,span*.665,2.604,h>5?'sash':'glass');
   if(full){
    face(u,h-1.406,.331,span*.883,.156,ivory);
    for(const s of [-1,1])jamb(u+s*span*.341,h,.307,2.698,.179,tone,'paper');
   }
  }
  face(u+span*.45,6.333,.384,.223,11.724,stone?'#bda889':ivory);
 }
 for(const h of [3.612,7.956,11.976]){
  face(0,h,.651,w,.416,stone?'#85715c':tone);
  shelf(0,h-.213,.391,w,.524,brass,'paper');
  face(0,h+.184,.687,w,.061,ivory);
 }
 const sign=stone||historic==='sacra'?historic:name,size=Math.min(w-.223,aspect(sign)*.873);
 face(0,3.767,.732,size+.381,1.074,teal);
 panel(0,3.771,.759,size,size/aspect(sign),sign);
 if(full&&stone)for(const s of [-1,1]){
  for(let i=-2;i<=2;i++)face(s*3.37+i*.27,10.113,.416,.196,Math.abs(i)*.539+.671,teal);
 }
 return true;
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

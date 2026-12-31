import {vessel} from './kyoto-shop-wares.mjs';

const wood='#9e6033',iron='#43362c',ivory='#fff2c9',red='#af4336',silver='#c7c8bc';

// Open sides and a cap keep the little trays in the same opaque batch.
// Bottoms are hidden by the counter.
function crate({face,jamb,shelf},u,h,v,w,d,t,c,cap){
 const y=h+t/2;
 face(u,y,v+d*.5,w,t,c);
 for(const side of [-1,1])jamb(u+side*w*.5,y,v,t,d,c);
 shelf(u,h+t,v,w,d,cap);
}

export function marketGoods(f,lot,x,w,y,v){
 const {goods,seed}=lot;
 // Secondary displays are deliberately staggered, keeping sight lines
 // across each cross street and the opposite set of shop signs.
 const side=seed%2?1:-1;
 const u=x-side*w*.133,t=v-.152;
 if(goods==='veg'||goods==='pickle'){
  const color=goods==='veg'?'#74903b':'#7d3f48';
  vessel(f,u,y+.032,t,[[0,.202],[.201,.247,wood],[.223,.247,iron],[.248,.246,wood]],color,7);
  for(let j=-1;j<=1;j++)f.face(u+j*.11,y+.258,t+.102,.093,.042,j?color:'#ad9b3b');
 }else if(goods==='sake'||goods==='tea'){
  for(let i=-1;i<=1;i++){
   const a=u+i*.187,c=i===0?'#274035':'#713e1f';
   const h=goods==='sake'?.299:.18;
   crate(f,a,y,t,.137,.141,h,c,'#bc9a58');
   f.face(a,y+h*.54,t+.079,.096,h*.502,ivory);
   f.face(a,y+h*.51,t+.083,.036,h*.291,iron);
   if(goods==='sake')f.face(a,y+.359,t,.051,.147,c);
  }
 }else if(goods==='mochi'||goods==='egg'||goods==='tofu'){
  crate(f,u,y,t,.689,.292,.085,wood,iron);
  for(let i=-1;i<=1;i++){
   const a=u+i*.204;
   crate(f,a,y+.085,t,.181,.191,.112,goods==='egg'?'#ffcd54':ivory,ivory);
   if(goods==='mochi')crate(f,a,y+.197,t,.075,.076,.047,red,red);
  }
 }else if(goods==='ceramic'){
  vessel(f,u,y,t,[[0,.087],[.048,.117,'#568384'],[.183,.196,ivory],[.216,.192,'#294578']],ivory,8);
 }else if(goods==='grill'){
  crate(f,u,y,t,.841,.303,.138,iron,iron);
  for(let j=-2;j<=2;j++){
   const a=u+j*.127;
   f.shelf(a,y+.154,t+.064,.017,.38,ivory);
   crate(f,a,y+.151,t,.095,.245,.073,wood,j%2?'#ad5732':'#8a4023');
  }
 }else if(goods==='fish'||goods==='dry'){
  f.face(x,y+.311,v-.085,w,.048,silver);
  for(const d of [-1,1])f.face(x+d*w*.483,y+.193,v-.085,.031,.351,iron);
  f.shelf(x,y+.331,v-.084,w,.083,ivory,'lamp');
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

import {lightBox} from './kyoto-deck-stairs.mjs';
import {meals} from './kyoto-passage-food.mjs';

const dark='#292822',metal='#8f9387',oak='#bf8e59',wood='#674732',cream='#f9e8bd';
const paper=['#fcf1df','#d4b58a','#95ad88','#e7996f','#91aeb8'];

// Only the top, ends and visitor side show above the case plinth.
// Narrow strips at the shelf front catch the light through the glass.
function ledge(f,u,y,d,w,h,l,tint,key='paper'){
 const {panel,quad}=f,a=u-w/2,b=u+w/2;
 panel(u,y+h/2,d,w,h,'paper',tint);
 quad([a,y+h,d],[b,y+h,d],[b,y+h,d-l],[a,y+h,d-l],tint,key);
 for(const x of [a,b])quad([x,y,d],[x,y,d-l],[x,y+h,d-l],[x,y+h,d],tint);
}

function topLight(p,f,key,tint){
 const {box,panel,at,yaw}=f;
 box(0,3.15,-.21,8.19,1.09,.53,tint);
 lightBox(p,...at(0,3.1,.17),3.84,key,yaw);
 panel(0,2.57,.071,7.92,.077,'lamp','#ffe4b4');
 for(const s of [-1,1]){
  box(s*3.797,1.33,.027,.093,2.63,.161,oak);
  for(let i=0;i<5;i++)panel(s*(2.18+.31*i),3.154,.069,.089,.881,'paper',key==='bento'?'#a35031':'#648259');
 }
}

function sample(f,u,y,d,key,tint){
 const {panel,quad}=f,a=u-.114,b=u+.114;
 ledge(f,u,y,d,.228,.046,.16,'#362320');
 panel(u,y+.041,d+.001,.228,.009,'paper',tint);
 quad([a,y+.047,d],[b,y+.047,d],[b,y+.047,d-.16],[a,y+.047,d-.16],'#fff',key);
}

function bentos(f,side){
 const {box,panel,quad}=f;
 // Three boxed meals on an inclined menu board, with life-size samples
 // under it. Keep the center 1.64 m clear for serving and sight lines.
 ledge(f,side*2.313,.97,.237,2.909,.041,.779,wood);
 for(let i=0;i<3;i++){
  const [key,,,tint]=meals[i],u=side*2.31+(i-1)*.917;
  // Match the 22.8 × 16 cm lacquer box used in the handoff.
  sample(f,u-.166,1.011,.175,key,tint);
  sample(f,u+.166,1.011,.175,key,tint);
  for(let j=0;j<2;j++){
   const v=u-.143+.286*j;
   ledge(f,v,1.011,-.051,.228,.108,.161,tint);
   panel(v,1.073,-.049,.069,.097,'paper',cream);
   quad([v-.035,1.120,-.051],[v+.035,1.120,-.051],[v+.035,1.120,-.21],[v-.035,1.120,-.21],cream);
  }
  ledge(f,u,1.025,-.276,.825,.978,.066,dark);
  panel(u,1.685,-.267,.771,.537,key);
  panel(u,1.29,-.264,.771,.204,key+'Name');
  panel(u,1.011,.24,.57,.046,'paper',tint);
 }
 const u=side*2.313;
 box(u,2.063,-.288,2.825,.117,.191,wood);
 panel(u,2.034,-.189,2.712,.026,'lamp',cream);
}

function register(f,u,y,d){
 const {box,panel}=f;
 box(u,y+.026,d,.351,.052,.261,dark);
 box(u,y+.175,d-.07,.111,.302,.083,metal);
 box(u,y+.267,d,.379,.223,.093,dark);
 panel(u,y+.268,d+.052,.329,.192,'paper','#547076');
 panel(u,y+.294,d+.054,.245,.036,'lamp','#cbe8ad');
 box(u+.261,y+.049,d,.099,.098,.163,metal);
 panel(u+.261,y+.073,d+.085,.073,.018,'paper',dark);
}

export function ekibenShop(p,f){
 const {casing,panel,box}=f;
 casing(8.27,wood);topLight(p,f,'bento','#703521');
 box(0,.464,-.012,7.68,.928,.394,'#683f2b');
 panel(0,.47,.191,7.64,.721,'soffit','#b87847');
 panel(0,.11,.194,7.62,.111,'paper',dark);
 box(0,.963,-.016,7.76,.074,.512,oak);
 for(const s of [-1,1]){
  bentos(f,s);
  panel(s*3.217,1.741,-1.901,.703,1.059,'matcha');
  for(let i=0;i<3;i++){
   const h=1.09+.362*i;
   box(s*1.304,h,-1.696,1.988,.053,.405,oak);
   for(let j=0;j<4;j++){
    const x=s*(.621+j*.448);
    panel(x,h+.164,-1.486,.401,.251,'paper',meals[(i+j)%3][3]);
    panel(x,h+.175,-1.479,.324,.09,meals[(i+j)%3][0]+'Name');
   }
  }
 }
 register(f,.531,1,-.053);
}

function tin(f,u,y,d,tint){
 const {quad,panel}=f;
 for(let j=0;j<3;j++){
  const x=u+.055*(j-1.5),a=d-(j===0?.048:0),b=d-(j===2?.048:0);
  quad([x,y,a],[x+.055,y,b],[x+.055,y+.214,b],[x,y+.214,a],tint);
 }
 panel(u,y+.109,d+.001,.053,.142,'paper',cream);
 panel(u,y+.206,d+.003,.161,.025,'paper','#c6a15a');
}

function teaGifts(f,south){
 const {panel,box}=f;
 const colors=south?['#728a4f','#466045','#a9ad5d']:['#c88a87','#fff1da','#789054'];
 const back=south?-1.897:-.498;
 panel(0,1.479,back,7.61,2.151,'paper',wood);
 for(const side of [-1,1]){
  panel(side*2.846,1.759,back+.027,.918,1.322,side>0||south?'matcha':'spring');
  box(side*1.823,1.781,back+.068,.064,1.514,.115,oak);
 }
 for(let i=0;i<3;i++){
  const h=1.077+.391*i;
  box(0,h,back+.109,3.515,.056,.187,oak);
  panel(0,h-.016,back+.21,3.499,.023,'lamp',cream);
  for(let j=0;j<9;j++){
   const u=(j-4)*.377;
   panel(u,h+.188,back+.169,.307,.273,'paper',colors[(i+Math.floor(j/3))%3]);
   panel(u,h+.188,back+.176,.17,.232,'matcha');
  }
 }
 for(const s of [-1,1]){
  ledge(f,2.344*s,1.02,.186,2.569,.072,.413,wood);
  if(south){
   for(let j=0;j<7;j++)tin(f,s*(1.38+.32*j),1.092,.127,colors[j%3]);
  }else{
   for(let j=0;j<5;j++){
    const x=s*(1.403+.464*j);
    ledge(f,x,1.092,.142,.395,.121,.269,colors[j%3]);
    panel(x,1.162,.149,.104,.106,'paper',paper[j]);
   }
  }
 }
}

export function teaShop(p,f,south){
 const {casing,panel,box}=f;
 casing(8.27,wood);topLight(p,f,'cafe',south?'#345444':'#69573a');
 box(0,.476,-.038,7.68,.951,.442,'#513b31');
 panel(0,.5,.189,7.31,.817,'soffit',south?'#b08554':'#d5b293');
 box(0,.983,-.021,7.76,.074,.523,oak);
 teaGifts(f,south);
 register(f,-.68,1.02,.018);
 for(let j=0;j<4;j++){
  const x=.052+j*.227,tint=south?'#b9ce7c':'#f2e4bc';
  box(x,1.104,.019,.156,.17,.148,tint);
  box(x,1.203,.019,.173,.033,.164,cream);
  panel(x,1.105,.098,.073,.102,'matcha');
 }
}

// Kyoto Tourist Information Center (Kyō Navi), west side of 2F.
// https://ja.kyoto.travel/information/   https://xn--q9js323u.jp/
export function touristDesk(p,f){
 const {at,yaw,casing,panel,box}=f;
 casing(8.27,'#475953');
 box(0,3.112,-.279,8.176,1.086,.678,'#25455c');
 lightBox(p,...at(0,3.061,.133),4.598,'info',yaw);
 panel(0,2.55,.087,7.89,.067,'lamp','#fff9cf');
 panel(0,1.661,-1.903,2.411,1.613,'railMap');
 for(const s of [-1,1]){
  panel(s*2.604,1.563,-1.907,1.118,1.75,'glass','#c6ebce');
  box(s*2.746,.48,-.213,1.944,.936,.746,'#32485a');
  box(s*2.746,.96,-.212,1.97,.091,.841,oak);
  box(s*2.741,1.487,-.368,1.891,.964,.079,wood);
  for(let j=0;j<3;j++){
   for(let i=0;i<6;i++){
    const u=2.743*s+(i-2.5)*.292,y=1.174+.313*j;
    panel(u,y,-.318,.274,.29,'paper',paper[(i+j*2)%5]);
    panel(u,y,-.309,.152,.204,(i+j)%2?'spring':'inari');
   }
   box(2.741*s,1.071+.313*j,-.251,1.897,.067,.181,oak);
  }
 }
 box(0,.494,-.178,3.621,.99,.343,'#6f8984');
 box(0,1.011,-.167,3.712,.081,.481,oak);
 panel(0,.562,.002,2.564,.59,'info');
 register(f,-1.218,1.052,-.137);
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

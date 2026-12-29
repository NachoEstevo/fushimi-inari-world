import {boxedStock} from './keihan-merchant-display.mjs';
import {ribbon} from './keihan-merchant-crossing.mjs';
import {shopRecess} from './keihan-merchant-street.mjs';

const steel='#535758',white='#efece3',ivory='#e7d7ba',wood='#874c35',dark='#372e2c';
const packages=['#f8de94','#efb9a9','#fff2e1','#f8e7ce','#f2cb8b'];

function paperGlobe(d,lit,x){
 const rings=[[-.357,.136],[-.236,.267],[0,.326],[.236,.267],[.345,.107]];
 const point=(j,i)=>{
  const [v,r]=rings[j],a=i*Math.PI/4;
  return [x+Math.sin(a)*r,2.407+v,.418+Math.cos(a)*r];
 };
 for(let i=0;i<8;i++)for(let j=0;j<rings.length-1;j++){
  lit.quad(point(j,i),point(j,i+1),point(j+1,i+1),point(j+1,i),'#fff8ef','lantern',j?.98:.58,j===3?.6:1.2);
 }
 for(const side of [-1,1])d.block(x,2.408+side*.355,.419,.223,.056,.221,steel);
 d.block(x,2.829,.223,.053,.049,.526,steel,'board');
 d.block(x,2.782,.415,.031,.122,.031,steel);
}

function menuStand(d,x,z,w,h,id){
 for(const s of [-1,1]){
  d.block(x+s*(w/2-.049),.508,z,.045,.91,.038,steel,'paper','post');
  d.block(x+s*(w/2-.049),.065,z+.058,.108,.072,.464,dark);
 }
 d.block(x,h+.172,z+.051,w+.039,.058,.066,dark);
 d.block(x,.159,z+.25,w+.054,.051,.078,dark);
 d.panel(x,.172+h*.5,z+.155,w,h,id,'#fff8e9',.105);
}

// SALMON NOODLE 京都, September 2024. Two ribbed paper globes and the
// angled menu at the edge of the dark glass bay are visible down the road.
export function salmon(d,w,h,lit){
 shopRecess(d,w,white,'glass','#aaa9a6');
 d.panel(0,(h+2.464)/2,.073,w-.012,h-2.464,'linen','#dcd9cd');
 for(const s of [-1,1]){
  d.block(s*(w/2-.149),1.353,.018,.299,2.986,.33,white,'wall','post');
  d.panel(s*1.224,1.327,-.561,2.36,2.481,'glass','#806f78');
 }
 for(let j=0;j<4;j++){
  const u=(j-1.5)*1.192;
  d.block(u,1.309,-.47,.103,2.42,.155,steel,'paper','post');
  if(j===0||j===3)d.block(u-.081,1.248,-.379,.044,.569,.06,'#b4adac');
 }
 d.block(.076,1.207,-.275,1.016,1.541,.571,'#aca6a0','shutter');
 d.block(.042,2.523,.006,w-.172,.616,.298,steel,'board');
 d.block(-.319,3.403,.105,4.384,1.121,.214,steel);
 lit.panel(-.319,3.403,.219,4.316,1.057,'salmon');
 const width=4.254,step=width/6;
 for(let j=0;j<6;j++){
  const x=-2.41+step*j,r=x+step-.012,y=2.155+.015*Math.cos(j*2),z=.252+.022*Math.sin(j);
  d.quad([x,y,z],[r,y,z+.012],[r,2.845,.224],[x,2.845,.224],white,'salmonCloth',1,.82,white,j/6,(j+1)/6);
 }
 for(const x of [-2.372,1.899])paperGlobe(d,lit,x);
 menuStand(d,-.213,.085,1.363,.988,'salmonMenu');
 menuStand(d,1.095,.042,.774,1.145,'salmonBowl');
 d.block(2.132,.93,.216,.875,1.83,.312,'#c5c3ba','shutter');
 lit.panel(2.141,1.021,.389,.796,1.443,'salmonBowl');
 for(const y of [5.279,8.875])for(const x of [-1.764,-.18,1.562]){
  ribbon(d,x,y,.624,1.958,1,x>0);
  d.block(x,y+1.053,.246,.828,.101,.484,steel,'board');
 }
 d.block(0,h-.597,.169,w+.067,1.033,.36,'#b9b7ad','shutter');
 d.block(0,11.546,.12,w,.132,.253,steel,'board','rail');
}

function cosmeticFox(d,x){
 d.block(x,3.166,.238,.251,.33,.229,'#dfc6a1','linen');
 d.block(x,3.32,.277,.299,.207,.249,ivory,'linen');
 for(const s of [-1,1]){
  const a=x+s*.102;
  d.triangle([a-.053,3.406,.383],[a+.053,3.406,.383],[a+s*.053,3.556,.369],ivory);
  d.panel(x+s*.073,3.329,.409,.031,.016,'paper',dark,s*.003);
 }
 d.block(x,3.291,.42,.055,.048,.072,dark);
 d.block(x,3.04,.231,.416,.105,.282,'#786e5e','tile');
}

// The narrow cosmetics shop has two separate glazed bays, a low bench,
// split red curtain, projecting shelf displays and two foxes on its eave.
export function kamiya(d,w,h){
 shopRecess(d,w,wood,'shelf','#ffe29e');
 d.panel(0,(h+2.452)/2,.075,w-.017,h-2.451,'brick','#9c5b4c');
 for(let j=0;j<4;j++)boxedStock(d,-.899,.422+j*.38,-.542,1.376,5,packages,j%2?'kamiWrap':'floral');
 for(let j=0;j<2;j++)boxedStock(d,.864,1.123+j*.38,-.044,1.315,6,packages,j?'floral':'kamiWrap');
 d.block(.838,.561,.086,1.413,.925,.142,dark,'lattice');
 d.block(.867,.508,.338,1.504,.087,.487,'#af7d53','board');
 for(const s of [-1,1])d.block(.866+s*.655,.221,.325,.082,.538,.376,wood,'board','post');
 for(const u of [-1.588,-.878,-.165,.187,1.546]){
  d.block(u,1.114,.048,.047,2.046,.059,dark,'board','post');
 }
 for(const x of [-.967,-.805])d.block(x,.949,.121,.041,.328,.092,white);
 d.noren(0,2.376,.138,w-.42,.591,6,'#ffefe1','kamiCloth');
 d.block(0,2.476,.125,w-.053,.221,.338,wood,'board');
 d.block(0,2.787,.164,w+.067,.184,.555,dark,'board');
 d.block(0,3.198,.197,w*.643,.746,.203,white,'kamiya');
 for(let i=0;i<13;i++)d.block((i-6)*.331,2.891,.153,.139,.097,.562,steel);
 for(const x of [-1.691,1.691])cosmeticFox(d,x);
 for(const y of [4.824,7.507]){
  ribbon(d,-.446,y,2.347,1.362,3);
  d.block(.053,y-.373,.264,w-.486,.633,.393,'#9d6958','brick');
  d.block(.055,y-.067,.337,w-.402,.078,.299,white,'board');
  d.block(1.536,y+.05,.219,.57,.531,.27,'#d1cbbd','blinds');
 }
}

// OSM 12265768777 and 12265768780. The frontage below the balconies
// and its return to the machine stay outside the carriageway.
export function matsui(d,w,h,lit){
 shopRecess(d,w,dark,'bottles');
 d.panel(0,(h+2.47)/2,.073,w-.02,h-2.47,'linen','#e1dacb');
 d.block(0,2.745,.146,w,.613,.347,'#9b8a78','brick');
 d.block(.834,2.544,.321,1.543,.581,.113,white,'matsui');
 for(const x of [-2.19,1.636]){
  d.block(x,.479,-.089,1.757,.815,.216,wood,'board');
  for(const j of [0,1]){
   const y=.92+j*.492;
   d.block(x,y,-.103,1.722,.058,.249,'#806245','board');
   d.panel(x,y+.251,-.293,1.61,.431,'bottles');
  }
  for(let k=0;k<6;k++){
   const u=x+(k-2.5)*.249;
   d.block(u,1.588,-.076,.121,.29,.131,k%2?'#524126':'#415445');
   d.block(u,1.775,-.076,.059,.096,.068,'#705735');
   d.panel(u,1.596,-.006,.106,.132,'paper','#fff3d7');
  }
 }
 d.block(-.597,1.239,-.331,1.171,2.417,.152,steel,'glass');
 d.block(-.98,1.22,-.236,.056,.317,.111,'#cbcbc5');
 d.block(-3.30,1.01,2.354,1.092,1.977,.585,steel,'board');
 lit.panel(-3.3,1.003,2.662,1.034,1.909,'cabinet');
 d.block(-3.30,-.058,2.354,1.142,.279,.661,'#71716a','tile');
 d.quad([-2.754,.021,2.061],[-3.846,.021,2.061],[-3.846,1.998,2.061],[-2.754,1.998,2.061],steel,'board');
 for(const y of [4.617,7.831,10.736]){
  ribbon(d,0,y,w-.948,1.991,5,true);
  d.block(0,y-.799,.44,w-.078,.143,.961,white,'board');
  d.block(0,y-.232,.881,w-.152,1.042,.119,'#aac0c4','linen');
  d.block(0,y+.343,.87,w-.044,.056,.178,steel);
  for(let j=-3;j<=3;j++)d.block(j*1.118,y-.199,.921,.044,1.044,.071,'#677072');
 }
}

// Art materials at the temporary station exit. Leave out the festival food
// stall visible in the January photographs, which was a seasonal addition.
export function kirin(d,w,h){
 shopRecess(d,w,white,'colour');
 d.panel(0,(h+2.435)/2,.07,w-.019,h-2.435,'linen','#afa79a');
 d.block(0,2.618,.109,w-.024,.386,.32,'#625b53','board');
 d.block(0,2.727,.259,w*.629,.721,.14,white,'kirin');
 d.block(.781,.739,-.065,1.436,1.262,.319,dark,'lattice');
 for(let i=0;i<4;i++)for(const side of [-1,1])d.panel(.781+side*.3435,.424+.289*i,.102,.687,.251,'colour');
 d.block(-.78,1.276,-.384,1.227,2.274,.171,steel,'glass');
 d.block(-.229,1.04,-.281,.033,.416,.092,'#cebfab');
 for(const y of [4.736,8.12]){
  ribbon(d,0,y,w*.687,1.415,3,true);
  d.block(0,y-.716,.246,w-.361,.133,.48,'#777975','board');
  for(let j=0;j<8;j++)d.panel((j-3.5)*.385,y-.343,.477,.036,.658,'paper',dark);
  d.block(0,y+.004,.457,w-.413,.053,.088,dark);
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

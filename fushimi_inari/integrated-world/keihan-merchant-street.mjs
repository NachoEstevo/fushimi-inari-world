import {owlTea,wedding,ippachi,ohana,cafes,marumochi} from './keihan-market-street.mjs';
import {inariSushi} from './counter-food.mjs';
import {boxedStock,lacquerTray} from './keihan-merchant-display.mjs';
import {sobaFront,marketUpper,blueReturn,pharmacyRacks} from './keihan-market-detail.mjs';

// Estimated presentation from pzqrZKD0eR8 (01:25–02:35, 04:55–05:28,
// 15:08–15:43). Keep the anchor on the photographed street, including
// corner returns. A moved or subdivided parcel falls back to a plain facade.
const shops=[
 // way, edge, X, Z, display, awning, upper wall, board, projecting sign
 [305213544,0,-295.6,-121.9,'owl','#9a2430','#e6e1d4'],
 [305213542,0,-293.8,-110.9,'wedding','#d28148','#856549'],
 [305213549,3,-291.8,-119.3,'ramen','#3e434d','#d3d4cb','ramen','noodles'],
 [305213540,0,-287.6,-117.2,'inari','#40bbd2','#e0d6c6'],
 [305213561,5,-284.7,-107.1,'mako','#ede0bf','#ecd8bb'],
 [305213534,3,-282.1,-114.5,'rice','#b78379','#c8b097','okaki'],
 [626177640,1,-280.6,-105.4,'confections','#e0d9cb','#454468'],
 [305213545,0,-276.6,-103.9,'gou','#464042','#69514c'],
 [305213537,2,-276.2,-112.1,'pharmacy','#f34128','#f0d5ac','pharmacy','drug'],
 [305213555,0,-272.2,-102.1,'screen','#365892','#4c5973'],
 [305213535,2,-271.63,-110.06,'ippachi','#eee7da','#e9e5db','ippachi'],
 [305213548,2,-267,-108,'ohana','#e3d5b7','#e4e8df'],
 [305213558,0,-266.85,-99.60,'screen','#365892','#ebce97'],
 [305213559,1,-261.6,-97.7,'uji','#343333','#f3d590','tea','teaSide'],
 [305213539,2,-261.4,-105.7,'takeaway','#f0d6a9','#ede3c9','ice'],
 [305213551,3,-195,-88.5,'pico','#e8cd87','#e7e1d7','picoBar'],
 [305213546,3,-194.1,-78.95,'honke','#df582a','#ebe2cd','honkeWall','miso'],
 [305213557,2,-189.2,-80.4,'omiya','#734d3c','#ded3be','omiya'],
 [305214374,2,-170.1,-80.8,'sushi','#40604a','#574535','nezameya','nezameSide'],
 [305214374,4,-161.5,-75.9,'meal','#40604a','#574535','sushi'],
 [305213553,3,-168.5,-88,'chopsticks','#5c4a39','#352a26','chopsticks'],
 [305213553,2,-162,-89.9,'preserves','#256d57','#dbb580','suguki','pickle'],
 [305214363,1,-161.6,-72.2,'preserves','#c52b25','#efe8d5'],
 [305214838,3,-161.8,-46,'espresso','#392e2c','#33302e','coffee'],
 [795552031,1,-163.49,-9.64,'nishi','#243448','#abaeb4','nishi'],
 [795552039,1,-161.90,-30.45,'doraimon','#514640','#bd967f','doraimon']
];
export function streetMerchant(s,edge){
 const found=shops.find(a=>s.id==='way/'+a[0]&&a[1]===edge);
 if(!found||s.height<4||s.finishOnly)return null;
 const [,,x,z,kind,awning,wall,board,blade]=found,a=s.points[edge],b=s.points[(edge+1)%s.points.length];
 if(['pico','honke','omiya'].includes(kind)&&s.bridgeFinish!==kind)return null;
 // These fixed-height railings and screens use the surveyed elevations.
 // A lower fallback body cannot support the corresponding storefront.
 if((kind==='mako'||kind==='pharmacy')&&s.height<9.8||kind==='uji'&&s.height<7||
  kind==='screen'&&(s.height<6.3||s.height>8&&s.height<10.4))return null;
 if((kind==='nishi'||kind==='doraimon')&&(s.height!==9||Math.abs(b[2]-a[2]-(kind==='nishi'?6.902:5.811))>.08))return null;
 if(Math.hypot((a[0]+b[0])/2-x,(a[2]+b[2])/2-z)>.11)return null;
 return {kind,awning,wall,board,blade};
}

const wood='#805037',ink='#312522',paper='#ffebc5',brass='#b47e42',red='#c64534';
const stock=['#c54939','#eddbbf','#e6a640','#4785b2','#e3d9ab','#aa5267'];

function teaShop(d,w){
 // A dark-tiled frame, warm display joinery, printed matcha packets and
 // a separate counter for wrapped frozen bars.
 d.panel(0,1.31,-.86,w-.14,2.46,'wall','#c9945b');
 for(const s of [-1,1]){
  const x=s*w*.245;
  d.block(x,1.31,-.80,w*.44,1.89,.085,paper,'board');
  if(s<0){
   d.panel(x,1.73,-.744,w*.365,.78,'reed','#e5c18c');
   for(const i of [-1,1])d.panel(x+i*.33,1.78,-.73,.51,.51,'teaWrap');
  }
  for(let j=0;j<(s>0?3:1);j++){
   boxedStock(d,x,.81+j*.312,-.6,w*.40,7,j%2?[paper,'#b3c85f','#9ba460']:['#e8b04b','#698348',brass],j%2?'teaWrap':'gift');
   d.panel(x,.74+j*.312,-.45,w*.40,.022,'paper','#fff6d1');
  }
 }
 for(const x of [.67,1.24,1.78])d.panel(x,1.961,-.717,.455,.52,x===.67?'matcha':'teaWrap');
 d.block(w*.24,.44,-.32,w*.42,.72,.48,'#935f43','wall');
 boxedStock(d,w*.24,.85,-.30,w*.4,6,[paper],'teaWrap');
 d.block(-w*.23,.48,-.32,w*.41,.79,.47,'#b3b2a3','tile');
 d.block(-w*.23,.90,-.32,w*.42,.065,.50,'#e4d6b4');
 d.panel(-w*.23,.54,-.079,1.04,.40,'matcha');
 for(let j=0;j<8;j++){
  const x=-w*.23+(j-3.5)*.20;
  d.block(x,.974,-.28,.13,.08,.24,['#678444','#daa25b','#aeb669',paper][j%4]);
  d.block(x,.965,-.13,.027,.02,.09,'#e4b181');
 }
 d.noren(0,2.425,-.09,w-.40,.345,6,'#302722');
 for(const i of [-2,0,2])d.panel(.35+i*.724,2.236,-.047,.32,.159,'tea');
}

function pharmacy(d,w){
 for(const side of [-1,1]){
  const x=side*w*.28;
  d.block(x,.20,-.37,w*.36,.22,.48,'#942f28');
  for(let i=0;i<4;i++){
   const y=.35+i*.315,z=-.25-i*.11;
   boxedStock(d,x,y,z,w*.35,8,stock.slice(i),'wrappers');
   d.panel(x,y-.044,z+.15,w*.35,.065,'paper',i%2?'#d42b21':'#ffe16e');
  }
  for(const s of [-1,1])d.block(x+s*w*.182,.98,-.44,.043,1.77,.20,'#e7e4d7','board','post');
 }
 d.block(0,1.96,-.11,w-.28,.29,.10,'#cf3229','paper','rail');
 pharmacyRacks(d,w);
 for(let i=-2;i<=2;i++)if(i)d.panel(i*1.15,1.96,-.05,.78,.22,i%2?'wrappers':'screen',i%2?'#ffefd5':'#f7ba3a');
}

function kitchen(d,w,kind){
 const sushi=kind==='sushi',ramen=kind==='ramen';
 const x=w*(sushi?.07:-.05),width=w*(sushi?.70:.77);
 d.block(x,.48,-.34,width,.76,.53,wood,'wall');
 d.block(x,.87,-.34,width+.05,.08,.57,'#ca905c');
 d.panel(x,.47,-.065,1.11,.40,sushi?'sushi':ramen?'ramen':'meal');
 if(sushi){
  for(let i=0;i<3;i++){
   const u=x+(i-1)*width/3;
   d.block(u,.95,-.33,width*.3,.08,.38,'#532d1e');
   const step=width*.28/7;
   d.block(u,1.006,-.33,width*.28,.032,.268,paper,'board','rail');
   for(let j=0;j<7;j++)inariSushi(d,u+(j-3)*step,1.022,-.33,Math.min(.106,step*.44),j+i);
  }
  d.noren(0,2.45,-.175,w-.55,.56,14,'#eee1bd');
  for(let i=-2;i<=2;i++)d.panel(i*1.63,2.15,-.145,.31,.24,'nezameya');
  for(const i of [-1,1])d.lantern(i*(w/2-.43),1.94,-.23,'#fff1bc',.19);
 }else{
  lacquerTray(d,x-width*.22,.91,-.32,width*.39,4,ramen?paper:'#97412c','#c68f4f');
  lacquerTray(d,x+width*.25,.91,-.32,width*.35,3,ramen?ink:paper,'#e2cd90','riceBowl');
  d.noren(x,2.39,-.14,width,.39,6,ramen?'#f1e8d2':'#426453');
  d.lantern(w/2-.39,1.89,-.23,ramen?'#ed4531':'#f9deaa',.164);
  if(ramen)d.panel(w/2-.39,1.89,-.061,.125,.27,'noodles');
 }
 if(!ramen)for(let i=0;i<6;i++)d.panel((i-2.5)*.205-w*.19,1.71,-.87,.16,.55,sushi&&i===1?'rice':'reed',sushi&&i===1?paper:'#e6bb89');
 else d.block(-w*.2,1.61,-.62,1.27,.19,.478,'#a9aaa3','shutter');
}

function chopsticks(d,w){
 for(let j=0;j<3;j++){
  const x=(j-1)*w*.30;
  d.block(x,.49,-.34,w*.27,.79,.53,wood,'wall');
  d.block(x,.92,-.34,w*.28,.09,.57,'#bf8e61');
  for(let i=0;i<12;i++){
   const u=x+(i-5.5)*w*.022;
   const tint=[red,ink,paper,brass][(j+i)%4];
   d.block(u,1.05,-.32,.15,.17,.19,ink,'board');
   const top=1.374+.022*Math.sin(i*3+j),lean=.014*Math.sin(j*7+u);
   d.quad([u-.045,1.134,-.32],[u+.045,1.134,-.32],[u+.063+lean,top,-.34],[u-.063+lean,top,-.34],tint,'slats');
  }
  d.noren(x,2.4,-.2,w*.27,.47,4,j===1?'#e6d5bf':'#443341');
 }
}

function coffeeBar(d,w){
 const x=w*.21;
 d.panel(-w*.275,1.28,-.79,w*.41,2.40,'glass');
 d.block(-w*.17,1.28,-.77,.07,2.40,.15,ink,'board','post');
 d.block(-w*.30,1.04,-.68,.035,.38,.06,'#bb9975');
 d.block(x,.51,-.35,w*.43,.84,.5,'#423633','wall');
 d.block(x,.96,-.35,w*.44,.09,.55,'#c29266');
 d.block(x+.25,1.22,-.39,.74,.43,.34,'#abb7b3','board');
 d.panel(x+.25,1.24,-.214,.63,.21,'takeout');
 lacquerTray(d,x-.46,1.005,-.30,.58,3,paper,'#7c4727','teaFoam');
 d.panel(-.12,1.71,-.83,.54,.76,'reed',ink);
 for(const u of [-.32,.27])d.lantern(u*w,2.01,-.29,paper,.094);
}

function counter(d,w,kind){
 const rice=kind==='rice',takeout=kind==='takeaway';
 const x=w*(rice?-.13:.09),width=w*(rice?.58:.7);
 d.block(x,.44,-.35,width,.71,.53,rice?wood:'#7a4634','wall');
 d.block(x,.835,-.35,width+.03,.08,.56,'#d7ae74');
 for(let i=0;i<2;i++){
  const z=-.24-i*.26;
  if(i)d.block(x,.977,z,width-.10,.21,.2,'#7c4b35','board');
  if(kind==='preserves'){
   lacquerTray(d,x,.875+i*.21,z,width-.18,6,i?'#896133':'#544036',i?'#a78964':'#9eac52','riceGrain');
  }else boxedStock(d,x,.925+i*.21,z,width-.18,Math.min(10,Math.round(width/.25)),rice?[paper,'#e7b568',brass]:stock,rice&&i?'foxPack':null);
 }
 if(takeout){
  d.panel(x,.52,-.077,width-.10,.56,'berries');
  d.panel(0,2.05,-.32,w-.37,.41,'berries');
 }else{
  d.noren(x,2.41,-.12,width,rice?.71:.47,5,rice?'#e5d8b3':'#efdfd2');
  d.panel(-w*.37,1.54,-.10,.30,.87,rice?'sweetSide':'pickle');
 }
}

export function streetShop(d,shop,w,h){
 const {kind,awning,wall,board,blade}=shop,espresso=kind==='espresso',uji=kind==='uji';
 const trim=espresso||uji?ink:kind==='pharmacy'||kind==='confections'?'#e9e3d7':wood;
 const upper=espresso||kind==='sushi'?'slats':null;
 if(upper)d.panel(0,(h+2.50)/2,.068,w-.03,h-2.51,upper,wall);
 const customUpper=kind==='screen'||marketUpper(d,shop,w,h);
 if(board==='suguki'){
  d.panel(0,(h+2.44)/2,.068,w-.019,h-2.458,'linen',wall);
  // The slat print already contains dark grooves. Reserve the deep
  // walnut tint for the projecting frame around the upper shutters.
  d.block(.145,4.163,.118,1.971,1.208,.121,'#e7cfae','slats');
  for(const s of [-1,0,1])d.block(.145+s*.956,4.163,.197,.069,1.205,.051,'#91654d','board','post');
  d.block(.145,4.748,.196,2.039,.083,.087,trim,'board','rail');
  d.block(.145,3.545,.135,2.039,.069,.245,trim,'board','rail');
 }else if(!espresso&&!uji&&!customUpper){
  const bays=Math.max(1,Math.round(w/3.7)),width=(w-.42)/bays;
  for(let i=0;i<bays;i++){
   const x=(i-(bays-1)/2)*width,y=Math.min(4.31,h-.77),v=width*.80;
   d.panel(x,y,.086,v,1.15,kind==='sushi'?'lattice':i%2?'glass':'window');
   for(const s of [-1,0,1])d.block(x+s*v/2,y,.106,.062,1.18,.06,trim,'board','post');
   for(const s of [-1,1])d.block(x,y+s*.59,.117,v+.13,.071,.12,trim,'board','rail');
  }
 }
 const back=['inari','screen'].includes(kind)?'lattice':['ramen','sushi','meal','ohana'].includes(kind)?'kitchen':
   ['mako','gou','ippachi','espresso','preserves','owl'].includes(kind)?'bottles':kind==='chopsticks'?'slats':'shelf';
 d.shelfStock={owl:'tea',mako:'cafe',gou:'cafe',espresso:'cafe',ippachi:'sake',preserves:'jars'}[kind]??'mixed';
 shopRecess(d,w,trim,back,kind==='ramen'?'#c4a877':'#f4ddbe');
 if(kind==='owl')owlTea(d,w);
 else if(kind==='wedding')wedding(d,w,h);
 else if(kind==='ippachi')ippachi(d,w);
 else if(kind==='ohana')ohana(d,w);
 else if(kind==='confections')marumochi(d,w);
 else if(kind==='mako'||kind==='gou')cafes(d,w,kind);
 else if(kind==='screen')blueReturn(d,w,h);
 else if(kind==='inari')sobaFront(d,w);
 else if(kind==='uji')teaShop(d,w);
 else if(kind==='pharmacy')pharmacy(d,w);
 else if(['sushi','meal','ramen'].includes(kind))kitchen(d,w,kind);
 else if(kind==='chopsticks')chopsticks(d,w);
 else if(espresso)coffeeBar(d,w);
 else counter(d,w,kind);
 const high=['ramen','ippachi','pharmacy','uji','sushi','chopsticks'].includes(kind);
 const width=kind==='pharmacy'?w*.863:Math.min(w*.83,espresso?1.9:high?3.05:1.68),x=espresso?w*.21:0;
 if(board){
  const y=high?3.29:espresso?3.05:2.45;
  d.block(x,y,.117,width+.10,high?.65:.41,.14,trim,'board');
  d.panel(x,y,.191,width,high?.58:.355,board);
 }
 if(blade)d.blade((w/2-.25)*((uji||kind==='sushi')?1:-1),kind==='pharmacy'?5.415:uji?4.768:4.03,blade,kind==='pharmacy'?2.261:1.57,kind==='pharmacy'?.578:.46);
 if(kind==='takeaway')for(let i=0;i<8;i++)d.panel((i-3.5)*w/8,2.668,.603,w*.062,.125,'linen',i%2?paper:awning);
 return customUpper;
}

// Sheltered display alcove with low sill, side reveals, a central structural
// post on the existing collision edge and a dark, continuous soffit.
export function shopRecess(d,w,trim,back,tint='#f4ddbe'){
 const bays=Math.max(2,Math.ceil(w/2.4)),bw=w/bays;d.recess?.(w);
 for(let i=0;i<bays;i++){
  const x=(i-(bays-1)/2)*bw;
  d.panel(x,1.29,-.95,bw,2.47,'board','#403328');
  const stocked=d.panel(x,1.398,-.91,bw-(back==='lattice'||back==='slats'?.23:.07),1.60,back,tint);
  if(!stocked&&(back==='kitchen'||back==='bottles'))d.block(x,1.467,-.823,bw-.157,.046,.188,trim,'board','rail');
 }
 for(const s of [-1,1]){
  d.block(s*(w/2-.096),1.28,-.43,.19,2.43,1.02,trim,'wall','post');
  d.block((w*.5-.227)*s,1.226,.046,.074,2.381,.075,trim,'board','post');
  d.block((w*.5-.224)*s,.235,.052,.107,.253,.089,'#3b342d','board','post');
 }
 d.block(0,.104,-.42,w-.24,.064,1,ink,'tile','rail');
 d.block(0,2.44,-.4,w-.18,.15,1.15,trim,'board','rail');
 d.block(0,1.27,.054,.12,2.38,.04,trim,'board','post');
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

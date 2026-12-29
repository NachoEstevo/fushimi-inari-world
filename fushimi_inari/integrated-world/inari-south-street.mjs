import {merchantDisplay} from './keihan-merchant-display.mjs';
import {bicycle} from './keihan-parked-cycles.mjs';
import {inariShell} from './inari-background.mjs';
import {southStreetVerges} from './inari-south-verges.mjs';
import {railHouseWindows} from './keihan-rail-background.mjs';

const graphite='#413f3b',steel='#676763',zinc='#a19689',cream='#efe9db',wood='#755641',tile='#454849';

function drain(d,x,h){
 d.block(x,h*.5,.132,.094,h,.133,steel,'paper','post');
 d.panel(x-.019,h*.5,.206,.019,h,'paper',zinc);
 for(const y of [.49,h*.52,h-.31])d.panel(x,y,.224,.141,.069,'paper',graphite);
}

function glazing(d,x,y,w,h,id='window',frame=graphite){
 d.block(x,y,.102,w+.123,h+.127,.109,frame,'paper','post');
 d.panel(x,y,.174,w,h,id);
 if(w>1.15)d.panel(x,y,.201,.061,h,'paper',frame);
 d.block(x,y-h*.5-.069,.178,w+.193,.075,.241,steel,'paper','rail');
}

// Three storeys at the mouth of the crossing. The metal parapet, ladder
// and two panels on the tip are visible from the north. HBC, Dec 2021.
function cerema(d,i,w,h,base,{tags}){
 const grey='#777b7c';
 for(let j=.29;j<w;j+=1.217)d.panel(j,h*.5,.092,.022,h-.137,'paper','#56595a');
 for(const y of [base+.195,h-.308])d.block(w/2,y,.128,w,.131,.188,steel,'paper','rail');
 if(i!==2&&tags['brand:en']==='Cerema'){
  const x=i?w/2:4.431,width=i?w-.454:6.038;
  d.block(x,h-1.291,.172,width+.097,1.844,.218,'#4e5452');
  d.panel(x,h-1.247,.299,width,1.687,'cerema');
 }
 if(i===1){
  for(const x of [.128,.605])d.block(x,h*.5+.35,.289,.057,h+.531,.069,zinc,'paper','post');
  for(let j=0;j<20;j++)d.panel(.365,2.317+.396*j,.351,.53,.05,'paper','#b9b2a3');
  d.block(.357,h+.536,.291,.526,.055,.066,steel);
  d.block(1.174,h+1.719,-.409,.055,3.45,.068,steel,'paper','post');
 }else if(i===2){
  glazing(d,4.256,h-2.04,1.794,2.374,'glass',zinc);
  for(const x of [1.66,10.327,w-2.692])drain(d,x,h);
  for(const x of [7.069,14.944,w-2.413]){
   d.block(x,1.331,.286,.839,2.083,.573,grey);
   d.panel(x,1.552,.59,.621,.666,'shutter','#b2aca4');
  }
 }else{
  for(const x of [6.302,10.067,13.832,17.597,21.362])glazing(d,x,4.216,1.619,1.373,'glass',zinc);
  for(const x of [2.53,w-.41])drain(d,x,h);
  for(const u of [11.61,16.175,20.74])d.block(u,1.717,.14,4.36,2.724,.128,grey,'shutter','post');
 }
}

function corner(d,i,w,h,base){
 if(i===0){
  // On the short return, clear of the street approaching the barrier.
  // This cabinet is behind the pavement, outside the service area.
  d.panel(w*.5,h*.5,.061,w,h,'paper','#bab1a5');
  d.panel(w*.5,.146,.082,w,.635,'paper',steel);
  d.block(w*.5,h-.046,.146,w+.046,.216,.225,steel);
  for(const x of [.556,1.133,1.71,2.287,2.864,3.441,4.018])d.panel(x,h*.5,.084,.022,h-.316,'paper',zinc);
  glazing(d,w-.914,h-1.352,.791,1.162,'blinds',cream);
  for(const x of [1.224,1.976]){
   d.block(x,base+.931,.331,.688,1.973,.531,'#b9b2a7');
   d.panel(x,base+1.343,.619,.507,.563,'shutter',steel);
  }
  drain(d,.337,h);
  const x=w-1.137;
  d.block(x,base+.899,.418,1.077,1.947,.749,'#ad413b');
  d.panel(x,base+1.32,.816,.946,.904,'cabinet');
  d.panel(x+.292,base+.652,.824,.193,.318,'paper',graphite);
  d.panel(x+.293,base+.708,.837,.133,.081,'paper',zinc);
  d.panel(x,base+.303,.816,.732,.167,'paper',graphite);
  return;
 }
 for(let x=.577;x<w;x+=.647)d.panel(x,h*.5,.085,.027,h-.239,'paper','#817c75');
 for(const y of [base+.219,h-2.994])d.panel(w*.5,y,.097,w,.061,'paper',zinc);
 if(i!==3){
  const width=w-.751,n=i===1?2:4,span=width/n;
  d.panel(w*.5,h-4.095,.116,width+.103,1.946,'paper',cream);
  for(let j=0;j<n;j++)d.panel(.376+(j+.5)*span,h-4.095,.146,span-.085,1.786,'blinds','#b1ba99');
  d.panel(w*.5,h-3.646,.172,width,.042,'paper',steel);
  d.block(w*.5,h-5.083,.146,width+.147,.093,.236,zinc,'paper','rail');
  glazing(d,w-.867,h-1.376,.616,1.274,'glass',cream);
 }
 for(const y of [h+.05,h+.833])d.block(w*.5,y,-.186,w,.066,.079,graphite,'paper','rail');
 for(let x=.089;x<w;x+=.174)d.panel(x,h+.414,-.165,.034,.826,'paper',steel);
 if(i===1)drain(d,.117,h);
}

// Long gable to the north. The measured envelope is 6.8 m. The visible
// retail level and crossing retain the original datum of the mapped shell.
function seven(d,i,w,h,base,{ring,grades,y,tags}){
 const ivory='#fff1d9',bronze='#7c594a',trim='#57514a';
 const shop=tags.building==='retail';
 if(i===3){
  const ridge=6.613;
  const depth=Math.hypot(ring[1][0]-ring[0][0],ring[1][2]-ring[0][2]);
  d.triangle([0,h-.163,.084],[w,h-.163,.084],[w/2,ridge,.084],ivory);
  d.block(w/2,(h+ridge)/2,.149,.174,ridge-h,.113,bronze,'paper','post');
  for(const x of [-.406,w+.406]){
   const a=[x,h,.377],b=[w/2,ridge,.377];
   d.quad(a,b,[w/2,ridge,-depth-.313],[x,h,-depth-.313],tile,'slats');
   d.quad([x,h-.124,.377],[w/2,ridge-.124,.377],b,a,trim);
  }
  d.block(w/2,h-.268,.167,w,.142,.199,bronze,'paper','rail');
  d.block(.89,h-1.709,.176,2.267,2.373,.149,trim);
  d.panel(.897,h-1.85,.273,2.113,1.906,'glass');
  d.panel(.897,h-2.136,.294,2.033,1.253,'cabinet');
  d.block(.796,h-.451,.149,2.539,.844,.377,bronze,'paper','rail');
  if(shop)d.panel(.795,h-.478,.36,2.55,.638,'sevenStripe');
  drain(d,2.237,h-.279);
  d.block(3.185,h-1.218,.143,.411,.293,.146,zinc);
  d.panel(3.185,h-1.247,.242,.313,.167,'shutter',graphite);
  const u=4.516,floor=grades[0]-y+u/w*(grades[3]-grades[0]);
  bicycle(d,u,floor,.357,.001,'#405c65',true);
  return;
 }
 const stock=['shelf','cabinet','groceries','deli',null,null,'cabinet','shelf','groceries'];
 const front=w-.427,n=stock.length,span=front/n;
 const top=h-.831,mid=(top+base)/2;
 d.block(w/2,mid,.132,front+.245,top-base+.125,.148,trim,'paper','post');
 for(let j=0;j<n;j++){
  const x=w*.5+(j-(n-1)/2)*span,bay=span-.068;
  d.panel(x,mid,.227,bay,top-base,j%3?'window':'glass');
  d.panel(x-.075,top-.192,.253,bay-.312,.059,'paper',cream,-.009);
  if(stock[j]){
   d.panel(x,base+.638,.254,bay-.039,.91,stock[j]);
   d.panel(x,base+1.234,.281,bay,.089,'paper',cream);
   if(j%2)d.panel(x-.149,base+1.451,.287,.386,.311,'groceries');
  }else{
   d.block(x+.491*(j===4?1:-1),base+1,.302,.033,.536,.136,zinc);
   if(shop)d.panel(x,base+1.267,.261,bay,.115,'sevenStripe');
  }
 }
 d.panel(w/2,base+1.781,.28,front,.069,'paper',zinc);
 d.block(w/2,h-.026,.218,w+.721,.197,.443,tile,'board','rail');
 d.block((w+.347)/2,h-.451,.191,w+.347,.844,.531,bronze,'paper','rail');
 if(shop){
  d.panel(w/2+.201,h-.478,.48,w+.318,.638,'sevenStripe');
  d.panel(w/2,h-.476,.514,.621,.621,'seven');
 }
 d.block(w+.016,mid,.121,.17,top-base+.235,.427,ivory,'paper','post');
 // Outdoor basket stack and a small folding display beside the glazing.
 d.block(3.313,base+.361,.574,.506,.927,.426,'#ae4540','shutter','post');
 for(const x of [3.021,3.605])d.block(x,base+.394,.671,.031,.985,.038,zinc,'paper','post');
 d.block(3.313,base+.873,.572,.536,.079,.465,'#d46042');
 d.panel(8.643,base+.552,.842,.694,.948,'paper',graphite,.093);
 d.panel(8.643,base+.598,.861,.596,.712,'pastry',cream,.071);
 for(const x of [8.348,8.946])d.block(x,base+.07,.906,.049,.317,.086,graphite,'paper','post');
 for(const x of [.203,w-.221])drain(d,x,h-.864);
 for(const x of [1.342,w*.5-1.535,w*.5+1.535,w-1.236]){
  d.block(x,base+.336,.776,.069,.876,.082,'#b04432','paper','post');
  d.panel(x,base+.636,.829,.079,.046,'paper',cream);
 }
}

function freiheit(d,i,w,h,base){
 if(i===1){
  for(const x of [3.473,7.046])glazing(d,x,h-1.512,1.348,1.057,'glass',steel);
  drain(d,.214,h);
  drain(d,4.864,h-1.211);
  d.block(4.633,h-1.931,.168,.341,.579,.194,zinc);
  d.panel(4.633,h-1.823,.289,.278,.156,'shutter',steel);
  for(const y of [h-2.974,h-5.986])d.panel(w/2,y,.097,w,.044,'paper',zinc);
  return;
 }
 // Two contiguous edges share the same entrance and balcony stack.
 d.block(w*.5,base+1.239,.139,w-.75,2.741,.178,'#3a3532');
 d.panel(2.139,base+1.243,.241,3.273,2.468,'shutter','#d2cdbf');
 for(const x of [.341,3.843,w-.359])d.block(x,base+1.318,.224,.278,2.902,.411,'#bca998','wall','post');
 for(const dy of [4.481,1.562]){
  const x=w*.5,y=h-dy;
  glazing(d,x,y,3.3,2.13,'window',zinc);
  for(const u of [x-1.973,x+1.973])d.block(u,y,.29,.469,2.982,.524,'#b4a092','brick','post');
  d.block(x,y-1.173,.429,3.827,.207,.763,'#968679');
  if(dy>2){
   d.block(x,y-.804,.797,3.976,.991,.138,cream);
   for(const u of [x-.506,x+.83])d.block(u,y-.306,.618,.621,.163,.121,'#4c603c');
  }else{
   for(let j=-10;j<=10;j++)d.panel(x+j*.165,y-.67,.771,.047,.913,'paper',steel);
   d.block(x,y-.218,.749,3.524,.067,.098,steel);
  }
 }
 drain(d,.156,h);
}

function machiya(d,i,w,h,base){
 if(i===5){
  drain(d,.177,h);
  d.panel(w*.5,h*.5,.121,w-.589,h-.585,'slats',wood);
  return;
 }
 d.panel(w*.5,h*.5,.121,w,h-.153,'board','#97755a');
 for(const x of [w*.252,w*.747]){
  glazing(d,x,h-1.524,w*.364,1.535,'window');
  d.panel(x,h-1.883,.292,w*.387,.845,'lattice',wood);
  d.panel(x,base+1.129,.161,w*.416,2.324,'lattice','#604735');
 }
 for(const y of [2.935,h-.166]){
  d.quad([0,y,.866],[w,y,.866],[w,y+.451,-.319],[0,y+.451,-.319],tile,'slats');
  d.block(w/2,y-.083,.758,w,.161,.284,graphite,'board');
 }
 for(const x of [.176,w-.177])drain(d,x,h);
}

function railHouse(d,i,w,h,base,{style}){
 const timber=style==='timber';
 const dark=timber?'#584330':steel;
 const n=timber?(w>7?3:1):(i===0?1:3);
 if(w>2){
  for(let j=0;j<n;j++){
   const x=!timber&&i===0?w*.683:w*((j+.5)/n);
   glazing(d,x,h-1.827,timber?1.379:1.34,timber?1.624:1.248,j%2?'glass':'window',dark);
   if(timber){
    d.panel(x,h-2.185,.303,1.526,.86,'lattice',wood);
    d.block(x,h-1.753,.279,1.594,.063,.134,dark);
   }
   if(i===3||i===6||n>1)glazing(d,x,base+1.417,1.13,1.103,'glass',dark);
  }
 }
 if(w>3.6)drain(d,.189,h-.157);
 // The two rail facades are close to portal uprights. Keep the head
 // fascia inside the outside edge of the low roof by a further 2 cm.
 const depth=i===3?.297:i===6?.379:.531;
 d.block(w/2,h-.166,depth*.444,w+.121,.19,depth*1.112,dark);
 d.quad([-.081,h-.041,depth+.021],[w+.081,h-.041,depth+.021],[w-.685,h+.718,-1.473],[.685,h+.718,-1.473],tile,'slats');
}

function screen(d,i,w,h){
 d.panel(w/2,h*.5,.129,w-.288,h-.83,'slats','#ad805d');
 d.block(w/2,h-.223,.225,w+.073,.157,.554,tile,'board');
 d.block(w/2,2.986,.206,w,.116,.375,graphite);
 if(i===1){
  d.block(w/2,1.571,.224,w-.573,2.361,.227,steel,'shutter','post');
  d.block(w/2,2.883,.442,w+.23,.191,.857,graphite);
  drain(d,.124,h-.233);
 }
}

const joins={cerema,seven,corner,freiheit,machiya,screen,house:railHouse,timber:railHouse};

// At the more distant houses the mineral pass already owns the sill and
// railing. Fit one pane between them at the same registered coordinates.
function distantPanes(d,i,w,h,base,{style}){
 railHouseWindows(w,h,style,(u,y,width,height,k,j)=>{
  d.panel(w-u,y+.072+height/2,.179,width,height,(i+j+k)%3?'window':'glass');
  d.panel(w-u+.104,y+.071+height/2,.201,.059,height,'paper',j?zinc:steel);
 });
}

export function southStreet(buildings,ground,colliders){
 const parts=[],seen=new Set();
 for(const b of buildings){
  const shell=inariShell(b,ground);
  if(!shell)continue;
  const {ring,edges,style,grades,y,h,reversed}=shell;
  const join=typeof style==='number'&&ring[0][2]>160?distantPanes:joins[style];
  if(!join)continue;
  seen.add(style==='seven'&&b.tags?.building==='retail'?'store':style);
  for(const i of style==='corner'?[0,...edges]:edges){
   if(style==='freiheit'&&i===2)continue;
   const j=(i+1)%ring.length,[a,c]=reversed?[ring[j],ring[i]]:[ring[i],ring[j]];
   const dx=c[0]-a[0],dz=c[2]-a[2],span=Math.hypot(dx,dz);
   if(span<1.4)continue;
   const d=merchantDisplay([c[0],c[2]],[dz/span,-dx/span],y);
   const full=style==='freiheit'&&i===3||style==='machiya'&&i===0;
   const previous=ring[(i+ring.length-1)%ring.length];
   const width=full?span+Math.hypot(previous[0]-a[0],previous[2]-a[2]):span;
   // The mineral background is absent from the shadow pass. A liner just
   // inside the closed shell keeps window shadows joined to their wall.
   d.panel(width*.5,h*.5,-.113,width-.035,h+.073,'paper',graphite);
   join(d,i,width,h,(grades[i]+grades[j])*.5-y,shell);
   parts.push(d.finish());
  }
 }
 southStreetVerges(parts,ground,colliders,seen);
 return parts;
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

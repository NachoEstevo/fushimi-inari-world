import {merchantDisplay,boxedStock,lacquerTray} from './keihan-merchant-display.mjs';
import {cafeMenu,mochiWindow} from './keihan-market-detail.mjs';

const wine='#9b3441',green='#547335',pink='#f39899',blue='#75b3d1';
const bone='#fff1da',cream='#edcb96',steel='#b2b2a9',ink='#30282a',timber='#8c593c';
const red='#ce382b',amber='#f5ac28';

function badge(d,x,y,z,r,tint){
 const p=(i,f)=>[x+r*f*Math.cos(i*Math.PI/6),y+r*f*Math.sin(i*Math.PI/6),z];
 for(let i=0;i<12;i++)d.quad(p(i,.7),p(i,1),p(i+1,1),p(i+1,.7),tint);
 for(let i=1;i<11;i++)d.triangle(p(0,.71),p(i,.71),p(i+1,.71),bone);
 d.panel(x,y,z+.008,r*.78,r*.582,'paper',tint);
 d.panel(x,y-r*.31,z+.009,r*1.03,r*.093,'paper',ink);
 d.panel(x,y+r*.242,z+.011,r*.667,r*.112,'paper',ink);
}

function cup(d,x,y,z,tint){
 if(d.cup(x,y,z,tint===green?'#8ea85a':tint)){d.panel(x,y+.106,z+.073,.058,.047,'owl');return;}
 const p=(i,k,h)=>[x+k*Math.sin(i*Math.PI/3),y+h,z+k*Math.cos(i*Math.PI/3)];
 for(let j=0;j<6;j++)d.quad(p(j,.051,0),p(j+1,.051,0),p(j+1,.078,.19),p(j,.078,.19),tint,'pearls',.72,1.12,tint,((j+2)%3)/3,((j+2)%3+1)/3);
 for(const j of [0,3])d.quad(...[0,1,2,3].map(i=>p(j+i,.079,.19)),bone);
 d.block(x,y+.237,z,.014,.119,.015,ink,'paper','post');
 d.panel(x,y+.106,z+.075,.064,.052,'owl');
}

// At the station exit the first two side elevations have visible signs,
// but the existing alley remains about 4 m off the shop corner and no new
// door is cut in this return.
export function stationSide(record,edge,mid,n,w){
 const owl=record.id==='way/305213544'&&edge===1&&Math.hypot(mid[0]+296.848,mid[1]+125.273)<.06;
 const drug=record.id==='way/305213562'&&edge===8&&Math.hypot(mid[0]+296.442,mid[1]+133.422)<.06;
 if(record.height<5.70||(!owl&&!drug))return;
 const d=merchantDisplay(mid,n,record.floor),h=record.height;
 if(owl){
  d.panel(0,1.311,.071,w,2.608,'board',wine);
  d.block(0,2.667,.136,w,.463,.156,'#52484a','shutter','rail');
  d.panel(0,(h+2.9)/2,.075,w,h-2.9,'paper','#e4ded5');
  for(const side of [-1,1]){
   d.block(side*.765,(h+2.9)/2,.084,.025,h-2.9,.032,steel,'board','post');
   d.block(0,7.033+side*.711,.084,w,.023,.031,steel,'board','rail');
   d.block(0,4.426+side*.529,.084,w,.023,.031,steel,'board','rail');
  }
  d.block(-1.439,3.306,.215,.965,.662,.321,'#ccc8ba','shutter');
  d.panel(0,h-.2,.083,w,.289,'shutter','#4b5c52');
  d.block(.491,1.087,.087,1.963,2.119,.087,ink,'board');
  d.panel(.484,1.16,.136,1.809,1.881,'glass');
  for(const [j,id]of ['owl','waffle','boba','waffle'].entries())d.panel(.087+j%2*.841,.686+.866*(j>>1),.147,.776,.617,id);
  d.panel(-1.197,1.263,.089,.797,.535,'boba');
  d.panel(-1.197,1.839,.094,.773,.523,'waffle');
  d.panel(-1.193,.772,.097,.791,.383,'berries');
  d.block(.273,2.574,.149,1.755,.783,.183,ink);
  d.panel(.273,2.574,.249,1.708,.736,'boba');
  d.block(1.594,h/2,.146,.083,h,.079,'#534b4c');
 }else{
  d.panel(0,h/2-.054,.069,w,h-.036,'slats','#a7a7a4');
  for(let j=-1;j<=1;j++){
   const x=j*w*.33;
   d.block(x,1.213,.099,w*.319,2.49,.084,'#ccc5b9','shutter','rail');
   d.block(x,3.838,.129,1.993,.995,.104,'#d1cdc2','board');
   d.panel(x,3.831,.183,1.855,.886,'glass');
   d.panel(x,3.83,.19,.039,.92,'paper',steel);
  }
  d.block(w*.424,3.93,.148,.718,1.974,.14,steel,'board');
  d.panel(w*.424,3.93,.223,.661,1.91,'daruma');
  d.blade(w*.244,4.08,'daruma',1.96,.57);
 }
 return d.finish();
}

export function owlTea(d,w){
 d.block(0,.487,-.344,w-.296,.794,.594,wine,'wall');
 d.block(0,.917,-.342,w-.326,.076,.662,'#ccad9a');
 for(let j=-2;j<=2;j++)d.panel(j*w*.167,.489,-.023,w*.152,.433,j%2?'waffle':'boba');
 for(const side of [-1,1]){
  for(let i=0;i<4;i++)cup(d,side*(.351+i*.273),.955,-.217,[green,bone,pink,cream][i]);
  d.block(side*1.477,1.328,-.437,.557,.061,.388,bone,'board');
  for(let i=-1;i<=1;i++)cup(d,side*1.477+i*.186,1.359,-.387,cream);
  d.panel(side*1.596,1.936,-.206,.455,.513,side>0?'waffle':'boba');
 }
 d.noren(0,2.394,-.131,w*.598,.399,5,bone);
 d.block(0,2.437,.123,w-.048,.436,.18,wine,'board','rail');
 d.panel(0,2.437,.221,1.693,.384,'owl');
 for(const s of [-1,1])d.panel(w*.325*s,2.437,.224,.862,.348,s<0?'boba':'waffle');
 d.block(0,3.467,.111,w*.768,1.079,.204,'#282026');
 d.panel(0,3.751,.223,w*.64,.418,'owl');
 for(const s of [-1,1])d.panel(s*w*.188,3.217,.225,w*.354,.527,s>0?'waffle':'berries');
}

export function wedding(d,w,h){
 const width=w*.904;
 d.block(0,h-.58,.124,width+.103,.709,.138,'#41312c','board');
 d.panel(0,h-.58,.201,width,.649,'yomeiri');
 // Roller shutter, a narrow doorway and the display beneath the salon.
 d.block(-.197*w,1.27,-.188,w*.388,2.332,.244,'#6f5a45','board');
 d.panel(-.149*w,1.226,-.057,w*.231,2.088,'glass');
 d.panel(-.324*w,1.207,-.046,w*.087,2.185,'shutter','#d8d2c4');
 d.panel(-.15*w,2.161,-.04,w*.24,.312,'shutter','#c4b7ac');
 d.block(w*.192,.432,-.398,w*.368,.74,.572,'#b26b4b','wall');
 d.block(w*.192,.848,-.374,w*.374,.101,.642,'#dba365','board');
 boxedStock(d,w*.192,.951,-.216,w*.336,8,[bone,pink,red,cream],'floral');
 d.panel(w*.148,1.792,-.728,.546,.699,'yomeiri');
 d.block(.384*w,1.471,-.105,.453,1.894,.058,'#f8e9cc','floral','post');
 for(let j=0;j<3;j++)d.panel(.384*w,1.947-j*.401,-.069,.38,.323,'foxPack');
}

// Contracting the span independently of the sidewalk keeps the sloping
// roller clear of the adjacent shop's blade on each cadastral edge.
export function marketCanopy(d,w,{kind,awning}){
 if(!['wedding','inari','rice','gou','pharmacy','screen'].includes(kind))return false;
 const width=w-.052,tall=kind==='rice'||kind==='gou'||kind==='inari';
 const y=tall?3.468:kind==='pharmacy'?2.957:3.118,depth=tall?.827:.671;
 const a=[-width/2,2.714,depth],b=[width/2,2.714,depth];
 const c=[width/2,y,.095],e=[-width/2,y,.095];
 d.quad(a,b,c,e,awning,'linen',1.21,.88);
 const below=([x,h,z])=>[x,h-.016,z];
 d.quad(below(a),below(e),below(c),below(b),awning,'linen',.57,.33);
 d.block(0,2.668,depth-.02,width,.129,.051,awning,'linen','rail');
 d.block(0,y,.112,width,.05,.101,steel,'paper','rail');
 for(const x of [-width/2,width/2]){
  d.block(x,2.663,depth/2,.033,.049,depth,'#786558');
  if(x<0)d.triangle([x,2.689,depth],[x,y,.097],[x,2.694,.101],awning);
  else d.triangle([x,2.694,.101],[x,y,.097],[x,2.689,depth],awning);
 }
 if(kind==='gou')d.panel(0,3.054,.501,w*.501,.397,'gou','#fff',.193);
 if(kind==='inari')for(const y of [3.783,3.929,4.076])d.block(0,y,.225,width-.639,.049,.052,'#b8573c','board','rail');
 return true;
}

// Mizu maru mochi. The architect's front view shows an asymmetrical
// deep blue opening, white split curtain, pale case and wooden plaque.
export function marumochi(d,w){
 const right=w/2-.513,oak='#d59955';
 mochiWindow(d);
 d.block(right,1.276,-.352,1.011,2.444,.947,'#434679','paper','post');
 d.block(right,1.302,.16,.687,.197,.092,oak,'board');
 d.panel(right,1.304,.211,.645,.162,'maru');
 d.block(-.482,.338,-.321,2.151,.407,.513,oak,'board','post');
 d.block(-.017,.716,-.321,1.197,.361,.516,oak,'board','post');
 d.block(-.017,.921,-.318,1.221,.051,.552,'#efc294','board','rail');
 for(const y of [.621,.909])boxedStock(d,-1.081,y,-.253,.846,5,[bone,'#e8b2a6',cream],'floral');
 for(const x of [-1.56,-.605])d.block(x,.842,-.081,.027,.654,.04,timber,'board','post');
 d.block(-1.083,1.164,-.312,.984,.051,.494,timber,'board','rail');
 d.block(-.484,2.267,.132,2.306,.063,.098,'#8b6748');
 d.panel(-.484,1.983,.197,2.242,.524,'mochiCloth','#fafaf4',.011);
 for(const x of [-1.02,-.49,.041])d.panel(x,1.94,.214,.012,.428,'paper','#443830');
 for(const x of [-1.647,.673])d.block(x,1.315,.112,.067,2.371,.122,'#f4ebdf','paper','post');
}

export function ippachi(d,w){
 d.panel(0,1.452,-.81,w-.29,2.027,'bottles','#a8a392');
 d.block(.534,.521,-.312,w*.522,.816,.479,'#918878','wall');
 d.block(.534,.966,-.323,w*.546,.082,.533,'#b4ada4','shutter');
 for(let j=0;j<4;j++)d.panel(-.15+j*.456,.591,-.049,.418,.592,['sake','gyoza','yakitori','sake'][j]);
 d.block(1.112,1.045,-.307,.683,.082,.452,ink,'board');
 lacquerTray(d,.564,1.007,-.315,.384,1,steel,'#6b3920','teaFoam');
 const pot=(j,h)=>[.021+.181*Math.sin(j*Math.PI/6),1.009+h,-.328+.181*Math.cos(j*Math.PI/6)];
 for(let j=0;j<12;j++)d.quad(pot(j,0),pot(j+1,0),pot(j+1,.37),pot(j,.37),j%5===1?bone:steel,'paper',.43,1);
 for(let j=1;j<11;j++)d.triangle(pot(0,.368),pot(j,.368),pot(j+1,.368),ink);
 for(let j=0;j<3;j++){
  d.block(-.058+j*.057,1.454,-.356,.013,.234,.016,bone);
  d.block(.893+j*.17,1.137,-.329,.105,.093,.273,cream,'board');
 }
 d.panel(.908,1.891,-.146,.725,.431,'ippachi');
 for(let j=0;j<3;j++){
  const x=-1.12+j*.402;
  d.block(x,2.281,-.47,.014,.287,.018,ink);
  d.block(x,2.079,-.47,.104,.123,.101,cream);
 }
 d.block(-.936,1.04,-.471,1.21,.067,.473,timber,'board');
}

export function ohana(d,w){
 d.block(0,.481,-.376,w-.558,.872,.608,'#c1b6a4','board');
 d.block(0,.932,-.371,w-.649,.101,.682,'#c9bfad','shutter');
 d.block(0,2.311,.121,w-.268,.433,.235,ink,'board','rail');
 d.panel(0,2.326,.248,w*.68,.358,'ohanabatake');
 for(let j=0;j<8;j++){
  const x=(j-3.5)*w*.103;
  d.panel(x,1.917,-.094,w*.098,.391,['sandwich','sandwich','cone','boba'][j%4]);
  d.panel(x,.559,-.059,w*.099,.563,['boba','cone','sandwich','sandwich'][j%4]);
 }
 d.block(1.607,1.206,-.115,.734,1.189,.075,bone,'board','post');
 for(let i=0;i<3;i++)d.panel(1.606,.884+i*.357,-.068,.699,.326,i===1?'boba':'cone');
 for(const s of [-1,1]){
  d.block(s*.845,1.006,-.308,.941,.045,.358,ink,'board');
  for(let j=-1;j<=1;j++){
   const x=s*.845+j*.291;
   for(let k=0;k<4;k++)d.block(x,1.046+k*.043,-.324,.247-k*.012,.047,.265,[cream,'#a75238',green,'#eeae5f'][k]);
  }
 }
 d.panel(-2.103,1.42,-.138,.381,.566,'boba');
}

// The two neighbouring coffee rooms have contrasting signs, sashes
// and balconies. Each panel and rail stays over its registered frontage.
export function cafes(d,w,kind){
 const mako=kind==='mako',main=mako?'#e7ddcc':'#e39927';
 d.panel(0,1.317,-.166,w-.461,2.079,'glass');
 for(const s of [-1,1]){
  d.block(s*w*.287,1.193,-.061,.121,2.116,.166,main,'board','post');
  d.block(0,s*.937+1.283,-.058,w-.329,.141,.173,main,'board','rail');
  d.panel(s*w*.342,1.435,-.151,.388,.491,s>0?'takeout':'berries');
 }
 if(mako){
  cafeMenu(d,w*.338,'#333236');
  d.block(-w*.271,.674,-.021,.612,.751,.296,'#9d673c','wall');
  d.block(-w*.271,1.06,-.005,.661,.055,.327,timber,'board','rail');
  d.block(-w*.271,1.354,-.076,.531,.589,.057,'#453022','board','post');
  for(let i=0;i<4;i++)d.panel(-w*.271,1.102+i*.142,-.032,.499,.131,i%2?'reed':'waffle');
  d.block(0,3.196,.171,w-.207,.517,.237,bone,'board');
  d.panel(0,3.192,.297,w*.501,.451,'mako');
  for(const s of [-1,1]){
   badge(d,s*w*.371,3.19,.309,.202,red);
  }
  for(let i=0;i<14;i++){
   const p=(j,h)=>[1.681*Math.sin((j/14-.5)*2.47),h,.112+.417*Math.sin(j*Math.PI/14)];
   for(const h of [3.647,3.943,4.156])d.quad(p(i,h),p(i+1,h),p(i+1,h+.034),p(i,h+.034),ink);
   d.quad(p(i,3.619),p(i+.067,3.62),p(i+.067,4.19),p(i,4.192),ink);
  }
  d.block(0,3.594,.226,2.936,.108,.432,'#c3a282','brick');
  d.block(.22,3.764,.387,1.643,.249,.19,'#5b6933','board','post');
  for(let j=0;j<79;j++){
   const x=.22+(j%17-8)*.1,y=3.841+.139*Math.sin(j*8.1);
   const z=.487+Math.cos(j*5.11)*.052,reach=.066*Math.sin(j*7.9);
   const leaf=j%5===0?'#abac59':j%2?'#647738':'#869648';
   d.triangle([x-.083,y,z],[x+reach,y-.119-(j%5)*.046,z+.129],[x+.074,y,z+.035],leaf);
   d.triangle([x-.05,y,z],[x+.063,y-.029,z+.021],[x-reach,y+.174,z+.098],leaf);
  }
 }else{
  cafeMenu(d,.862,'#2d497b');
  d.panel(-.653,1.49,-.125,.556,.761,'waffle');
  d.block(-1.451,2.193,.063,.043,.561,.071,ink);
  d.block(-1.46,1.927,.113,.512,.501,.069,'#cc831d');
  badge(d,-1.46,1.926,.158,.248,amber);
  d.panel(.736,1.135,-.072,.721,.714,'sandwich');
  d.block(.733,.837,-.217,.83,.061,.332,steel);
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

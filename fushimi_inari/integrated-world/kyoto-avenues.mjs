import {karasumaVerge} from './kyoto-shop-verge.mjs';
import {karasumaSignals} from './kyoto-shop-junction.mjs';
import {karasumaPaint} from './kyoto-shop-roadmarks.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {streetUV,shopSigns,signAspect} from './kyoto-avenue-prints.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {shopFrame,lantern} from './kyoto-shop-wares.mjs';
import {stalls} from './kyoto-shop-stalls.mjs';
import {karasumaLamps,karasumaShops} from './kyoto-shop-karasuma.mjs';
import {shichijoShops,canalTrees} from './kyoto-shop-shichijo.mjs';
import {southFronts,hachijoShops} from './kyoto-shop-hachijo.mjs';
import {staffedShop} from './kyoto-shop-counters.mjs';
import {miyakoHotel} from './kyoto-shop-miyako.mjs';
import {aeonCourt} from './kyoto-shop-aeon.mjs';
import {shioShops} from './kyoto-shop-shiokoji.mjs';

const ink='#253335',silver='#acaea4',cedar='#61402b',copper='#a97b51',paper='#e3d9bc';
const shopColors=new Map(shopSigns.map(([id,,,tint])=>[id,tint]));
const mixed=['store','bread','book','sake','wagashi'];
const shelves={fruit:'produce',bread:'bakes',book:'books',sake:'rows',store:'rows',
 cafe:'bakes',wagashi:'bakes',ramen:'trays',grill:'trays',tea:'window'};

function buildingEntry({face,shelf,box,panel,shaft},style,w,s,seed){
 if(style==='lobby'){
  const n=Math.max(3,Math.floor(w/1.34)),bay=w/n;
  const edge=seed%3?ink:'#544434';
  box(0,1.44,.097,w,2.96,.21,edge);
  for(let i=0;i<n;i++){
   const u=bay*(i-(n-1)/2);
   panel(u,1.406,.211,bay-.088,2.537,'glass',i%2?'#e2e7e0':'#fff');
   face(u,1.133,.216,bay-.091,.046,silver);
   face(u,.237,.215,bay-.088,.182,edge);
   if(i===Math.floor(n/2))box(u-s*bay*.38,1.132,.242,.045,.671,.048,copper);
  }
  box(0,2.94,.54,w+.11,.17,1.26,'#46423b');
  shelf(0,2.849,.961,w*.694,.112,'#ffefce','lamp',1,1);
  face(0,2.887,1.175,w*.67,.039,'#ffefce','lamp');
  const u=-s*(w/2-bay/2);
  if(seed%3===1)panel(u,1.734,.225,.69,.45,'map');
  else{
   face(u,1.392,.231,.729,1.127,edge);
   for(let j=0;j<4;j++){
    face(u,1.031+j*.227,.24,.647,.202,silver);
    face(u,1.075+j*.227,.248,.497,.032,ink);
   }
  }
 }else if(style==='shade'){
  const u=s*w*.26;
  box(u,.34,.196,.84,.61,.426,'#bcb9aa');
  panel(u-.1,.347,.414,.494,.49,'cooler');
  face(u+.24,.522,.416,.14,.044,'#547a79');
  box(u,.64,.209,.89,.085,.459,'#d6d4c9');
  shaft([u+s*.459,-.019,.092],[u+s*.459,2.827,.092],.054,'#b4aba1',6);
  box(-u,1.21,.09,.388,.576,.167,'#aba99a');
  box(-u,1.49,.12,.422,.061,.212,'#7a8079');
  face(-u,1.279,.178,.219,.111,ink);
 }else{
  box(0,1.16,.105,1.57,2.42,.23,cedar);
  panel(0,1.131,.236,1.41,2.21,seed%3?'lattice':'wood');
  box(.516*s,1.019,.248,.035,.417,.034,copper);
  box(0,2.41,.27,1.91,.13,.69,'#46443f');
  box(s*.99,1.44,.09,.279,.48,.18,ink);
  face(s*.99,1.46,.194,.211,.272,'#ffdb96','lamp');
  box(0,.029,.34,1.67,.086,.632,'#938c7b');
 }
}

function display({panel,shelf,face,jamb},u,w,key){
 // Four exposed sides, with the goods recessed behind the brass rail.
 const b=w*.24+.712,h=w*.48;
 face(u,b,.358,w,.067+h,cedar);
 panel(u,b,.367,w-.055,h,key);
 for(const d of [-1,1])jamb(u+d*w*.5,b,.3,h+.067,.242,cedar);
 const top=b+h/2;
 shelf(u,top+.031,.323,w,.281,copper);
 face(u,top+.007,.463,w,.056,copper);
 shelf(u,.675,.362,w,.365,copper);
 face(u,.658,.545,w,.067,copper);
 face(u,.708,.382,w-.041,.017,paper);
}

function marketStand({box,face,shelf,p,pt},u,w,seed){
 box(u,.358,.814,w,.594,.681,cedar);
 for(let j=0;j<3;j++){
  const x=u+w*(j-1)/3,b=w/3-.035;
  const color=['#d37824','#78a340','#bb4529','#e6be56'][(seed+j)%4];
  shelf(x,.661,.814,b,.682,copper);
  face(x,.665,1.16,b,.19,copper);
  face(x,.683,1.167,.179,.078,paper);
  // Mikan, apples and pears rise above the rim of the open crates.
  for(let k=0;k<6;k++){
   const l=x+b*(k%3-1)/3,v=.654+.29*(k>>1);
   const a=pt(l,.873,v),h=.746,r=Math.min(.104,b*.159);
   const corners=[pt(l-r,h,v),pt(l,h,v+r),pt(l+r,h,v),pt(l,h,v-r)];
   for(let t=0;t<4;t++)p.tri(corners[t],corners[(t+1)%4],a,color,'room');
  }
 }
}

function awning({p,pt,box,face,panel,shelf},w,v,b,color,style,striped){
 const bands=striped?8:1;
 for(let j=0;j<bands;j++){
  const l=w*(j/bands-.5),r=l+w/bands,shade=j%2||!striped?color:paper;
  p.quad(pt(l,2.462,v),pt(r,2.462,v),pt(r,2.764,.139),pt(l,2.764,.139),shade);
  face((l+r)/2,2.392,v,w/bands,.14,shade);
 }
 box(0,2.751+b/signAspect(style)/2,.213,b+.11,b/signAspect(style)+.104,.219,ink);
 panel(0,2.751+b/signAspect(style)/2,.327,b,b/signAspect(style),style);
 shelf(0,2.504,v-.281,w*.843,.077,'#ffe6ad','lamp',1,1);
}

function noren({box,face,panel,shelf},w,b,color,style,v){
 box(0,2.431,.318,w+.082,.167,.814,cedar);
 const h=b/signAspect(style);
 box(0,2.527+h/2,.237,b+.142,h+.109,.311,ink);
 panel(0,2.527+h/2,.399,b,h,style);
 shelf(0,2.34,.625,b-.121,.068,'#ffde9a','lamp',1,1);
 for(let j=0;j<6;j++){
  const u=(j-2.5)*b/6,width=b/6-.031,l=j===2||j===3?.386:.529;
  face(u,2.352-l/2,v,width,l,color,'room',1,.56);
  face(u,2.395-l,v+.006,width,.025,paper);
  if((style==='ramen'||style==='grill')&&(j===1||j===4))panel(u,2.096,v+.008,.192,.192,'round');
 }
}

function front(p,ground,row,solids){
 if(staffedShop(p,row))return;
 const {x,z,w,clearance}=row;
 const seed=Math.abs(Math.round(x*31+z*179)),s=seed%2?1:-1;
 const style=row.style==='store'?mixed[seed%mixed.length]:row.style;
 const f=shopFrame(p,row,ground(x,z)+.042);
 const {panel,box,face,shelf,shaft}=f,color=shopColors.get(style);
 // Footprints are local to this same block and released with its walls.
 function below(u,width,depth){
  const corner=(a,b)=>{const [x,,z]=f.pt(u+a*width/2,0,b);return [x,z];};
  solids.push({p:[corner(-1,0),corner(1,0),corner(1,depth),corner(-1,depth)]});
 }
 if(!color){
  if(style==='shade')below(s*w*.26,.877,.422);
  return buildingEntry(f,style,w,s,seed);
 }
 const wood=['tea','grill','noodle','hotel','wagashi','sake'].includes(style);
 const edge=wood?cedar:'#423e38',half=w*.5,retail=['store','fruit','bread'].includes(style);
 const lip=clearance?.394:.24;
 face(0,1.375,.171,w,2.78,edge);
 for(const d of [-1,1])f.jamb(d*half,1.375,.075,2.78,.192,edge,'paper');
 shelf(0,2.765,.075,w,.192,edge,'paper');
 face(0,.053,lip,w,.168,'#86867d');
 shelf(0,.137,lip/2,w,lip,'#9b978e','paper');
 if(clearance)below(0,w,.296);
 const n=Math.max(3,Math.round(w/1.327)),bay=w/n,door=s<0?1:n-2;
 const key=shelves[style],special=seed%2?0:n-1;
 for(let i=0;i<n;i++){
  const u=(i-(n-1)*.5)*bay;
  const print=i===door?(wood?'lattice':'glass'):i%2===seed%2?'window':wood?'lattice':'glass';
  panel(u,1.19,.183,bay-.071,2.187,print);
  if(i===door){
   box(u+s*bay*.303,1.055,.22,.038,.607,.082,copper);
   shelf(u,.141,lip-.039,bay,.082,'#393530','paper');
   continue;
  }
  face(u,.407,.219,bay-.047,.526,edge);
  if(!key||i%2&&!retail&&special!==i)continue;
  if(clearance&&i===special&&key!=='window')display(f,u,bay-.084,key);
  else if(key==='window'){
   face(u,1.043,.212,bay-.127,.731,'#70523d','room');
   for(let j=-2;j<=2;j++)panel(u+bay*j*.161,1.064,.218,bay*.131,bay*.23,'tin');
   shelf(u,.891,clearance?.266:.212,bay-.068,clearance?.197:.076,copper);
  }else panel(u,1.024,.207,bay-.123,bay*.489,key);
 }
 const b=Math.min(w-.25,style==='book'?2.73:signAspect(style)*.745);
 if(retail||!wood&&seed%3===1)awning(f,w,clearance?1.05:.74,b,color,style,retail);
 else noren(f,w,b,color,style,clearance?.452:.24);
 if(!clearance)return;
 const u=-s*(half-.42);
 if(style==='fruit'){
  const width=Math.min(w*.419,2.44);
  marketStand(f,u*.524,width,seed);
  below(u*.524,width,1.143);
 }
 else if(retail||style==='tea'){
  below(u+s*.119,.514,.782);
  shaft([u,.03,.67],[u,2.355,.67],.024,silver);
  box(u,.093,.67,.38,.16,.39,ink);
  panel(u+s*.228,1.39,.694,.43,1.812,retail?'banner':'banner2');
 }else if(style==='ramen'||style==='grill'||style==='noodle'){
  below(-u,.297,.812);
  shaft([-u,2.199,.776],[-u,2.462,.64],.018,ink);
  lantern(f,-u,1.921,.778,true,6);
 }else{
  below(u,.653,.769);
  box(u,.627,.591,.674,.942,.192,cedar);
  const print=key??'window';
  if(print==='window')panel(u,.644,.7,.538,.83,print);
  else for(const h of [.388,.741])panel(u,h,.706,.608,.312,print);
  for(const d of [-1,1])box(u+d*.21,.139,.583,.068,.278,.439,edge);
 }
}
function lamp(p,{x,z,a},ground,block){
 // The surveyed post at the ramen counter blocks the kitchen window.
 // Slide it along the wall to the corner, with its collision footprint.
 const counter=stalls.find(q=>Math.hypot(x-q.counter[0],z-q.counter[2])<2.39);
 if(counter){
  x+=1.97*Math.cos(counter.yaw);
  z-=1.97*Math.sin(counter.yaw);
 }
 block(x,z,.134);
 const y=ground(x,z),dx=Math.sin(a),dz=Math.cos(a);
 const at=(d,h)=>[x+dx*d,y+h,z+dz*d];
 p.beam(at(0,-.16),at(0,6.13),.087,ink,5);
 p.beam(at(0,-.18),at(0,.72),.14,'#596260',4,true);
 p.beam(at(0,5.36),at(.87,6.19),.067,ink,3);
 p.beam(at(0,6.13),at(1.47,6.22),.081,ink,4);
 p.box(...at(1.53,6.192),.46,.217,1.05,ink,a);
 const {shelf}=shopFrame(p,{x,z,a},y);
 shelf(0,6.074,1.53,.378,.892,'#ffefc4','lamp',1,1);
 if(Math.round(z*x)%2){
  p.beam(at(0,4.67),at(.86,4.67),.034,ink,4);
  for(const sign of [-1,1])p.panel(x+dx*.423+dz*.008*sign,y+3.67,z+dz*.423-dx*.008*sign,.473,2.001,sign===1?'banner2':'banner','#fff',a+sign*Math.PI/2);
 }
}

export function dressBlock(group,sites,ground,material,solids,k,paths,lights,underground){
 const mall=k===0||k===8,shiokoji=k===16||k===17;
 if(!sites&&!southFronts[k]&&!mall&&!shiokoji&&k!==25&&k!==26&&k!==34)return;
 const p=railParts(streetUV);
 function block(x,z,r){solids.push({p:[[x-r,z-r],[x-r,z+r],[x+r,z+r],[x+r,z-r]]});}
 if(southFronts[k]){
  hachijoShops(p,k,ground);
  for(const row of southFronts[k])front(p,ground,row,solids);
 }
 if(k===8)miyakoHotel(p,ground,solids);
 shichijoShops(p,k,ground,block);
 karasumaPaint(p,k,ground,paths);
 karasumaSignals(p,k,ground,block);
 const verge=karasumaVerge(p,k,ground,block,solids);
 if(mall)verge.push(...aeonCourt(p,k,ground,solids,block));
 if(shiokoji)verge.push(...shioShops(p,k,ground,solids,block));
 karasumaShops(p,k,ground,solids,block,underground);
 for(const row of karasumaLamps[k]??[])lamp(p,row,ground,block);
 for(const row of sites?.fronts??[])front(p,ground,row,solids);
 for(const row of sites?.lamps??[])lamp(p,row,ground,block);
 const mesh=p.flush(group,material,'Kyoto · shops and avenue lights');
 if(mesh){mesh.castShadow=false;lights?.attach(mesh,p);}
 let gardens=sites?.gardens??[];
 // The low crown at the east turn of Shiokōji brushes the tactile walk.
 // Shift the tree with its well, leaving the shared survey unchanged.
 if(k===18)gardens=gardens.map(q=>q.s===605483782?{...q,x:-1161.13,z:-2243.93}:q);
 if(k===28)gardens=gardens.concat(canalTrees);
 for(const {x,z,r,kind}of gardens)block(x,z,r*(kind==='tree'?.26:.51));
 if(verge.length)gardens=gardens.concat(verge);
 const plants=buildNorthGardens({gardens,ground});
 group.add(plants.group);
 return plants;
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

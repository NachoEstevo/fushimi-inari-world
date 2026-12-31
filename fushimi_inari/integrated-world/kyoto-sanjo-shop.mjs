import {shopFrame,teaSet,vessel} from './kyoto-shop-wares.mjs';
import {goods} from './kyoto-kawaramachi-stores.mjs';
import {teramachi} from './kyoto-sanjo-access.mjs';
import {aspect} from './kyoto-sanjo-paint.mjs';
import {caseInterior,galleryDetails} from './kyoto-sanjo-windows.mjs';
import {colors} from './kyoto-sanjo-signs.mjs';
import {crab,cinema,arcadeGames,mishima,periodFacade} from './kyoto-sanjo-features.mjs';

const ivory='#f6eddb',pale='#fff1bd',dark='#2b2421',cedar='#794730',honey='#deb171',grey='#55595b';
const contemporary=new Set(['style','crane','shoes','mart']);

// Approximate angled walls with short collision spans. Any error stays
// under 12 cm, including the bend by Sanjō Kawaramachi.
export function shopBounds(block,o){
 const {x,z,w,a,lane,body}=o,dx=Math.cos(a),dz=Math.sin(a);
 const n=Math.max(1,Math.round(w/(lane?6.7:x> -319?2.37:5.1)));
 const depth=o.name==='GiGO'?.964:.544;
 for(let i=0;i<n;i++){
  const u=((i+.5)/n-.5)*w,b=w/n-.066;
  block(x+dx*u+dz*.24,z+dx*.24-dz*u,lane?depth:b,lane?b:depth);
 }
 if(body){
  const deep=lane?4.01:7.553;
  block(x-dz*deep*.5,z-dx*deep*.5,lane?deep:w-.3,lane?w-.3:deep);
 }
}

function dishes(f,u,h,v){
 const {face,shelf}=f;
 shelf(u,h+.01,v-.088,.882,.361,'#392822');
 face(u,h+.02,v+.083,.878,.036,'#8b2818');
 for(const s of [-1,1]){
  const x=u+s*.193;
  vessel(f,x,h+.023,v,[[0,.064],[.103,.136,s>0?ivory:'#37241d'],[.123,.133,honey]],s>0?'#e7d9ba':'#9f6633',7);
  for(let j=0;j<3;j++)face(x+j*.043-.057,h+.154,v+.033,.056,.032,j%2?'#a53a1a':'#678244','room');
 }
 for(let j=0;j<2;j++)face(u+.114,h+.052+j*.014,v+.081,.478,.011,honey);
}

function cakes(f,u,h,v,seed){
 const {face,shelf}=f;
 for(let j=0;j<2;j++){
  const x=u+j*.548-.268;
  const col=seed%2===j?'#b55b3c':'#658451';
  shelf(x,h+.021,v-.074,.475,.249,honey);
  face(x,h+.017,v+.06,.476,.045,cedar);
  for(let i=0;i<4;i++){
   face(x+i*.11-.165,h+.071,v+.04,.091,.072,col,'room');
   shelf(x+i*.11-.165,h+.108,v-.013,.089,.102,col);
   face(x+i*.11-.165,h+.081,v+.042,.042,.057,ivory);
  }
 }
}

function display(f,o,u,w){
 const {kind,seed,name}=o,{face,shelf}=f;
 const h=.673+.047*(seed%4),v=.384,b=Math.min(w,1.657);
 face(u,h-.082,v,b,.198,kind==='meal'?cedar:grey);
 shelf(u,h+.019,.284,b,.316,'#d9bc91');
 face(u,h-.011,v+.013,b,.022,honey,'lamp');
 if(kind==='meal')dishes(f,u,h+.021,v-.062);
 else if(kind==='candy')cakes(f,u,h+.021,v-.051,seed);
 else if(kind==='tea'&&seed%3===0)teaSet(f,u,h+.021,v-.096);
 else{
  const k=kind==='style'?'fashion':name==='TANIMURA'||name==='IL BISONTE'?'leather':kind;
  goods(f,k,u,h+.021,v-.024,b-.019,seed);
 }
 face(u+.377,h-.099,v+.022,.26,.091,ivory,'room');
 face(u+.386,h-.097,v+.03,.13,.021,'#ab4926');
}

function outside(f,o,full,up){
 const {w,seed,kind}=o;
 const {face,shelf,jamb,pt,p}=f;
 const h=3.502,d=.689+.12*(seed%3);
 if(seed%4===1||seed%5===0){
  const c=seed%3===2?'#7c3630':colors[kind];
  const n=full?Math.round(w/.754):1,b=w/n;
  for(let i=0;i<n;i++){
   const u=i*b-w/2;
   p.quad(pt(u,h-.756,d),pt(u+b,h-.756,d),pt(u+b,h-.285,.169),pt(u,h-.285,.169),seed%6===1&&i%2?ivory:c);
  }
  face(0,h-.861,d,w,.222,c);
  if(full)face(0,h-.938,d+.011,w,.022,ivory);
 }else{
  shelf(0,h+.13,.301,w+.061,d,up,'slate');
  face(0,h+.043,.301+d*.5,w+.061,.176,up);
 }
 if(!full)return;
 if(seed%3===2){
  const v=.608;
  jamb(w*.424,2.267,v,.428,d,colors[kind],'paper');
  shelf(w*.425,2.478,v,.053,d,dark,'paper');
 }
 for(const s of [-1,1]){
  const u=s*(w*.5-.11);
  face(u,1.64,.418,.079,3.482,up);
  if(seed%3===1)face(u,1.633,.423,.038,3.46,honey);
 }
}

function upstairs(f,o,full,h,up){
 const {w,seed}=o,{face,shelf,panel}=f;
 const c=seed%3===0?'#d0bc9c':seed%2?'#78655c':'#666f73';
 face(0,h*.5+1.708,.039,w,h-3.38,c);
 const n=full?Math.ceil(w/2.691):1;
 for(let i=0;i<n;i++){
  const u=(i+.5-n/2)*w/n;
  panel(u,h*.5+1.809,.061,w/n-.15,(h-3.74)*.797,seed%4===1?'lattice':seed%6===4?'amber':'glass',seed%3?'#e0cda9':'#aabecd');
 }
 face(0,h-.295,.121,w,.271,up);
 if(full&&seed%3===0)face(0,h-1.118,.15,w,.077,up);
 face(0,4.045,.177,w,.26,up);
 shelf(0,3.927,.141,w,.241,up,'paper');
}

export function shop(p,ground,o,full){
 const {name,kind,w,x,z,lane,seed,site,body}=o;
 const f=shopFrame(p,o,ground(x,z)+.08);
 const {face,jamb,panel,shelf}=f;
 const covered=lane||site==='meitengai'&&x< -352;
 const h=lane?(lane===teramachi?7.96:7.02):covered?7.54:3.694;
 if(name==='MOVIX 京都')return cinema(f,o,full);
 if(name==='GiGO')return arcadeGames(f,o,full);
 if(name==='三嶋亭')return mishima(f,o,full);
 if(body){
  const d=lane?4.345:7.872;
  f.box(0,body*.5-.35,-d*.5,w,body+.7,d,seed%2?'#c7b39f':'#958276');
  if(!lane)for(let j=5.467;j<body;j+=3.362){
   panel(0,j,.017,w*.848,1.959,'glass');
   face(0,j-1.042,.024,w*.874,.143,grey);
  }
 }
 if(!covered&&periodFacade(f,o,full))return;
 const modern=contemporary.has(kind),trim=modern?(seed%2?'#474a50':'#7e847b'):seed%2?cedar:dark;
 if(covered)upstairs(f,o,full,h,trim);
 const door=Math.min(1.932,w*.295),side=seed%2?1:-1;
 const remaining=w-door-.456,u=-(door+.11)*.5*side,entry=(w-door-.227)*.5*side;
 face(0,1.643,.031,w,4.342,dark);
 const top=modern?2.628:2.524;
 const windows=Math.max(1,Math.ceil(remaining/2.88)),width=remaining/windows;
 panel(entry,1.302,.105,door,2.597,modern||seed%3?'glass':'lattice','#cfb68e');
 caseInterior(f,o,u,remaining,full);
 face(u,.166,.382,remaining+.062,.696,trim);
 face(u,.53,.419,remaining+.073,.089,honey);
 face(entry-side*(door+.11)*.5,1.311,.427,.107,2.695,trim);
 const size=Math.min(w*.75,aspect(name)*(modern?.846:.73)),fascia=modern&&seed%2?trim:colors[kind];
 face(0,(3.729+top)/2,.457,w,3.729-top,fascia);
 panel(0,(3.729+top)/2,.49,size,size/aspect(name),name);
 for(const d of [-1,1])jamb(d*w*.5,h*.47,-.343,h+.832,1.674,trim,'paper');
 if(!covered)outside(f,o,full,trim);
 if(name==='かに道楽')crab(f,full);
 if(!full)return;
 face(0,top-.022,.567,w,.084,dark);
 shelf(0,top-.052,.301,w,.539,trim);
 shelf(u,top-.071,.427,remaining*.922,.088,pale,'lamp');
 face(entry+side*door*.322,1.091,.208,.036,.524,honey);
 face(entry,2.177,.151,door-.053,.073,trim);
 for(const d of [-1,1])face(d*(w/2-.053),1.48,.465,.119,3.362,trim);
 if(covered)galleryDetails(f,o,entry,u,remaining,trim);
 if(!modern&&seed%3===0){
  const col=colors[kind];
  for(let j=0;j<3;j++){
   const x=entry+(j-1)*door/3;
   face(x,2.214,.516,door/3-.026,.564,col,'room');
   face(x,1.995,.522,door/3-.041,.029,ivory);
  }
 }
 if(seed%3||kind==='meal')display(f,o,u+(windows-1)*width*.5,width);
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

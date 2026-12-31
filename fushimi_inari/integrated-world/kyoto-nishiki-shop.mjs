import {shopFrame} from './kyoto-shop-wares.mjs';
import {marketAspect,fabrics} from './kyoto-nishiki-paint.mjs';
import {nishikiStall} from './kyoto-east-places.mjs';
import {marketGoods} from './kyoto-nishiki-counter.mjs';
import {specialCase,specialWall} from './kyoto-nishiki-display.mjs';

const iron='#33312e',wood='#653e2b',tan='#c48750',lamp='#ffe8b6',cream='#e8d8b8';
const dark='#38251d',silver='#9caaa4',warm='#f7b05d';

function noren(f,u,v,c,m){
 const {face,panel}=f;
 const w=m*.32;
 for(let i=-1;i<=1;i++)face(u+w*1.04*i,1.961,v,w,.592,c,'room');
 face(u,2.196,v+.008,m,.013,cream);
 if(c===fabrics.fish||c===fabrics.veg)panel(u,1.96,v+.017,.237,.237,'fresh');
 else for(let i=-1;i<=1;i++)face(u+w*1.04*i,1.729,v+.011,w,.041,cream);
}

function pendant(f,x,y,v,hot){
 const {pt,p,face}=f;
 const hue=hot?'#f04d23':'#fff0c8',r=.192;
 const point=(i,t,d)=>pt(x+d*Math.sin(i*Math.PI/3),y+t,v+d*Math.cos(i*Math.PI/3));
 for(let i=0;i<6;i++){
  const a=point(i,-.218,r),b=point(i+1,-.218,r),c=point(i+1,.218,r),d=point(i,.218,r);
  p.quad(a,b,c,d,hue,'lamp',.83,1);
  p.quad(c,d,point(i,.304,.102),point(i+1,.304,.102),hue,'lamp');
  p.quad(a,b,point(i+1,-.304,.11),point(i,-.304,.11),hue,'lamp',1,.7);
 }
 face(x,y-.314,v,.213,.072,dark);
 face(x,y+.301,v,.211,.066,dark);
 face(x,y+.522,v,.037,.414,iron);
}

function fascia(f,lot,full){
 const {seed,w,key,goods}=lot;
 const {p,pt,face,panel,shelf}=f;
 const fabric=fabrics[goods],awning=seed%4!==2,base=awning?2.37:2.496;
 const back=seed%3?dark:iron;
 const width=Math.min(w-.236,marketAspect(key)*(seed%3?.602:.705));
 face(0,3.357,-1.876,w+.012,1.69,back);
 face(0,3.651,-1.865,w-.11,.163,seed%2?tan:silver);
 panel(0,2.997,-1.814,width,width/marketAspect(key),key);
 p.quad(pt(-w*.5,base,-1.229),pt(w*.5,base,-1.229),pt(w*.5,2.681,-1.873),pt(-w*.5,2.681,-1.873),awning?fabric:wood);
 face(0,base-.074,-1.228,w,.15,awning?fabric:dark);
 shelf(0,base-.046,-1.512,w*.84,.094,lamp,'lamp');
 const dir=seed%2?1:-1;
 const u=dir*(w*.5-.431);
 if(seed%4===0){
  // Double-sided blades are visible along the lane before the wall sign.
  const [x,y,z]=pt(u,3.152,-1.252);
  const a=lot.a+Math.PI*.5;
  const f2=shopFrame(p,{x,z,a},y);
  f2.face(0,0,0,.813,.903,iron);
  for(const side of [-1,1])p.panel(...f2.pt(0,0,side*.023),.757,.803,'mark','#fff',a+(side>0?0:Math.PI));
  if(full)f2.box(0,.462,0,1.208,.061,.113,iron);
 }
 if(!full)return;
 face(0,2.545,-1.861,w,.109,seed%2?tan:silver);
 if(awning){
  const n=Math.round(w/.743);
  for(let i=0;i<n;i++){
   const x=w*((i+.5)/n-.5);
   if(i%2)face(x,base-.079,-1.217,w/n,.121,cream);
  }
 }else face(0,base-.072,-1.22,w,.029,tan);
 const l=-dir*(w*.5-.291);
 face(l,3.122,-1.48,.037,1.398,iron);
 if(seed%3!==0){
  const id=seed%3===1?'flag':'crest';
  const [x,y,z]=pt(l,3.117,-1.219);
  const a=lot.a+Math.PI*.5;
  for(const d of [-1,1])p.panel(x+d*Math.sin(a)*.014,y,z+d*Math.cos(a)*.014,.293,1.324,id,'#fff',a+(d<0?Math.PI:0));
  f.shaft([l,3.781,-1.968],[l,3.781,-1.043],.024,iron,3);
 }
}

function rear(f,lot,v,full){
 const {w,seed,key,goods}=lot;
 const {face,panel,jamb,shelf}=f;
 const color=seed%3?wood:dark;
 face(0,1.197,v-.019,w+.028,2.897,dark);
 const side=seed%2?1:-1,door=side*(w*.5-.786);
 const n=Math.ceil((w-1.431)/1.71),b=(w-1.431)/n;
 const lattice=goods==='fans'||goods==='tea'||goods==='tofu'||goods==='egg';
 const stock=goods==='sake'||seed%3===1;
 const print=lattice?'lattice':stock?'back':seed%4===0?'shutter':'shelf_'+goods;
 for(let j=0;j<n;j++){
  const u=(j+.5-n*.5)*b-side*.717;
  if(print.startsWith('shelf_')){
   for(const y of [1.027,1.994])panel(u,y,v,b-.063,.928,print,'#cfb999');
  }else panel(u,1.474,v,b-.048,2.049,print,print==='back'?'#f0c397':'#b6a385');
 }
 panel(door,1.102,v,1.244,2.171,'lattice','#967452');
 if(!full)return;
 jamb(-w*.5,1.261,(v-1.428)*.5,2.747,-v-1.428,color,'paper');
 jamb(w*.5,1.261,(v-1.428)*.5,2.747,-v-1.428,color,'paper');
 face(w*.5-.031,1.296,-1.423,.095,2.847,color);
 if(lot.edge){
  const edge=-lot.edge*lot.side;
  const x=edge*(w*.5+.014),a=lot.edge*Math.PI/2;
  jamb(x,1.743,-1.925,3.752,1.042,seed%3?dark:color,'paper');
  for(const h of [.351,2.631,3.583])jamb(x+edge*.017,h,-1.925,.085,1.063,tan);
  f.p.panel(...f.pt(x+edge*.027,1.538,-1.924),.348,1.556,'flag','#fff',a);
 }
 face(0,2.338,v+.039,w,.119,color);
 shelf(0,2.408,(v-1.344)*.5,w,-v-1.344,'#a4744e','room');
 const vendor=key==='dashimaki';
 if(seed%4!==0||vendor)noren(f,door,-1.946,fabrics[goods],1.324);
 else face(door-.426,1.099,v+.056,.048,.612,cream);
 if(vendor){
  shelf(0,nishikiStall.point[1]-lot.y,-2.256,w,2.202,wood,'room');
 }
 if(specialWall(f,key,v))return;
 const u=-side*(w*.5-.486);
 if(seed%3===2)pendant(f,u,1.939,-1.596,goods==='grill'||seed%2===0);
 else if(seed%5===1){
  panel(u,1.611,v+.013,.472,.584,'tag');
  face(u,2.157,v+.012,.038,.566,iron);
 }
}

export function drawMerchant(p,lot,full){
 const {w,goods,key,seed}=lot,f=shopFrame(p,lot,lot.y);
 const {face,shelf,panel,pt}=f;
 const egg=key==='dashimaki',wet=goods==='fish'||goods==='knife',trim=wet?silver:tan;
 const back=egg?-3.345:-2.068,v=egg?-1.253:-1.332;
 const side=seed%2?1:-1,left=egg?-.212:-side*.667;
 const width=egg?w-.862:w-1.579,h=egg?nishikiStall.counter[1]-lot.y:wet?.832:.782;
 const showcase=full&&(key==='kimura'||key==='aritsugu'||egg);
 rear(f,lot,back,full);
 fascia(f,lot,full);
 face(left,h*.457,v,width,h*1.15,wet?'#4e5b5a':fabrics[goods]);
 face(left,h-.074,v+.017,width,.073,trim);
 shelf(left,h,v-.319,width,.685,wet?'#c8cccb':wood,'room');
 const n=Math.max(1,Math.round(width/1.293)),b=width/n;
 for(let j=0;j<n;j++){
  const u=left+(j+.5-n*.5)*b;
  if(showcase||egg&&Math.abs(u)<.817)continue;
  const l=u-b*.49,r=u+b*.49;
  p.quad(pt(l,h+.023,v-.064),pt(r,h+.023,v-.064),
   pt(r,h+.31,v-.625),pt(l,h+.31,v-.625),'#fff','shelf_'+goods);
 }
 if(!full)return;
 face(left,.146,v+.014,width,.091,dark);
 for(const u of [left-width*.5,left+width*.5])f.jamb(u,h*.416,v-.332,h*1.176,.669,wood,'paper');
 if(seed%4<2)face(left,h-.157,v+.033,width-.049,.033,warm,'lamp');
 if(showcase)specialCase(f,key,left,width,h,v);
 else{
  if(seed%3!==1)panel(left+side*width*.353,h+.152,v+.033,.206,.251,'tag');
  marketGoods(f,lot,left,width,h,v);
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

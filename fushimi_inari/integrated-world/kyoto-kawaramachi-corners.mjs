import {shopFrame} from './kyoto-shop-wares.mjs';
import {goods} from './kyoto-kawaramachi-stores.mjs';
import {aspect} from './kyoto-kawaramachi-prints.mjs';

// OSM 344481002 supplies the missing Takashimaya parcel and height.
// Close the T8 cutout with its replacement specialty store frontage.
// The other three use the original stepped PLATEAU roofs. In particular,
// the rear of Kyoto Kawaramachi Garden sits higher than its retail band.
// https://www.takashimaya.co.jp/kyoto/departmentstore/sys_access.html
// https://kotocross.hankyu.co.jp/access.html
// https://www.kyoto-kawaramachigarden.com/facility/
const ink='#252426',brass='#c9a162',milk='#fff3d5',steel='#78858b';
const ivory='#ede3cf',slate='#474340',bronze='#524134';
const entries=[
 ['wing',-385.19,-4064.41,-411.93,-4063.87,31],
 ['mini',-411.93,-4063.87,-421.16,-4063.6,31],
 ['taka',-337.27,-4065.04,-385.19,-4064.41,31],
 ['crest',-324.99,-4052.45,-337.27,-4065.04,31],
 ['stone',-323.37,-4035.83,-324.99,-4052.45,31],
 ['koto',-290.457,-4103.91,-278.33,-4090.69,33.73],
 ['east',-278.33,-4090.61,-265.02,-4091.253,33.73],
 ['west',-290.971,-4113.95,-290.457,-4103.91,33.73],
 ['hall',-235.55,-4068.13,-277.25,-4066.05,30.67],
 ['edion',-277.25,-4066.05,-290.51,-4051.47,30.67],
 ['garden',-290.51,-4051.47,-290.77,-4021.984,30.67],
 ['newTokyo',-332.22,-4092.91,-322.14,-4104.26,24.26],
 ['north',-348.64,-4088.99,-335.43,-4089.45,31.6]
];
export const corners=entries.map(([type,l,b,r,d,h])=>{
 const x=(l+r)/2,z=(b+d)/2,w=Math.hypot(r-l,d-b);
 const a=Math.atan2(b-d,r-l);
 return {type,x,z,a,w,h,l,b,r,d};
});

export function cornerWall(block,o){
 const {a,w,x,z}=o;
 const diagonal=Math.abs(Math.sin(a)*Math.cos(a))>.139;
 const n=Math.ceil(w/(diagonal?.923:3.71));
 for(let j=0;j<n;j++){
  const t=w*((j+.5)/n-.5),u=Math.cos(a),v=Math.sin(a),back=o.type==='newTokyo'?.432:.163;
  block(x+t*u-v*back,z-t*v-u*back,Math.abs(w*u/n)+.395,Math.abs(w*v/n)+.395);
 }
}

// The showroom form is always present as one cheap solid. There is no
// transparent building or per-window reflection target to sort each frame.

// PLATEAU correctly records the service penthouses as separate terrace
// heights, but its generic upper-storey windows look residential here.
// Enclose those shafts in screens above the curtain wall, keeping the
// measured top elevation and the setback from each street edge.
function equipment(p,ground,x,z,w,d,h){
 const y=ground(x,z),base=30.422;
 p.box(x,y+(h+base)*.5,z,w,h-base,d,'#685f52');
 for(const side of [-1,1]){
  const v=z+side*(d/2+.017),u=x+side*(w/2+.017);
  p.panel(x,y+(h+base)/2,v,w,h-base,'screen','#aaa799');
  p.panel(u,y+(h+base)/2,z,d,h-base,'screen','#aaa799',Math.PI/2);
  for(let j=0;j<3;j++){
   const yy=y+h-.632-j*3.711;
   p.panel(x,yy,v+side*.031,w,.138,'paper','#bdb9a8');
   p.panel(u+side*.031,yy,z,d,.138,'paper','#bdb9a8',Math.PI/2);
  }
 }
}

export function roofScreens(p,ground){
 equipment(p,ground,-279.05,-4054.31,9.44,10.07,42.36);
 equipment(p,ground,-259.21,-4018.32,20.71,16.06,43.49);
 equipment(p,ground,-241.475,-4036.317,14.21,17.804,43.456);
 equipment(p,ground,-274.493,-4105.381,25.496,19.97,43.53);
}

function southEnd(p,ground){
 // The street bends away from the main entrance at the first service
 // door. Continue the side wing along the visible part of Kawaramachi.
 const l=-323.37,b=-4035.83,r=-321.61,d=-3998.42;
 const x=(l+r)*.5,z=(b+d)*.5,a=Math.atan2(d-b,l-r);
 const w=Math.hypot(l-r,b-d),y=ground(-359.8,-4064.91);
 const f=shopFrame(p,{x,z,a},y);
 department(f,w,31,'stone');
 f.face(0,1.537,.275,w,5.758,bronze);
 band(f,w-.19,1.749,3.156,.325,'panes','#cac7bd',5.204);
 f.face(0,3.863,.524,w,.44,brass);
}

export function mainWing(p,ground){
 southEnd(p,ground);
 const ring=[[-421.16,-4063.6],[-411.93,-4063.87],[-385.19,-4064.41],[-337.27,-4065.04],
  [-324.99,-4052.45],[-323.37,-4035.83],[-321.61,-3998.42],[-420.78,-3999.93]];
 const y=ground(-359.8,-4064.91)+31;
 const top=ring.map(([x,z])=>[x,y,z]);
 for(let i=0;i<top.length;i++){
  const a=top[i],b=top[(i+1)%top.length];
  p.quad([a[0],y-34,a[2]],[b[0],y-34,b[2]],b,a,'#d3c7ae');
  p.tri(a,b,[-373,y,-4033],'#8d877d');
 }
 p.box(-384,y+1.746,-4032,33,3.519,18,'#938b80',.029);
 p.box(-352,y+2.448,-4047,16,4.926,12,'#bcb8ae',.029);
 for(let j=0;j<4;j++)p.box(-407+j*6,y+.885,-4014,4,1.812,5,steel,.029);
}

function arcadeWindow(f,o,full,stone,city){
 const {w,type}=o,{panel,face,shelf,jamb}=f;
 const n=Math.max(2,Math.round(w/4.83)),bay=w/n;
 const frame=stone?bronze:city?steel:slate;
 for(let j=0;j<n;j++){
  const u=(j+.5-n/2)*bay;
  const entrance=j===Math.floor(n/2)||j===1&&n>7;
  const luxury=['leather','fashion','cosmetics','shoes'][(j+(stone?1:2))%4];
  const key=entrance?'door':city?'shelf_tech':luxury==='cosmetics'?'perfume':'shelf_'+luxury;
  const h=entrance?3.251:2.84;
  panel(u,3.37-h/2,.373,bay-.131,h,key);
  face(u,3.721,.587,bay,.799,frame);
  if(!entrance)face(u,.201,.473,bay,.693,frame);
  if(!full)continue;
  face(u-bay*.5+.112,1.694,.574,.161,3.673,frame);
  jamb(u-bay*.5+.164,1.694,.478,3.673,.211,ink);
  if(entrance){
   face(u,1.582,.44,.051,3.188,steel);
   for(const d of [-1,1])face(u+d*.161,1.297,.482,.042,.752,brass);
  }else{
   const hue=city?'#86908d':'#b09873';
   shelf(u,.594,.536,bay-.229,.391,hue);
   face(u,.563,.727,bay-.229,.084,frame);
   goods(f,city?'tech':luxury,u,.61,.683,bay,j+2);
   face(u,2.014,.673,bay-.212,.027,steel);
  }
  shelf(u,3.339,.519,bay-.579,.133,milk,'lamp');
 }
 if(type==='edion'||type==='koto'){
  panel(0,3.741,.662,3.533,.773,'station');
 }else if(type==='taka'||type==='crest'){
  panel(0,3.767,.649,2.679,.711,'taka');
 }
}

function sign(f,id,x,y,z,width){
 const size=width/aspect(id);
 f.face(x,y,z-.023,width+.237,size+.185,id==='taka'?ivory:ink);
 f.panel(x,y,z,width,size,id);
}

function band(f,w,y,h,v,key,tint,repeat=9.115){
 const n=Math.max(1,Math.round(w/repeat));
 for(let j=0;j<n;j++)f.panel((j+.5-n/2)*w/n,y,v,w/n+.008,h,key,tint);
}

function department(f,w,h,type){
 const {face,shelf}=f,glass=type==='wing',crest=type==='crest';
 band(f,w,(h+4.311)/2,h-4.311,.287,'stone','#e0d5bc');
 const n=Math.ceil(w/(glass?5.9:4.71));
 if(glass){
  for(let i=0;i<6;i++){
   band(f,w,6.976+i*4.284,4.176,.413,'panes','#b9d0db');
   face(0,4.81+i*4.284,.544,w,.17,steel);
  }
 }else{
  for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*w/n;
   face(u,17.07,.373,w/n-.161,22.02,'#edddc5','stone');
   if(i===0||i===n-1||type==='taka'&&i%3===1)f.panel(u,15.97,.451,1.289,18.736,'fins');
  }
  for(let j=0;j<6;j++)face(0,6.179+j*3.72,.468,w,.185,'#b7a993');
 }
 for(let i=0;i<=n;i++){
  const u=(i-n/2)*w/n;
  face(u,17.546,.591,.296,26.339,glass?steel:'#cbbfa9');
  f.jamb(u+.13,17.546,.427,26.339,.331,glass?slate:'#978a76','paper');
 }
 shelf(0,30.73,.289,w+.206,.928,slate,'paper');
 face(0,30.557,.773,w+.206,.357,bronze);
 if(glass)sign(f,'t8',w*.31,24.59,.884,3.809);
 if(crest)sign(f,'mon',0,25.958,.875,5.411);
 if(type==='taka'){
  sign(f,'taka',-w*.201,25.468,.781,17.176);
  for(const d of [-1,1])f.panel(w*.321*d,12.247,.739,6.559,6.315,'autumn');
 }
}

function retail(f,o,city){
 const {type,h,w}=o;
 const tint=city?'#525350':'#5a5249',edge=city?steel:bronze;
 band(f,w,(h+4.1)/2,h-4.13,.567,city?'screen':'fins','#d4cabc');
 for(const y of city?[6.224,10.331,24.31,28.201]:[6.863,11.006,15.137,19.317,23.412,27.605,31.644]){
  if(y>h-1.45)break;
  band(f,w-.16,y,3.319,.611,'panes',city?'#b7c2c6':'#ccd7de',7.41);
  f.face(0,y-1.774,.741,w,.203,edge);
  f.shelf(0,y-1.812,.542,w,.599,tint,'paper');
 }
 const n=Math.ceil(w/4.533);
 for(let j=0;j<=n;j++)f.face((j-n*.5)*w/n,(h+4.1)/2,.756,.181,h-4.11,edge);
 if(type==='edion'){
  sign(f,'edion',0,14.685,.941,12.682);
  sign(f,'hall',0,20.425,.884,11.518);
  sign(f,'garden',0,27.877,.941,14.115);
 }
 if(type==='hall'){
  sign(f,'garden',0,18.613,.934,24.169);
  sign(f,'edion',10.371,8.188,.911,7.391);
 }
 if(type==='garden')sign(f,'hall',0,18.25,.826,12.817);
 if(type==='koto'){
  sign(f,'koto',0,29.811,.833,12.261);
  sign(f,'station',0,6.633,.875,10.866);
 }
 if(type==='newTokyo')sign(f,'newTokyo',0,20.779,.862,10.573);
 if(type==='north')sign(f,'clock',0,23.544,.856,3.95);
}

export function cornerFront(p,ground,o,full){
 const {x,z,w,type}=o;
 const f=shopFrame(p,o,ground(x,z)+.15);
 const stone=['wing','mini','taka','crest','stone'].includes(type);
 const city=['hall','edion','garden'].includes(type);
 f.face(0,2.077,.31,w,4.822,stone?bronze:ink);
 f.face(0,4.241,.872,w,.299,stone?brass:steel);
 f.shelf(0,4.149,.492,w,.783,slate,'paper');
 arcadeWindow(f,o,full,stone,city);
 if(stone)department(f,w,o.h,type);else retail(f,o,city);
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

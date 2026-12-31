import {signAspect} from './kyoto-avenue-prints.mjs';
import {stalls} from './kyoto-shop-stalls.mjs';
import {shopFrame,vessel,lantern,teaSet,noodleBowl} from './kyoto-shop-wares.mjs';

const iron='#292529',cedar='#5f3621',oak='#bc7844',honey='#e7ae69',brass='#c69253';
const porcelain='#fff0d9',plaster='#e5c694',silver='#9da6a3',lacquer='#6e2417';

function willow(f,u,h,v){
 const {p,pt,shaft}=f;
 vessel(f,u,h,v,[[0,.081],[.126,.117,'#35585c'],[.237,.073,'#4b7776'],
  [.274,.042,'#779592'],[.311,.048,brass]],iron);
 for(const d of [-1,1]){
  const x=u+d*.142,b=h+.621+d*.081;
  shaft([u,h+.291,v],[x,b,v-.023],.006,cedar,4);
  for(let i=0;i<7;i++){
   const t=i/7,s=i%2===0?1:-1;
   const l=x*t+u*(1-t),k=(h+.291)*(1-t)+b*t;
   const a=pt(l,k,v-.023*t),tip=pt(l+s*.14,k+.066,v+.041);
   p.tri(a,tip,pt(l+s*.083,k+.068,v+.029),'#689044','room');
   p.tri(a,tip,pt(l+s*.072,k+.011,v+.023),'#406437','room');
  }
 }
}

function saucers(f,u,h,v){
 for(let j=0;j<3;j++)vessel(f,u,h+j*.051,v,[[0,.052],[.051,.092,porcelain],
  [.058,.094,'#425270'],[.059,.083,porcelain],[.031,.075,porcelain]],porcelain,9);
}

function pendant(f,u,v){
 const {shaft,shelf}=f;
 shaft([u,2.406,v],[u,2.191,v],.011,iron);
 vessel(f,u,1.992,v,[[-.005,.091],[.084,.078,'#ffda8a','lamp'],[.158,.174,iron],[.198,.053,brass]],brass);
 shelf(u,1.984,v,.116,.134,'#ffdd94','lamp',1,1);
}

function cabinet(f,u,h,v,w,depth){
 const {jamb,face,shelf,box}=f;
 face(u,h/2,v,w,h,cedar,'room',.52,.74);
 for(const d of [-1,1])jamb(u+d*w/2,h/2,v-depth/2,h,depth,cedar);
 const n=Math.ceil(w/.075);
 for(let i=0;i<n;i++)face(u+w*((i+.5)/n-.5),h/2,v+.01,w/n*.67,h-.09,'#94522c','room',.55,1);
 box(u,h-.05,v-depth/2+.01,w+.06,.1,depth+.095,oak);
 shelf(u,h+.003,v-depth/2+.01,w+.06,depth+.095,honey,'room',1,.79);
 face(u,h-.021,v+.063,w+.06,.025,honey);
 face(u,.057,v+.014,w,.114,iron);
}

function teaChest(f,u,w,v){
 const {panel,face,box}=f;
 for(let j=0;j<2;j++){
  const h=.937+.46*j;
  box(u,h-.036,v-.182,w,.072,.51,cedar);
  face(u,h-.016,v+.078,w,.028,brass);
  for(let i=0;i<5;i++){
   const x=u+w*(i-2)/5;
   const paint=['#825240','#516643','#283c3d','#be7643','#734739'][(i+j*2)%5];
   vessel(f,x,h,v-.129,[[0,.112],[.231,.112,paint],[.243,.12,brass],[.289,.12,paint]],brass);
   panel(x,h+.123,v-.02,.101,.181,'tin');
  }
 }
}

function tasting(f,h,v){
 const {panel,box,shaft}=f;
 teaSet(f,-.803,h+.024,v);
 box(-.803,h+.012,v,.681,.024,.325,lacquer);
 // The smoking-dark kettle, bamboo scoop and matcha bowl face the visitor.
 const x=.759;
 box(x,h+.012,v,.754,.024,.362,cedar);
 const y=h+.024;
 vessel(f,x+.129,y,v,[[0,.092],[.074,.146,iron],[.19,.119,iron],[.215,.083,brass],[.226,.061,iron],[.258,.025,iron]],iron,10);
 shaft([x+.039,y+.14,v],[x-.069,y+.215,v],.032,iron);
 for(const d of [-1,1])shaft([x+.13+d*.114,y+.161,v],[x+.13+d*.069,y+.343,v],.011,iron);
 shaft([x+.058,y+.343,v],[x+.201,y+.343,v],.011,iron);
 vessel(f,x-.228,y,v+.036,[[0,.066],[.074,.095,porcelain],[.085,.092,'#b99264'],[.069,.082,porcelain]],'#8bb33b');
 shaft([x-.15,y+.025,v+.12],[x-.286,y+.138,v-.09],.009,honey);
 vessel(f,-1.345,h,v,[[0,.105],[.242,.108,'#577040'],[.257,.11,brass],[.297,.11,'#394c31']],brass,10);
 panel(-1.345,h+.132,v+.108,.103,.194,'leaf');
}

function kitchen(f,u,w,v){
 const {box,face,shelf,shaft}=f;
 // Steel hood over a stockpot. Strip lighting and handles stay within
 // the display case so the street lamp outside has room.
 face(u,1.425,.257,w,1.455,'#cac5ad','room',.45,1);
 for(let j=0;j<7;j++)face(u,.769+j*.187,.268,w,.011,'#817666');
 box(u,1.897,.48,w-.04,.227,.501,silver);
 face(u,1.821,.738,w-.05,.044,iron);
 shelf(u,1.774,.595,w-.19,.146,'#ffecc0','lamp',1,1);
 box(u,.876,v-.281,w,.179,.587,silver);
 for(const d of [-1,1]){
  const x=u+d*w*.233;
  vessel(f,x,.967,v-.316,[[0,.164],[.309,.164,silver],[.33,.18,'#e0ded6'],
   [.353,.146,silver],[.383,.03,'#e0ded6'],[.417,.029,iron]],iron,10);
  for(const side of [-1,1])shaft([x+side*.141,1.217,v-.316],[x+side*.232,1.244,v-.316],.022,iron);
  box(x,.883,v+.025,.146,.079,.025,iron);
 }
 shaft([u-.454,1.671,.341],[u+.454,1.671,.341],.019,iron);
 for(let j=-1;j<=1;j++){
  const q=u+j*.173;
  shaft([q,1.671,.34],[q+.048,1.468,.349],.016,j?cedar:iron);
  shaft([q+.048,1.472,.351],[q+.048,1.472,.398],.055,silver,7);
  f.p.beam(f.pt(q+.048,1.472,.39),f.pt(q+.048,1.472,.405),.047,silver,7,true);
 }
}

function counterService(f,h,v){
 const {box,shaft}=f;
 box(.815,h+.013,v,.529,.026,.341,lacquer);
 noodleBowl(f,.768,h+.026,v+.016);
 const x=-.857;
 box(x,h+.013,v,.641,.026,.32,iron);
 vessel(f,x-.164,h+.026,v,[[0,.066],[.139,.072,lacquer],[.143,.067,'#ce9042']],iron,9);
 for(let i=0;i<9;i++){
  const dx=Math.cos(i*2.2)*.027,dz=Math.sin(i*2.2)*.027;
  shaft([x-.164+dx,h+.12,v+dz],[x-.164+dx*2,h+.284+i*.006,v+dz*1.8],.008,honey,4);
 }
 for(let j=0;j<2;j++){
  const u=x+.032+.151*j;
  vessel(f,u,h+.026,v,[[0,.058],[.128,.059,j?'#b0401f':'#41251b'],[.161,.036,brass],[.187,.038,iron]],iron);
  f.face(u,h+.109,v+.056,.069,.06,porcelain,'room');
 }
 saucers(f,1.316,h,v-.03);
}

export function staffedShop(p,row){
 const tea=row.style==='tea',stall=stalls[tea?0:1];
 // Associate by proximity as opposed to an ordinal in the generated survey.
 if((!tea&&row.style!=='ramen')||Math.hypot(row.x-stall.point[0],row.z-stall.point[2])>1.3)return false;
 const {w}=row,y=stall.point[1],f=shopFrame(p,row,y);
 const {panel,box,shelf,face,jamb,shaft}=f;
 const h=stall.counter[1]-y,v=Math.hypot(row.x-stall.counter[0],row.z-stall.counter[2]);
 const half=w*.5,edge=tea?cedar:iron,dye=tea?'#315744':'#98261b',lip=v+.194;
 const width=half-1.668,wing=half-.114-width*.5;
 box(0,-.132,lip*.5,w,.264,lip,edge);
 box(0,1.315,.102,w,2.633,.209,edge);
 face(0,1.312,.216,w-.136,2.489,tea?plaster:'#cbc5b2','wash',.62,1.16);
 for(const top of [.751,2.234])box(0,top,.256,w-.137,.086,.076,edge);
 for(const x of [-.46,.46])box(x,1.485,.241,.072,1.511,.084,edge);
 panel(0,1.482,.226,.832,1.37,tea?'lattice':'wood');
 for(const d of [-1,1]){
  panel(d*.965,1.546,.232,.871,1.485,tea?'wood':'window');
  const u=d*wing,front=tea?1.37:.995;
  jamb(d*(half-.029),1.274,front*.5,2.576,front,edge);
  shelf(u,.004,lip-.265,width,.513,oak,'wash',.82,.595);
  face(u,1.52,.235,width,1.361,tea?'#efc892':'#e9d7af','wash',.69,1.11);
  for(const x of [half-.064,1.516])box(d*x,1.259,front,.115,2.52,.172,edge);
  cabinet(f,u,.816,front,width,.733);
  if(tea&&d===-1)teaChest(f,u,width,front-.063);
  else if(!tea&&d===1)kitchen(f,u,width,front);
  else{
   panel(u,1.426,.241,width-.123,1.167,tea?'lattice':'trays');
   const key=tea?'teaMenu':'menu';
   box(u,1.344,front-.226,.63,1.039,.091,edge);
   panel(u,1.349,front-.173,.597,.871,key);
   if(tea){
    willow(f,u+width*.325,.816,front-.268);
    vessel(f,u-width*.337,.816,front-.151,[[0,.101],[.137,.116,cedar],
     [.251,.099,oak],[.311,.079,brass],[.341,.083,iron]],iron);
   }else{
    saucers(f,u-width*.336,.816,front-.241);
    willow(f,u+width*.341,.816,front-.218);
   }
  }
  const plaque=d===(tea?-1:1);
  if(plaque){
   box(d*1.516,1.583,front+.118,.234,.531,.072,edge);
   panel(d*1.516,1.583,front+.16,.191,.467,'open');
  }
  pendant(f,d*1.097,tea?.834:.591);
  shelf(u,2.283,front-.16,width,.109,'#ffe2a2','lamp',1,1);
  face(u,2.313,front-.099,width,.07,brass);
 }
 // Leave a full metre free in front of the attendant, including the
 // handoff position and sightlines from both sides of the pavement.
 cabinet(f,0,h,lip,3.034,.399);
 if(tea)tasting(f,h,v);else counterService(f,h,v);
 const overhang=tea?1.997:1.138;
 box(0,2.492,overhang*.5,w+.055,.152,overhang,edge);
 face(0,2.519,overhang+.006,w+.064,.051,tea?brass:silver);
 shelf(0,2.407,overhang-.226,2.745,.087,'#fff2c6','lamp',1,1);
 const signWidth=tea?3.176:4.177,signHeight=signWidth/signAspect(row.style);
 box(0,2.624+signHeight/2,overhang-.164,signWidth+.155,signHeight+.119,.244,edge);
 panel(0,2.624+signHeight/2,overhang-.034,signWidth,signHeight,row.style);
 for(let i=0;i<10;i++){
  const x=(i-4.5)*w/10,bottom=Math.abs(x)<1.371?2.089:1.972;
  const left=x-w*.05+.013,right=x+w*.05-.013,top=2.411,v=overhang-.077;
  // Slight folds at the hem, without obstructing the handoff below.
  for(const [l,r,a,b,k] of [[left,x,v,v+.029,.92],[x,right,v+.029,v,.79]]){
   p.quad(f.pt(l,bottom,a),f.pt(r,bottom,b),f.pt(r,top,v),f.pt(l,top,v),dye,'room',k,.532);
   p.quad(f.pt(l,bottom+.031,a+.009),f.pt(r,bottom+.031,b+.009),
    f.pt(r,bottom+.051,b+.009),f.pt(l,bottom+.051,a+.009),tea?honey:porcelain,'room');
  }
  if(i===1||i===8)panel(x,2.203,v+.021,tea?.134:.218,tea?.254:.218,tea?'leaf':'round');
 }
 const u=tea?half-.334:-half+.307,z=overhang+.101;
 shaft([u,2.498,z-.256],[u,2.497,z+.048],.023,edge);
 shaft([u,2.501,z],[u,2.162,z],.012,iron);
 lantern(f,u,1.89,z,!tea);
 if(tea){
  shaft([-half+.115,.02,1.868],[-half+.115,2.326,1.868],.019,brass);
  panel(-half+.338,1.347,1.88,.439,1.875,'banner2');
 }
 return true;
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

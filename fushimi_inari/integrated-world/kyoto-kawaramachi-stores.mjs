import {shopFrame} from './kyoto-shop-wares.mjs';
import {aspect,tones} from './kyoto-kawaramachi-prints.mjs';

const wood='#693e24',dark='#2d2725',metal='#5d6467',gold='#ce9a56',lamp='#ffe9ae';
const paper='#f1eaca';
const wallPrint={watch:'show',cosmetics:'perfume',hotel:'panes',books:'shelf_paper',sweet:'shelf_candy'};
const modern=new Set(['fashion','shoes','cosmetics','leather','watch','hotel','mart']);
const garment=['#92434b','#283f56','#ddaa5c','#588177','#dad6bd','#54453b'];

export function shopBoxes(block,shop){
 const {x,z,a,w,lane,depth}=shop;
 if(lane){
  block(x+.258*Math.sin(a),z,.511,w-.067);
 }else{
  const n=Math.max(1,Math.round(w/5.4));
  for(let j=0;j<n;j++){
   const u=((j+.5)/n-.5)*w;
   block(x+Math.cos(a)*u,z+.249*Math.cos(a)-Math.sin(a)*u,w/n-.034,.522);
  }
 }
 if(depth)block(x,z-2.92,w-.171,5.716);
}

function bags(f,u,h,v,index){
 const {p,pt,face,jamb,shelf}=f;
 const hue=garment[index%6];
 face(u,h+.13,v,.345,.257,hue,'room');
 shelf(u,h+.257,v-.067,.345,.136,hue);
 for(const s of [-1,1]){
  jamb(u+.17*s,h+.127,v-.068,.249,.135,hue);
  const left=pt(u+.073*s,h+.236,v-.033),right=pt(u+.063*s,h+.364,v-.053);
  p.quad(left,right,pt(u+.08*s,h+.364,v-.053),pt(u+.086*s,h+.236,v-.033),hue,'room');
 }
 face(u,h+.362,v-.053,.154,.021,hue,'room');
 face(u,h+.176,v+.011,.343,.01,dark);
 face(u,h+.159,v+.015,.049,.044,gold,'lamp');
}

function outfit(f,u,h,v,i){
 const {p,pt,face}=f,c=garment[i%6],trim=i%2?gold:paper;
 face(u,h+.489,v,.044,.961,metal);
 face(u,h+.929,v+.031,.089,.145,paper,'room');
 p.quad(pt(u-.243,h+.106,v+.042),pt(u+.243,h+.106,v+.042),
  pt(u+.149,h+.897,v+.051),pt(u-.149,h+.897,v+.051),c,'room');
 face(u,h+.847,v+.063,.474,.128,c,'room');
 face(u,h+.577,v+.061,.342,.065,trim);
 face(u,h+.715,v+.071,.021,.345,trim);
}


function trainers(f,u,h,v,index){
 const {p,pt,face,shelf}=f,c=garment[index%6];
 for(const [d,back]of [[-.121,1],[.041,0]]){
  const z=v+d,k=u-.069*back;
  shelf(k,h+.007,z-.054,.364,.128,'#5c402e');
  face(k,h+.023,z,.356,.031,paper,'room');
  p.quad(pt(k-.171,h+.036,z),pt(k+.176,h+.036,z),pt(k+.156,h+.078,z),
   pt(k-.137,h+.151,z),c,'room');
  face(k-.105,h+.127,z+.003,.117,.078,c,'room');
  p.quad(pt(k-.164,h+.164,z),pt(k-.052,h+.164,z),pt(k-.069,h+.164,z-.084),
   pt(k-.165,h+.164,z-.084),dark,'paper');
  for(let j=0;j<3;j++)face(k-.034+.038*j,h+.115-j*.011,z+.009,.016,.023,paper,'room');
 }
}

function sideCases(f,o,h){
 const {w,a,seed,name}=o;
 const {p,pt}=f;
 for(const s of [-1,1]){
  const yaw=a+s*Math.PI/2,u=(w/2+.008)*s;
  p.panel(...pt(u,h/2,-.373),1.73,h-.22,'fins','#bcb5a4',yaw);
  p.panel(...pt(u+s*.014,1.691,-.388),1.138,1.417,
   ['autumn','perfume','shelf_fashion','show'][seed%4],'#eee5cf',yaw);
  p.panel(...pt(u+s*.023,2.665,-.39),1.407,1.407/aspect(name),name,'#fff',yaw);
  p.panel(...pt(u+s*.025,.963,-.385),1.218,.054,'lamp','#e6b865',yaw);
 }
}

export function goods(f,kind,u,y,v,w,seed){
 const {face,shelf}=f;
 if(kind==='shoes'){
  trainers(f,u-.341,y,v,seed);trainers(f,u+.359,y,v,seed+2);
 }else if(kind==='leather'){
  bags(f,u-.347,y,v,seed);bags(f,u+.347,y,v,seed+2);
 }else if(kind==='cloth'||kind==='fashion'){
  outfit(f,u-.385,y,v,seed);outfit(f,u+.384,y,v,seed+3);
 }else if(kind==='tech'){
  for(const d of [-1,1]){
   face(u+d*.416,y+.294,v,.684,.431,dark);
   f.panel(u+d*.416,y+.294,v+.009,.621,.374,'shelf_tech');
   face(u+d*.416,y+.044,v,.066,.102,metal);
  }
 }else{
  const n=Math.min(Math.floor(w/.388),4);
  for(let i=0;i<n;i++){
   const x=u+(i+.5-n/2)*.385,h=.151+.072*(i%2);
   face(x,y+h/2,v,.326,h,garment[(seed+i)%6],'room');
   face(x,y+h/2,v+.004,.054,h,paper);
   shelf(x,y+h,v-.093,.326,.188,garment[(seed+i)%6]);
  }
 }
}

export function shopFront(p,ground,o,full){
 const {name,x,z,kind,w,lane,seed,depth}=o;
 const f=shopFrame(p,o,ground(x,z)+.144);
 const {face,panel,shelf,jamb}=f;
 const contemporary=modern.has(kind),h=lane?3.719:4.493;
 const frame=contemporary?metal:wood,base=contemporary?'#3e3730':dark;
 const width=Math.min(w-.386,aspect(name)*(w>7.625?.811:.691));
 const head=lane?2.964:3.143;
 const dir=seed%2?1:-1,cut=Math.min(2.092,w*.301),entry=dir*(w-cut-.217)*.5;
 const space=w-cut-.451,mid=-dir*(cut+.136)*.5;
 const back=wallPrint[kind]??'shelf_'+kind;
 if(depth){
  f.box(0,depth/2-1,-4.61,w,depth+2,9.13,'#b7aba1');
  for(let j=0;j<4;j++)panel(0,6.392+j*3.434,.004,w-.338,2.627,'panes');
 }
 face(0,h/2-.081,.011,w,h+.558,base);
 for(const s of [-1,1]){
  jamb(s*w/2,h*.48,-.37,h+.366,1.793,frame);
  face(s*(w/2-.053),h*.466,.52,.118,h+.385,frame);
 }
 panel(entry,1.306,.125,cut,2.574,'door');
 const count=Math.max(1,Math.ceil(space/2.997));
 for(let j=0;j<count;j++){
  const u=mid+(j+.5-count*.5)*space/count;
  panel(u,1.486,.143,space/count,1.882,back,contemporary?'#e0e4e4':'#e2d1bd');
  if(j)face(u-space/count*.5,1.527,.383,.052,1.928,frame);
 }
 face(mid,.244,.427,space,.688,frame);
 face(mid,.584,.436,space,.063,gold);
 face(0,(h+2.406)*.5,.537,w,h-2.406,seed%3?base:tones[kind]);
 panel(0,head,.552,width,width/aspect(name),name);
 face(entry-dir*cut*.522,1.239,.452,.097,2.616,frame);
 if(lane){
  face(0,5.243,.027,w+.068,3.525,seed%3?'#cebfa4':'#7d786c');
  for(let i=0;i<count;i++)panel((i+.5-count/2)*(w-.38)/count,5.091,.058,(w-.414)/count,1.84,seed%3?'panes':'fins');
  shelf(0,3.719,.257,w+.184,1.036,frame);
  face(0,3.771,.779,w+.184,.135,frame);
 }
 if(!full)return;
 shelf(0,2.399,.278,w,.561,base);
 shelf(0,2.384,.371,w-.336,.082,lamp,'lamp');
 face(0,2.393,.572,w,.069,gold,'room');
 for(const d of [-1,1]){
  const u=mid+d*(space/2-.02);
  jamb(u,1.482,.289,1.836,.407,frame);
  face(u,1.49,.514,.044,1.93,frame);
  face(entry+d*.081,1.222,.177,.018,.371,metal);
 }
 shelf(mid,.63,.339,space,.443,'#a68f6d');
 face(mid,.628,.555,space,.048,metal);
 if(space>1.39)goods(f,kind,mid,.654,.49,space,seed);
 if(contemporary){
  face(mid,1.408,.531,space,.021,'#85857f');
  face(mid,1.467,.531,space,.009,gold);
 }else{
  for(let j=0;j<3;j++)face(entry+(j-1)*(cut/3),2.12,.402,cut*.326,.494,tones[kind],'room');
  face(entry,1.926,.413,cut,.021,paper);
 }
 if(lane)sideCases(f,o,h);
 if(lane&&seed%3===1){
  const x=dir*(w*.5-.58);
  f.box(x,3.437,.858,.103,.441,1.328,base);
  for(const s of [-1,1])p.panel(...f.pt(x+.056*s,3.435,.862),1.257,1.257/aspect(name),name,'#fff',o.a+s*Math.PI/2);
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

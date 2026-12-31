import {shopFrame} from './kyoto-shop-wares.mjs';
import {aspect,tones} from './kyoto-shijo-street-paint.mjs';
import {display,fanCounter} from './kyoto-shijo-street-gifts.mjs';
import {fanStall} from './kyoto-east-places.mjs';

const ink='#2d201a',cedar='#593723',gold='#d9a05e',ivory='#f7ecd2',lamp='#ffdc9a';
const bg={umbrella:'cloth',drug:'mart',art:'paper'};
const isFan=({name})=>name==='舞扇堂';

// A small weather wall for the lots along narrow alleys. Never extend
// those back across the side paths or fill the temple entrance.
function house(f,{w,h,depth,seed}){
 const size=w+.045;
 const wall=['#c4b19a','#ae9980','#d4cab1'][seed%3];
 const {face,shelf,jamb,panel}=f;
 for(const s of [-1,1])jamb(s*size/2,(h-.355)/2,-depth/2,h+.355,depth,wall,'paper');
 face(0,(h-.355)/2,-depth,size,h+.355,wall);
 face(0,(h+2.498)/2,0,size,h-2.498,wall);
 shelf(0,h,-depth/2,size+.11,depth+.169,'#57595a','paper');
 const n=Math.max(1,Math.round(w/3.23));
 for(let i=0;i<n;i++){
  for(let y=4.465;y<h-.47;y+=2.81){
   panel((i+.5-n/2)*w/n,y,.026,w/n*.79,1.455,h>7.91?'glass':'lattice');
  }
 }
 face(0,h-.054,.027,size+.103,.151,'#534640');
}

function timber(f,{w,name,seed}){
 const {face,shelf,jamb,panel}=f;
 const tea=name==='祇園辻利';
 const width=tea?w-.11:w-.193,base=3.525,height=tea?5.8:2.361;
 const n=Math.max(1,Math.round(w/3.157));
 for(const side of [-1,1])jamb(side*width/2,base+height*.5,.289,height,.681,ink);
 face(0,base+height*.5,.578,width,height,ink);
 for(let i=0;i<n;i++)panel((i+.5-n/2)*width/n,4.721,.589,width/n-.169,2.06,'lattice');
 face(0,5.376,.632,width,.107,'#422b1f');
 shelf(0,base+height,.36,width+.24,.97,'#544b43','paper');
 face(0,base+height-.044,.838,width+.24,.135,'#42362e');
 if(tea){
  for(let i=0;i<n;i++)panel((i+.5-n/2)*width/n,7.643,.585,width/n-.183,2.535,'lattice');
  panel(0,6.612,.683,w-.76,(w-.76)/aspect(name),name);
  face(0,5.932,.68,w-.36,.041,gold);
  face(0,7.302,.68,w-.36,.041,gold);
 }else if(seed%3===1){
  panel(0,4.688,.655,w*.63,w*.63/aspect(name),name);
 }
}

function label(f,lot,full){
 const {face,panel,shelf,jamb}=f;
 const {name,kind,w,seed}=lot;
 const mart=kind==='mart',sign=mart?'#f8ffed':seed%3===0?'#7a5135':ink;
 const width=Math.min(w-.249,aspect(name)*(mart||w>6.3?.724:.569));
 face(0,2.923,.605,w,.994,sign,'room');
 panel(0,2.886,.62,width,width/aspect(name),name);
 if(mart){
  for(const s of [-1,1])face(0,2.886+s*width/aspect(name)*.425,.617,w,.131,s===1?'#2a8c52':'#1671b2','lamp');
 }
 if(!full)return;
 face(0,3.327,.632,w-.05,.056,seed%3?cedar:gold);
 face(0,2.419,.663,w,.062,ink);
 shelf(0,2.414,.496,w,.347,'#69472b');
 shelf(0,2.409,.523,w*.84,.081,lamp,'lamp');
 if(name==='祇園辻利'){
  panel(-w*.293,2.144,.692,1.848,.428,'noren');
  panel(w*.424,1.496,.948,.304,1.399,'matcha');
 }else if(!mart&&!isFan(lot)&&seed%3===2){
  for(const s of [-1,1])jamb(s*(width/2+.031),2.91,.661,.734,.152,ink);
  face(0,2.584,.724,width+.09,.037,gold);
 }
}

function displayBay(f,lot,full){
 const {kind,seed,w,name}=lot;
 const {face,panel,shelf,jamb}=f;
 const cloth=tones[kind],side=seed%3===1?1:-1;
 const modern=['mart','art','drug'].includes(kind),frame=modern?'#4e5555':seed%3===1?'#3e291e':cedar;
 const cut=Math.min(w*.351,1.586);
 const entry=side*(w-cut-.216)/2,opening=w-cut-.306;
 const bay=-side*(cut+.084)/2;
 const h=kind==='meal'?.66:modern?.312:kind==='tea'?.817:.741;
 const n=Math.max(1,Math.round(opening/2.405));
 const glass='shelf_'+(bg[kind]??kind);
 panel(entry,1.212,.185,cut,2.371,'door',modern?'#b4ced7':'#ddd0ba');
 for(let i=0;i<n;i++){
  const u=bay+(i+.5-n/2)*opening/n;
  if(kind==='art')panel(u,1.434,.256,opening/n,1.731,'glass');
  else panel(u,(2.316+h)/2,.225,opening/n,2.316-h,glass);
  if(i)face(u-opening/(2*n),1.243,.56,.054,2.287,frame);
 }
 face(bay,(h-.303)/2,.571,opening,h+.303,frame);
 face(bay,h-.031,.593,opening,.071,modern?'#b5c2bc':gold);
 face(entry-side*(cut+.044)/2,1.149,.598,.086,2.576,frame);
 if(!full)return;
 if(h>.64){
  const count=Math.max(1,Math.ceil(opening/2.151));
  for(let j=0;j<count;j++)panel(bay+(j+.5-count/2)*opening/count,h*.466,.588,opening/count-.074,h*.783,'lattice');
 }
 shelf(entry,.072,.418,cut,.541,'#aa9180');
 shelf(bay,h,.485,opening,.543,'#c88a51');
 face(bay,h+.008,.754,opening,.071,frame);
 face(bay,2.282,.613,opening,.088,modern?'#d9dfd7':lamp,'lamp');
 jamb(entry-side*(cut+.051)*.5,1.205,.394,2.392,.472,frame);
 const shade=modern?'#738282':'#3b241b';
 // Recessed cases: the lower lip, fine glazing frame and top light sit
 // at different depths so the contents retain parallax along the walk.
 face(bay,2.213,.586,opening,.036,shade);
 shelf(bay,2.227,.476,opening,.545,shade);
 shelf(bay,2.214,.452,opening*.94,.048,lamp,'lamp');
 for(const d of [-1,1]){
  const x=bay+d*(opening/2-.035);
  face(x,(2.228+h)/2,.711,.046,2.231-h,shade);
  jamb(x,(2.228+h)/2,.549,2.231-h,.326,shade);
 }
 if(!modern&&name!=='祇園辻利'&&(seed%4||kind==='meal')){
  const count=cut>1?3:2;
  for(let j=0;j<count;j++){
   const x=entry+(j+.5-count/2)*cut/count;
   face(x,2.155,.68,cut/count-.022,.534,cloth,'room');
   face(x,1.94,.685,cut/count-.023,.023,ivory);
  }
  panel(entry,2.17,.694,.209,.209,seed%4?'crest':'badge');
 }
 if(!modern&&opening>1.01){
  display(f,lot,bay,opening,h+.007,.586);
  if(!['tea','umbrella','fans'].includes(kind)){
   shelf(bay,1.482,.323,opening,.243,'#a46d3b');
   face(bay,1.468,.447,opening,.041,frame);
   face(bay,1.428,.441,opening*.895,.011,lamp,'lamp');
  }
  if(kind==='meal'||kind==='pickle'||seed%5===2){
   const u=entry+side*cut*.524;
   face(u,1.195,.644,.143,.391,ink,'room');
   panel(u,1.257,.655,.104,.104,'crest');
   face(u,1.122,.654,.081,.024,gold);
  }
 }else if(modern){
  face(bay,1.313,.617,opening,.036,'#b5c2bd');
  face(bay,.65,.617,opening,.026,'#9ba59e');
 }
}

export function outfitShop(p,lot,ground,full){
 const {x,z,w,seed,depth,name}=lot;
 const y=ground(x,z)+.106;
 const f=shopFrame(p,lot,y);
 if(depth)house(f,lot);
 if(['祇園辻利','舞扇堂','よーじや','原了郭','伊藤久右衛門','香鳥屋','京都祇園','月待庵','宇野商店',
   '祇園小石','辻利','土井志ば漬本舗'].includes(name))timber(f,lot);
 f.face(0,1.526,.156,w,3.633,seed%3?ink:cedar);
 if(isFan(lot))fanCounter(f,lot,y,full);else displayBay(f,lot,full);
 label(f,lot,full);
 for(const sign of [-1,1]){
  f.jamb(sign*w*.5,1.54,.283,3.734,.676,ink,'paper');
  f.face(sign*(w*.5-.052),1.529,.623,.109,3.732,seed%2?cedar:ink);
 }
}

export function shopLimit(lot,block){
 const {x,z,w,a}=lot;
 if(isFan(lot)){
  const [, ,v]=fanStall.counter;
  block(x,(z+v)*.5,w-.08,Math.abs(z-v));
 }else if(lot.depth||Math.abs(Math.cos(a))>.978){
  const k=Math.ceil(w*Math.abs(Math.sin(a))/.264);
  const n=Math.max(1,k);
  for(let j=0;j<n;j++){
   const u=(j+.5-n/2)*w/n;
   block(x+u*Math.cos(a),z-u*Math.sin(a)+.338*Math.cos(a),w/n-.034,.56);
  }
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

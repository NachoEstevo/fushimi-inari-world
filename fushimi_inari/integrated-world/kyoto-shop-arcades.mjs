import {southShelters} from './kyoto-hachijo-waiting.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

const bronze='#88583e',gold='#d8a466',iron='#333739',warm='#ffe2aa',cream='#f8eedd';

// At the west exit the taxi office is across Hachijō, in the ground floor
// of the ibis. The yellow taxi queue on the JR side is a different stand.
// https://www.mk-group.co.jp/kyoto/taxi/stand
export function mkStand({face,panel,box}){
 const width=2.374,t=width/signAspect('mk');
 box(8.622,2.628,2.51,width+.106,t+.09,.161,iron);
 panel(8.622,2.628,2.599,width,t,'mk');
 face(9.779,1.274,.258,1.799,2.425,'#222b30');
 panel(9.779,1.56,.27,1.62,1.42,'glass','#bbc0bd');
 face(9.779,1.04,.284,1.621,.081,'#ca4334','room');
 panel(9.779,1.754,.291,1.33,1.33/signAspect('mk'),'mk');
 box(9.761,.918,.547,1.877,.091,.621,bronze);
}

// Shop types and approximate west-to-east order from the operator's
// ASTY Kyoto 1F floor guide. The window displays are interpretations.
// https://www.asty-kyoto.co.jp/asty_kyoto/access/
const windows={
 9:[
  [9,'grill','rows'],[10,'noodle','trays'],[11,'sake','rows'],[12,'tea','lattice'],
  [13,'miyako'],[14,'wagashi','trays'],
  [25,null,'lattice'],[26,null,'books'],[27,'asty'],[28,null,'wood'],
  [29,'store','rows'],[30,null,'trays'],[31,'noodle','trays'],[32,null,'lattice'],
  [33,null,'rows'],[34,'wagashi','trays']
 ],
 10:[
  [36,'shizuya','bakes'],[37,null,'bakes'],[38,'wagashi','trays'],[39,null,'lattice'],
  [40,'asty'],[41,null,'rows'],[42,'cafe','bakes']
 ]
};

function shopWindow(p,x,key,goods){
 const f=shopFrame(p,{x,z:-1921.79,a:0},30.047);
 const {face,panel,shelf}=f,door=!goods;
 const wood=goods==='lattice'||goods==='wood',trim=wood?'#60402f':door?iron:'#513a31';
 face(0,2.343,0,5.823,4.821,trim);
 if(door){
  for(let j=-1;j<=1;j++)panel(j*1.836,1.68,.027,1.779,3.156,'glass','#efe6d7');
  face(0,1.093,.057,5.466,.076,cream,'room');
  face(0,1.919,.051,.042,2.851,gold);
 }else{
  for(const d of [-1,1]){
   panel(d*1.392,1.679,.022,2.616,2.887,wood?goods:'window');
   if(!wood&&goods!=='window')panel(d*1.392,1.335,.099,2.553,1.296,goods);
  }
  face(0,.338,.178,5.66,.524,trim);
  shelf(0,.602,.117,5.631,.164,gold);
  face(0,2.015,.167,5.66,.071,bronze);
 }
 shelf(0,3.21,.252,5.777,.505,warm,'room');
 face(0,3.182,.459,5.623,.06,warm,'lamp');
 if(!key)return;
 if(key==='miyako'||key==='shizuya'){
  panel(-2.24,2.276,.276,.901,.901/signAspect(key),key);
 }else{
  const w=key==='asty'?3.786:3.98;
  panel(0,3.939,.105,w,w/signAspect(key),key);
 }
}

// The display windows sit behind existing piers. Shallow reveals under
// the canopy catch the side view from the stairs and break up flat glass.
function lobby(p,side){
 const x=-1309.45+side*14.76;
 const f=shopFrame(p,{x,z:-1909.445,a:0},30.035);
 const {face,panel,shelf,jamb}=f,east=side>0;
 const trim=east?'#672c22':'#3f352b';
 face(0,4.311,.633,14.61,1.48,trim);
 for(const d of [-1,1])jamb(d*7.304,4.311,.319,1.48,.629,trim,'paper');
 face(0,4.97,.647,14.61,.061,gold);
 face(0,3.606,.647,14.61,.054,gold);
 shelf(0,3.528,.552,14.641,1.092,bronze,'room');
 face(0,3.559,1.098,14.636,.122,trim);
 for(let i=0;i<4;i++){
  const u=(i-1.5)*3.02,door=i===(east?0:3);
  if(door){
   for(const d of [-1,1])panel(u+d*.648,1.657,.055,1.239,3.242,'glass');
   face(u,1.102,.079,2.57,.062,cream,'room');
  }else{
   panel(u,1.671,.021,2.69,3.27,(i+side)%2?'window':'lattice');
   const print=east?['','rows','bakes','trays'][i]:['trays','rows','books'][i];
   panel(u,1.264,.231,2.554,1.282,print);
   face(u,.308,.421,2.709,.658,trim);
   shelf(u,.646,.213,2.693,.414,gold);
   face(u,1.938,.251,2.66,.086,bronze);
   for(const d of [-1,1])jamb(u+1.329*d,1.672,.211,3.342,.431,trim);
  }
  face(u,3.438,.694,2.551,.094,warm,'lamp');
 }
 if(east)panel(0,4.319,.67,3.834,3.834/signAspect('asty'),'asty');
 else{
  panel(-6.714,2.634,.685,1.038,1.038/signAspect('miyako'),'miyako');
  for(const d of [-1,1])panel(d*2.545,4.317,.67,3.994,3.994/signAspect('sake'),d<0?'sake':'book');
 }
}

export function stationArcades(p,k,ground){
 if(k===9)for(const {x,z,bay}of southShelters){
  if(!bay)continue;
  const y=ground(x,z)+2.938,h=.782,w=h*signAspect(bay);
  const u=x-3.833;
  p.box(u,y,z-1.97,w+.068,h+.065,.173,iron);
  for(const d of [-1,1])p.panel(u,y,z-1.97+d*.098,w,h,bay,'#fff',d>0?0:Math.PI);
 }
 for(const [i,key,goods]of windows[k])shopWindow(p,-1430.875+6.25*i,key,goods);
 if(k===9)for(const side of [-1,1])lobby(p,side);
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

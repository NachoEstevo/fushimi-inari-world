import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {receptionBounds} from './reception-finishes.mjs';
import {receptionEaves} from './reception-eaves.mjs';

const red='#d43c1f',shadow='#922512',white='#fff8ef',brown='#6b3820',cypress='#bd8255';
const timber='#794223';
function stampDesk(d,s){
 const y=s.sill,v=12.015;
 // The hand descends over the sheet at x 2.25. Both book piles and the
 // cinnabar dish are outside the sweep of the arms.
 for(const u of [1.637,2.715]){
  for(let i=0;i<3;i++){
   const x=u+.007*(i%2),h=y+.016+i*.032;
   d.block(x,h,v,.144,.032,.19,'#493743','cedar');
   d.block(x,h,v+.002,.143,.022,.191,'#f2ddbd');
   if(i===2)d.quad([x-.072,h+.017,v+.095],[x+.072,h+.017,v+.095],[x+.072,h+.017,v-.095],[x-.072,h+.017,v-.095],white,'sealBook');
  }
 }
 d.block(1.868,y+.011,v,.142,.022,.111,'#251c1a');
 d.block(1.868,y+.025,v,.124,.009,.097,'#ab2d18');
 d.block(2.936,y+.19,11.925,.246,.38,.048,'#3d2920','cedar');
 d.panel(2.936,y+.19,11.952,.222,.354,'sealBook');
}

function plinth(d,{left,right,z,back,upper,rise}){
 const rows=1+Math.ceil(rise/.43),cols=Math.ceil((right-left)/1.23);
 const bottom=-rise-.09;
 for(let j=0;j<rows;j++){
  const y=bottom+(.225-bottom)*j/rows,h=(.225-bottom)/rows;
  const step=(right-left)/cols;
  for(let i=0;i<cols+j%2;i++){
   const a=Math.max(left,left+step*(i-j%2*.5)),b=Math.min(right,left+step*(i+1-j%2*.5));
   const color=(i+j)%2?'#a59f98':'#b7afa7';
   const f=z+.071;
   d.quad([a,y,f],[b,y,f],[b,y+h,f],[a,y+h,f],color,'stone',j?.76:.48,1);
   d.quad([a,y,f+.002],[a+.009,y,f+.002],[a+.009,y+h,f+.002],[a,y+h,f+.002],'#726a61');
  }
 }
 for(const x of [left,right]){
  const edge=x+(x===right?1:-1)*.029;
  d.quad([edge,bottom,back],[edge,bottom,z+.073],[edge,.225,z+.073],[edge,.225,back],'#b4ad9f','stone',.41,1);
 }
 d.quad([left,bottom,back],[right,bottom,back],[right,.24,back],[left,.24,back],'#aca595','stone',.38,1);
 // No duplicate front panel over the earlier interactive counter.
 if(upper)d.block((left+right)/2,.16,z+.045,right-left+.16,.13,.16,'#c0b8aa','stone');
}

function endWall(d,wing,side){
 const {left,right,z,back,eave,upper,legacy}=wing;
 const u=side<0?left:right;
 const post=(y,v,w,h,k,depth,color,id)=>{
  const p=(a,b,c)=>[u+side*c,a,b];
  const a=y-h/2,b=y+h/2,s=v-w/2,t=v+w/2;
  d.quad(p(a,s,k),p(a,t,k),p(b,t,k),p(b,s,k),color,id,.62,1);
  if(depth)for(const q of [s,t])d.quad(p(a,q,k-depth),p(a,q,k),p(b,q,k),p(b,q,k-depth),color,id,.44,.78);
 };
 const delta=z-back,n=Math.ceil(delta/3.1),step=delta/n;
 // Leave a slight projection where the two wings share a party wall.
 const plane=upper?.012:0;
 post(eave/2,z-delta/2,delta,eave-.21,plane,0,white);
 for(const [h,w]of [[.31,.18],[1.1,.124],[eave-.47,.18],[eave-.21,.22]]){
  post(h,z-delta/2,delta+.12,w,.063+plane,.071,red,'cedar');
 }
 for(let j=0;j<=n;j++){
  const v=back+j*step;
  post(eave/2+.03,v,.193,eave-.19,.093+plane,.134,red,'cedar');
  if(j===n)break;
  const middle=v+step/2;
  post(eave-.89,middle,step-.17,.74,.022+plane,0,white,'louvers');
  post(eave-1.27,middle,step-.103,.14,.081+plane,.079,red);
  const h=legacy?1.02:upper?1.07:1.68,mid=1.21+h/2;
  const stained=legacy||(!upper&&j!==n-1);
  post(mid,middle,step-.21,h,.018+plane,0,'#e8e6db',stained?'lattice':'mirror');
  for(const sign of [-1,1]){
   post(mid+sign*h/2,middle,step-.179,.092,.081+plane,.073,timber,'cedar');
  }
  const cols=legacy?3:4;
  for(let i=1;i<cols;i++)post(mid,v+step*i/cols,.047,h,.064+plane,.05,timber,'cedar');
  if(!stained){
   post(mid+.16,middle,step-.171,.046,.068+plane,.04,timber,'cedar');
   post(mid-.186,middle-step*.125,.355,.46,.046+plane,0,'#e5d9cb',upper?'stampNotice':'form');
  }
 }
 if(legacy||upper)return;
 // A rain leader returns from the gutter onto the stone plinth.
 const pipe=(a,b)=>[u+side*(.182+.056*Math.cos(a)),b,z-.138+.056*Math.sin(a)];
 for(let i=0;i<8;i++){
  const a=Math.PI*i/4,b=a+Math.PI/4;
  d.quad(pipe(a,.17),pipe(b,.17),pipe(b,eave-.19),pipe(a,eave-.19),'#57483e');
 }
 for(const h of [.29,1.23,eave-.363])post(h,z-.138,.159,.05,.244,.214,'#806d56');
}

function walls(d,s){
 const {left,right,z,back,sill,bays,eave,legacy}=s;
 const x=(left+right)/2,w=right-left;
 plinth(d,s);
 endWall(d,s,-1);endWall(d,s,1);
 d.panel(x,eave/2,back,w,eave-.18,'paper',white);
 for(const y of [.36,1.19,eave-2.1,eave-.588,eave-.209]){
  d.panel(x,y,back-.076,w,.142,'cedar',red);
 }
 for(let i=0;i<=6;i++){
  const u=left+w*i/6;
  d.quad([u-.082,.2,back-.05],[u+.082,.2,back-.05],[u+.082,eave-.25,back-.05],[u-.082,eave-.25,back-.05],red,'cedar',.68,1);
  if(i<6)d.panel(u+w/12,eave-1.35,back-.032,w/6-.135,1.42,'louvers');
 }
 for(const u of [left+.11,right-.11]){
  d.block(u,eave/2+.022,z+.037,.262,eave-.21,.312,red,'cedar','post');
  d.block(u,.226,z+.04,.313,.082,.363,'#aba79f','stone');
 }
 const start=bays[0],end=bays.at(-1);
 for(const [l,r]of [[left,start],[end,right]]){
  d.block((l+r)/2,eave/2,z-.77,r-l,eave-.21,1.54,white);
 }
 d.panel(x,sill/2,z-.045,w,sill,'paper',white);
 if(!legacy){
  for(const [y,h]of [[.281,.146],[sill-.13,.092]])d.block(x,y,z+.003,w,h,.113,red,'cedar','rail');
  for(const u of bays)d.block(u,sill/2+.04,z+.028,.141,sill-.29,.139,red,'cedar','post');
 }else{
  // An inset lattice apron on the retained counter. The original mesh
  // remains the interaction target, with unaltered local bounds.
  for(let i=0;i<bays.length-1;i++){
   const a=bays[i],b=bays[i+1],u=(a+b)/2;
   for(const sign of [-1,1])d.panel(u+sign*(b-a)/4,.63,z+.305,(b-a)/2-.071,.712,'paperLattice');
   d.block(u,.625,z+.312,.055,.742,.048,timber,'cedar','post');
  }
  for(const y of [.231,.948])d.block(x,y,z+.31,w-.16,.10,.069,brown,'cedar','rail');
  for(const u of bays)d.block(u,.62,z+.308,.125,.74,.087,brown,'cedar','post');
 }
 // The lower service window is 1.4–3.1 m. Keep the original paper and
 // stamp datums and fill the former 59 mm gap under the paper with its mat.
 const depth=legacy?.653:.79,face=z+(legacy?.309:.492);
 d.block(x,sill-.082,face-depth/2,w-.28,.098,depth,brown,'cedar');
 const ends=[x-w/2+.1295,x+w/2-.1295],near=face+.003,far=near-depth-.006;
 d.panel(x,sill-.018,near,w-.259,.036,'cedar',cypress);
 for(const u of ends)d.quad([u,sill-.036,near],[u,sill-.036,far],[u,sill,far],[u,sill,near],cypress,'cedar');
 // One top. Keep grain continuous above the paper and register every
 // tray to its support. Darken the board as it passes under the shutters.
 const segments=Math.ceil(w/3.1);
 for(let i=0;i<segments;i++){
  const u=ends[0]+(w-.259)*i/segments,v=ends[0]+(w-.259)*(i+1)/segments;
  d.quad([u,sill,near],[v,sill,near],[v,sill,far],[u,sill,far],cypress,'cedar',1.13,.658);
 }
 d.panel(x,sill-.113,face+.004,w-.274,.016,'paper','#321e17');
 if(!legacy&&!s.upper){
  d.block(2.2,sill+.00575,12.03,.426,.0115,.32,'#37302d','cedar');
  stampDesk(d,s);
 }
 // Return soffit, floor and rear panel keep all lobes of the recess closed.
 const inside=z-1.62;
 d.quad([left,sill-.03,inside],[right,sill-.03,inside],[right,sill-.03,z],[left,sill-.03,z],'#654637','cedar');
 const rail=sill+1.166;
 d.quad([left,rail,z],[right,rail,z],[right,rail,inside],[left,rail,inside],'#a27b5f','cedar',.72,.4);
 d.panel(x,rail/2+.6,inside,w,rail,'cedar','#584437');
 d.panel(x,(rail+eave)/2,z-.085,w,eave-rail,'cedar',legacy?'#774126':'#c7391f');
 for(const y of [rail+.035,rail+.792,eave-.251])d.block(x,y,z-.002,w,.174,.193,red,'cedar','rail');
 if(eave-rail>1.25){
  const n=Math.ceil(w/2.25),step=(w-.35)/n;
  for(let i=0;i<n;i++)d.panel(left+.175+step*(i+.5),(rail+.85+eave-.245)/2,z-.041,step,eave-rail-1.07,'louvers');
 }
 for(const [i,u]of bays.entries()){
  const big=i===0||i===bays.length-1;
  d.block(u,(sill+rail)/2,z-.16,big?.147:.102,rail-sill,.285,brown,'cedar','post');
  if(u!==1.4&&u!==3.1)d.block(u,(eave+rail)/2-.061,z+.034,.151,eave-rail+.045,.225,red,'cedar','post');
 }
}

function counterBay(d,lit,s,i){
 const {bays,signs,z,sill}=s;
 const start=bays[i],w=bays[i+1]-start,x=start+w/2,rail=sill+1.166;
 const kind=signs[i],back=z-1.575;
 const stamp=kind==='books'||kind==='goshuin',office=kind==='prayers',west=s.legacy;
 // Card frames, red posts and wooden shutters pivot around the same bay.
 if(kind){
  const width=kind==='books'?1.35:Math.min(w-.20,kind==='catalogue'?2.72:kind==='lots'?1.61:2.35);
  const height=stamp||kind==='lots'?.491:.572;
  d.block(x,rail+.413,z-.013,width+.063,height+.082,.11,'#572c1a','cedar');
  lit.panel(x,rail+.413,z+.047,width,height,kind);
 }else{
  const finish=west?'lattice':'louvers';
  d.panel(x,rail+.41,z-.039,w-.09,.632,finish);
  d.block(x,rail+.408,z,.041,.66,.125,timber,'cedar','post');
 }
 const cols=Math.max(1,Math.round(w/.79));
 for(let j=0;j<cols;j++){
  const span=w/cols,u=start+(j+.5)*span;
  // Higher grille and clear bare workspace above the attendant.
  d.panel(u,rail-.156,z-.038,span-.011,.35,'lattice');
  if(j>0)d.block(u-span/2,rail-.169,z-.036,.033,.354,.078,brown,'cedar','post');
  const closed=!stamp&&(west?i===0||j===cols-1:!kind||j===0&&kind!=='lots'||i===3&&j===cols-1);
  if(closed){
   d.panel(u,sill+.465,z-.202,span,.904,west&&i===0?'paperLattice':'mirror');
   d.block(u+span/2,sill+.47,z-.194,.045,.952,.109,timber,'cedar','post');
   if(office||i===2)d.panel(u-.117,sill+.39,z-.185,.19,.26,office?'form':'ofuda');
  }else{
   const packets=west||i%4===1&&!stamp,tint=stamp||office?'#b49576':'#bfa17a';
   lit.panel(u,sill+.445,back,span-.004,.94,packets?'stack':'drawers',tint);
   const level=packets?.25:.435;
   d.block(u,sill+level,back+.145,span-.012,.064,.32,brown,'cedar','rail');
   if(j%2===0){
    d.block(u,sill+level+.121,back+.137,span*.725,.18,.174,'#f1e0be',packets?'drawers':'stack');
   }else if(office||stamp){
    d.block(u,sill+.62,back+.15,.283,.347,.093,timber,'cedar');
    lit.panel(u,sill+.62,back+.201,.237,.303,'form','#dbcbb1');
   }
  }
 }
 d.block(x,rail-.334,z-.032,w-.055,.054,.086,timber,'cedar','rail');
 d.block(x,rail-.04,z-.437,w*.77,.119,.18,'#604531','cedar','rail');
 lit.block(x,rail-.111,z-.437,w*.697,.038,.128,'#fff6dd');
 if(kind==='goshuin'){
  d.block(x+.154,sill+.43,z-.12,.353,.723,.121,'#51342a','cedar');
  lit.panel(x+.154,sill+.43,z-.053,.306,.65,'stampArrow');
  d.block(x+.604,sill+.258,z-.12,.414,.504,.115,'#51342a','cedar');
  lit.panel(x+.604,sill+.261,z-.053,.382,.461,'stampNotice');
 }
 if(!stamp&&w>1.7&&(office||kind==='lots'||kind==='paperCatalogue')){
  const u=start+w-.19;
  d.block(u,sill+.26,z-.087,.235,.52,.05,brown,'cedar');
  lit.panel(u,sill+.28,z-.058,.175,.414,office?'form':'ofuda');
 }
}

export function buildReceptionWing(host,m,s){
 const d=merchantDisplay([0,0],[0,1],s.rise,receptionBounds);
 const lit=merchantDisplay([0,0],[0,1],s.rise,receptionBounds);
 walls(d,s);
 for(let i=0;i<s.signs.length;i++)counterBay(d,lit,s,i);
 receptionEaves(d,s);
 const shell=new THREE.Mesh(d.finish(),m.stock);shell.castShadow=shell.receiveShadow=true;
 shell.name='Reception eaves, posts, gallery and recessed counters';
 const light=new THREE.Mesh(lit.finish(),m.indoor);light.receiveShadow=true;
 light.name='Reception interior and signs';
 host.add(shell,light);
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

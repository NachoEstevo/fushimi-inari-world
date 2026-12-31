import {vessel} from './kyoto-shop-wares.mjs';
import {fanStall} from './kyoto-east-places.mjs';

const bamboo='#dda357',rim='#f3c971',cream='#fff4cf',wood='#43241b',coal='#211b18';
const paper=['#c63223','#116558','#24395a'];
const cos=Math.cos,sin=Math.sin;

function blossom(f,x,y,v,r,color){
 const {pt,p}=f;
 for(let k=0;k<5;k++){
  const a=k*Math.PI*.4,dx=cos(a)*r,dy=sin(a)*r;
  p.tri(pt(x+dx-dy*.55,y+dy+dx*.55,v),pt(x+dx+dy*.55,y+dy-dx*.55,v),
   pt(x-dx*.24,y-dy*.24,v+.004),color,'room');
 }
}

// A bamboo pivot, pleats, gilded rim and a cherry spray. Alternate
// folded edges in depth so grazing views still show the paper folds.
function fan(f,x,y,v,r,index,angle=0){
 const {p,pt,face}=f,hue=paper[index],n=12;
 const point=(i,k,o=0)=>{
  const a=(i/n-.5)*2.06+angle;
  return pt(x+r*sin(a)*k,y+r*cos(a)*k,v+k*((i%2)*.029-.047)+o);
 };
 for(let i=0;i<n;i++){
  const a=point(i,.34),b=point(i+1,.34),c=point(i+1,.951),d=point(i,.951);
  p.quad(a,b,c,d,hue,'room',i%2?.82:.6,i%2?1.38:.99);
  p.quad(d,c,point(i+1,1),point(i,1),rim,'room');
 }
 for(let i=0;i<=n;i++){
  const h=i===0||i===n?1:.374;
  p.quad(point(i-.16,0,-.002),point(i+.16,.036),point(i+.102,h,.006),point(i-.102,h,.006),bamboo,'room');
 }
 for(let i=0;i<3;i++){
  const t=angle+(i-1)*.445+.155;
  blossom(f,x+r*sin(t)*.707,y+r*cos(t)*.707,v-.008,r*(i===1?.146:.084),i?cream:rim);
 }
 face(x,y,v,.043,.052,wood,'room');face(x,y,v+.006,.022,.022,rim,'lamp');
}

export function fanCounter(f,lot,y,full){
 const {w}=lot,{face,panel,shelf,jamb}=f;
 const floor=fanStall.point[1]-y,top=fanStall.counter[1]-y;
 const front=Math.hypot(fanStall.counter[0]-lot.x,fanStall.counter[2]-lot.z);
 // Keep a clear central aisle behind the counter for the seller's
 // hands. The two side cases and the lip protect the opening.
 shelf(0,floor,.633,w,1.141,'#78513a');
 panel(0,1.26,.186,1.983,2.36,'lattice');
 face(0,2.084,.211,1.354,.335,'#9e663c','room');
 panel(0,2.084,.218,1.311,.284,'atelier');
 face(0,.503,front-.037,w-.158,1.027,wood);
 for(let i=-1;i<=1;i++)panel(i*1.73,.523,front-.032,1.707,.765,'lattice');
 face(0,.518,front-.024,1.552,.478,'#885230','room');
 panel(0,.518,front-.016,1.406,.367,'舞扇堂');
 face(0,top-.048,front,w-.09,.096,'#a46634','room');
 shelf(0,top,front-.201,w-.091,.403,'#dfae72');
 face(0,top-.115,front-.026,w-.166,.033,rim,'room');
 for(const d of [-1,1]){
  const u=d*1.807;
  jamb(d*(w/2-.083),.483,front-.578,1.098,1.121,wood);
  face(u,.96,front-.211,1.676,.148,'#d8b47e','room');
  face(d*2.607,1.186,.576,.09,2.683,'#673e26');
  panel(u,1.723,.209,1.619,1.194,'shelf_fans');
  face(u,1.37,.44,1.655,.72,wood);
  panel(u,1.401,.451,1.588,.561,'lattice');
  shelf(u,1.71,.329,1.65,.381,bamboo);
  face(u,1.71,.51,1.65,.054,cream,'lamp');
  for(const k of [-1,1])jamb(u+k*.821,1.36,.325,.73,.267,wood);
  if(!full)continue;
  face(d*.989,1.67,.321,.081,1.446,wood);
  jamb(d*.949,1.67,.234,1.446,.183,'#73422b');
  for(const x of [-.774,.013,.782])face(u+x,1.382,.456,.036,.594,'#99613d','room');
  for(const x of [-.386,.414])face(u+x,1.402,.463,.061,.034,rim,'room');
  face(u,2.339,.387,1.663,.072,'#9f6032','room');
  shelf(u,2.327,.271,1.651,.286,wood);
  fan(f,d*2.173,1.055,front-.127,.407,d>0?2:0,-d*.13);
  fan(f,d*1.255,1.055,front-.174,.479,d>0?0:1,d*.125);
  fan(f,d*1.806,1.731,.415,.568,d>0?1:2);
  for(const x of [1.255,2.173]){
   const at=x*d;
   face(at,1.044,front-.084,.239,.077,coal);
   shelf(at,1.066,front-.148,.227,.129,coal);
   panel(at,1.04,front-.078,.186,.067,'sensu');
  }
 }
 if(!full)return;
 for(const i of [-1,0,1]){
  const u=i*.177+.674;
  shelf(u,top+.003,front-.226,.122,.365,'#9e6831');
  shelf(u,top+.012,front-.226,.101,.326,paper[i+1]);
  shelf(u,top+.014,front-.22,.103,.047,rim);
  for(const s of [-1,1])shelf(u+s*.047,top+.017,front-.226,.013,.339,bamboo);
 }
}

function parasol(f,u,y,v,r,kind){
 const {p,pt}=f,col=paper[kind],n=20;
 const tip=pt(u,y,v+.193);
 const point=(i,k,h)=>pt(u+sin(i*2*Math.PI/n)*k*r,y+cos(i*2*Math.PI/n)*k*r,v+h);
 for(let i=0;i<n;i++){
  const a=point(i,.885,.031),b=point(i+1,.885,.031);
  p.tri(a,b,tip,i%2?col:kind?'#214958':'#9a2919','room');
  p.quad(point(i,1,0),point(i+1,1,0),b,a,i%2?cream:rim,'room');
  if(i%2)p.tri(point(i-.041,1,.005),point(i+.041,1,.005),pt(u,y,v+.199),bamboo,'room');
 }
 f.face(u,y,v+.199,.098,.087,wood);
}

function parfait(f,u,y,v,i){
 const hue=i===1?'#b76532':'#759531';
 vessel(f,u,y,v,[[0,.064],[.019,.065,'#b9c6b8'],[.04,.028,'#c9ddd5'],[.118,.034,'#b7cdc0'],
  [.171,.06,'#6c321d'],[.197,.066,cream],[.238,.078,hue],[.276,.083,'#fff4d4'],[.29,.084,'#becbc1']],
  '#9ea944',7);
 for(const d of [-1,1]){
  vessel(f,u+d*.039,y+.287,v,[[.001,.029],[.035,.044,d>0?hue:cream],[.056,.038,d>0?hue:cream]],
   d>0?hue:cream,6);
 }
 f.shaft([u-.031,y+.323,v-.044],[u-.081,y+.413,v-.046],.012,'#e0af66',4);
 f.face(u+.037,y+.349,v-.037,.074,.099,'#ae7331','room');
}

function teaCase(f,u,y,v){
 const {face,shelf}=f;
 for(let i=-1;i<=1;i++)parfait(f,u+i*.288,y,v,i);
 const z=v+.126;
 shelf(u,y+.001,z,.227,.065,wood);
 f.panel(u,y+.036,z+.016,.254,.063,'matchaCase');
}

export function display(f,lot,u,w,y,v){
 const {name,kind,seed}=lot;
 const {face,shelf}=f;
 if(kind==='umbrella'){
  const size=Math.min(w*.256,.717);
  parasol(f,u-w*.208,1.81,.406,size,0);
  parasol(f,u+w*.252,1.463,.579,size*.779,2);
 }else if(['辻利','伊藤久右衛門','祇園辻利','京煎堂'].includes(name)){
  teaCase(f,u,y,v);
  shelf(u,y+.696,.343,w-.083,.25,'#945729');
  face(u,y+.666,.469,w-.057,.056,'#c39956','room');
  face(u,y+.635,.478,w-.39,.017,'#ffcf74','lamp');
  for(let j=-3;j<=3;j++){
   const x=u+j*.272;
   const tint=j%2?'#5f6e31':'#e0d59d';
   face(x,y+.853,.42,.221,.318,tint,'room');
   face(x,y+.964,.426,.219,.032,rim,'room');
   face(x,y+.842,.428,.043,.145,j%2?cream:wood,'room');
   shelf(x,y+1.013,.364,.221,.121,'#ae8e4d');
  }
  for(const s of [-1,1])for(let j=0;j<2;j++){
   const x=u+s*(.59+j*.203);
   if(Math.abs(u-x)>w*.456)continue;
   const hue=j?'#964133':'#355138';
   vessel(f,x,y,v-.048,[[0,.079],[.2,.079,hue],[.212,.082,rim],[.24,.083,hue]],rim,6);
   face(x,y+.117,v+.026,.036,.115,cream,'room');
  }
 }else if(kind==='fans'){
  fan(f,u-.386,y+.014,v,.392,1);
  fan(f,u+.386,y+.014,v,.392,seed%3);
 }else if(kind==='candy'){
  for(let j=0;j<4;j++){
   const x=u+(j-1.5)*.321;
   vessel(f,x,y,v,[[0,.092],[.18,.115,paper[j%3]],[.202,.086,cream],[.228,.095,rim]],bamboo,7);
   face(x,y+.108,v+.112,.116,.063,cream,'room');
  }
 }else{
  const n=Math.min(5,Math.floor(w/.38)),dx=Math.min(.509,(w-.13)/n);
  for(let i=0;i<n;i++){
   const x=u+(i-(n-1)*.5)*dx,d=.132+(i%2)*.052,b=dx*.795;
   const box=kind==='pickle'?['#855c32','#ae7946'][i%2]:[cream,'#cc9474','#8d9e69','#b9763c'][(i+seed)%4];
   face(x,y+d*.5,v+.093,b,d,box,'room');
   shelf(x,y+d,v-.017,b,.22,box);
   face(x,y+d*.5,v+.096,b*.169,d,paper[(i+seed)%3],'room');
   shelf(x,y+d+.004,v-.017,b*.169,.22,paper[(i+seed)%3]);
   if(i%2){
    const alt=paper[(i+seed)%3];
    face(x,y+d*1.465,v+.052,b*.863,d*.927,alt,'room');
    face(x,y+d*1.465,v+.057,b*.082,d*.927,cream,'room');
    shelf(x,y+d*1.928,v-.023,b*.863,.15,alt);
   }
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

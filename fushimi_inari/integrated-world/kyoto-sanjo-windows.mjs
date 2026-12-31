import {aspect} from './kyoto-sanjo-paint.mjs';
import {colors} from './kyoto-sanjo-signs.mjs';

const brass='#d5a257',paper='#f7e4bf',ink='#282325',warm='#ffde92';
const pulls=['#b74834','#344c6b','#4e806b','#886237','#dfad5b'];
const traders=new Set(['meal','candy','tea','sake','fans','ceramic']);
const clothing=new Set(['style','cloth','shoes']);

// Upper display glass, lower cases and swinging doors sit on different
// planes, with projecting bracket signs readable along both approaches.
function blade(f,o,u,trim){
 const {name,a,seed}=o,{face,jamb,pt,p}=f;
 const h=seed%2?3.658:4.227,d=1.396,w=d-.118,b=w/aspect(name);
 const c=seed%2?brass:paper;
 jamb(u,h,.686,b+.183,d,trim,'room');
 face(u,h,1.393,.178,b+.186,c,'room');
 face(u,h-b*.5-.065,1.407,.181,.027,warm,'lamp');
 for(const s of [-1,1]){
  p.panel(...pt(u+s*.062,h,.714),w,b,name,'#fff',a+s*Math.PI/2);
 }
}

function eave(f,o,u,w,trim){
 const {kind,seed}=o;
 const {face,shelf,pt,p}=f;
 const cream=kind==='candy'||kind==='tea',color=cream?'#b66c47':colors[kind];
 const height=seed%2?2.676:2.573;
 const span=w/2,d=1.054;
 if(cream){
  const n=Math.round(w/.486),b=w/n;
  for(let i=0;i<n;i++){
   const x=u+i*b-span;
   p.quad(pt(x,height,d),pt(x+b,height,d),
    pt(x+b,height+.362,.332),pt(x,height+.362,.332),i%2?color:paper,'room');
  }
 }else{
  p.quad(pt(u-span,height,d),pt(u+span,height,d),pt(u+span,height+.341,.275),
   pt(u-span,height+.341,.275),'#b3aa9b','slate');
 }
 face(u,height-.079,d,w,.158,cream?color:trim);
 face(u,height-.113,d+.009,w,.022,cream?paper:brass);
 shelf(u,height-.086,.698,w-.087,.687,trim,'paper');
 shelf(u,height-.104,.812,w-.368,.114,warm,'lamp');
}

export function galleryDetails(f,o,entry,mid,w,trim){
 const {kind,seed}=o;
 const {face,panel,shelf,jamb}=f;
 const side=Math.sign(entry),end=side*(o.w/2-.3);
 if(o.name!=='かに道楽'&&(seed%3!==1||traders.has(kind)))blade(f,o,end,trim);
 if(seed%3===1||traders.has(kind))eave(f,o,mid,w+.039,trim);
 if(seed%3===2||kind==='mart'){
  face(0,4.146,.336,o.w-.23,.094,seed%2?paper:colors[kind],'lamp');
  shelf(0,4.093,.214,o.w-.14,.349,ink,'paper');
 }
 if(!clothing.has(kind)||seed%2===1)return;
 const size=.981;
 const s=seed%6===2?'glass':'lattice';
 face(-end,1.153,.532,.272,2.456,trim);
 panel(-end,1.412,.546,.244,size,s);
 jamb(-end,1.427,.683,size,.277,colors[kind]);
 face(-end,1.052,.832,.12,.122,pulls[seed%5],'lamp');
}

// Recess the rear panels above a deep counter. A different proportion
// and rhythm for each trade avoids a whole wall of identical bowls.
export function caseInterior(f,o,mid,w,full){
 const {kind,seed}=o;
 const {face,panel,shelf,jamb}=f;
 const food=traders.has(kind),style=clothing.has(kind);
 const key='shelf_'+kind;
 let n=Math.max(1,Math.ceil(w/(food?2.46:2.866)));
 if(!full)n=Math.min(2,n);
 const width=w/n;
 for(let j=0;j<n;j++){
  const x=mid+(j+.5-n*.5)*width;
  const special=(j+seed)%3===1&&n>1&&kind!=='mart';
  const k=special?(food?'amber':style?'glass':'lattice'):key;
  const wide=food&&!special?Math.min(1.668,width-.153):width-.089;
  const high=food&&!special?wide*.709:1.837;
  const y=food&&!special?1.526:1.432;
  const tint=style?'#dce1e0':food?'#ddc7a7':'#f2e9cf';
  panel(x,y,.123,wide,high,k,tint);
  if(!full)continue;
  face(x-width*.5,1.438,.425,.066,2.122,ink);
  if(special&&food){
   panel(x,1.619,.224,Math.min(.672,width*.656),.817,key);
   face(x,1.157,.238,.648,.083,paper,'lamp');
   continue;
  }
  if(!food)continue;
  for(const dir of [-1,1])jamb(x+dir*wide*.5,1.522,.268,high+.229,.264,ink);
  shelf(x,y-high/2,.254,wide+.013,.299,brass);
  face(x,y+high*.5+.045,.266,wide+.022,.086,brass);
  face(x,y+high*.5-.044,.19,wide-.041,.036,warm,'lamp');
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

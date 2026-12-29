import {streetBeam} from './keihan-rail-parts.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';

// Sesshu-in at the turn of Honmachi. The measured 5 m and 2.9 m include
// the roof crowns. The two old shells stay closed behind the joinery.
const slate='#495157',lead='#687276',cedar='#533630',wood='#80503b',ink='#2c2322';
const lime='#e3daca',stone='#938a7d',gold='#a68a4f',steel='#55514b';

function hippedRoof(d,w,depth,h){
 const a=w/2+.286,b=depth+.438;
 const ring=[[-a,.642],[a,.642],[a,-b],[-a,-b]];
 const tip=[0,h-.421,-depth/2];
 const rib=(p,q,r)=>streetBeam(d.quad,d.triangle,p,q,r,lead,5);
 for(let j=0;j<4;j++){
  const [x,z]=ring[j],[u,v]=ring[(j+1)%4];
  const lift=t=>.216*(2*t-1)**4;
  const point=(t,k,raise=0)=>{
   const x0=x+(u-x)*t,z0=z+(v-z)*t;
   const l=Math.floor(6*t)/6;
   const rise=lift(l)+(lift(l+1/6)-lift(l))*(t-l)*6;
   const y=2.829+rise*(1-k)+k*(.733+k*1.017);
   return [x0*(1-k),y+raise,z0+(tip[2]-z0)*k];
  };
  for(const k of [0,.254])rib(point(0,k,.053),k?tip:point(0,.254,.053),.092);
  for(let i=0;i<6;i++){
   const s=i/6,t=(i+1)/6,p=point(s,0),q=point(t,0);
   const r=point(s,.254),end=point(t,.254);
   d.quad(point(s,0,-.199),point(t,0,-.199),point(t,0,-.088),point(s,0,-.088),cedar,'board',.53,1);
   d.quad(point(s,0,-.088),point(t,0,-.088),q,p,lead);
   d.quad(p,q,end,r,slate,'paper',.97,.82);
   d.triangle(r,end,tip,'#556268');
   d.quad(point(t,0,-.197),point(s,0,-.197),point(s,.271,-.393),point(t,.271,-.393),ink,'board');
  }
  if(j===2)continue;
  // Small ceramic rolls read across the lower pitch from the street.
  for(let i=1;i<28;i++){
   const s=(i-.117)/28,t=(i+.117)/28;
   const r=point(s,.254,.022),v=point(t,.254,.022);
   d.quad(point(s,0,.028),point(t,0,.028),v,r,lead);
   d.quad(r,v,point(t,.773,.139),point(s,.773,.139),lead);
  }
 }
 const tiers=[[h-.508,.196],[h-.349,.233],[h-.282,.088],[h-.146,.146],[h,.016]];
 const cap=(i,[y,r])=>[r*Math.cos(i*Math.PI/4),y,tip[2]-r*Math.sin(i*Math.PI/4)];
 for(let k=1;k<tiers.length;k++)for(let j=0;j<8;j++){
  const prev=tiers[k-1],top=tiers[k];
  d.quad(cap(j,prev),cap(j+1,prev),cap(j+1,top),cap(j,top),k<3?lead:gold);
 }
}

function incense(d,x){
 d.block(x,.017,.417,.395,.332,.372,stone,'paper');
 d.block(x,.621,.429,.31,.973,.291,'#a59c90','paper','post');
 d.block(x,1.105,.422,.347,.043,.371,stone);
 // Carved characters, top to bottom. The inscription is verified in the
 // 2020 account and the little altar to its north in both photo reports.
 for(const [t,b,id,f] of [[1.033,.727,'jizoTop',1/6],[.727,.268,'jizoBase',0]]){
  d.quad([x-.076,t,.58],[x-.076,b,.58],[x+.076,b,.58],[x+.076,t,.58],'#fff',id,1,1,'#fff',f,1-f);
 }
 // The tall square lantern and its weathered copper cover sit on the left.
 const a=x-1.846;
 d.block(a,.354,.388,.336,1.095,.296,'#9e9787','paper','post');
 d.block(a,.995,.411,.418,.369,.362,'#c1b59f','paper');
 d.panel(a,1.002,.6,.281,.295,'lantern','#ddd8bf');
 const rim=i=>[a+.299*Math.cos(i*Math.PI/5),1.187,.404+.236*Math.sin(i*Math.PI/5)];
 for(let j=0;j<10;j++)d.triangle(rim(j),rim(j+1),[a,1.345,.404],'#916c4b');
 // The photo shows a small red cabinet on legs beside the incense.
 for(const u of [.842,1.113])d.block(u,.063,.355,.034,.372,.051,steel,'paper','post');
 d.block(.976,.649,.377,.393,.992,.215,'#9e3b28','board');
 d.panel(.98,.644,.492,.31,.912,'paper','#bd4936');
 d.block(.852,.677,.502,.023,.188,.053,steel,'paper','post');
}

function littleAltar(d,x){
 d.block(x,.223,.374,.793,.91,.408,stone,'tile');
 d.block(x,1.096,.384,.754,.957,.416,cedar,'board');
 d.panel(x,1.141,.602,.62,.643,'lattice','#8f6249');
 for(const s of [-1,1])d.block(x+s*.331,1.127,.618,.056,.782,.059,wood,'board','post');
 d.block(x,1.58,.382,.981,.127,.701,ink,'board');
 for(const s of [-1,1]){
  const u=x+s*.498;
  d.quad([u,1.637,.729],[x,1.851,.729],[x,1.851,.064],[u,1.637,.064],slate,'slats');
  d.triangle([u,1.611,.729],[x,1.611,.729],[x,1.851,.729],lead);
 }
 streetBeam(d.quad,d.triangle,[x,1.846,.015],[x,1.846,.796],.076,lead,7,true);
 d.block(x,1.375,.688,.027,.43,.026,'#b7a072','paper','post');
 d.block(x,1.157,.686,.063,.139,.069,'#ba8a54');
 for(const u of [x-.42,x+.42]){
  d.block(u,.219,.458,.153,.53,.194,stone,'tile');
  for(let j=-2;j<=2;j++){
   const t=u+j*.043,y=.768-.044*Math.abs(j);
   d.triangle([u-.067,.46,.486],[u+.074,.46,.489],[t,y,.523],j%2?'#516342':'#b4a560');
   d.triangle([t-.038,y-.061,.515],[t+.039,y-.05,.518],[t,y,.531],j%2?'#dcb891':'#f9ead0');
  }
 }
}

function curtains(d,x){
 // Two tied-back panels with small folds converging above the altar.
 for(const sign of [-1,1]){
  const point=(i,v)=>{
   const f=i/6,t=2.357-.713*Math.sqrt(f);
   return [x+sign*(.018+.894*f),t+(2.466-t)*v,.224+.039*Math.cos(12*f+v*.49)];
  };
  for(let i=0;i<6;i++){
   const c=(i===2||i===3)?'#ede3cf':i%2?'#bf939f':'#cba4ae';
   d.quad(point(i,0),point(i+1,0),point(i+1,.918),point(i,.918),c,'linen',.62,1.06);
   d.quad(point(i,.918),point(i+1,.918),point(i+1,1),point(i,1),'#82516b');
  }
 }
}

function hall(d,w,h){
 hippedRoof(d,w,6.844,h);
 d.panel(.309,1.427,.103,3.104,2.59,'paper','#171316');
 d.panel(0,.512,.128,w-.126,1.188,'slats','#5d3e30');
 for(const s of [-1,1]){
  const u=.303+s*1.316;
  d.block(u,1.352,.165,.195,2.746,.273,cedar,'board','post');
  d.block(u,1.249,.283,.228,2.427,.136,wood,'slats');
  d.panel(.303+s*1.07,1.822,.148,.323,1.354,'lattice','#886048');
 }
 d.block(.295,1.128,.176,2.985,.104,.256,ink,'board');
 d.block(.295,2.548,.176,3.091,.237,.355,cedar,'board');
 d.panel(.284,1.286,.143,1.734,.194,'floral','#855f37');
 curtains(d,.287);
 streetBeam(d.quad,d.triangle,[.298,1.353,.313],[.27,2.581,.313],.033,'#cfbc92',5);
 d.block(.292,1.374,.318,.115,.309,.116,'#cfb88c');
 for(const y of [1.281,1.474])d.block(.293,y,.329,.119,.034,.13,'#ab7f50');
 for(const x of [2.015,2.187,2.359,2.531,2.703])d.block(x,1.427,.131,.069,.838,.122,ink,'board','post');
 d.block(2.358,1.872,.121,.82,.085,.174,wood,'board');
 littleAltar(d,-2.586);
 incense(d,.269);
}

// Three overlapping, closed crowns give the top of the screen depth in
// oblique views. Their shaded undersides also work above a lifted trunk.
export function hedgeTop(d,x,y,z,r,h){
 for(const k of [-1,0,1]){
  const u=x+k*r*.557,v=z+.079*Math.sin(x+k*5),rise=h*(k?.69+.113*Math.sin(x*k):1);
  const seed=x*17.11+k*1.17,tip=[u+.052*r,y+rise,v-.04*r];
  const leaf=k===-1?'#607347':k?'#59683d':'#506638';
  const ring=j=>{
   const a=(j%5)*Math.PI*.4+seed,c=Math.cos(a),s=Math.sin(a);
   const b=.504+.079*Math.sin(a*3+seed),t=.587+.085*Math.sin(a*4+seed);
   const at=(w,vary)=>[u+r*w*c,y+rise*vary,v+r*w*.83*s];
   return [at(b*.73,t-.42),at(b,t),at(b*.61,.88+.041*s)];
  };
  const bottom=[u,y-.097*rise,v];
  for(let j=0;j<5;j++){
   const [a,b,c]=ring(j),[e,f,g]=ring(j+1);
   d.triangle(bottom,a,e,'#334326');
   d.quad(e,a,b,f,leaf,'paper',.24,.768);
   d.quad(f,b,c,g,leaf,'paper',.672,1.13);
   d.triangle(g,c,tip,leaf);
   // Offset short sprays on the shoulder without adding leaf cards.
   d.triangle(c,g,[c[0]+(c[0]-u)*.53,c[1]+h*.074,c[2]+(c[2]-v)*.611],'#6b7b47');
   d.triangle(b,c,[b[0]+(b[0]-u)*.253,b[1]+h*.181,b[2]+(b[2]-v)*.194],leaf);
   if(h>1.32){
    const sway=.051*h*Math.sin(seed*3.811+j*23);
    d.triangle(e,f,[f[0]+(f[0]-u)*.177,f[1]-.23*h+sway,f[2]+(f[2]-v)*.218],'#425e34');
    d.triangle(c,tip,[c[0]+sway,c[1]+.118*h,c[2]-sway],'#71844a');
   }
  }
 }
}

function gate(d,w,h){
 const a=w/2+.257,y=h-.632;
 for(const z of [.393,-3.639]){
  d.quad([-a,y,z],[a,y,z],[a,h-.076,-1.618],[-a,h-.076,-1.618],slate,'slats');
  d.block(0,y-.031,z,2*a,.121,.161,lead,'board');
 }
 d.block(0,h-.073,-1.618,2*a+.146,.146,.216,lead,'board');
 d.quad([-a,h,-1.51],[a,h,-1.51],[a,h,-1.726],[-a,h,-1.726],lead);
 for(let j=-8;j<=8;j++){
  const x=j*.228;
  d.quad([x-.026,y+.044,.424],[x+.026,y+.044,.424],
   [x+.023,h-.041,-1.618],[x-.023,h-.041,-1.618],lead);
 }
 d.panel(0,1.067,.187,w-.212,2.284,'paper','#1f211b');
 for(const s of [-1,1]){
  const x=s*(a-.215);
  d.triangle([x,y-.089,.126],[x,y-.089,-3.366],[x,h-.075,-1.618],wood);
  d.block(s*(w*.5-.126),1.071,.188,.235,2.492,.28,cedar,'board','post');
  streetBeam(d.quad,d.triangle,[s*a,y+.071,.469],[s*a,h-.081,-1.618],.079,lead,6,true);
 }
 d.block(0,2.137,.196,w+.046,.208,.275,wood,'board');
 d.block(0,.468,.224,w-.204,1.198,.056,'#374124','wall');
 hedgeTop(d,.057,1.189,.221,1.097,.369);
 // The small gate was shut, with an arched planting silhouette and a
 // waist-high timber palisade in the 2020 view. No walk-through recess.
 for(let j=-8;j<=8;j++){
  const x=j*.165;
  d.block(x,.477,.329,.148,1.163,.098,j%3?'#9b704c':'#a97752','board','post');
  d.triangle([x-.074,1.0585,.378],[x+.074,1.0585,.378],[x,1.129,.378],'#966744');
 }
 d.block(0,.114,.398,w-.17,.124,.142,ink,'board','rail');
 d.block(-a+.133,.889,.121,.641,2.008,.139,wood,'slats');
 d.panel(-a+.133,1.39,.191,.636,.722,'linen',lime);
 d.block(-a+.133,1.841,.131,.671,.151,.253,slate,'board');
}

// The rail-side view shows paired staggered vents in three plaster courses.
// Run from the surveyed gate jamb to the west face of way/305286229.
export function jizoRailWall([x,,z],floor){
 const dx=-135.487-x,dz=152.96-z,w=Math.hypot(dx,dz);
 const d=merchantDisplay([x,z],[-dz/w,dx/w],floor);
 const ochre='#cfa77a',rim='#b68e68';
 d.block(w/2,.049,0,w+.06,.764,.221,'#807a71','paper');
 d.block(w/2,.932,0,w,.644,.158,ochre,'paper','post');
 d.block(w/2,1.564,0,w,.262,.158,ochre,'paper','post');
 for(const y of [.892,1.243])d.panel(w/2,y,.087,w,.019,'paper','#936e4d');
 d.block(w/2,1.741,0,w+.068,.098,.254,'#756f66','paper');
 d.quad([0,1.588,.082],[w,1.588,.082],[w,1.694,.082],[0,1.694,.082],ochre,'paper',.94,.61);
 d.quad([0,1.79,.127],[w,1.79,.127],[w,1.79,-.127],[0,1.79,-.127],lead);
 for(const upper of [false,true]){
  const y=upper?1.254:.431,top=y+.179;
  let last=0;
  for(let i=0;i<(upper?5:6);i++){
   const u=(i+(upper?1:.5))*w/6,left=u-.379,right=u+.379;
   d.block((left+last)/2,y+.0895,0,left-last,.179,.158,ochre,'paper','post');
   d.block(u,y+.0895,0,.057,.179,.158,rim,'paper','post');
   if(upper)d.quad([left,y,.079],[right,y,.079],[right,y,-.079],[left,y,-.079],rim);
   d.quad([left,top,-.079],[right,top,-.079],[right,top,.079],[left,top,.079],rim,'paper',.38,.69);
   for(const side of [-1,1]){
    const a=u+side*.204;
    for(const s of [-1,1]){
     const b=a+s*.177,m=(a+b)/2;
     d.quad([a,y+.046,.035],[b,y+.149,.035],[b,top,.035],[a,y+.085,.035],rim);
     d.quad([a,y,.043],[m,y+.057,.043],[m,y+.091,.043],[a,y+.037,.043],rim);
     d.quad([m,y+.057,.043],[b,y,.043],[b,y+.029,.043],[m,y+.091,.043],rim);
    }
   }
   last=right;
  }
  d.block((w+last)/2,y+.0895,0,w-last,.179,.158,ochre,'paper','post');
 }
 d.block(3.046,.737,-.855,4.61,1.764,.451,'#3b4329','paper','post');
 hedgeTop(d,2.168,1.602,-.644,1.402,.734);
 hedgeTop(d,3.749,1.599,-.856,1.087,1.126);
 hedgeTop(d,4.847,1.59,-.693,1.304,.859);
 return d.finish();
}

export function jizoFacade(d,w,h,eave,i,isGate){
 d.panel(0,eave*.497,.069,w+.012,eave+.021,'linen',lime);
 d.panel(0,.106,.084,w+.043,.827,'tile',stone);
 for(const x of [-w/2+.008,w/2-.008]){
  d.block(x,eave/2-.083,.071,.181,eave+.329,.231,cedar,'board','post');
  d.block(x,eave-.168,.199,.219,.136,.421,ink,'board');
 }
 for(const y of [.6,eave-.238])d.block(0,y,.106,w+.136,.112,.188,cedar,'board','rail');
 if(isGate&&i===1)gate(d,w,h);
 else if(!isGate&&i===3)hall(d,w,h);
 else if(!isGate){
  d.panel(0,1.457,.112,w-.147,1.872,'linen','#ddd2bd');
  d.block(.672,1.445,.116,.121,2.206,.158,wood,'board','post');
  d.block(0,2.482,.129,w-.187,.291,.177,cedar,'board');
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

import {boxedStock,lacquerTray} from './keihan-merchant-display.mjs';
import {mountainDisplay} from './mountain-stall-finishes.mjs';
import {counterCase,pottedPlant,returnJoinery,wainscot} from './mountain-stall-fittings.mjs';

const wood='#a36d47';
const packets=['#f1d28d','#deb780','#e8b693','#c34b2f','#88a85f'];

function giftShop(d,bay){
 // The lower opening is deliberately shallow. The shop floor is already
 // above the route. Its counter sits low enough for a pedestrian to see in.
 for(let i=0;i<4;i++){
  const x=bay*(i+.5);
  d.panel(x,1.26,-.767,bay,2.32,i>1?'bamboo':'boards',i>1?'#dfb77f':'#986d4e');
  d.panel(x,4.10,-.025,bay-.28,1.24,'glass');
  if(!i){
   d.panel(x,1.25,-.26,bay-.15,2.08,'boards','#96775c');
   d.block(x,2.01,-.012,1.16,.044,.089,wood);
   d.panel(x-.34,1.52,.022,.39,.91,'dango','#fff',.042);
   d.panel(x+.14,1.51,.017,.36,.92,'mochi','#fff',.033);
   d.block(x,.16,-.047,bay-.16,.084,.46,'#bb8954','timber');
   continue;
  }
  if(i===3){
   counterCase(d,x,.14,-.063,bay-.17,.69,'case');
   d.panel(x,1.79,-.32,bay-.2,.91,'lattice');
  }else{
   wainscot(d,x,.05,-.032,bay-.125,.52);
   d.block(x,.59,-.281,bay-.09,.08,.58,'#ba884e','timber');
   const count=i===1?4:6;
   boxedStock(d,x,.684,-.214,bay-.34,count,i===1?packets:packets.slice(2));
   for(let j=0;j<count;j++){
    const u=x+((j+.5)/count-.5)*(bay-.34);
    d.panel(u,.77,-.114,.144,.064,j%2?'stock':'paper','#fff2d0');
   }
   d.block(x,1.04,-.64,bay-.13,.06,.26,wood);
   d.panel(x,1.29,-.61,bay-.14,.43,'stock');
   d.noren(x,2.25,-.132,bay-.19,.44,4,'#8e382b','plain');
  }
 }
 d.block(2.09,1.867,-.152,.013,.523,.013,'#422818');
 d.block(2.09,1.5,-.147,.49,.576,.037,wood);
 d.panel(2.09,1.5,-.125,.45,.54,'menu');
 d.block(4.14,2.54,-.02,1.1,.31,.08,'#8d603e','boards');
 for(const i of [0,1,2])pottedPlant(d,.36+i*.38,.20,-.006,.124,[wood,'#655134','#987459'][i]);
}

function teaRoom(d,bay){
 const length=7*bay;
 // March 2021, uphill on the right. Keep the street posts in front of
 // the openings and place the tatami all the way back to the recess.
 for(let i=0;i<7;i++){
  const x=(i+.5)*bay,w=bay-.152;
  d.panel(x,1.2,-.771,bay,2.26,'bamboo','#e7b47d');
  d.panel(x,2.67,-.051,bay,.55,'timber','#a98b6d');
  if(i===0){
   d.panel(x,1.23,-.016,w,2.05,'boards','#d5bd92');
   d.panel(x+.37,1.22,.009,.67,1.94,'lattice');
   pottedPlant(d,x-.44,.12,.002,.14,'#87654b');
  }else if(i>4){
   counterCase(d,x,.12,-.079,w,.81,'stock');
   if(i===6){
    counterCase(d,x-.213,.998,-.116,w*.58,.97,'case');
    d.panel(x-.01,.58,-.031,.48,.25,'open');
    for(let j=0;j<3;j++){
     const u=x-.49+j*.48;
     d.block(u,2.602,-.001,.295,.37,.156,'#a5a39b');
     d.panel(u,2.59,.082,.208,.108,'paper','#545955');
    }
   }else{
    d.block(x+.3,1.646,-.68,.514,.82,.19,'#765338');
    d.panel(x+.30,1.64,-.58,.474,.756,'clock');
    d.panel(x-.33,1.83,-.756,.707,.633,'menu');
    lacquerTray(d,x,.981,-.197,.88,3,'#6d3021','#d8b375');
   }
  }else{
   const l=x-w/2,r=x+w/2;
   d.quad([l,.45,-.031],[r,.45,-.031],[r,.45,-.764],[l,.45,-.764],'#f2d299','tatami',1,.68);
   wainscot(d,x,.09,-.04,w,.36);
   d.block(x,.474,-.47,.71,.041,.418,i%2?'#465c78':'#824337','plain');
   d.block(x,.515,-.47,.67,.036,.405,i%2?'#5a7388':'#a3584c','plain');
   if(i<3)d.panel(x,1.29,-.753,w,1.52,'glass');
   if(i===3||i===4){
    d.panel(x,1.26,-.754,w,1.55,i===3?'glass':'lattice',i===3?'#e0ae7c':'#b79978');
    d.noren(x,2.211,-.585,w,.47,3,'#c23223','plain');
    d.panel(x+(i===3?-.662:.662),1.47,-.555,.25,.94,'mitama');
   }
  }
 }
 // The brown valance stops before the three service meters. The red
 // curtain at the inner room remains visible through the split panels.
 const n=18,w=length-bay-.22;
 for(let j=0;j<n;j++){
  const x=.09+(j+.5)*w/n;
  const id=j===2||j===16?'mitamaWide':j===9||j===10?'crest':'plain';
  d.panel(x,2.602,.055,w/n-.025,.528+.024*Math.cos(j),id,id==='plain'?'#804233':'#fff',Math.sin(j*.9)*.02);
 }
 d.block(w/2+.085,2.902,.043,w+.17,.064,.07,'#4d382c');
}

function mitamaEnd({at,nx,nz,ux,uz,depth,length,direction,floor,spec},sign){
 const s=sign===1?length:0;
 const [cx,,cz]=at(s,depth/2,0),gift=spec.kind==='gift',h=spec.height;
 const d=mountainDisplay([cx,cz],[sign*ux,sign*uz],floor);
 const side=-sign*direction,near=t=>side*(t-depth/2);
 returnJoinery(d,depth,h,gift);
 // The rake follows the same slope as the existing roof. A dark rebated
 // fascia and a thin upper lip break up the silhouette from the junction.
 const rise=depth*.165+.12;
 d.triangle([-depth/2,h-.05,.086],[depth/2,h-.05,.086],[0,h+rise,.086],gift?'#d7c6ad':'#694a38');
 for(const side of [-1,1]){
  const x=(depth/2+.23)*side;
  for(const [y,tint] of [[-.153,'#97613c'],[0,'#51504a']]){
   d.quad([x,h+y,.292],[0,h+rise+y,.292],[0,h+rise+y+.153,.292],[x,h+y+.153,.292],tint);
   d.quad([x,h+y,.292],[0,h+rise+y,.292],[0,h+rise+y,-.035],[x,h+y,-.035],tint);
  }
 }
 d.block(0,h+rise/2,.143,.15,rise,.138,'#6b4830','timber','post');
 d.block(0,h-.104,.252,depth+.27,.132,.109,wood,'timber');
 const x=near(gift?1.36:1.85),y=1.58;
 if(!gift||sign===1){
  d.block(x,y,.178,1.58,1.29,.112,'#6b4c39');
  d.panel(x,y,.242,1.47,1.18,'glass');
  d.block(x,y-.681,.246,1.67,.085,.31,wood,'timber');
  for(let j=-3;j<=3;j++)d.block(x+j*.194,y,.281,.026,1.23,.036,'#bdb3a2','paper','post');
 }else{
  d.panel(x,1.45,.212,1.38,1.64,'lattice');
  d.block(x,2.36,.222,1.59,.089,.37,'#54443c','timber');
 }
 if(!gift&&sign===-1){
  d.block(near(.612),2.116,.333,.625,.042,.046,wood);
  for(const u of [.379,.856])d.block(near(u),2.122,.242,.029,.033,.209,wood);
  d.panel(near(.612),1.766,.385,.472,.691,'tea','#fff',.049);
  d.block(near(.653),.14,.281,.75,.082,.339,wood);
  pottedPlant(d,near(.62),.181,.306,.134,'#9f6644');
 }
 if(gift){
  d.block(0,3.04,.18,depth,.183,.16,wood,'timber');
  for(const u of [-1.96,1.96]){
   d.block(u,4.203,.154,2.04,1.42,.115,wood,'timber');
   d.panel(u,4.216,.227,1.92,1.264,'lattice');
  }
 }
 d.block(near(.264),h/2,.24,.071,h,.083,'#a29d89','timber','post');
 return d.finish();
}

export function mitamaTeaStalls(site){
 const gift=site.spec.kind==='gift';
 const [cx,,cz]=site.at(gift?0:site.length,0,0);
 const d=mountainDisplay([cx,cz],[-site.nx,-site.nz],site.floor);
 if(gift)giftShop(d,site.length/4);
 else teaRoom(d,site.length/7);
 return [d.finish(),mitamaEnd(site,1),mitamaEnd(site,-1)];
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

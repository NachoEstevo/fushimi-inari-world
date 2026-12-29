import {merchantDisplay} from './keihan-merchant-display.mjs';
import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {inariStreetParcel} from './inari-street-survey.mjs';
import {salmon,matsui,kamiya,kirin} from './inari-street-shops.mjs';
import {stationApartment} from './inari-apartment.mjs';
import {jizoFacade,jizoRailWall} from './inari-jizo.mjs';

const steel='#525956',white='#e4e0d9',cedar='#795343',wood='#4e362f';
const counter={salmon,matsui,kamiya,kirin};

// Cosmo Inari's street photo shows a pale round window in the gable.
// On the long side the plaster is continuous between small square vents.
// The roof line is estimated within the PLATEAU top of the L-shaped annex.
function secondAnnex(d,w,h,side,depth){
 const front=side===0,clay='#d99f8b',teak='#61453e';
 d.panel(0,h/2,.075,w-.012,h-.07,'wall',clay);
 d.panel(0,1.39,.083,w-.023,2.74,'tile','#856e64');
 d.block(0,2.78,.092,w,.076,.122,teak,'board');
 d.block(0,.214,.098,w,.585,.129,'#756a60','tile');
 d.block(0,h-.134,.192,w+.243,.158,.407,steel,'shutter');
 d.block(0,h-.25,.167,w+.182,.091,.334,wood,'board');
 for(const sign of [-1,1]){
  d.block(sign*(w/2-.17),h*.481,.133,.074,h*.961,.092,'#544539');
  for(const y of [.83,3.3,5.08])d.block(sign*(w/2-.17),y,.158,.114,.051,.123,steel);
 }
 if(!front){
  const n=side===5?5:3,step=w/n;
  for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*step;
   d.panel(x,1.611,.087,step-.041,2.119,j===0?'lattice':'slats','#886552');
   d.block(x,4.351,.114,1.118,.978,.096,'#8a6757','board');
   d.block(x,4.355,.168,.976,.842,.076,'#afb7b1');
   d.panel(x,4.349,.211,.904,.777,j%3===1?'shutter':'glass',j%3===1?steel:'#9ba4a5');
   d.block(x,3.866,.197,1.152,.074,.237,'#bcaea2');
   if(j%3!==1)d.block(x,4.349,.227,.035,.822,.025,'#514946');
  }
  return;
 }
 const peak=6.8,span=w*.5;
 // Both gables sit above the continuous shell. The southern extension
 // retains the short flat cap behind the principal two-pitch roof.
 for(const z of [.084,-depth+.017])d.triangle([-span,h-.064,z],[span,h-.064,z],[0,peak-.131,z],clay);
 for(const s of [-1,1]){
  const end=s*(span+.381);
  const point=(t,z,dy=0)=>[end*t,peak-t*(peak-h+.051)+dy,z];
  const strip=(t,k,z0,z1,off,tint,id)=>d.quad(point(t,z0,off),point(k,z0,off),point(k,z1,off),point(t,z1,off),tint,id);
  strip(0,1,.41,-depth-.362,-.029,'#414642','shutter');
  strip(0,1,.41,-depth-.362,-.152,'#614d42','board');
  for(const z of [.413,-depth-.364])d.quad(point(0,z,-.166),point(1,z,-.166),point(1,z),point(0,z),steel);
  d.quad(point(1,.412,-.164),point(1,-depth-.365,-.164),point(1,-depth-.365),point(1,.412),steel);
  for(let i=0;i<13;i++)strip(i/13,i/13+.012,.413,-depth-.356,-.012,'#59635f');
 }
 for(let i=0;i<32;i++){
  const p=(j,r,z)=>[Math.cos(j*Math.PI/16)*r,4.603+Math.sin(j*Math.PI/16)*r,z];
  d.quad(p(i,.652,.209),p(i,.718,.19),p(i+1,.718,.19),p(i+1,.652,.209),'#c4c5bf');
  d.quad(p(i,.652,.124),p(i,.652,.209),p(i+1,.652,.209),p(i+1,.652,.124),teak);
  d.triangle([0,4.603,.124],p(i,.652,.124),p(i+1,.652,.124),'#afc2c8');
 }
 for(const j of [-1,0,1])d.panel(j*.353,4.603,.143,.019,j?1.105:1.282,'paper','#7d8e8a');
 d.block(0,4.603,.151,1.316,.024,.028,'#8e9d99');
 // A shallow lean-to over the closed front and a dark lattice behind it.
 d.panel(-.379,1.54,.119,5.476,2.762,'lattice','#9c725d');
 d.block(-.335,2.835,.501,6.712,.117,1.031,teak,'board');
 d.panel(-.333,2.964,.571,6.772,.317,'shutter','#c9cebf',.566);
 d.block(-.333,2.797,1.119,6.78,.103,.098,'#a3a69f');
 for(const x of [-3.428,2.751])d.block(x,1.358,.911,.103,3.018,.129,wood,'board');
}

function cosmo(d,w,h){
 const side=w*.5;
 d.panel(0,(h+2.591)*.5,.074,w-.018,h-2.591,'tile','#f1f1e9');
 d.panel(0,1.373,-1.062,w,2.978,'glass','#6b5c58');
 d.block(0,2.857,-.408,w,.388,1.181,'#b49980','board');
 d.block(0,3.056,.186,1.935,.436,.083,white,'cosmo');
 d.block(0,.063,-.444,w,.129,1.329,'#8c8a7e','tile');
 for(const s of [-1,1]){
  d.block(s*(side-.219),1.338,-.437,.432,2.903,1.196,'#b1967e','wall');
  d.block(s*1.642,1.383,-.339,1.273,2.516,.211,'#aabbc3','tile');
  for(let j=-3;j<=3;j++)d.panel(s*1.642+j*.186,1.383,-.213,.021,2.489,'paper',steel);
  for(let j=0;j<12;j++)d.panel(s*1.642,.231+.209*j,-.212,1.261,.016,'paper',steel);
  d.block(s*.477,1.366,-.867,.922,2.37,.06,steel,'window');
 }
 ribbon(d,0,5.234,w-.815,1.835,5,true);
 ribbon(d,0,8.928,w-.755,2.172,4);
 d.block(0,8.061,.362,w-.199,.978,.756,'#c6c2b8','tile');
 d.block(0,8.537,.689,w-.166,.074,.211,steel);
 d.block(0,10.396,.312,w+.122,.208,.622,steel,'board');
}

// Three service drops return to the end bays, clear of signs and shutters.
function meterPanel(d,x,run,side){
 const box=x+side*.273,ivory='#c3bfb5';
 d.block(x,(run+1.826)/2,.167,.043,run-1.826,.053,steel,'paper','post');
 d.block(x,run,.153,.143,.113,.288,'#4e4842','paper','rail');
 for(const y of [2.67,4.44])d.block(x,y,.173,.098,.048,.085,ivory,'paper','rail');
 d.block(box,2.019,.164,.421,.613,.191,ivory,'board');
 d.panel(box,2.057,.269,.304,.195,'glass');
 d.panel(box-.039,1.824,.271,.184,.054,'paper','#eddfbb');
 d.block(box,2.321,.168,.472,.045,.258,steel,'board','rail');
 d.block(x+side*.062,2.12,.169,.143,.059,.071,steel,'paper','post');
 d.block(box,.774,.165,.057,1.981,.065,'#817e75','paper','post');
}

// Unlettered, closed returns seen across the parking bays. The shop
// floor is about a metre below the eastern end of the deeper property.
function parkingReturn(d,w,h,kind){
 const narrow=h<9;
 const wall=narrow?'#c8c4b9':'#ddd7c9';
 d.panel(0,h/2,.093,w-.034,h-.076,'wall',wall);
 d.panel(0,1.022,.113,w,1.407,'tile','#a2998c');
 d.block(0,h-.143,.154,w+.127,.173,.314,steel,'board');
 if(kind==='salmon'){
  // Half a metre separates this wall from the next shop. Only its high
  // strip above the neighbouring roof is visible from the parking aisle.
  d.panel(0,h-.781,.132,w-.251,.389,'shutter','#7d7f7a');
  for(const u of [-1.669,1.669])d.block(u,h-2.112,.122,.083,4.029,.132,steel,'board','post');
  return;
 }
 const levels=narrow?2:3,bays=w<9?1:3;
 for(let level=0;level<levels;level++){
  const y=h-1.569-level*(narrow?2.537:2.92);
  for(let j=0;j<bays;j++){
   const x=(j-(bays-1)/2)*w/bays-.279;
   const blind=(level+j)%2===1,span=blind?1.413:2.119;
   d.panel(x,y,.14,span+.108,1.017,'board','#514b45');
   d.panel(x,y,.173,span,.903,blind?'blinds':'window',blind?'#b7b6b0':'#bac8cb');
   d.panel(x,y,.196,.058,.911,'paper',steel);
   d.block(x,y-.542,.177,span+.211,.075,.251,steel,'paper','rail');
  }
 }
 serviceRun(d,w/2-.212,h-.201);
}

function apartmentSide(d,w,h,kind,i){
 const tint=kind==='cosmo'?'#c6c1b9':kind==='kirin'?'#aaa397':kind==='kamiya'?'#9b6258':'#cecabe';
 d.panel(0,h/2,.07,w-.025,h-.082,'linen',tint);
 d.panel(0,-.027,.087,w,.855,'tile','#a7a198');
 d.block(0,h-.147,.171,w+.067,.127,.342,steel,'board');
 const levels=h>8?3:1,step=h/levels,n=Math.max(1,Math.floor(w/3.91)),bay=w/n;
 for(let l=0;l<levels;l++){
  const y=(l+.52)*step;
  if(l)d.block(0,l*step,.097,w-.164,.107,.172,steel,'board','rail');
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*bay;
   if(kind==='salmon'&&l===0){
    d.panel(x,y-.192,.124,bay-.427,2.807,'linen','#e6ded1');
    if(j===n-1&&i===0)d.panel(x+.449,1.903,.132,.921,1.902,'salmonBowl');
   }else if(kind==='salmon'&&i===0&&l===1){
    d.block(x,y,.184,.975,2.004,.324,'#87847b','blinds');
   }else{
    d.block(x,y,.092,Math.min(2.61,bay*.648),Math.min(1.822,step*.48),.109,steel,'board','post');
    d.panel(x,y,.151,Math.min(2.497,bay*.62),Math.min(1.723,step*.46),j%2?'window':'blinds');
    d.panel(x,y,.157,.048,Math.min(1.723,step*.46),'paper',steel);
   }
  }
 }
 if(w>8.6)serviceRun(d,w*.5-.165,h-.329,kind!=='salmon'||i!==0);
 if(kind==='salmon'&&i===0)meterPanel(d,8.001,5.13,-1);
 if(kind==='salmon'&&i===2)meterPanel(d,-8.363,5.528,1);
 if(kind==='kirin'&&i===2)meterPanel(d,-7.556,5.70,1);
}

// The existing entrance shell continues to own all wall blockers and roof
// caps. Each recess has its own floor and a solid, inset back. The opening
// at pedestrian height is cut on the observed street side only.
export function inariStreetFacade(s,floor){
 const spec=inariStreetParcel(s.id,s.points);
 if(!spec?.edges.length||spec.measured&&Math.abs(spec.measured-s.height)>.03)return null;
 const {edges,kind}=spec,parts=[],litParts=[];
 const eaveHeight=kind==='annex'?s.height-.972:kind==='apartments'?s.height-2.975:kind==='jizo'?2.786:kind==='gate'?2.2:undefined;
 let merchantLight;
 const openEdge=counter[kind]||kind==='cosmo'?edges[0]:null;
 for(const i of edges){
  const a=s.points[i],b=s.points[(i+1)%s.points.length],dx=b[0]-a[0],dz=b[2]-a[2];
  const w=Math.hypot(dx,dz),mid=[(a[0]+b[0])/2,(a[2]+b[2])/2];
  if(w<2.17)continue;
  const normal=[dz/w,-dx/w];
  if(normal[0]*(mid[0]-s.center[0])+normal[1]*(mid[1]-s.center[1])<0){
   normal[0]*=-1;normal[1]*=-1;
  }
  const display=merchantDisplay(mid,normal,floor);
  if(i===openEdge){
   const lit=merchantDisplay(mid,normal,floor);
   if(kind==='salmon'||kind==='kamiya'){
    merchantLight=[mid[0]+normal[0]*.994,floor+2.227,mid[1]+normal[1]*.994];
   }
   display.block(0,-.282,-.433,w-.01,.631,.998,'#817970','tile');
   (counter[kind]??cosmo)(display,w,s.height,lit);
   const lights=lit.finish();if(lights)litParts.push(lights);
  }
  else if(kind==='annex')secondAnnex(display,w,eaveHeight,i,s.points[5][0]-s.points[0][0]);
  else if(kind==='jizo'||kind==='gate')jizoFacade(display,w,s.height,eaveHeight,i,kind==='gate');
  else if(kind==='apartments'&&(i===6||i===7))stationApartment(display,w,s.height,eaveHeight,i);
  else if(kind==='matsui'&&i>=8||s.id==='way/305215309'&&i===3||kind==='salmon'&&i===1||
   kind==='cosmo'&&i===3||kind==='apartments'&&i===0)parkingReturn(display,w,eaveHeight??s.height,kind);
  else apartmentSide(display,w,eaveHeight??s.height,kind,i);
  parts.push(display.finish());
 }
 if(kind==='gate')parts.push(jizoRailWall(s.points[1],floor));
 return {parts,litParts,openEdge,eaveHeight,evidence:{id:s.id,edges,merchantLight,reference:'docs/omotesando-approach.md',
  inferred:'Hommachi elevations and retail displays estimated from photographs. Existing mapped footprint and pavement.'}};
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

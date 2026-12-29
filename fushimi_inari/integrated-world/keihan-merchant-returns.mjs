import {merchantDisplay} from './keihan-merchant-display.mjs';
import {matchesStreetSurvey} from './keihan-street-survey.mjs';

// In the rental photographs the upper return behind the van reads as
// dark vertical boards. Only the exposed western end faces the yard.
export function terraceRear(a,b,floor,h){
 const w=Math.hypot(a[0]-b[0],a[2]-b[2]);
 const d=merchantDisplay([a[0],a[2]],[(b[2]-a[2])/w,(a[0]-b[0])/w],floor);
 const dark='#51403b';
 d.block(-2.808,h*.5,.11,5.618,h,.127,'#886b5b','board','post');
 d.panel(-2.808,.393,.181,5.62,.955,'tile','#80776d');
 for(let j=0;j<3;j++){
  const x=-.94-j*1.852;
  d.panel(x,h-1.68,.182,1.792,2.609,'slats','#9f806c');
  d.block(x-.896,h-1.69,.206,.067,2.69,.076,dark,'board','post');
 }
 d.block(-2.799,h-.169,.174,5.758,.341,.329,dark,'board');
 d.block(-2.789,h-3.129,.223,5.716,.148,.361,dark,'board');
 d.block(-.131,h*.5,.241,.092,h,.096,'#79776e','paper','post');
 for(const y of [.811,2.646,5.24])d.panel(-.131,y,.301,.155,.089,'paper',dark);
 return d.finish();
}

// Narrow slots on either side of the cyan awning, outside the walkable
// pavement. The meter and conduit are visible at the front in DSC09758.
// The depth of the service screens behind them is inferred.
export function inariSides(records){
 const a=records.find(s=>s.id==='way/305213540');
 if(!a||!matchesStreetSurvey(a.points,[-285.705,-116.351,-285.833,-126.426,4]))return null;
 const [[x,,z],[u,,v]]=a.points,w=Math.hypot(x-u,z-v);
 const d=merchantDisplay([(x+u)*.5,(z+v)*.5],[(v-z)/w,(x-u)/w],a.floor);
 for(const [side,way,corners]of [
   [-1,305213549,[-293.705,-120.325,-287.685,-123.654,4]],
   [1,305213534,[-285.176,-115.795,-274.64,-123.943,4]]
 ]){
  const other=records.find(s=>s.id==='way/'+way);
  if(!other||!matchesStreetSurvey(other.points,corners))continue;
  const t=side*(w*.5+.326),y=side>0?-.318:-.602;
  d.block(t,-.089,y*.5,.723,.269,.087-y,'#939082','tile');
  d.panel(t,2.883,y,.728,5.898,'slats','#58483a');
  d.block(t,2.45,y+.07,.707,.125,.273,'#514842','board');
  d.block(t-.209,2.824,y+.09,.083,5.625,.092,'#91857a','paper','post');
  if(side<0)continue;
  d.block(t+.202,1.968,y+.092,.037,3.871,.046,'#797778','paper','post');
  d.block(t+.057,1.725,y+.108,.295,.491,.227,'#9d9993');
  d.panel(t+.055,1.787,y+.226,.196,.158,'reed','#53707b');
  d.panel(t+.055,1.602,y+.228,.131,.046,'paper','#d9d6c9');
  for(const b of [.435,1.28,2.166])d.block(t-.209,b,y+.089,.124,.051,.134,'#454044','paper','rail');
 }
 return d.finish();
}

// The chamfer is the thing a pedestrian sees head-on at the Hommachi turn.
// Wrap its existing plaster, matching the shutters and eaves of the returns.
function nezameya(d,w){
 d.panel(0,1.25,.072,w-.1,2.48,'lattice','#c99462');
 d.panel(0,4.387,.072,w-.08,2.92,'slats','#90603c');
 for(const side of [-1,1]){
  d.block(side*(w*.5-.065),1.25,.096,.12,2.39,.105,'#7a4835','board','post');
  d.panel(side*w*.238,4.255,.108,w*.425,1.321,'lattice','#b48858');
  for(let i=0;i<5;i++)d.block(side*(.18+i*.322),4.27,.134,.045,1.41,.097,'#775439','board','post');
  for(const y of [3.55,5.015])d.block(side*w*.24,y,.147,w*.46,.082,.198,'#453731','board','rail');
  d.block(side*(w*.5-.22),2.00,.102,.335,.78,.076,'#392922','board');
  d.panel(side*(w*.5-.22),2,.145,.275,.721,side===1?'rice':'nezameSide');
 }
 d.block(0,2.637,.245,w+.35,.148,.48,'#304a3a','board','rail');
 d.block(0,2.793,.237,w+.39,.118,.59,'#40554e','board','rail');
 d.block(0,3.19,.184,2.09,.617,.188,'#694021','board');
 d.panel(0,3.19,.286,2.02,.555,'nezameya');
 d.noren(0,2.504,.178,w*.65,.495,4,'#f2e4c7');
 d.panel(0,1.18,.085,2.25,2.06,'glass');
 for(const s of [-1,0,1])d.block(s*1.127,1.241,.114,.064,2.272,.084,'#653a2a','board','post');
 d.block(0,.187,.101,w-.11,.305,.081,'#603e2b','wall');
 for(const x of [-.145,.145])d.block(x,1,.151,.033,.341,.047,'#c49756');
}

function oicyCourt(d,w,edge){
 const rear=edge===3,bays=rear?3:4,bw=(w-.24)/bays;
 d.panel(0,2.946,.066,w-.06,5.87,'wall',rear?'#e4cfab':'#a56543');
 if(edge===5){
  d.panel(0,1.48,.073,w-.19,2.13,'lattice','#ba8d68');
  d.block(0,2.808,.238,w+.095,.167,.506,'#4b3229','board','rail');
  d.panel(0,4.324,.073,w-.21,1.936,'slats','#dda578');
  d.panel(0,3.726,.085,w-.361,.66,'oicy');
  d.block(0,.21,.092,w-.04,.412,.117,'#514238','tile');
  return;
 }
 for(let i=0;i<bays;i++){
  const x=(i-(bays-1)/2)*bw;
  d.panel(x,1.438,.074,bw-.16,2.53,rear?'glass':i%2?'screen':'lattice');
  d.panel(x,4.456,.074,bw-.185,1.622,rear?'screen':'glass',rear?'#f7b96e':'#dccbac');
  d.block(x,1.44,.106,.041,2.416,.045,'#4d3529','board','post');
  d.block(x,4.466,.107,.062,1.616,.07,'#7a4c33','board','post');
  for(const s of [-1,1])d.block(x+s*bw/2,2.839,.116,.132,5.55,.106,'#73412e','board','post');
 }
 for(const y of [.19,2.658,3.555,5.58])d.block(0,y,.102,w-.095,.136,.176,'#472e26','board','rail');
 d.block(0,2.776,.244,w+.05,.13,.468,'#413837','board','rail');
 if(rear){
  d.block(0,3.179,.212,2.58,.68,.19,'#bd8456','board');
  d.panel(0,3.18,.311,2.5,.61,'oicy');
  d.panel(-2.145,1.64,.134,.52,1.32,'giftSide');
  d.noren(.022,2.55,.163,2.02,.411,4,'#982f22');
  for(const x of [-1.33,1.33])d.lantern(x,2.111,.203,'#f3ab62',.113,2.7);
  // The walkthrough shows freestanding printed food boards. Keep our
  // interpretation against the return where it cannot obstruct the lane.
  const x=2.18;
  for(const sign of [-1,1])d.block(x+sign*.427,.87,.156,.062,1.61,.104,'#2d251e','board','post');
  d.block(x,1.033,.139,.826,1.125,.078,'#342620');
  d.panel(x,1.374,.193,.761,.306,'meal');
  d.panel(x,1.022,.207,.761,.348,'udon');
  d.panel(x,.71,.218,.761,.246,'sushi');
 }else if(edge===4){
  d.panel(w*.25,1.557,.146,bw-.221,1.78,'bottles');
  d.block(w*.25,.542,.161,bw-.146,.174,.203,'#453027','board');
  d.noren(w*.25,2.568,.219,bw-.064,.475,3,'#4f5d3e');
 }
}

export function streetReturn(s,i,mid,n,w){
 // The first north-facing wall is visible almost head-on in the southbound
 // canal turn. Keep the street owner's cap and retain its existing openings.
 if(s.height===6&&(s.id==='way/831207326'&&i<3&&matchesStreetSurvey(s.points,[-244.955,-175.117,-237.101,-168.326,4])||
   s.id==='way/831207327'&&i===0&&matchesStreetSurvey(s.points,[-245.667,-165.053,-237.311,-159.666,4]))){
  if(s.frontages.some(f=>f.edge===i))return null;
  const d=merchantDisplay(mid,n,s.floor);
  d.panel(0,2.946,.07,w+.019,5.866,'linen',i===1?'#d5c4af':'#bda78d');
  d.panel(0,-.085,.078,w+.019,.82,'tile','#736c63');
  d.block(0,3.006,.119,w,.099,.181,'#695a4a','board','rail');
  for(const x of [-.23*w,.23*w])for(const y of [1.52,4.43]){
   d.panel(x,y,.099,w*.267,1.397,y<2?'blinds':'window');
   d.panel(x,y,.117,.066,1.404,'paper','#545551');
  }
  d.block(.184-w*.5,2.713,.128,.078,6.42,.117,'#555659','paper','post');
  return d.finish();
 }
 if(s.id==='way/305213542'&&i===3&&s.height===6.6&&Math.hypot(mid[0]+296.552,mid[1]+107.056)<.026){
  const d=merchantDisplay(mid,n,s.floor);
  for(const sign of [-1,1])d.panel(sign*w/4,3.26,.071,w/2,6.52,'slats','#907962');
  d.block(0,6.451,.106,w,.104,.203,'#5f5048','board','rail');
  d.block(w/2-.204,3.207,.114,.083,6.415,.096,'#927058','board','post');
  for(const y of [.732,2.685,4.638])d.block(w/2-.199,y,.145,.132,.074,.108,'#674f3d');
  return d.finish();
 }
 if(s.id!=='way/305214374'&&s.id!=='way/1494164552')return null;
 if(s.id==='way/1494164552')n=n.map(v=>-v);
 const d=merchantDisplay(mid,n,s.floor);
 if(s.id==='way/305214374'&&i===3&&Math.hypot(mid[0]+162.68,mid[1]+79.31)<.09)nezameya(d,w);
 else if(s.id==='way/1494164552'&&i>=2&&i<=5&&s.points.length===8)oicyCourt(d,w,i);
 else return null;
 return d.finish();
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

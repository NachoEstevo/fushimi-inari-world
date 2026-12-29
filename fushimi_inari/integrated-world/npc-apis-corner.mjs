import {merchantDisplay} from './keihan-merchant-display.mjs';
import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {streetBeam} from './keihan-rail-parts.mjs';

const white='#f1eee3',red='#b32834',silver='#a5a7a4',steel='#534d48',glass='#b2c4c0',soot='#343230';

// The machine beside the kimono stands has twelve small compartments,
// a white casing and red torii motifs. No product names or prices inferred.
function redCase(d,x,y){
 d.block(x,y+.035,.39,1.149,.155,.873,'#999790','tile');
 d.block(x,y+.995,.406,1.05,1.812,.724,white);
 d.block(x,y+1.191,.79,.943,1.147,.051,red,'board');
 d.panel(x,y+1.184,.824,.915,1.122,'paper',white);
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const u=x+(i-1)*.304,v=y+.777+j*.273;
  d.panel(u,v,.844,.284,.252,'linen',j===0?'#96b2bd':i===1?'#ba8f86':'#8f4248');
  d.panel(u,v+.019,.853,.174,.151,(i+j)%2?'floral':'foxPack');
  d.panel(u+.06,v-.093,.857,.112,.036,'paper',white);
 }
 d.block(x,y+.432,.799,.81,.303,.157,'#b2b1a9','paper','post');
 d.panel(x,y+.429,.89,.69,.198,'paper',soot);
 d.block(x,y+.285,.822,.794,.049,.184,silver);
 d.block(x+.425,y+.596,.853,.093,.138,.084,steel,'board','post');
 d.panel(x+.425,y+.617,.901,.047,.024,'paper',white);
 for(const side of [-1,1]){
  const u=x+.528*side;
  const stripe=(a,b,l,h)=>d.quad([u,y+l,a],[u,y+l,b],[u,y+h,b],[u,y+h,a],red);
  for(const k of [.177,.584])stripe(k,k+.063,.408,1.553);
  stripe(.117,.711,1.26,1.314);stripe(.088,.743,1.525,1.611);
  stripe(.184,.639,.346,.411);
 }
}

function kimono(d,x,y,z,tint,obi){
 d.block(x,y+.041,z,.421,.072,.412,steel,'board');
 d.block(x,y+.836,z,.031,1.616,.03,soot,'paper','post');
 const point=(u,v,t)=>[x+u,y+v,z+t];
 const garment=(a,b,c,e,paint=tint)=>d.quad(point(...a),point(...b),point(...c),point(...e),paint,'floral',.76,1);
 // Flared overlap at the hem, shallow folds under the sash and hanging sleeves.
 for(const s of [-1,1]){
  garment([0,.19,.164],[s*.257,.21,.098],[s*.184,.926,.124],[0,.926,.186]);
  garment([s*.257,.21,.098],[s*.176,.219,-.158],[s*.148,.916,-.129],[s*.184,.926,.124]);
  garment([s*.176,.937,.09],[s*.362,.755,.116],[s*.414,1.424,.059],[s*.172,1.513,.051]);
  garment([s*.362,.755,.116],[s*.38,.749,-.038],[s*.421,1.429,-.07],[s*.414,1.424,.059]);
  d.quad(point(s*.091,1.605,.104),point(s*.141,1.571,.145),
   point(-s*.042,1.209,.21),point(-s*.09,1.198,.196),white);
 }
 garment([-.181,.917,.129],[.181,.917,.129],[.225,1.494,.097],[-.225,1.494,.097]);
 garment([-.174,.22,-.151],[.174,.22,-.151],[.204,1.483,-.098],[-.204,1.483,-.098]);
 d.block(x,y+1.042,z+.033,.414,.278,.353,obi,'board','post');
 d.panel(x,y+1.035,z+.221,.416,.034,'paper','#e3b565');
}

function pharmacy(d,w,y){
 const green='#078c78';
 d.block(0,y+.01,.521,w-.144,.159,1.181,'#a6a198','tile','rail');
 d.panel(0,1.379,.035,w-.284,2.612,'board','#796451');
 for(const u of [-.336,1.411]){
  d.panel(u,1.321,.054,1.746,2.322,'glass',glass);
  d.panel(u,1.149,.074,1.715,.254,'linen','#b6c7b5');
  d.panel(u,1.152,.082,1.703,.038,'paper',green);
  d.panel(u,1.612,.068,.284,.397,'paper',white);
 }
 for(const u of [-1.157,.538,2.284])d.block(u,1.252,.081,.062,2.422,.071,steel,'paper','post');
 d.block(.213,2.584,.447,4.676,.461,.935,silver);
 d.block(.213,2.584,.91,4.218,.438,.047,green,'paper','post');
 // Extend the unlettered edges across the lightbox while keeping the
 // full resolution of the hand-painted text in the central opening.
 for(const [a,b,l,r]of [[-1.89,-.929,0,.018],[-.929,1.355,.018,.982],[1.355,2.316,.982,1]]){
  d.quad([a,2.365,.943],[b,2.365,.943],[b,2.792,.943],[a,2.792,.943],'#ffffff','apis',.92,1,'#ffffff',l,r);
 }
 for(const u of [-1.806,1.977])d.block(u,1.192,.821,.075,2.38,.076,silver,'paper','post');
 // Return to the upper stair. The original street shell and route stay closed.
 d.panel(-1.857,1.29,.076,1.293,2.428,'board',soot);
 for(let k=0;k<3;k++)d.block(-1.936,y+.166+.143*k,.692-.199*k,1.076,.142,.268,'#a58272','tile','rail');
 d.block(-2.571,1.418,.574,.317,2.932,1.158,'#deb69f','brick','post');
 d.block(-2.122,2.76,.562,1.154,.273,1.188,'#ddb69e','brick');
 d.block(-2.372,1.719,1.14,.263,1.557,.041,'#eed2c4','floral','post');
 d.panel(-2.372,1.778,1.169,.231,.117,'kimonoStair');
 redCase(d,.965,y+.091);
 kimono(d,1.995,y+.098,.665,'#ed7163','#dcbd68');
 kimono(d,-.124,y+.097,.61,'#627bcb','#e4c286');
 d.block(-.741,y+.572,.966,.478,1.001,.076,steel,'board');
 d.panel(-.741,y+.953,1.021,.425,.181,'kimonoStair');
 d.panel(-.741,y+.573,1.019,.389,.503,'kimono');
 d.block(-.739,y+.144,.977,.534,.053,.223,steel);
 // White blade above the vending machine, visible in both walking directions.
 const post=[2.537,0,1.062];
 streetBeam(d.quad,d.triangle,[post[0],y-.104,post[2]],[post[0],6.247,post[2]],.086,steel,6,true);
 d.block(2.543,1.248,1.097,.246,.429,.227,steel,'board');
 d.panel(2.543,1.304,1.22,.176,.146,'paper',white);
 for(const h of [3.312,4.746])d.block(2.539,h,1.062,.231,.064,.309,silver);
 d.block(2.539,4.049,1.439,.156,1.991,.612,white,'paper');
 for(const s of [-1,1]){
  const x=2.539+s*.082,l=1.439+s*.292,r=1.439-s*.292;
  d.quad([x,3.074,l],[x,3.074,r],[x,5.026,r],[x,5.026,l],'#ffffff','shrineBlade');
 }
}

// The gallery belongs to the south and west only. The long north wall
// receives smaller utility windows and the exposed service equipment.
function back(d,w,h,side){
 d.panel(0,.369,.021,w-.071,1.177,'tile','#988675');
 d.block(0,h-.108,.078,w+.05,.134,.193,steel,'board','rail');
 for(const y of [3.056,5.966])d.block(0,y,.068,w,.106,.147,'#997f72','paper','rail');
 const n=side?1:5;
 for(let j=0;j<n;j++){
  const x=(j-(n-1)/2)*(w-.451)/n;
  for(const level of [1,2]){
   const y=3*level+1.616,v=x+(level===1?.328:-.305);
   const span=(j+level)%3===1?1.867:1.112;
   d.block(v,y,.062,span+.145,1.19,.144,steel,'paper','post');
   d.panel(v,y,.147,span,1.054,(j+level)%2?'window':'blinds',glass);
   d.panel(v,y,.161,.058,1.063,'paper',steel);
   d.block(v,y-.619,.131,span+.244,.063,.268,silver,'board','rail');
  }
  if(side)continue;
  d.block(x,2.202,.034,1.608,.564,.126,steel,'paper','post');
  d.panel(x,2.201,.111,1.471,.449,'shutter','#8e8f86');
  if(j===0||j===3){
   d.block(x,1.306,.25,.881,.554,.449,'#acb0a5','paper','post');
   d.panel(x-.094,1.306,.486,.594,.457,'blinds');
   d.block(x,1.01,.252,.961,.069,.596,steel,'paper','rail');
  }
 }
 for(const x of side?[w*.449]:[-w*.476,-3.56,3.76,w*.476]){
  d.block(x,h/2,.078,.085,h-.19,.11,'#a4a299','paper','post');
  for(const y of [1.725,4.159,7.14])d.panel(x,y,.146,.106,.069,'paper',steel);
 }
}

export function apisCorner(points,floor,ground,solids){
 if(!matchesStreetSurvey(points,[-152.518,-3.584,-133.844,2.048,4]))return [];
 const parts=[];
 for(const i of [0,3,2]){
  const [x,,z]=points[i],[u,,v]=points[(i+1)%4],w=Math.hypot(u-x,v-z);
  const n=[(z-v)/w,(u-x)/w],cx=(x+u)/2,cz=(z+v)/2;
  const d=merchantDisplay([cx,cz],n,floor);
  if(i===0){
   const base=ground(cx,cz);
   pharmacy(d,w,base-floor);
   solids.push({type:'box',args:[cx+n[0]*.537,cz+n[1]*.537,w/2-.053,.586,
    Math.atan2(n[0],n[1]),base-.13,floor+2.374,'apis_counter']});
  }else back(d,w,9,i===2);
  parts.push(d.finish());
 }
 return parts;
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

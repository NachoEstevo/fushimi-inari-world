import {merchantDisplay} from './keihan-merchant-display.mjs';
import {npcRoofRise,tiledReturn} from './npc-parking-returns.mjs';

const steel='#aeb5b2',ink='#312f2d',paper='#f8efdc',iron='#665951',slate='#4b5159',cedar='#634535';

function windows(d,x,y,w,h,count,id='blinds',color=steel){
 const step=w/count;
 d.block(x,y,.105,w+.093,h+.085,.08,ink,'paper','rail');
 for(let j=0;j<count;j++){
  const u=x+step*(j-(count-1)/2);
  d.panel(u,y,.148,step-.038,h,id);
  d.block(u-step/2,y,.176,.046,h+.11,.105,color,'paper','post');
 }
 d.block(x+w/2,y,.176,.046,h+.11,.106,color,'paper','post');
 d.block(x,y-h/2-.059,.174,w+.178,.075,.204,color,'paper','rail');
}

// The building's own access photograph shows a pale recessed passage
// under the right half of the nameplate, paired notices and ribbed metal.
function nishi(d,w,h){
 const half=w/2;
 d.block(-w/4,1.255,.013,half+.12,2.398,.139,'#b1b4ba','linen');
 d.block(half-.127,1.245,-.48,.253,2.48,1.136,'#737e89','paper','post');
 for(const x of [.031,half-.22]){
  d.block(x,1.265,-.946,.136,2.415,1.961,'#8a898a','linen','post');
 }
 d.block(w/4,.103,-.914,half,.089,2.046,'#aaa7a1','tile','rail');
 d.block(w/4,2.415,-.901,half,.091,2.009,'#babdb2','linen','rail');
 d.panel(w/4,1.261,-1.876,half,2.32,'window','#828180');
 for(const i of [0,1,2]){
  d.block(.421+i*.78,1.231,-1.81,.048,2.22,.091,steel,'paper','post');
  d.block(.648+i*.88,2.344,-.636,.192,.07,.182,'#e8dfc4');
 }
 for(const x of [-2.463,-1.109]){
  d.block(x,1.383,.129,1.083,1.365,.057,'#dddddd');
  d.panel(x,1.339,.162,.937,1.018,'blinds','#dfdad5');
  d.panel(x,1.926,.162,.91,.151,'nishi');
 }
 const x0=-half+.143,x1=half-.14;
 d.quad([x0,2.447,.078],[x0,h-.18,.078],[x1,h-.18,.078],[x1,2.447,.078],'#b9bfc4','shutter');
 d.block(0,2.76,.138,w-.195,.708,.222,'#243448','paper','rail');
 d.panel(.083,2.773,.252,3.612,.586,'nishi');
 for(const y of [3.726,7.075])windows(d,-2.37,y,.547,.537,1,'glass');
 windows(d,1.145,4.539,3.431,1.505,4,'window');
 windows(d,.61,7.385,2.45,1.605,3,'blinds');
 d.block(1.927,7.779,.275,2.542,2.355,.429,'#d5d3c6','linen');
 d.panel(1.884,8.201,.493,1.783,.317,'nishi');
 d.block(-half+.219,4.497,.136,.111,8.958,.131,slate,'paper','post');
 d.block(0,h-.103,.135,w+.064,.155,.281,steel,'paper','rail');
}

// pzqrZKD0eR8 15:01, and the restaurant's white noren on doraimon.co.jp.
// Curve the balcony around the corner in short runs of translucent-looking
// glass block, using opaque panels and creased returns in one static surface.
function doraimon(d,w,h){
 const half=w/2;
 d.panel(0,1.311,-1.022,w,2.478,'wall','#8a6549');
 d.block(0,.102,-.486,w,.079,1.232,'#655243','tile','rail');
 d.block(0,2.41,-.47,w,.123,1.136,ink,'board','rail');
 for(const sign of [-1,1]){
  d.block(sign*(half-.173),1.27,-.46,.312,2.482,1.181,'#885f47','brick','post');
  d.panel(sign*1.238,1.31,-.896,1.692,1.943,'lattice');
  d.block(sign*2.077,1.229,-.399,.12,2.347,.992,cedar,'board','post');
  d.block(sign*1.704,1.25,-.81,.066,2.189,.108,cedar,'paper','post');
 }
 d.block(0,1.24,.058,.141,2.237,.105,cedar,'board','post');
 d.noren(0,2.341,.138,3.856,.858,4,paper,'linen');
 d.panel(-.482,1.901,.177,.786,.492,'doraimon');
 d.panel(.482,1.914,.179,.724,.486,'meal');
 // A framed menu stands in the threshold, inside the collision line.
 d.block(-2.282,.489,-.196,.426,.785,.098,ink,'board');
 d.panel(-2.283,.547,-.143,.386,.539,'kitchen');
 d.panel(-2.281,.838,-.142,.376,.119,'meal');
 d.block(0,2.481,.198,w,.127,.473,'#403534','board','rail');
 d.quad([-half,2.561,.573],[half,2.561,.573],[half,2.845,.073],[-half,2.845,.073],'#90989b','slats');
 d.block(0,2.917,.518,1.782,.565,.201,cedar,'board');
 d.panel(0,2.917,.624,1.721,.518,'doraimon');
 d.panel(0,(h+2.53)/2,.069,w-.06,h-2.56,'brick','#d0a28b');
 for(const y of [3.84,6.69]){
  windows(d,.945,y+.593,2.883,1.487,3,'glass',iron);
  const path=[[-.397,.135],[-.158,.483],[.243,.613],[1.722,.613],[2.482,.52],[half-.034,.269]];
  for(let i=0;i+1<path.length;i++){
   const point=(j,h)=>[path[j][0],y+h,path[j][1]];
   d.quad(point(i,-.45),point(i+1,-.45),point(i+1,.347),point(i,.347),'#a9afbb','tile');
   d.quad(point(i,.343),point(i+1,.343),point(i+1,.431),point(i,.431),slate);
   d.quad(point(i,-.588),point(i+1,-.588),point(i+1,-.448),point(i,-.448),iron);
   d.quad([path[i][0],y-.588,.071],[path[i+1][0],y-.588,.071],point(i+1,-.588),point(i,-.588),slate);
  }
 }
}

// Two consecutive shutters occupy one cadastral polygon, each with its own
// measured edge. The green valance can be identified in the clinic photograph.
function shutters(d,w,h,green){
 const tint=green?'#05a36c':'#433c36';
 d.panel(0,1.315,.081,w,2.514,'shutter',green?'#b4bac7':'#aaa6a4');
 for(const i of [-1,0,1])d.block(i*(w/2-.058),1.291,.108,.082,2.582,.108,steel,'paper','post');
 d.block(0,2.734,.204,w,.58,.43,tint,green?'linen':'board','rail');
 d.panel(0,(h+3)/2,.076,w,h-3.02,'linen',green?'#e1decb':'#c5aa94');
 windows(d,0,4.122,w-.539,1.59,3,'shutter',iron);
 for(let i=-9;i<=9;i++)d.block(i*(w-.574)/18,3.826,.361,.034,.983,.039,iron,'paper','post');
 for(const y of [3.35,4.31])d.block(0,y,.364,w-.473,.036,.044,iron,'paper','rail');
 d.block(0,h-.104,.142,w+.08,.105,.273,iron,'paper','rail');
}

// Additional street-facing surfaces retain existing shells on the opposite
// pavement, including the real gap in the row. Do not open those envelopes.
export function hommachiFront(d,s,f,w){
 const {height:h}=s;
 if(f.merchant?.kind==='nishi')nishi(d,w,h);
 else if(f.merchant?.kind==='doraimon')doraimon(d,w,h);
 else if(s.id==='way/795552032'&&f.edge===5)shutters(d,w,h,false);
 else if(s.id==='way/1543933819'&&f.edge===1){
  d.panel(0,1.235,.074,w-.112,2.403,'lattice','#5e4840');
  d.block(0,2.467,.198,w,.174,.521,slate,'paper','rail');
  windows(d,0,4.018,1.934,1.057,2,'shutter',iron);
  for(const x of [-1.384,1.385])d.block(x,1.275,.094,.081,2.439,.085,cedar,'board','post');
 }else if(s.id==='way/795552035'&&f.edge===1){
  d.panel(0,1.411,.075,w-.09,2.555,'wall','#423730');
  d.panel(0,4.329,.08,w-.042,2.943,'slats','#635957');
  for(const x of [-2.1,2.1]){
   d.panel(x,1.361,.089,2.029,2.241,'lattice');
   d.block(x,1.455,.162,.093,2.375,.139,iron,'paper','post');
  }
  d.block(0,2.623,.124,w,.121,.393,iron,'board','rail');
  d.quad([-w/2,2.681,.507],[w/2,2.681,.507],[w/2,2.93,.066],[-w/2,2.93,.066],'#868282','slats');
  d.block(.521,2.292,.243,1.238,.335,.127,'#915340','linen');
 }else if(s.id==='way/795552055'&&f.edge===0){
  const eave=h>8?h-npcRoofRise:h;
  tiledReturn(d,w,eave-.021);
  windows(d,-1.165,1.279,2.947,2.216,3,'glass',iron);
  windows(d,.142,h>8?4.638:4.174,4.407,1.393,3);
  d.block(-.074,3.217,.334,w-.148,1.082,.561,'#ddbba0','brick');
  d.block(-.074,3.771,.347,w-.165,.067,.611,steel,'paper','rail');
 }else if(s.id==='way/305214945'&&f.edge===0){
  d.panel(0,1.347,.077,w-.126,2.445,'shelf','#d39873');
  d.block(0,.454,.143,w-.056,.845,.224,cedar,'board','rail');
  d.panel(.357,.425,.263,2.936,.618,'berries');
  d.noren(0,2.46,.269,w-.177,.407,9,'#c65756','floral');
  d.panel(.824,2.248,.315,1.458,.354,'cake');
  d.block(0,2.688,.185,w,.236,.425,'#884439','linen','rail');
  for(const x of [-2.037,-.221,1.464]){
   d.block(x,1.22,.149,1.188,.554,.204,'#e6cc96','board');
   d.panel(x,1.268,.257,1.114,.387,x>0?'teaWrap':'berries');
  }
  if(h>4.24)windows(d,0,h-1.283,w-.63,.976,4,'window',iron);
 }else return false;
 return true;
}

export function hommachiReturn(s,i,mid,n,w){
 if(s.id!=='way/795552032'||i!==6||Math.hypot(mid[0]+161.722,mid[1]+18.078)>.082)return null;
 const d=merchantDisplay(mid,n,s.floor);
 shutters(d,w,s.height,true);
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

import {offeringBox,shimenawa,shrineGable} from './azumamaro-carpentry.mjs';
import {shrinePanels} from './azumamaro-finishes.mjs';

const orange='#ed692f',verm='#cc4527',wood='#5e3826',ink='#34261c';
const patina='#659080',green='#3d645c',stone='#beb8a9',ivory='#fff1d8',gold='#d7ac59';

function stoneLight(d,x){
 d.block(x,.112,.932,.271,.23,.273,stone,'ashlar');
 d.block(x,.538,.932,.156,.754,.151,stone);
 d.block(x,.933,.932,.289,.085,.289,stone);
 d.block(x,1.087,.932,.246,.267,.245,wood);
 d.panel(x,1.087,1.057,.195,.212,'paper',ivory);
 d.block(x,1.087,1.075,.014,.222,.018,ink);
 d.block(x,1.087,1.075,.199,.014,.018,ink);
 for(const s of [-1,1]){
  d.quad([x-.19,1.233,.93+.17*s],[x+.19,1.233,.93+.17*s],[x+.05,1.353,.93],[x-.05,1.353,.93],'#a19b8d');
  d.triangle([x+.19*s,1.233,.76],[x+.19*s,1.233,1.10],[x+.05*s,1.353,.93],stone);
 }
 d.block(x,1.223,.93,.374,.069,.364,stone);
 d.block(x,1.375,.93,.117,.108,.117,'#aaa592');
}

function kadaEave(d){
 for(const side of [-1,1]){
  const p=(u,v,h=0)=>[u,2.275-.42*v+.103*Math.abs(u)**5+h,.16+side*.963*v];
  for(let j=0;j<8;j++){
   const u=.224*(j-4),t=u+.224;
   d.quad(p(u,0),p(t,0),p(t,1),p(u,1),patina,'copper');
   d.quad(p(u,0,-.101),p(t,0,-.101),p(t,1,-.101),p(u,1,-.101),wood,'timber');
   d.quad(p(u,1,-.109),p(t,1,-.109),p(t,1),p(u,1),green);
   d.quad(p(u,1,-.133),p(t,1,-.133),p(t,1,-.108),p(u,1,-.108),verm);
  }
  const x=side*.896;
  d.quad(p(x,0),p(x,1),p(x,1,-.102),p(x,0,-.102),green);
  d.triangle(p(side*.518,0,-.05),p(side*.518,1,-.164),[side*.518,1.696,.16-side*.963],orange);
 }
 d.block(0,2.326,.16,1.51,.135,.167,green,'copper');
 d.block(0,2.379,.16,1.58,.057,.093,patina);
 for(let k=-7;k<=7;k++){
  d.block(k*.097,1.809,.965,.041,.075,.215,k%2?ivory:orange);
 }
}

// The smaller shrine on the left has a long lateral ridge. The right one
// has a frontal gable, open shutters and two stone lanterns.
export function sideShrine(node,isKada,floor){
 const [x,,z]=node.point,d=shrinePanels([x,z],[-1,0],floor);
 d.block(0,.181,0,1.209,.635,1.419,'#a69d8d','ashlar');
 d.block(0,.497,.014,1.248,.078,1.47,stone);
 d.block(0,.731,0,.924,.446,.943,ivory);
 d.block(0,1.376,-.092,.984,.778,.876,ink);
 d.panel(0,1.362,-.539,1.064,1.23,'timber',verm);
 d.block(0,1.161,.389,.46,.29,.104,wood,'timber');
 for(let i=0;i<3;i++)d.block((i-1)*.121,1.21,.453,.025,.335,.043,verm);
 for(const y of [.628,.947,1.756])d.block(0,y,.024,1.157,.081,1.158,orange);
 for(const s of [-1,1]){
  d.block(s*.457,1.208,.394,.087,1.25,.164,orange,'timber');
  d.block(s*.457,1.208,-.417,.087,1.25,.11,orange,'timber');
  d.block(s*.457,1.377,-.041,.081,.674,.739,ivory);
  d.block(s*.457,1.008,-.036,.103,.074,.888,orange);
  d.block(s*.457,1.737,-.036,.127,.104,.967,orange);
  d.block(s*.441,1.703,.687,.111,.114,.663,verm);
  d.block(s*.443,1.689,.985,.044,.049,.065,gold);
 }
 if(isKada){
  kadaEave(d);
  d.block(-.732,.856,.745,.065,1.762,.069,wood);
  d.block(-.732,1.456,.772,.352,.56,.052,wood);
  d.panel(-.732,1.456,.805,.314,.512,'kada');
  d.triangle([-.92,1.725,.802],[-.542,1.725,.802],[-.732,1.818,.802],'#956742');
  for(let j=0;j<5;j++)d.block(0,.563+j*.07,.707-j*.067,.649,.065,.209,orange);
  for(const s of [-1,1]){
   const x=s*.382;
   d.block(x,.808,.645,.062,.524,.056,verm);
   d.block(x,1.101,.496,.071,.077,.644,orange);
   d.block(x,1.134,.796,.079,.041,.071,gold);
  }
 }else{
  shrineGable(d,1.834,.969,-.803,2.018,.579,.575);
  d.block(0,1.815,.221,1.111,.232,1.175,ivory);
  for(const s of [-1,1]){
   d.block(s*.462,1.362,.522,.317,.738,.092,orange,'timber');
   d.block(s*.641,1.37,.539,.046,.787,.047,verm);
   d.block(s*.411,1.852,.69,.099,.257,.359,orange);
   stoneLight(d,s*.78);
  }
  d.block(-.946,.912,.397,.205,1.934,.205,stone);
  d.panel(-.946,1.396,.505,.145,.716,'marker');
 }
 shimenawa(d,1.125,1.702,.853,.508);
 d.block(0,1.193,.793,.027,.959,.042,'#ba251c');
 d.block(.019,1.193,.794,.012,.959,.043,ivory);
 d.block(0,1.635,.79,.092,.126,.089,'#805125');
 d.block(0,.732,.798,.065,.128,.069,'#b89158');
 d.block(0,.266,.868,.529,.54,.322,wood,'timber');
 offeringBox(d,.531,.448,.87,.519);
 return d.finish();
}

// A short private screen closes the service side of the pair. Its plinth
// follows the OSM dog-leg behind the gable, below the two distinct roofs.
export function shrineScreen(ring,floor){
 const d=shrinePanels([0,0],[0,1],floor);
 for(const [i,j]of [[2,3],[3,4],[4,5],[5,0],[0,1]]){
  const [x,,z]=ring[i],[x1,,z1]=ring[j],w=Math.hypot(x1-x,z1-z);
  const p=(u,h,k)=>[x+(u*(x1-x)+k*(z1-z))/w,h,z+(u*(z1-z)-k*(x1-x))/w];
  const panel=(u,v,b,t,k,tint,id)=>d.quad(p(u,b,k),p(v,b,k),p(v,t,k),p(u,t,k),tint,id,.51,.93);
  panel(0,w,-.23,.49,0,stone,'ashlar');panel(0,w,.49,1.73,0,'#8a5733','timber');
  for(let j=0;j<w-.04;j+=.15)panel(j,j+.03,.49,1.73,.019,'#6c4933');
  panel(0,w,.5,.59,.028,wood);panel(0,w,1.603,1.75,.036,wood);
  if(w>1.2){
   panel(.081,w-.081,.778,1.443,.031,'#714533','blind');
   for(let k=0;k<3;k++){
    const u=.065+(w-.124)*k/2;
    panel(u-.043,u+.043,.524,1.758,.071,'#544132','timber');
   }
  }
  d.quad(p(0,1.77,.14),p(w,1.77,.14),p(w,1.837,-.082),p(0,1.837,-.082),'#4f5c59','copper');
  panel(0,w,1.711,1.77,.14,green);
 }
 return d.finish();
}

// The separate honden of Azumamaro, behind its worship hall. Short
// cylindrical ridge ornaments and crossed chigi have a gilt end plate.
export function rearSanctuary(ring,floor){
 const [x,,z]=ring[0],[tx,,tz]=ring[3],w=Math.hypot(tx-x,tz-z);
 const d=shrinePanels([(x+tx)/2,(z+tz)/2],[(z-tz)/w,(tx-x)/w],floor);
 const depth=Math.hypot(x-ring[1][0],z-ring[1][2]);
 for(const s of [-1,1]){
  const l=w*s/2;
  d.quad([l,-.76,0],[l,-.76,-depth],[l,1.041,-depth],[l,1.041,0],stone,'ashlar');
  d.quad([l,1.041,0],[l,1.041,-depth],[l,3.171,-depth],[l,3.171,0],ivory);
  for(let j=0;j<=8;j++)d.block(l,2.05,-depth*j/8,.136,2.28,.113,verm,'timber','post');
  for(const h of [1.08,1.37,2.99])d.block(l,h,-depth/2,.162,.114,depth,verm);
  const v=s<0?0:-depth;
  d.panel(0,.012,v,w,2.03,'ashlar',stone);
  d.panel(0,2.083,v,w,2.131,'timber',orange);
 }
 shrineGable(d,w+1.28,.532,-depth-.642,3.332,1.43,1);
 for(const z of [.084,-depth-.348])for(const s of [-1,1]){
  const p=(u,t,k=0)=>[s*(u*.713+t),4.447+u*1.279,z+k];
  d.quad(p(0,-.084),p(0,.084),p(1,.084),p(1,-.084),green);
  d.quad(p(0,.084),p(0,.084,-.116),p(1,.084,-.116),p(1,.084),patina);
  d.quad(p(.91,-.084,.011),p(.91,.084,.011),p(1,.084,.011),p(1,-.084,.011),gold);
 }
 for(let j=0;j<4;j++){
  const z=-j*depth/3;
  for(let i=0;i<8;i++){
   const v=(x,t)=>[x,4.973+.109*Math.sin(t*Math.PI/4),z+.111*Math.cos(t*Math.PI/4)];
   d.quad(v(-.778,i),v(.778,i),v(.778,i+1),v(-.778,i+1),green);
   for(const s of [-.778,.778])d.triangle([s,4.973,z],v(s,i),v(s,i+1),gold);
  }
 }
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

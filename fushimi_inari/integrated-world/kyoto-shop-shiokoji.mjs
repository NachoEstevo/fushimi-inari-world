import {shopFrame,lantern} from './kyoto-shop-wares.mjs';
import {shioLandmarks} from './kyoto-shop-post.mjs';
import {streetside} from './kyoto-shop-shichijo.mjs';
import {cityBike,tree} from './kyoto-shop-verge.mjs';
import {paving} from './kyoto-shop-hachijo.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

const iron='#263236',slate='#534f4b',pearl='#eee9dd',cedar='#583825',bronze='#916846';
const gold='#ddb169',warm='#ffdd99',blue='#245b8b',tin='#a9adab';

const fronts={
 17:[
  [-1400.411,-2242.936,15.572,.0235,'cafe'],[-1414.57,-2242.604,12.604,.0235,'store'],
  [-1429.631,-2242.251,17.38,.0235,'noodle'],[-1422.918,-2218.661,13.013,-3.12785,'tea'],
  [-1434.25,-2218.506,9.433,-3.12785,'cafe']
 ],
 16:[
  [-1482.312,-2246.433,13.855,.00995,'grill'],[-1497.668,-2246.277,13.411,.00995,'store'],
  [-1519.19,-2241.746,11.149,.01529,'book'],[-1531.94,-2241.547,14.028,.01529,'tea'],
  [-1545.01,-2241.346,11.67,.01529,'bread'],[-1619.4,-2240.38,10.682,-.03147,'sake'],
  [-1633.395,-2240.13,13.468,-.01472,'noodle'],[-1654,-2240.4,25.805,-.02546,'hotel'],
  [-1671.475,-2240.795,6.168,-.01749,'grill'],[-1681.005,-2241.185,8.368,-.01767,'cafe'],
  [-1689.44,-2241.075,3.497,-.01381],[-1693.545,-2240.695,4.188,-.01624,'bread'],
  [-1697.8,-2241.025,3.338,-.02601],[-1707.005,-2241.35,14.53,-.02047,'store'],
  [-1524.905,-2214.56,10.667,-3.13233,'store'],[-1537.06,-2218.515,13.318,-3.13192,'cafe'],
  [-1547.105,-2217.69,5.108,-3.11865,'book'],[-1557.04,-2216.945,12.521,-3.11707,'noodle'],
  [-1570.275,-2217.6,3.487,3.13605,'sake'],[-1574.795,-2214.735,7.786,-2.32758,'grill'],
  [-1634.58,-2210.38,7.617,-3.13642,'wagashi'],[-1702.77,-2210.48,3.397,3.14159],
  [-1709.495,-2210.47,9.807,-3.13958,'cafe']
 ]
};
const trees={
 17:[[-1408.826,-2222.956,1.892],[-1428.284,-2222.898,1.831],[-1412.076,-2239.568,2.16],
  [-1431.728,-2239.033,1.932],[-1465.284,-2222.374,1.661]],
 16:[[-1481.34,-2222.29,1.846],[-1518.324,-2221.989,1.952],[-1551.71,-2221.586,1.701],
  [-1605.676,-2218.852,2.253],[-1631.392,-2218.683,2.095],[-1664.197,-2218.834,2.181],
  [-1688.124,-2218.648,2.062],[-1707.242,-2218.747,2.175],
  [-1525.481,-2238.827,1.885],[-1646.715,-2236.42,1.943],[-1674.268,-2236.42,2.072]]
};

// Blue and red striping wraps both corners of the branch facing the
// plaza. The opposite side of the street has its own smaller branch.
function convenience(p,ground,[x,z,w,a],logo=true){
 const {face,box,panel,shelf}=shopFrame(p,{x,z,a},ground(x,z)+.024);
 const n=Math.ceil(w/1.823),b=w/n;
 face(0,1.769,.17,w,4.496,iron);
 for(let j=0;j<n;j++){
  const u=(j+.5-n/2)*b,door=Math.abs(u)<b;
  panel(u,1.538,.194,b-.079,2.996,'glass',door?'#ffffff':'#d0cdb5');
  face(u,1.174,.217,b-.098,.069,pearl);
  if(door){
   face(u,1.364,.235,b-.081,.104,blue,'room');
   face(u,1.511,.231,b-.077,.049,pearl);
  }else{
   panel(u,1.766,.228,b-.09,.872,j%2?'bakes':'rows');
   if(j%3!==1)panel(u,.732,.22,b-.091,.766,j%3?'trays':'produce');
   face(u,.193,.237,b-.081,.226,pearl);
  }
 }
 box(0,3.511,.318,w,.989,.611,blue);
 face(0,3.442,.632,w,.472,pearl,'room');
 face(0,3.481,.645,w,.147,'#ba3434','room');
 if(logo){
  const span=3.68;
  box(0,3.555,.666,span+.144,1.364,.093,pearl);
  panel(0,3.555,.725,span,span/signAspect('lawson'),'lawson');
 }
 for(let j=0;j<3;j++)shelf((j-1)*w*.319,2.999,.554,w*.31,.103,warm,'lamp');
}

function plazaCorner(p,ground,solids){
 shioLandmarks(p,ground,solids);
 const east={x:-1397.53,z:-2203.395,a:1.58464,w:30.21};
 const {face,panel,shelf,box,pt}=shopFrame(p,east,ground(east.x,east.z)+.024);
 const [x,,z]=pt(5.835,0,0);
 convenience(p,ground,[x,z,18.499,east.a]);
 convenience(p,ground,[-1407.85,-2218.869,16.013,-3.12785],false);
 const w=11.615;
 face(-9.241,1.577,.15,w,4.814,slate);
 for(let j=-3;j<=3;j++){
  const u=j*1.632-9.241;
  panel(u,1.517,.189,1.522,2.926,j===0||j%3?'glass':'window');
  face(u,1.071,.213,1.503,.042,tin);
 }
 box(-9.241,3.357,.464,w,.509,.844,iron);
 for(const d of [-1,1])shelf(-9.241+d*2.385,3.09,.719,2.859,.115,warm,'lamp');
 for(const y of [4.531,7.938,11.366]){
  face(0,y,.166,east.w,.148,tin);
  face(0,y-.129,.176,east.w,.069,iron);
 }
 for(const d of [-1,1])face(d*14.894,8.591,.199,.399,9.191,tin);
 paving(p,ground,east,2.15);
}

// Hatoya's clipped corners, wood screens and stone lantern panel mark
// the hot spring hotel at Nishinotōin. https://kyoto-hatoya.jp/access/
function hatoya(p,ground,solids){
 const row={x:-1612.945,z:-2213.325,a:3.13864,w:23.567};
 const {face,panel,shelf,box,pt}=shopFrame(p,row,ground(row.x,row.z)+.079);
 face(0,2.582,.233,row.w,6.323,'#453c39');
 for(let j=-7;j<=7;j++){
  const u=j*1.552;
  panel(u,1.733,.253,1.437,3.392,Math.abs(j)<2?'wood':j%3?'lattice':'window');
  face(u-.741,1.904,.314,.113,3.839,cedar);
  if(Math.abs(j)>1)face(u,.298,.352,1.442,.618,slate);
  if(j%3===0)face(u-.724,4.594,.282,.139,1.939,bronze);
 }
 for(let j=-6;j<=6;j++){
  const u=j*1.834;
  face(u,13.8,.179,.244,16.062,cedar);
  face(u+.072,13.8,.188,.076,16.062,bronze);
 }
 for(const y of [5.724,11.073,16.438,21.803])face(0,y,.253,row.w,.192,slate);
 box(0,3.54,.843,row.w,.323,1.724,cedar);
 face(0,3.558,1.725,row.w,.083,gold,'room');
 for(let j=-4;j<=4;j++)shelf(j*2.603,3.343,1.273,2.1,.151,warm,'lamp');
 const b=5.934;
 box(0,4.541,.455,b+.246,1.296,.273,bronze);
 panel(0,4.541,.603,b,b/signAspect('hatoya'),'hatoya');
 for(const d of [-1,1]){
  const u=d*4.382;
  box(u,1.245,.658,.857,2.536,.704,cedar);
  for(let j=0;j<3;j++){
   const k=.548+j*.742;
   face(u,k,1.023,.687,.653,'#f2c580','lamp');
   panel(u,k,1.042,.533,.549,['leaf','round','wash'][j]);
  }
  const points=[[-.461,.293],[.461,.293],[.461,1.03],[-.461,1.03]];
  solids.push({p:points.map(([a,v])=>{const [x,,z]=pt(u+a,0,v);return [x,z];})});
 }
 for(const [x,z,w,a]of [[-1599.43,-2211.115,5.361,2.2256],[-1626.355,-2211.455,4.808,-2.25852]]){
  const side=shopFrame(p,{x,z,a},ground(x,z)+.06);
  side.face(0,2.484,.217,w,6.283,slate);
  for(let i=-1;i<=1;i++)side.panel(i*w/3,1.762,.258,w/3-.148,3.284,'lattice');
  side.box(0,3.507,.497,w,.263,1.011,cedar);
  side.face(0,3.544,1.012,w,.074,gold,'room');
 }
 paving(p,ground,row,2.506);
}

function office(p,ground){
 const row={x:-1664.99,z:-2210.395,w:51.498,a:-3.1352};
 const f=shopFrame(p,row,ground(row.x,row.z)+.049);
 const {shelf,face,panel,box}=f;
 face(0,3.615,.193,row.w,8.567,iron);
 for(let j=-14;j<=14;j++){
  const u=j*1.769;
  panel(u,2.082,.208,1.701,4.05,Math.abs(j)<4||j%4?'glass':'window');
  panel(u,6.133,.234,1.702,3.26,'glass','#95a4a9');
  face(u,1.187,.228,1.677,.064,tin);
  if(j%3===0)face(u-.873,4.123,.311,.231,8.227,tin);
 }
 box(0,4.327,1.083,row.w,.402,2.196,'#464749');
 face(0,4.408,2.198,row.w,.089,tin);
 for(let j=-6;j<=6;j++)shelf(j*3.951,4.097,1.619,3.329,.171,warm,'lamp');
 for(const d of [-1,1]){
  const key=d>0?'book':'cafe';
  panel(d*17.632,6.047,.321,6.852,6.852/signAspect(key),key);
 }
 paving(p,ground,row,4.83);
}

export function shioShops(p,k,ground,solids,block){
 for(const row of fronts[k]){
  streetside(p,ground,row);
  const [x,z,w,a,style]=row;
  if(style==='grill'||style==='sake')lantern(shopFrame(p,{x,z,a},ground(x,z)),w*.403,2.03,.455,true,6);
 }
 if(k===17)plazaCorner(p,ground,solids);
 else{
  hatoya(p,ground,solids);
  convenience(p,ground,[-1467.784,-2246.568,15.111,.00995]);
  office(p,ground);
  cityBike(p,ground,solids,-1523.88,-2215.735,.311,bronze);
  cityBike(p,ground,solids,-1521.567,-2215.59,-.26,iron);
 }
 return trees[k].map(row=>tree(p,ground,block,row));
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

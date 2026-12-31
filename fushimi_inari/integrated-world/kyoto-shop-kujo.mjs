import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';
import {streetside} from './kyoto-shop-shichijo.mjs';
import {cityBike} from './kyoto-shop-verge.mjs';

const iron='#707776',black='#212124';
const silver='#adaead',wood='#624535',dark='#252f35',cream='#f3e9d1',bronze='#947652';
const blue='#184677',gold='#e2aa4e',warm='#ffd791',red='#b73b32',teal='#256754';

// PLATEAU wall midpoints and orientations on Aburanokōji and Kujō-dōri.
// Wide eaves are above the pedestrian envelope on the narrow north walk.
const fronts={
 22:[
  [-1740.885,-1617.025,4.068,1.54455],[-1740.205,-1610.825,6.295,1.51936,'noodle'],
  [-1739.865,-1604.69,5.221,1.53149,'cafe']
 ],
 13:[
  [-1741.91,-1502.26,19.019,1.58438,'store'],[-1742.45,-1482.77,10.538,1.55954],
  [-1743.525,-1439.825,9.13,1.54594,'noodle'],[-1743.72,-1404.905,4.707,1.56251],
  [-1744.045,-1397.56,8.724,1.53122,'grill'],
  [-1761.955,-1380.83,14.508,-.01094,'book'],[-1796.3,-1379.47,3.804,-.06115,'tea'],
  [-1816.76,-1377.76,8.419,-.02107,'cafe'],[-1857.76,-1375.87,4.697,.00415,'wagashi'],
  [-1866.87,-1375.88,5.201,.03758,'sake'],[-1872.815,-1375.845,5.027,.00971],
  [-1899.405,-1375.32,6.907,.00284,'bread'],[-1908.235,-1374.8,9.847,.00602,'hotel'],
  [-1918.125,-1375,8.987,0,'tea'],[-1939.58,-1378.22,4.018,.01932],
  [-1950.69,-1374.14,18.1,.01866,'store'],[-1964.255,-1373.995,6.768,.01306,'sake'],
  [-1975.38,-1373.62,14.659,.01624,'grill'],
  [-1767.47,-1349.03,13.997,-3.13451],[-1777.38,-1348.685,5.119,3.11297,'grill'],
  [-1783.975,-1348.575,7.227,3.14023,'sake'],[-1812.405,-1346.195,15.348,-3.14128,'cafe'],
  [-1796.425,-1346.198,15.31,-3.14128,'store'],[-1870.265,-1347.39,8.729,-3.12126],
  [-1894.88,-1347.335,3.737,-3.139,'tea'],[-1898.71,-1347.32,3.677,-3.13633,'bread'],
  [-1914.6,-1345.515,5.697,3.133,'grill'],[-1930.355,-1346.81,9.789,-3.1194],
  [-1954.075,-1346.48,11.07,-3.12015,'book']
 ],
 12:[
  [-1986.895,-1373.225,7.577,.05067,'cafe'],[-2014.665,-1373.99,9.369,-.01897,'tea'],
  [-2026.24,-1372.93,4.318,-.01802,'bread'],[-2034.785,-1373.14,4.348,-.0179,'hotel'],
  [-2039.265,-1373.18,4.367,0],[-2045.125,-1372.59,7.007,-.00281,'wagashi'],
  [-2050.92,-1372.385,4.337,-.00224,'grill'],[-2055.9,-1372.435,5.037,.00194],
  [-2066.305,-1372.54,15.227,.00261,'noodle'],[-2099.8,-1372.485,10.86,.02459,'store'],
  [-2045.015,-1343.86,6.047,3.13835,'sake'],[-2052.945,-1342.695,9.107,3.13184],
  [-2060.41,-1342.85,5.458,3.12367,'hotel'],[-2073.745,-1341.105,5.407,3.13255,'tea'],
  [-2086.54,-1341.12,6.959,3.119,'book'],[-2093.935,-1341.83,5.427,-3.13799,'grill']
 ]
};

function inn(p,ground,x,z,a,w,key){
 const f=shopFrame(p,{x,z,a},ground(x,z)+.061),{face,box,panel,shelf,jamb}=f;
 const darkWood=key==='omo',trim=darkWood?'#44342b':'#335064',tone=darkWood?bronze:silver;
 const n=Math.ceil(w/1.558),b=w/n,sign=darkWood?4.784:4.182;
 face(0,2.075,.193,w,5.279,trim);
 for(const d of [-1,1])jamb(w*.5*d,2.075,.086,5.279,.238,trim,'paper');
 for(let j=0;j<n;j++){
  const u=(j+.5-n*.5)*b;
  panel(u,1.488,.224,b-.091,2.841,Math.abs(u)<b||!darkWood?'glass':j%3?'window':'lattice');
  face(u,1.135,.233,b-.089,.042,tone,'room');
  face(u,.192,.244,b-.093,.239,trim);
  if(j%3===0)face(u-b*.5,1.979,.345,.119,4.015,tone);
 }
 const d=darkWood?1.247:.973;
 box(0,3.184,d*.5,w+.05,.259,d,trim);
 face(0,3.125,d+.009,w,.041,tone,'room');
 for(let i=-1;i<=1;i++)shelf(i*4.354,3.041,d*.714,2.812,.091,warm,'lamp',1,1);
 panel(0,4.004,.246,sign,sign/signAspect(key),key);
 const u=w*.5-1.58;
 box(u,5.814,.718,.145,.83,1.649,trim);
 for(const s of [-1,1])p.panel(...f.pt(u+s*.081,5.814,.718),1.571,1.571/signAspect(key),key,'#fff',a+s*Math.PI/2);
 if(darkWood){
  for(let j=-6;j<=6;j++){
   face(j*1.792,9.169,.142,.243,9.44,wood);
   face(j*1.792+.086,9.169,.153,.052,9.44,bronze);
  }
  panel(-w*.312,12.676,.208,5.773,5.773/signAspect(key),key);
 }
}

// At this viewing distance a nine-character sign is only 10 pixels
// per glyph on the shared sheet. Trace the four repeating forms locally.
function bookLetters({p,pt,face,box}){
 const high=3.96,v=.347;
 box(0,high,.264,6.535,1.846,.092,'#eeb63e');
 face(0,high,v-.025,6.286,1.599,blue,'room',1,1);
 function bar(u,y,w,h){face(u,high+y,v,w,h,cream,'lamp',1,1);}
 function arc(x,y,rx,ry,count,start){
  const at=(i,t)=>pt(x+(rx-t)*Math.cos(start+i*Math.PI/8),high+y+(ry-t)*Math.sin(start+i*Math.PI/8),v);
  for(let i=0;i<count;i++)p.quad(at(i,0),at(i+1,0),at(i+1,.176),at(i,.176),cream,'lamp',1,1);
 }
 for(const u of [-1.742,-.888,1.065])arc(u,0,.394,.507,16,0);
 bar(-2.796,0,.183,.968);
 for(const y of [-.396,0,.396])bar(-2.571,y,.449,.176);
 for(const y of [-.198,.198])arc(-2.346,y,.193,.286,8,-Math.PI/2);
 bar(-.296,0,.184,.968);
 for(const d of [-1,1]){
  const at=(u,h)=>pt(u,high+d*h,v);
  p.quad(at(-.267,.071),at(-.146,-.077),at(.397,.484),at(.133,.484),cream,'lamp',1,1);
 }
 for(const u of [1.617,2.347]){
  bar(u,0,.191,.968);bar(u+.219,.394,.469,.18);bar(u+.183,.037,.396,.176);
 }
 const dot=i=>pt(.537+.102*Math.cos(i*Math.PI*.25),high+.102*Math.sin(i*Math.PI*.25),v);
 for(let j=1;j<7;j++)p.tri(dot(0),dot(j),dot(j+1),cream,'lamp');
}

function bookshop(p,ground){
 // The BOOKOFF storefront steps back on the west side to make room for
 // the small outside display. Shop address: bookoff.co.jp/shop/shop20257.html
 for(const [x,z,w,deep]of [[-1879.955,-1375.905,8.107,false],[-1887.655,-1378.77,6.987,true]]){
  const f=shopFrame(p,{x,z,a:.00848},ground(x,z)+.063);
  const {face,panel,shelf,box}=f;
  face(0,2.457,.21,w,5.591,blue);
  for(let j=-2;j<=2;j++){
   const a=w/5,u=j*a,door=!deep&&Math.abs(j)<1.6;
   panel(u,1.459,.224,a-.048,2.862,'glass');
   if(door){
    face(u,1.099,.248,a-.058,.109,gold,'room');
   }else{
    for(const h of [.823,1.618])panel(u,h,.264,a-.071,.773,'books');
    shelf(u,.451,.272,a-.043,.213,bronze);
   }
  }
  const b=4.418;
  face(0,4.994,.26,w,.237,gold);
  face(0,2.977,.316,w,.118,gold);
  if(deep)panel(0,3.951,.282,b,b/signAspect('book'),'book');
  else bookLetters(f);
  if(deep)for(let j=-1;j<=1;j++){
   box(j*1.05,.553,1.124,.947,1.153,.559,wood);
   for(const h of [.41,.897])panel(j*1.05,h,1.413,.897,.413,'books');
   face(j*1.05,.178,1.424,.746,.09,gold,'room');
  }
 }
}

// The two short shop paths end just inside the FRESCO parcel, so its
// survey shell is omitted. Keep the customer doors behind both endpoints.
function market(p,ground,block){
 const x=-1977.273,z=-1343.359,a=Math.PI-.0133;
 const f=shopFrame(p,{x,z,a},ground(x,z)+.042);
 const {box,face,panel,shelf}=f;
 box(0,3.504,-12.818,25.248,8.263,25.636,'#c2b9a6');
 block(x,-1330.566,24.602,25.442);
 box(.684,8.182,-14.208,14.693,1.311,10.221,cream);
 face(0,1.7,.048,25.223,4.384,dark);
 for(let i=-8;i<=8;i++){
  const u=i*1.466;
  panel(u,1.626,.063,1.377,3.094,'glass');
  face(u,1.179,.077,1.383,.094,cream);
  if(Math.abs(i)>1&&Math.abs(i)<6)continue;
  panel(u,1.529,.083,1.378,.743,i>0?'produce':'rows');
 }
 box(0,3.884,.533,25.26,1.071,1.091,teal);
 face(0,3.905,1.094,25.213,.688,cream,'room');
 face(0,3.74,1.106,25.219,.151,red,'lamp');
 for(const s of [-1,1]){
  const u=s*6.977;
  panel(u,4.55,1.117,4.926,4.926/signAspect('fresco'),'fresco');
  shelf(u,3.335,.822,6.691,.181,warm,'lamp');
  for(let i=0;i<2;i++){
   const l=s*(9.268+i*1.784);
   box(l,.461,.559,1.639,.893,.892,wood);
   panel(l,.619,1.041,1.581,.698,'produce');
  }
 }
}

function vending(p,ground,block){
 const x=-1824.632,z=-1379.484;
 const {box,face,panel,shelf}=shopFrame(p,{x,z,a:-.015},ground(x,z)+.055);
 for(const d of [-1,1]){
  const k=.584*d;
  box(k,.937,0,1.129,1.941,.743,d<0?'#bc3926':cream);
  face(k,1.468,.377,1.044,.793,dark);
  panel(k,1.539,.382,.989,.55,'rows');
  face(k,1.21,.397,.973,.059,cream,'lamp');
  face(k,.268,.381,.833,.199,dark);
  shelf(k,.191,.412,.829,.136,silver);
  box(k+.263,.824,.399,.398,.354,.073,iron);
  face(k+.255,.9,.443,.219,.056,black);
  face(k+.269,.761,.448,.089,.033,red,'lamp');
 }
 block(x,z,2.334,.874);
}

export function kujoShops(p,k,ground,block,solids){
 for(const row of fronts[k])streetside(p,ground,row);
 if(k===22){
  inn(p,ground,-1740.265,-1590.91,1.54997,20.521,'plaza');
  inn(p,ground,-1740.317,-1570.95,1.53,8.511,'plaza');
 }
 if(k!==13)return;
 inn(p,ground,-1743.03,-1457.535,1.54658,23.834,'omo');
 bookshop(p,ground);market(p,ground,block);vending(p,ground,block);
 const f=shopFrame(p,{x:-1859.332,z:-1347.691,a:-3.122},ground(-1859.332,-1347.691));
 f.face(0,1.677,.39,10.072,3.933,blue);
 for(let j=-3;j<=3;j++){
  f.panel(j*1.381,1.443,.396,1.321,2.638,'glass');
  if(j!==0)f.panel(j*1.381,1.469,.406,1.301,.691,'rows');
 }
 f.face(0,3.166,.414,10.101,.438,cream,'room');
 f.panel(0,3.176,.427,3.736,3.736/signAspect('lawson'),'lawson');
 for(const [x,color]of [[-1826.924,teal],[-1827.465,red]])cityBike(p,ground,solids,x,-1379.354,-.948,color);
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

import {shopFrame,lantern,vessel} from './kyoto-shop-wares.mjs';
import {streetside} from './kyoto-shop-shichijo.mjs';
import {cityBike} from './kyoto-shop-verge.mjs';
import {paving} from './kyoto-shop-hachijo.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

const slate='#47484a',joint='#807d77',wood='#673d2d',soot='#362925',bark='#865537';
const bone='#eee3cf',sand='#cbb296',gold='#d1a263',light='#ffe0a0',copper='#6f7569';

// Surveyed wall edges, in walking order from the Kintetsu viaduct.
// 2-1, 2-2: city.kyoto.lg.jp/tokei/cmsfiles/contents/0000339/339942/03touzi_matinami.pdf
// The street narrows into a low row of houses and small tenancies.
const fronts={
 22:[
  [-1850.88,-1644.785,3.618,-.01871,'coron'],[-1855.485,-1644.145,5.327,-.00183],
  [-1862.49,-1644.095,3.317,-.00291,'bread'],[-1868.4,-1645.875,5.177,-.01321],
  [-1873.225,-1645.29,3.567,-.01084,'store'],[-1877.96,-1643.295,4.921,-.03768],
  [-1919.82,-1643.595,13.579,-.01679,'inn'],[-1932.215,-1642.94,10.908,.01269,'grill'],
  [-1951.675,-1644.9,6.729,-.02335,'noodle'],[-1957.32,-1645.59,4.338,-.02242],
  [-1962.77,-1644.405,5.418,.01985],[-1970.82,-1645.935,5.78,.03219,'tea'],
  [-1977.09,-1642.99,5.138,-.02281,'garage'],
  [-1857.335,-1626.9,10.176,-3.1008,'inn'],[-1872.455,-1632.235,10.347,3.13491,'sake'],
  [-1879.355,-1625.825,6.167,-3.13364,'garage'],[-1892.47,-1630.965,9.738,3.12638,'store'],
  [-1907.83,-1631.885,4.358,3.12151],[-1917.615,-1627.29,4.387,3.13716,'garage'],
  [-1928.295,-1631.56,5.247,3.13787],[-1950.09,-1630.405,12.178,-3.13102],
  [-1968.27,-1627.215,5.239,3.11361,'cafe'],[-1979.01,-1630.92,3.417,3.13594]
 ],
 21:[
  [-1983.1,-1643.135,6.399,-.023,'sake'],[-1989.32,-1642.975,5.739,-.02559],
  [-2006.445,-1644.03,7.588,-.01297],[-2013.485,-1642.715,4.847,-.01408],
  [-2021.97,-1642.335,10.558,-.01217,'tea'],[-2032.97,-1642.29,4.417,.00441],
  [-2071.955,-1643.19,4.208,-.01847,'wagashi'],[-2075.89,-1642.835,3.298,.02631],
  [-2080.16,-1643.11,4.459,.02619,'garage'],[-2108.665,-1640.195,5.432,-.09555],
  [-1985.565,-1631.305,8.927,3.13828],[-1990.45,-1625.77,3.058,3.12273],
  [-2004.345,-1630.24,4.139,-3.06644,'garage'],[-2009.72,-1628.84,4.357,-3.13266],
  [-2013.745,-1628.805,3.447,-3.13319],[-2018.66,-1628.715,4.057,-3.13442],
  [-2036.24,-1628.05,4.518,-3.12435,'noodle'],[-2040.355,-1627.975,3.468,-3.1221,'bread'],
  [-2048.47,-1629.76,11.902,3.11165,'garage'],[-2083.115,-1629.117,20.797,-3.11052,'row'],
  [-2098.26,-1629.015,5.419,-3.11813],[-2106.805,-1628.885,10.689,-3.12217,'store']
 ]
};

function eave({p,pt,face,shelf,shaft},w,h,run){
 const tip=h-.216;
 p.quad(pt(-w/2,tip,run),pt(w/2,tip,run),pt(w/2,h,.046),pt(-w/2,h,.046),slate);
 const n=Math.ceil(w/.519);
 for(let i=0;i<=n;i++){
  const k=(w-.065)*(i/n-.5);
  p.quad(pt(k-.031,tip+.011,run),pt(k+.031,tip+.011,run),
   pt(k+.031,h+.011,.046),pt(k-.031,h+.011,.046),joint);
 }
 shelf(0,tip-.083,run*.498,w,run,bark,'room',.91,.51);
 face(0,tip-.039,run,w,.106,slate);
 face(0,tip-.097,run+.008,w,.035,copper);
 const u=w*.5-.113;
 shaft([u,-.136,.244],[u,tip-.098,.244],.051,copper,4);
 shaft([u,tip-.093,.244],[u,tip-.085,run],.048,copper,4);
}

function home(f,w,style,tone){
 const {face,panel,jamb}=f,garage=style==='garage',h=garage?2.69:2.822;
 const frame=tone?wood:soot;
 face(0,1.327,.172,w,3.154,frame);
 for(const d of [-1,1])jamb(d*w/2,1.327,.08,3.154,.184,frame,'paper');
 const wd=garage?w*.73:w*.269,door=-w/2+wd*.5+.17;
 if(garage){
  face(door,1.141,.183,wd,2.337,'#928779');
  for(let j=0;j<10;j++)face(door,.143+j*.236,.191,wd,.023,slate);
  face(door,.226,.201,.321,.075,soot);
 }else{
  panel(door,1.192,.184,wd,2.33,tone?'lattice':'wood');
  face(door+.37*wd,1.121,.205,.033,.314,sand);
 }
 const span=w-wd-.534;
 const nb=Math.ceil(span/1.245),b=span/nb;
 for(let i=0;i<nb;i++){
  const u=door+wd*.5+.158+(i+.5)*b;
  panel(u,1.468,.19,b-.074,1.718,garage?'glass':tone?'window':'lattice',tone?bone:sand);
  face(u,.411,.208,b-.057,.293,tone?bark:wood);
  if(!garage)face(u-.5*b,1.326,.231,.083,2.279,wood);
 }
 face(0,.112,.213,w,.234,'#9d9283');
 face(0,2.374,.202,w,.111,bark);
 face(door,2.427,.209,Math.min(wd,1.04),.056,light,'lamp');
 if(!garage){
  const u=door+wd*.5+.087;
  face(u,1.573,.243,.196,.438,soot);
  face(u,1.572,.254,.141,.368,light,'lamp');
  face(u,.963,.263,.27,.246,tone?'#90422c':copper);
  face(u,1.038,.272,.198,.032,soot);
 }
 if(garage){
  f.shelf(0,h-.17,.444,w,.867,joint,'paper');
  face(0,h-.172,.882,w,.116,slate);
 }else eave(f,w,h,.912);
}

// OSM node 14317209589: white café front, small two-top and menu case.
function coron(f,w){
 const {box,face,panel,shelf}=f;
 box(0,1.422,.038,w,3.257,.371,bone);
 for(let i=-1;i<=1;i++){
  const u=i*1.094;
  panel(u,1.332,.236,1.026,1.931,i===1?'glass':'window');
  face(u,1.79,.246,1.023,.046,bone);
  if(i===1){
   face(u,.246,.26,1.023,.272,'#618482');
   face(u-.381,1.067,.272,.03,.343,gold);
  }else face(u,1.314,.248,.055,1.91,bone);
 }
 const d=2.058;
 box(0,2.691,.319,d+.147,d/signAspect('coron')+.131,.2,wood);
 panel(0,2.691,.435,d,d/signAspect('coron'),'coron');
 shelf(0,2.329,.459,w,.828,'#728e8a','room');
 face(0,2.302,.877,w,.143,'#617e78');
 for(let j=-4;j<=4;j++)face(j*.398,2.3,.881,.113,.14,bone);
 box(-.592,.369,.567,1.261,.713,.53,'#98704f');
 box(-.592,.741,.573,1.35,.075,.561,sand);
 panel(-.078,1.129,.683,.375,.548,'menu');
 for(const u of [-1.015,-.61])vessel(f,u,.788,.624,[[0,.054],[.104,.081,'#ece2d4']],'#502c19',7);
}

function table(f,w){
 const {box,face}=f;
 const k=-w*.22;
 box(k,.396,1.076,1.78,.807,.736,wood);
 box(k,.808,1.066,1.916,.068,.802,sand);
 face(k,.491,1.452,1.645,.416,'#455f4c','room');
 for(let i=0;i<3;i++){
  const x=k+(i-1)*.514;
  const clay=['#75948e','#8c5946','#ddb582'][i];
  vessel(f,x,.849,1.136,[[0,.088],[.083,.154,clay],[.183,.17,clay],[.201,.177,bone]],clay,7);
  box(x,.876,1.383,.173,.069,.024,bone);
 }
}

// Three pitched roofs from two PLATEAU footprints. The originals clip
// the western service alley and the south pavement. Keep their eave and
// ridge heights, and set the walls back a little inside the lots.
function gables(p,k,ground,block){
 const rows=k===22?[[-1896.176,-1643.43,3.294,7.43,9.34,'book'],
  [-1890.261,-1643.522,8.462,6.85,8.43,'bread']]:[[-2083.115,-1629.117,20.797,6.12,7.7]];
 for(const [x,z,w,h,high,shop]of rows){
  const a=shop?.01566:-3.11052,y=ground(x,z),depth=shop?11.234:7.351;
  const {pt,box,face,panel}=shopFrame(p,{x,z,a},y);
  box(0,h*.5-.297,-depth/2,w,h+.594,depth,bone);
  block(x-.084,z+(shop?-1:1)*depth/2,w,depth);
  const ridge=shop?-5.841:-2.98,r=w/2;
  for(const v of [0,-depth])p.quad(pt(-r-.138,h,v),pt(r+.138,h,v),pt(r+.138,high,ridge),pt(-r-.138,high,ridge),slate);
  for(const u of [-r,r])p.tri(pt(u,h,0),pt(u,h,-depth),pt(u,high,ridge),sand);
  const n=Math.round(w/2.36),b=w/n;
  for(let i=0;i<n;i++)panel((i+.5-n*.5)*b,4.648,.013,b-.277,1.413,'lattice');
  face(0,h-.064,.025,w,.139,wood);
  face(0,3.743,.024,w,.116,bark);
  if(shop)streetside(p,ground,[x,z,w-.06,a,shop]);
 }
}

// The south line is offset from the walking axis and carries three
// low-voltage spans plus a thicker distribution cable. Slim vertical
// ribbons follow the catenary without adding tubes along the skyline.
const poles=[[-1854.778,-1633.414],[-1884.782,-1632.652],[-1914.446,-1632.343],
 [-1948.055,-1632.069],[-1971.428,-1631.93],[-2004.28,-1631.608],
 [-2034.21,-1631.038],[-2063.843,-1630.592],[-2095.393,-1629.339]];
function utilities(p,k,ground,block){
 const lead='#464546',bar='#676968';
 for(let i=k===22?0:5;i<(k===22?5:poles.length);i++){
  const [x,z]=poles[i],y=ground(x,z);
  const at=(v,h)=>[x,y+h,z+v];
  p.beam(at(0,-.097),at(0,8.796),.128,'#a69f92',6,true);
  p.box(...at(0,8.31),.094,.093,1.674,bar);
  for(const h of [.36,.618,.877])p.beam(at(0,h),at(0,h+.12),.134,'#d5a543',5);
  block(x,z,.301,.301);
  if(i%3===1){
   p.beam(at(-.376,6.933),at(-.376,7.788),.243,bar,6,true);
   p.box(...at(-.202,6.897),.216,.081,.78,lead);
  }else{
   p.beam(at(0,5.857),at(-.667,6.317),.064,bar,4);
   p.box(...at(-.831,6.299),.241,.118,.69,lead);
   const {shelf}=shopFrame(p,{x,z,a:0},y);
   shelf(0,6.227,-.828,.208,.661,light,'lamp',1,1);
  }
  for(const [side,h] of [[-.678,8.519],[0,8.52],[.678,8.519],[0,6.669]]){
   if(h>8)p.beam(at(side,8.346),at(side,h),.055,bone,3);
   if(!i)continue;
   const [u,v]=poles[i-1],d=ground(u,v)-y,t=h>8?.031:.06;
   const wire=(q,lift)=>[x+(u-x)*q,y+d*q+h-(h>8?1.31:2.473)*q*(1-q)+lift,z+(v-z)*q+side];
   for(let j=0;j<4;j++){
    const a=j*.25,b=a+.25;
    p.quad(wire(a,0),wire(b,0),wire(b,t),wire(a,t),lead);
   }
  }
 }
}

export function michiShops(p,k,ground,block,solids,gardens){
 gables(p,k,ground,block);
 utilities(p,k,ground,block);
 for(const row of fronts[k]){
  const [x,z,w,a,style]=row,y=ground(x,z)+.048;
  const f=shopFrame(p,{x,z,a},y);
  if(!style||style==='garage')home(f,w,style,(Math.round(x*2)&1)!==0);
  else if(style==='coron')coron(f,w);
  else if(style==='row'){
   const n=4,b=w/n;
   for(let j=0;j<n;j++){
    const [u,,v]=f.pt(b*(j-1.5),0,0);
    if(j===2)streetside(p,ground,[u,v,b-.057,a,'wagashi']);
    else home(shopFrame(p,{x:u,z:v,a},y),b-.063,j===0?'garage':undefined,j%2);
   }
  }else{
   streetside(p,ground,[x,z,w,a,style==='inn'?'hotel':style]);
   if(style==='noodle'||style==='grill'||style==='sake')lantern(f,-.39*w,2.024,.44,true,6);
   if(style==='tea'&&k===22)table(f,w);
   if(style==='inn')eave(f,w,3.375,1.05);
  }
  if(style!=='garage')paving(p,ground,{x,z,w,a},1.21);
 }
 const bikes=k===22?[[-1868.66,-1645.045],[-1955.986,-1644.083]]:[[-2074.77,-1641.848],[-2013.83,-1630.05]];
 for(const [x,z] of bikes)cityBike(p,ground,solids,x,z,.189,x<-1960?'#464c4b':'#893f35');
 const pots=k===22?[[-1852.275,-1644.201],[-1869.95,-1644.836],[-1894.41,-1643.157],
  [-1923.92,-1642.957],[-1953.839,-1644.017],[-1964.681,-1643.173],[-1972.874,-1644.34]]:
  [[-1985.401,-1642.479],[-2009.244,-1642.733],[-2026.348,-1641.72],[-2035.182,-1630.224],
  [-2073.464,-1641.857],[-2087.856,-1629.87],[-2102.331,-1640.774]];
 for(const [x,z]of pots){
  const r=.383+.067*Math.sin(x);
  gardens.push({x,z,r,kind:'pot',s:Math.round(x*z)});
  block(x,z,r*1.129,r*1.129);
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

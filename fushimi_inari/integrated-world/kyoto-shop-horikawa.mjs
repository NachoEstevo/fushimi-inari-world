import {awashima} from './kyoto-shop-awashima.mjs';
import {shopFrame,lantern} from './kyoto-shop-wares.mjs';
import {streetside} from './kyoto-shop-shichijo.mjs';
import {paving} from './kyoto-shop-hachijo.mjs';
import {tree,cityBike} from './kyoto-shop-verge.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

const bronze='#857156',gold='#e3bf83',soot='#302824',cream='#dfd7c4',stone='#b8ae9e';
const cedar='#73472d',light='#ffdf9f',roof='#535459',green='#293935';

// Edges facing Shiokōji and Horikawa. West of the temple the street
// narrows into a low, mostly residential row on the approach to Umekōji.
const edges={
 40:[
  [-1731.12,-2213.34,3.817,-3.13652],[-1736.745,-2213.315,7.187,-3.13749,'store'],
  [-1745.355,-2211.875,8.916,-2.80445,'bread'],[-1757.695,-2206.22,15.32,-2.65217,'cafe'],
  [-1765.575,-2200.41,4.729,-2.02523],[-1766.5,-2195.57,5.204,-1.51821],
  [-1766.225,-2184.615,14.225,-1.52129,'grill'],[-1764.68,-2161.2,20.723,-1.54681,'store'],
  [-1752.115,-2247.49,13.234,-.79122,'noodle'],[-1761.125,-2256.875,9.523,-.80153,'book'],
  [-1803.765,-2203.34,3.55,.82584,'sake'],
  [-1802.684,-2219.506,16.187,1.55969,'cafe'],[-1802.855,-2234.818,14.138,1.55969],
  [-1803.034,-2250.945,17.556,1.55969,'store'],[-1803.193,-2265.32,10.614,1.55969,'tea'],
  [-1886.325,-2204.73,4.327,.01348],[-1924.04,-2197.405,8.797,.01009,'grill'],
  [-1885.09,-2186.93,3.911,-3.05722],[-1889.15,-2185.31,3.631,-3.05624],
  [-1904.615,-2185.515,7.689,-3.03772],[-1920.28,-2183.975,7.458,-3.0372],
  [-1931.09,-2182.465,5.283,-3.09533],[-1937.51,-2182.105,6.985,-3.09515,'wagashi'],
  [-1944.79,-2181.77,6.985,-3.09374],[-1951.48,-2186.465,4.599,.03177,'tea'],
  [-1956.135,-2186.115,4.291,.04306],[-1952.265,-2181.38,7.456,-3.09407],
  [-1959.925,-2180.99,7.416,-3.09382,'sake'],[-1967.545,-2180.53,7.416,-3.09382],
  [-1973.805,-2178.9,4.753,-3.09235]
 ],
 39:[
  [-1999.58,-2183.41,14.399,.0179,'hotel'],[-2011.055,-2183.195,7.792,.03412],
  [-2019.46,-2182.855,8.502,.03363,'cafe'],[-2031.855,-2184.755,12.803,.05031],
  [-2045.355,-2188.115,11.367,-.00783],[-2053.76,-2181.405,4.397,-.01106],
  [-2095.485,-2184.84,4.287,.00454],[-2106.29,-2185.24,5.737,.00341],
  [-2117.725,-2181.32,10.367,.00381,'store'],[-1996.715,-2171.19,8.108,-3.12458],
  [-2007.085,-2176.47,5.689,-3.11406],[-2016.34,-2176.525,11.677,-3.13905],
  [-2027.64,-2176.3,7.779,-3.12134,'bread'],[-2034.865,-2176.71,6.092,-3.10296],
  [-2053.24,-2176.935,14.908,-3.10366,'noodle'],[-2069.415,-2174.91,7.607,-3.13124],
  [-2104.295,-2176.405,8.528,-3.12425],[-2113.375,-2173.86,5.848,-3.12819,'grill'],
  [-2118.67,-2173.79,4.497,-3.12861]
 ]
};

// Keep the original dimensions where possible. In these six lots the
// source footprints met a road or covered an approach at one corner.
const infill={
 40:[
  [-1892.455,-2196.749,6.883,.0099,5.53,18.447,'store'],
  [-1899.77,-2196.412,7.11,.04623,6.82,20.119,'hotel'],
  [-1907.424,-2196.022,7.152,.05207,4.72,10.277],
  [-1976.929,-2185.16,14.583,-.01856,5.71,7.494]
 ],
 39:[[-2067.03,-2182.002,12.768,.0024,4.03,12.315],[-2042.155,-2176.245,6.596,-3.10365,4.37,13.249]]
};
function house(p,ground,solids,row){
 const [x,z,w,a,h,d,shop]=row;
 const f=shopFrame(p,{x,z,a},ground(x,z)+.021);
 const {pt,box,face,panel}=f;
 box(0,h*.5-.367,-d/2,w,h+.734,d,shop?cream:stone);
 solids.push({p:[[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(([u,v])=>{
  const [l,,r]=pt(u,0,v);return [l,r];
 })});
 const ridge=h+1.921;
 for(const v of [.201,-d-.201]){
  p.quad(pt(-w/2-.119,h,v),pt(w/2+.119,h,v),pt(w/2+.119,ridge,-d/2),pt(-w/2-.119,ridge,-d/2),roof);
 }
 for(const u of [-w/2,w/2])p.tri(pt(u,h,0),pt(u,h,-d),pt(u,ridge,-d/2),cream);
 face(0,h-.102,.081,w+.17,.155,soot);
 const n=Math.ceil(w/1.578),b=w/n;
 for(let j=0;j<n;j++){
  const u=b*(j+.5-n/2),t=Math.min(1.76,h-3.332);
  panel(u,3.053+t*.52,.018,b-.118,t,'lattice');
 }
 face(0,3.046,.028,w,.139,cedar);
 if(!shop&&a>.05){
  // This exposed gable looks straight down Shiokōji.
  const [l,y,r]=pt(-w/2,0,-d*.5);
  const g=shopFrame(p,{x:l,z:r,a:a-Math.PI/2},y);
  g.face(0,.731,.047,d,1.918,cedar);
  g.face(0,1.646,.063,d,.112,soot);
  g.face(0,h-.106,.069,d,.155,cedar);
  for(const u of [-3.458,0,3.458]){
   g.face(u,2.697,.064,2.294,1.529,soot);
   for(const side of [-1,1])g.panel(u+.551*side,2.698,.081,1.053,1.406,'lattice');
   g.shelf(u,3.481,.274,2.437,.516,roof);
   g.face(u,3.475,.531,2.436,.079,soot);
  }
  for(const u of [-4.988,-1.728,1.728,4.988])g.face(u,2.224,.097,.131,4.807,cedar);
 }
 streetside(p,ground,[x,z,w-.025,a,shop]);
}

// Glass gallery, bronze porte-cochère and the dark band of the round
// restaurant on top of the existing PLATEAU roof. https://www.rihga.co.jp/kyoto/
function rihga(p,ground,block){
 const row={x:-1820.103,z:-2140.509,a:1.62007,w:89.36};
 const {face,shelf,panel,box}=shopFrame(p,row,ground(row.x,row.z)+.037);
 face(0,2.28,.139,row.w,6.282,soot);
 const b=row.w/35;
 for(let j=-17;j<=17;j++){
  const u=j*b;
  panel(u,2.346,.166,b-.133,4.433,'glass','#b9b4a4');
  face(u,3.516,.182,b-.142,.087,bronze);
  if(j%2===0)face(u-b*.5,2.208,.198,.295,5.978,stone);
 }
 box(0,5.264,.494,row.w,.455,1.006,bronze);
 box(0,4.115,2.136,31.27,.437,4.255,green);
 face(0,4.053,4.277,31.32,.089,gold);
 shelf(0,3.884,3.913,30.486,.136,light,'lamp');
 panel(0,4.211,4.286,6.687,6.687/signAspect('rihga'),'rihga');
 paving(p,ground,row,4.14);
 for(const [x,z,w,a]of [[-1828.56,-2184.9,12.412,-3.09211],[-1838.8,-2187.42,7.546,-3.09202]]){
  const f=shopFrame(p,{x,z,a},ground(x,z));
  f.face(0,2.525,.089,w,5.932,green);
  const n=Math.round(w/1.625);
  for(let j=0;j<n;j++)f.panel((j+.5-n*.5)*w/n,2.655,.128,w/n-.09,4.731,'glass');
  f.box(0,4.948,.518,w,.354,1.085,bronze);
  f.face(0,4.932,1.087,w,.077,gold);
  f.shelf(0,4.754,.94,w-.468,.153,light,'lamp');
 }
 const sign={x:-1821.432,z:-2186.151,a:-3.093};
 const f=shopFrame(p,sign,ground(sign.x,sign.z)+.03);
 f.box(0,.363,0,5.327,1.023,1.367,stone);
 f.box(0,1.749,0,5.071,1.788,.581,green);
 f.panel(0,1.826,.299,4.785,4.785/signAspect('rihga'),'rihga');
 f.face(0,2.543,.307,4.887,.03,gold);
 f.face(0,.928,.308,4.887,.029,gold);
 block(sign.x,sign.z,5.341,1.495);
 const center=shopFrame(p,{x:-1834.584,z:-2120.707,a:0},ground(-1825.02,-2120));
 const pt=(i,h,r)=>center.pt(r*Math.cos(i*Math.PI/10),h,r*Math.sin(i*Math.PI/10));
 for(let i=0;i<20;i++){
  p.quad(pt(i,42.47,11.92),pt(i+1,42.47,11.92),pt(i+1,44.04,11.92),pt(i,44.04,11.92),'#b5b8ac','glass');
  p.quad(pt(i,44.04,11.92),pt(i+1,44.04,11.92),pt(i+1,44.21,11.92),pt(i,44.21,11.92),light,'room');
  p.quad(pt(i,44.21,11.92),pt(i+1,44.21,11.92),pt(i+1,46.601,8.25),pt(i,46.601,8.25),roof);
 }
}

const verge={
 40:[[-1742.943,-2212.935,1.88],[-1801.366,-2222.716,1.86],
  [-1801.835,-2264.247,1.945],[-1850.876,-2186.61,2.321],
  [-1881.638,-2198.118,1.917],[-1937.678,-2195.958,2.173]],
 39:[[-1999.81,-2173.277,1.913],[-2044.638,-2183.275,1.8],[-2093.628,-2182.235,2.112],
  [-2113.685,-2175.903,1.826]]
};

export function horikawaShops(p,k,ground,block,solids){
 for(const row of edges[k])streetside(p,ground,row);
 for(const row of infill[k])house(p,ground,solids,row);
 if(k===40){
  rihga(p,ground,block);
  awashima(p,ground,block);
 }else{
  for(const [x,z,a,c]of [[-2024.274,-2183.853,.246,cedar],[-2030.97,-2183.518,-.028,soot],
   [-2093.645,-2183.639,.514,bronze]])cityBike(p,ground,solids,x,z,a,c);
  for(const [x,z,a] of [[-2016.872,-2182.952,.03363],[-2120.53,-2181.311,.00381]]){
   const f=shopFrame(p,{x,z,a},ground(x,z)+.034);
   lantern(f,0,2.012,.334,true,6);
   f.shaft([0,2.288,.334],[0,2.467,.334],.018,soot,3);
  }
 }
 const trunk=(x,z,r)=>block(x,z,r*2,r*2);
 return verge[k].map(row=>tree(p,ground,trunk,row));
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

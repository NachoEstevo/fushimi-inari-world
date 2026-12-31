import {southShelters,hachijoWaiting,treeGrate} from './kyoto-hachijo-waiting.mjs';
import {southAprons} from './kyoto-passage.mjs';
import {cityBus,taxi,shelter} from './kyoto-karasuma.mjs';
import {signal} from './kyoto-kawabata.mjs';

const cream='#c6bcac',ivory='#e0dacf',iron='#343f46',stone='#968c80',bronze='#66564b';
export const replacesBusStop=(x,z)=>southShelters.some(row=>row.x===x&&row.z===z);
export function hachijoPaving(paint){
 const rect=(x,z,u,v,y,tint)=>paint([[x,z],[u,z],[u,v],[x,v]],y,tint);
 // Stitch the gap between the two carriageways and grade the two
 // pedestrian islands. The authored crossing stripes stay on top.
 rect(-1341,-1891.75,-1252,-1872.68,.048,0x777e82);
 rect(-1364,-1916,-1245,-1891.61,.029,0x848584);
 rect(-1333.5,-1908.5,-1288.65,-1894.77,.089,0x535655);
 rect(-1354.3,-1894.67,-1256.2,-1889.21,.132,0xc6beb0);
 for(const [x,u,z]of [[-1353.75,-1346.45,-1908],[-1271.79,-1256.2,-1901.6]]){
  rect(x,z,u,-1894.67,.133,0xbbb4a8);
 }
 for(let x=-1353;x< -1257;x+=1.96)rect(x,-1894.65,x+.018,-1889.21,.137,0x887f77);
 rect(-1354.3,-1889.39,-1256.2,-1889.18,.143,0xdfd9ca);
 for(const [x,u]of [[-1349.65,-1327.4],[-1303.4,-1268.7]]){
  rect(x,-1891.68,u,-1891.36,.148,0xd5a642);
 }
 for(const x of [-1350.13,-1327.4,-1303.36,-1268.7]){
  const z=x===-1350.13?-1903.6:x===-1268.7?-1898.2:-1889.19;
  rect(x-.161,Math.min(z,-1891.68),x+.161,Math.max(z,-1891.36),.15,0xe6b63d);
  rect(x-.31,-1891.81,x+.31,-1891.21,.156,0xf1c45a);
 }
 for(const [x,u,a,b,l,r]of southAprons){
  paint([[x,a],[u,b],[u,r],[x,l]],.069,0xbcb6ad);
  paint([[x,a-.15],[u,b-.15],[u,b+.13],[x,a+.13]],.121,0xe1ddcf);
  paint([[x,a+1.68],[u,b+1.68],[u,b+1.94],[x,a+1.94]],.083,0xc6a357);
 }
 for(const x of [-1327.406,-1303.397]){
  rect(x-.161,-1872.41,x+.161,-1865.6,.143,0xe6b63d);
  rect(x-.318,-1871.087,x+.318,-1870.31,.148,0xeabb53);
 }
 // Stop bars sit outside the marked pedestrian crossings.
 rect(-1331.61,-1889.18,-1331.12,-1882.28,.129,0xeae6d6);
 rect(-1299.49,-1882.09,-1299,-1872.78,.13,0xebe9dc);
 for(let x=-1300;x< -1256;x+=4.66)rect(x,-1884.97,x+2.14,-1884.85,.093,0xe6e3db);
 for(const [x,z]of [[-1294,-1904.7],[-1287.6,-1904.7],[-1279.4,-1904.7],[-1273,-1904.7],
  [-1239,-1908.7],[-1232.7,-1908.7],[-1226.4,-1908.7]]){
  rect(x-2.39,z-1,x+2.39,z+1,.093,0x575b5c);
 }
}

function frontage(p){
 // Street windows under the bullet train, 6.25 m bays. Keep the
 // elevated free passage open even in the far silhouette.
 p.box(-1234,33.49,-1923,400,7.36,2.2,'#323a40');
 p.box(-1375.2,39.74,-1923,117.6,5.33,2.2,cream);
 // Set back the east spandrel at the recessed 2F matcha counter.
 p.box(-1167.27,39.74,-1923,266.54,5.33,2.2,cream);
 // Continuous string courses, as on the municipal elevation. A folded
 // pier has only three exposed sides. Shares its back and top with the
 // arcade, leaving room in this batch for the waiting areas below.
 const courses=[[-1434,-1316.24],[-1300.54,-1034]];
 for(const [u,v]of courses){
  const x=(u+v)/2,w=v-u;
  p.box(x,37.29,-1921.45,w,.32,1.02,ivory);
  p.box(x,42.08,-1921.6,w,.29,.93,stone);
  for(const h of [38.12,39.82,41.54]){
   p.panel(x,h,-1921.778,w,.038,'paper','#90887e');
  }
  p.box(x,38.42,-1921.59,w,.104,.66,ivory);
  p.box(x,41.32,-1921.59,w,.093,.66,bronze);
 }
 p.box(-1234,36.69,-1920.58,400,.58,2.86,stone);
 p.box(-1234,36.92,-1919.12,400,.1,.2,ivory);
 for(let i=0;i<64;i++){
  const x=-1430.875+6.25*i;
  p.panel(x,33.23,-1921.86,6.1,5.74,i%5?'window':'shutter',i%3?'#97adaa':'#8a9196');
  for(const s of [-1,1]){
   const u=x-3.051+.228*s;
   p.quad([u,29.6,-1921.9],[u,29.6,-1920.894],[u,36.4,-1920.894],[u,36.4,-1921.9],'#9f9587','paper',.69,.92);
  }
  p.panel(x-3.051,33,-1920.894,.456,6.8,'paper','#b2a99b');
  if(i%3!==1)p.panel(x,36.51,-1919.13,4.61,.128,'lamp','#fff3ce');
  if(x> -1320&&x< -1299)continue;
  p.panel(x,39.66,-1921.86,6.13,4.43,'paper',i%3?'#c8bfb1':'#c3b6a4');
  p.panel(x-3.003,39.67,-1921.698,.164,4.42,'paper',bronze);
  p.panel(x-2.886,39.67,-1921.705,.047,4.42,'paper',ivory);
 }
 // Apron around the two lift towers. Deep reveals and slits in the
 // elevated gallery replace closed PLATEAU canopy volumes.
 for(const s of [-1,1]){
  const x=-1309.45+s*14.76;
  if(s>0){
   p.box(x+1.117,39.83,-1914.89,13.896,5.03,13.21,'#a8a298');
   p.box(x-6.948,39.83,-1912.829,2.234,5.03,9.088,'#a8a298');
  }else p.box(x,39.83,-1914.89,16.13,5.03,13.21,'#a8a298');
  for(let i=0;i<5;i++)p.panel(x-6.36+3.18*i,39.77,-1908.25,3.09,3.77,'window','#9cb5ba');
  p.box(x,42,-1908.34,16.41,.48,1.41,ivory);
  p.box(x,33.39,-1915.49,16.11,6.9,11.85,iron);
  p.panel(x,33.69,-1909.49,14.87,5.26,'window','#c6c5ae');
  for(let j=-2;j<=2;j++)p.box(x+j*3.02,33.58,-1909.24,.32,7.45,.52,cream);
 }
 for(const x of [-1336.19,-1285.21]){
  p.box(x,36.15,-1910.4,4.94,12.37,4.98,bronze);
  for(let j=0;j<5;j++){
   const y=31.4+j*2.4;
   p.panel(x,y,-1907.89,4.44,2.27,'window','#b1cbc7');
   p.box(x,y-1.17,-1907.87,4.72,.087,.106,ivory);
   p.box(x,y,-1907.83,.112,2.4,.17,ivory);
  }
  p.box(x,42.42,-1910.45,5.21,.26,5.28,cream);
 }
}

function rail(p,l,r,z,ground){
 const n=Math.ceil((r-l)/2.91);
 const at=(i,h)=>{
  const x=l+(r-l)*i/n;
  return [x,ground(x,z)+h,z];
 };
 for(let j=0;j<=n;j++){
  p.box(...at(j,.606),.112,1.19,.108,bronze);
  p.beam(at(j,.01),at(j,.359),.124,iron,4);
  if(j===n)continue;
  for(const h of [.52,1.09])p.beam(at(j,h),at(j+1,h),.039,iron);
 }
}

export function hachijoStreet(p,ground,block,cover,gardens){
 frontage(p);
 for(const [x,z,yaw]of [[-1330.36,-1889.84,-Math.PI/2],[-1297.84,-1871.45,Math.PI/2]]){
  signal(p,x,ground(x,z)+.09,z,yaw,true);block(x,z,.48,.48);
 }
 for(const [x,z]of [[-1324.62,-1871.43],[-1306.32,-1889.68]]){
  signal(p,x,ground(x,z)+.09,z,z> -1880?Math.PI:0,false);block(x,z,.47,.48);
 }
 for(const [x,z,length,sign]of [[-1237.33,-1897.9,31,'taxi'],[-1191.7,-1900,47,'bus'],[-1376.18,-1905.88,34,'bus']]){
  shelter(p,x,z,length,ground,block,cover,sign,'hachijo');
 }
 hachijoWaiting(p,ground,block);
 for(const {x,z,length,bay}of southShelters){
  shelter(p,x,z,length,ground,block,cover,'bus','hachijo',bay==='g3'?'itami':bay?'coach':'bus');
 }
 for(const [x,z,s]of [[-1294,-1904.7,1],[-1287.6,-1904.7,-1],[-1279.4,-1904.7,1],[-1273,-1904.7,1],
  [-1239,-1908.7,-1],[-1232.7,-1908.7,1],[-1226.4,-1908.7,-1]]){
  taxi(p,x,ground(x,z)+.116,z,s);block(x,z,4.61,1.8);
 }
 for(const [x,z]of [[-1180,-1905.77],[-1197,-1905.31],[-1383.1,-1911.51]]){
  cityBus(p,x,ground(x,z)+.123,z);block(x,z,10.64,2.69);
 }
 for(const [l,r,z]of [[-1347,-1331,-1889.76],[-1324,-1319,-1889.76],[-1300,-1276,-1889.76],
  [-1357,-1331,-1871.95],[-1299,-1277.51,-1871.95],[-1274.98,-1271.74,-1871.95],[-1269.46,-1250,-1871.95]]){
  rail(p,l,r,z,ground);block((l+r)/2,z,r-l,.111);
 }
 for(const [x,z,r]of [[-1349,-1868.58,2.41],[-1334.2,-1868.8,2.88],[-1292.5,-1868.68,2.45],
  [-1282.1,-1868.74,2.69],[-1261.1,-1869.23,2.27],[-1358.1,-1896.71,2.33],[-1256.8,-1894.65,2.7]]){
  treeGrate(p,ground,x,z);
  gardens.push({kind:'tree',x,z,r,s:Math.floor(x*57+z*13)});
  block(x,z,1.67,1.62);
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

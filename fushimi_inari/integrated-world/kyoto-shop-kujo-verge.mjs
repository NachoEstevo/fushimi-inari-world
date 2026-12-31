import {tree} from './kyoto-shop-verge.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';

const galvanized='#747e80',dark='#333d3e',stone='#beb7a8';
const spans={
 12:[[-2099,-2062],[-2051,-2013]],
 13:[[-1978,-1937],[-1916,-1867],[-1815,-1763]]
};
// Each pair of curb strips follows one side of the divided road.
// Leave the station forecourt and zebra-crossing sight lines open.
const trees={
 12:[[-2096,-1367.776,1.977],[-2067,-1368.239,2.204],[-2029,-1369.075,1.935],
  [-2086,-1346.074,1.876],[-2050,-1347.132,2.073],[-2016,-1348.946,1.866]],
 13:[[-1955,-1370.721,1.859],[-1918,-1371.413,2.171],[-1873,-1372.787,1.821],
  [-1950,-1349.748,1.975],[-1894,-1350.933,2.082],[-1813,-1373.613,2.139],
  [-1773,-1374.558,2.182],[-1792,-1352.796,1.877],[-1738.542,-1417,2.124],
  [-1737.266,-1459.654,1.964],[-1736.243,-1519,1.923]],
 22:[[-1734.829,-1588.045,2.041],[-1734.183,-1615.39,2.187]]
};

// Interpolate from both OSM centrelines. Neither direction can be
// treated as a straight offset at the short S-bend east of Horikawa.
function atX(points,x){
 for(let j=1;j<points.length;j++){
  const [u,,a]=points[j-1],[v,,b]=points[j];
  if(u!==v&&x>=Math.min(u,v)&&x<=Math.max(u,v))return a+(x-u)*(b-a)/(v-u);
 }
}

function median(p,ground,solids,center,x0,x1){
 const n=Math.ceil((x1-x0)/4.581),curbs=[-.862,.862];
 let prev;
 for(let j=0;j<=n;j++){
  const x=x0+(x1-x0)*j/n,z=center(x),y=ground(x,z);
  const cap=j===0||j===n;
  const at=(v,h)=>[x,y+h,z+v*(cap?.74:1)];
  if(prev){
   for(const d of curbs){
    p.quad(prev(d,.018),at(d,.018),at(d,.251),prev(d,.251),stone);
    p.quad(prev(d,.251),at(d,.251),at(d*.708,.251),prev(d*.708,.251),'#e5dfd4');
    p.quad(prev(d*.708,.249),at(d*.708,.249),at(d*.582,.63),prev(d*.582,.63),'#64824d','foliage',.56,1);
   }
   p.quad(prev(-.502,.63),at(-.502,.63),at(.502,.63),prev(.502,.63),j%3?'#779851':'#83a05f','foliage');
  }
  if(cap){
   p.quad(at(-.862,.019),at(.862,.019),at(.862,.25),at(-.862,.25),stone);
   p.quad(at(-.613,.25),at(.613,.25),at(.502,.63),at(-.502,.63),'#61744a','foliage');
   p.box(x,y+.361,z,.114,.594,.13,dark);
   p.box(x,y+.835,z,.105,.503,.367,'#efb73f');
   for(const d of [-1,1])p.panel(x+.06*d,y+.857,z,.321,.098,'lamp','#fde6c1',d*Math.PI/2);
  }
  prev=at;
 }
 solids.push({p:[[x0,center(x0)-.86],[x1,center(x1)-.86],[x1,center(x1)+.86],[x0,center(x0)+.86]]});
}

function light(p,ground,x,z,a,twin){
 const {shaft,shelf,box}=shopFrame(p,{x,z,a},ground(x,z));
 shaft([0,-.13,0],[0,7.58,0],.114,galvanized,5);
 shaft([0,-.1,0],[0,.983,0],.161,dark,5);
 for(const d of twin?[-1,1]:[1]){
  shaft([0,7.516,0],[0,7.734,d*2.25],.091,galvanized,4);
  shaft([0,6.686,0],[0,7.627,d*1.242],.055,galvanized,3);
  box(0,7.718,d*2.528,.461,.215,1.045,dark);
  shelf(0,7.594,d*2.541,.41,.962,'#ffefd4','lamp',1,1);
 }
}

export function kujoVerge(p,k,ground,paths,block,solids){
 if(spans[k]){
  const north=paths.find(q=>q.id==='way/27029358').points;
  const south=paths.find(q=>q.id==='way/64515548').points;
  const center=x=>(atX(north,x)+atX(south,x))*.5;
  for(const [a,b] of spans[k]){
   median(p,ground,solids,center,a,b);
   light(p,ground,(a+b)*.5,center((a+b)*.5),0,true);
  }
 }
 const north=k===13?[[-1739.312,-1397.014],[-1737.818,-1441.915],[-1737.023,-1495.54]]:
  k===22?[[-1735.697,-1572.714],[-1734.432,-1603.073]]:[];
 for(const [x,z]of north){
  light(p,ground,x,z,Math.PI*.5,false);
  block(x,z,.314,.314);
 }
 const root=(x,z,r)=>block(x,z,r*2,r*2);
 return (trees[k]??[]).map(site=>tree(p,ground,root,site));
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

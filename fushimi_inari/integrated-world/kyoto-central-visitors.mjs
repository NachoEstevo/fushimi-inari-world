import {eastVisitors} from './kyoto-east-visitors.mjs';
import {installVisitors} from './visitors.mjs?v=immersion-20261025c';
import {passageFloor} from './kyoto-underground-access.mjs';
import {concourseY} from './kyoto-station-stairs.mjs';

// Walk on separate strips of paving. Use the existing Japanese recordings,
// outfits and gestures. No new character downloads or response to the
// player's direction of travel.
const routes={
 ...eastVisitors,
 underground:[
  ['train-commuter','hommachi-north',[-1175.59,-2246],[-1175.59,-2288]],
  ['train-student','hommachi-south-rest',[-1176.95,-2325],[-1176.95,-2280]],
  ['jr-shopper','urasando-street',[-1175.48,-2342],[-1175.48,-2382]],
  ['jr-commuter','hommachi-south',[-1176.87,-2411],[-1176.87,-2386]],
  ['jr-traveller','hommachi-between',[-1174.31,-2425.02],null,[-1173.08,26.21,-2425.02]],
  ['hommachi-north','hommachi-middle',[-1178.96,-2421.3],null,[-1180.11,26.21,-2421.3]]
 ],
 museum:[
  ['hommachi-north','hommachi-south',[-42.4,-2583.22],[-10.44,-2581.41]],
  ['train-student','hommachi-south-rest',[-9.39,-2543.31],[8.32,-2542.97],[18,48,-2542]],
  ['train-commuter','urasando-street',[-55,-2484.37],[-63.6,-2489.38]],
  ['jr-traveller','hommachi-middle',[-34.23,-2543.1],null,[-32.239,43,-2545.031]],
  ['train-visitor','hommachi-between',[-61.197,-2543.32],null,[-49.75,43,-2545.95]]
 ],
 shosei:[
  ['jr-shopper','hommachi-between',[-967,-2694.03],[-950,-2693.91]],
  ['train-visitor','urasando-street',[-877.92,-2695],[-877.24,-2683.7],[-869,34,-2689]],
  ['hommachi-north','hommachi-middle',[-849.59,-2696],null,[-807,33,-2695]],
  ['jr-traveller','hommachi-south-rest',[-832.1,-2706.95],null,[-834,33,-2680]],
  ['train-student','hommachi-north',[-833.37,-2677.3],null,[-815,35,-2678]]
 ],
 honganji:[
  ['hommachi-between','hommachi-between',[-1222.8,-2655.9],[-1255.7,-2656.1],[-1268,36,-2655]],
  ['hommachi-middle','temizuya',[-1257.2,-2604.4],[-1257.2,-2639.1],[-1246,32,-2629.71]],
  ['train-commuter','urasando-street',[-1211.6,-2584.8],[-1257.2,-2584.8]],
  ['jr-student','hommachi-south-rest',[-1186.9,-2656],[-1186.9,-2706],[-1179.6,32,-2674]]
 ],
 mall:[
  ['jr-traveller','hommachi-south-rest',[-1524.74,-1870.16],null,[-1528,30.8,-1864.8]],
  ['train-visitor','hommachi-south',[-1555.72,-1894.28],[-1499.54,-1895.72]],
  ['jr-student','hommachi-between',[-1591.91,-1798],[-1591.17,-1763]],
  ['jr-shopper','urasando-street',[-1568.45,-1703.53],[-1570.99,-1682.34]],
  ['train-student','hommachi-south-rest',[-1611.5,-1647.22],[-1697.24,-1647.8]]
 ],
 toji_station:[
  ['jr-traveller','hommachi-south',[-1834.89,-1379.53],null,[-1836.97,26.45,-1379.57]],
  ['train-commuter','hommachi-between',[-1832.66,-1379.3],null,[-1832.4,26.7,-1382]],
  ['jr-student','urasando-street',[-1860.65,-1374.24],[-1924.45,-1372.84]]
 ],
 toji:[
  ['train-visitor','urasando-street',[-2232.3,-1635.89],[-2208.83,-1636.79]],
  ['jr-traveller','temizuya',[-2253.93,-1618],[-2253.89,-1593.4],[-2278,32,-1602]],
  ['jr-shopper','hommachi-south-rest',[-2257.4,-1582.84],null,[-2263,26,-1577]],
  ['jr-student','hommachi-south',[-2252.98,-1536.32],[-2252.94,-1519.42]],
  ['train-student','hommachi-between',[-2225.3,-1509.85],null,[-2185,39,-1417]],
  ['hommachi-middle','hommachi-south-rest',[-2249.13,-1484.4],[-2249.13,-1450.9],[-2277.2,28,-1475]],
  ['jr-traveller','hommachi-north',[-2206,-1432.17],[-2188.91,-1432.17]],
  ['train-visitor','hommachi-between',[-2194.85,-1429.13],null,[-2185,34,-1417]]
 ],
 nishi:[
  ['jr-traveller','hommachi-between',[-1871.01,-2737.4],[-1871.01,-2683.26]],
  ['train-student','hommachi-north',[-1866.7,-2701.2],[-1848,-2701.51]],
  ['train-visitor','temizuya',[-1878.12,-2785.35],[-1861.17,-2781.12]],
  ['jr-student','urasando-street',[-1850.82,-2716.42],null,[-1860.51,36,-2717.78]],
  ['hommachi-middle','hommachi-south-rest',[-1877.1,-2697.5],null,[-1896,35,-2700.5]]
 ],
 aquarium:[
  ['jr-student','hommachi-between',[-2236,-2243.8],null,[-2236,31,-2255]],
  ['jr-traveller','hommachi-south',[-2289,-2240.5],[-2261,-2241.4]]
 ],
 tram:[
  ['jr-shopper','hommachi-south-rest',[-2388.87,-2238.34],null,[-2389,31,-2254]],
  ['hommachi-middle','hommachi-between',[-2390.1,-2258],null,[-2394,28.8,-2258]],
  ['train-visitor','hommachi-north',[-2542,-2234.98],[-2520,-2228.7]]
 ],
 railway_museum:[
  ['jr-shopper','hommachi-south-rest',[-2689,-2265.64],null,[-2685,32,-2255]],
  ['train-visitor','urasando-street',[-2712,-2267.18],null,[-2718,31,-2258]],
  ['jr-student','hommachi-south',[-2690.9,-2175.02],null,[-2709.27,27,-2166.93]]
 ],
 imakumano:[
  ['jr-student','hommachi-between',[114.1,-1925.67],[98.1,-1925.83]],
  ['train-commuter','hommachi-south',[120.04,-2025.58],[119.832,-1986.741]],
  ['jr-shopper','temizuya',[89.73,-1930.18],null,[91.42,43,-1933.75]],
  ['hommachi-middle','urasando-street',[103.39,-1937.5],null,[108.64,43,-1938.11]]
 ],
 sanjusangendo:[
  ['hommachi-middle','urasando-street',[-63,-2367.5],[-62,-2326.8],[-51.89,42,-2323.59]],
  ['jr-traveller','temizuya',[-58.95,-2282.9],[-58.55,-2267],[-49,41,-2272]],
  ['jr-shopper','hommachi-between',[-65.18,-2295.3],[-65.83,-2251.5],[-73,45,-2273]],
  ['train-student','hommachi-south-rest',[-33.525,-2231.31],[-35.45,-2200.475],[-26.8,46,-2207.54]]
 ],
 river:[
  ['train-student','hommachi-south-rest',[-487.14,-2458.63],[-459.93,-2458.81]],
  ['jr-commuter','hommachi-between',[-511.88,-2458.46],[-537,-2458.33]],
  ['jr-shopper','urasando-street',[-447.01,-2443.27],[-446.56,-2452.54]],
  ['jr-traveller','hommachi-south',[-457.75,-2435],[-455.68,-2389.1],[-463,29,-2420]]
 ],
 avenue:[
  ['train-student','hommachi-south-rest',[-1189.08,-2310],[-1189.37,-2365],[-1193.6,34,-2347]],
  ['jr-shopper','hommachi-middle',[-1165.84,-2398.4],[-1165.91,-2360.6],[-1160.9,32,-2369.3]],
  ['train-commuter','hommachi-between',[-1189.26,-2390.35],[-1189.76,-2441.7]],
  ['jr-shopper','hommachi-south-rest',[-664.97,-2455.52],[-705.32,-2454.13]],
  ['train-visitor','hommachi-between',[-781.06,-2379.6],[-780.34,-2352.87]],
  ['jr-student','hommachi-north',[-846.74,-2248.3],[-883.41,-2248.3]],
  ['train-commuter','hommachi-south',[-1031.88,-2246.5],[-993.48,-2247.81]],
  ['jr-traveller','hommachi-south-rest',[-1092.63,-2245.67],[-1118.15,-2245.08]]
 ],
 passage:[
  ['train-student','urasando-street',[-1314.23,-2110],[-1313.61,-2071],[-1305,39,-2068]],
  ['jr-commuter','hommachi-between',[-1310.07,-2047],[-1310.86,-2096],[-1305.1,40.64,-2068.4]],
  ['jr-traveller','hommachi-north',[-1306.74,-2032],[-1306,-1989],[-1302,36,-2022]],
  ['jr-shopper','urasando-street',[-1312.77,-2003],[-1313.22,-2064],[-1320,34,-2031]],
  ['train-visitor','west-food-street-arrival',[-1309.18,-1995],[-1308.63,-1949],[-1303,39,-1949]],
  ['train-commuter','hommachi-north',[-1312.14,-1934],[-1312.94,-1978]],
  ['jr-student','hommachi-south',[-1307.79,-1920],[-1308.49,-1955],[-1303,39,-1943]],
  // Pick up a map at Kyō Navi, or wait for the next train below.
  ['hommachi-north','hommachi-south',[-1315.71,-2083.15],null,[-1317.47,39.11,-2082.17]],
  ['hommachi-between','hommachi-north',[-1305.75,-2039.33],null,[-1293,34,-2034]]
 ],
 south:[
  ['jr-commuter','hommachi-north',[-1326.6,-1903.6],[-1306,-1903.6]],
  ['train-student','hommachi-south-rest',[-1291,-1898.2],[-1312.7,-1898.2],[-1306,36,-1892]],
  ['jr-traveller','hommachi-south',[-1292,-1891.31],[-1327.33,-1891.31]],
  ['jr-shopper','hommachi-between',[-1301.1,-1865.31],[-1254.3,-1865.78]],
  // Resting travellers use the shorter local visibility radius. Keep
  // bags on the sheltered side, clear of the two through walks.
  ['hommachi-between','urasando-street',[-1322.86,-1896.558],null,[-1337.2,38.1,-1903.6]],
  ['west-food-street-arrival','hommachi-south',[-1293.065,-1893.006],null,[-1298.51,32.45,-1894.63]],
  ['jr-student','hommachi-between',[-1277.981,-1868.431],null,[-1277.594,31.01,-1867.21]],
  ['train-commuter','urasando-street',[-1216.741,-1869.831],null,[-1217.49,31.18,-1878.17]]
 ],
 station:[
  ['train-commuter','west-food-street-arrival',[-1242.79,-2123.2],[-1277.01,-2123.2]],
  ['jr-student','hommachi-south-rest',[-1255.12,-2131.3],[-1232.5,-2131.3]],
  ['jr-traveller','hommachi-south',[-1225.93,-2136.12],[-1226.43,-2168.1]],
  ['jr-commuter','hommachi-north',[-1243.9,-2093.87],[-1274.38,-2093.87],[-1266.34,38.79,-2087.22]],
  ['train-visitor','hommachi-between',[-1259.34,-2113.82],[-1233.21,-2113.82]],
  ['jr-shopper','west-food-street-arrival',[-1250.12,-2100.1],[-1250.12,-2089.62]],
  ['train-student','hommachi-south',[-1226.91,-2192.21],[-1226.72,-2209.43]],
  ['hommachi-north','urasando-street',[-1217.54,-2243.66],[-1199.57,-2243.79]],
  ['west-food-street-1','hommachi-south-rest',[-1314.54,-2093.12],[-1308.19,-2093.12]],
  ['west-food-street-arrival','hommachi-south',[-1261.35,-2107.17],null,[-1262.147,31.62,-2106.01]],
  ['train-student','urasando-street',[-1231.569,-2106.703],null,[-1238.86,38.79,-2087.22]]
 ]
};

function support(kind,height){
 const y=kind==='passage'?concourseY:kind==='underground'?passageFloor:undefined;
 return y===undefined?height:(x,z)=>height(x,z,y);
}

export function cityWalkers(kind,height){
 const floor=support(kind,height);
 return routes[kind].map(([outfit,zone,[x,z],end,lookAt])=>{
  if(!end){
   const y=floor(x,z),rest=Math.atan2(lookAt[0]-x,lookAt[2]-z);
   // Give the walker its initial heading without sending it into the pond.
   return {zone,outfit,points:[[x,y,z],[x+.08*Math.sin(rest),y,z+.08*Math.cos(rest)]],lookAt,rest};
  }
  const [u,v]=end;
  const points=[],n=Math.ceil(Math.hypot(x-u,z-v)/.91);
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
   points.push([a,floor(a,b),b]);
  }
  return {zone,outfit,points,lookAt};
 });
}

export function installCityVisitors(assembly,group,kind,height){
 if(!routes[kind]||!assembly.root||!assembly.legacy?.interactables)return;
 const paving=support(kind,height);
 return installVisitors(assembly,{routes:cityWalkers(kind,height),group,height:paving});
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

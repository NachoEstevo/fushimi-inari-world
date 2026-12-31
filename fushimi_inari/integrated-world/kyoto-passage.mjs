import {stairHeight,westLanding,concourseY} from './kyoto-station-stairs.mjs';

// Way 27279307 crosses two sectors. The small eastward bend is visible
// along the mullions. Use exactly the same axis for paving and navigation.
export const spine=[
 [-1312.214,-2125.267],[-1311.558,-2064.832],[-1311.558,-2062],
 [-1309.687,-1940.388],[-1309.469,-1931.582],[-1309.45,-1909.842],
 [-1309.432,-1898.209],[-1309.496,-1895.559]
];
export function axisAt(z){
 for(let i=1;i<spine.length;i++){
  const [x,a]=spine[i-1],[u,b]=spine[i];
  if(z<=b)return x+(u-x)*(z-a)/(b-a);
 }
 return spine.at(-1)[0];
}

// Center, direction DOWN, length and landing lengths from the three
// stair alignments at Karasuma (27105649) and Hachijō (88881249/53x).
export const portals=[
 {x:-1312.214,z:-2125.267,dx:0,dz:-1,length:12.18,rest:1.14,width:6.4,steps:40},
 {x:-1288.65,z:-1898.2,dx:1,dz:0,length:17.77,rest:3.07,width:5.2,steps:42},
 {x:-1333.5,z:-1903.6,dx:-1,dz:0,length:13.7,rest:1.52,width:6.1,steps:42}
];
export function stairProfile(stair,ground){
 const {x,z,dx,dz,length,rest,steps}=stair;
 const bottom=ground(x+length*dx,z+length*dz)+.09;
 return {bottom,run:(length-rest)/steps,drop:(concourseY-bottom)/steps};
}
export function portalY(stair,s,ground){
 const {bottom,run,drop}=stairProfile(stair,ground);
 const half=(stair.length-stair.rest)*.5;
 if(s<=0)return concourseY;
 if(s>=stair.length)return bottom;
 return concourseY-drop*(Math.min(half,s)+Math.max(0,s-half-stair.rest))/run;
}

export const branchZ=-2081.65;
export const southExit=[-1303.32,-1890.93];
export const streetCrossing=[-1303.4,-1865.3];

// Outer kerb follows way/888812526 eastwards. G1 to G3 and the waiting
// area west of the driveway are one continuous surface with the footway.
// Keep the vehicle entrance between the two western crossings clear.
// x0, x1, street z0/z1, inner edge z0/z1
export const southAprons=[
 [-1351,-1320.91,-1872.5,-1872.5,-1865.2,-1865.2],
 [-1310.82,-1248.09,-1872.5,-1872.5,-1865.2,-1865.2],
 [-1248.09,-1233.2,-1872.5,-1872.55,-1865.2,-1865.48],
 [-1233.2,-1220.2,-1872.55,-1873.35,-1865.48,-1865.72],
 [-1220.2,-1206.8,-1873.35,-1875.15,-1865.72,-1866.15],
 [-1206.8,-1198,-1875.15,-1876.18,-1866.15,-1866.36]
];

// The concourse passes *under* the fourth-floor terrace. Neither a roof
// nor the ground under the railway is a substitute for a public floor.
function linkHeight(x,z,ground){
 if(z>=-2125.267&&z<=-1895.559&&Math.abs(x-axisAt(z))<=(z< -2078?4.91:5.84))return concourseY;
 if(z>=-2092&&z<=branchZ+2.54&&Math.abs(x-westLanding)<=2.28)return concourseY;
 if(z>=branchZ-2.54&&z<=branchZ+2.54&&x>=-1312&&x<=westLanding+2.28)return concourseY;
 if(z>=-1908.18&&z<=-1894.42&&x>=-1333.50&&x<=-1288.65)return concourseY;
 for(const st of portals){
  const dx=x-st.x,dz=z-st.z,s=dx*st.dx+dz*st.dz;
  if(s<0||s>st.length||Math.abs(dx*st.dz-dz*st.dx)>st.width/2-.38)continue;
  return portalY(st,s,ground);
 }
 if(z<=-2137.447&&z>=-2141.6&&x> -1317.4&&x< -1307)return ground(x,z)+.09;
 // The paved link around the west wing continues to the plaza.
 // Its surveyed centreline alone left a pinch point at the bottom.
 if(z<=-2138.32&&z>=-2140.51&&x>=-1307&&x<=-1295.14)return ground(x,z)+.09;
 if(z>=-1910.1&&z<=-1889.4&&((x>=-1270.88&&x<=-1257.8)||(x>=-1353.5&&x<=-1347.2)))return ground(x,z)+.09;
 if(x>=-1371&&x<=-1223&&z>=-1893.25&&z<=-1889.4)return ground(x,z)+.09;
}

export function stationLevel(x,z,ground,previous){
 if(z>=-1876.18&&z<=-1865.2&&x>=-1351&&x<=-1198){
  for(const [a,b,l,r,u,v]of southAprons)if(x>=a&&x<=b){
   const t=(x-a)/(b-a);
   if(z>=l+(r-l)*t+.41&&z<=u+(v-u)*t)return ground(x,z)+.09;
  }
 }
 if(x< -1401||x> -1222||z< -2142||z> -1889)return;
 const steps=stairHeight(x,z);
 if(steps!==undefined&&(previous===undefined||Math.abs(previous-steps)<Math.abs(previous-concourseY)))return steps;
 return linkHeight(x,z,ground)??steps;
}

export function stationInterior(x,z){
 if(x> -1295.14&&x< -1291&&z>=-2140.51&&z<=-2140)return 30.145;
 if(x> -1296&&x< -1209&&z> -2140&&z< -2114)return 30.145;
 if(x>=-1279&&x< -1221&&z>=-2114&&z< -2085)return 30.11;
}

export function passageBounds(x,z){
 return x> -1356&&x< -1256&&z> -2144&&z< -1887;
}

// These shaded volumes are built as open decks and canopies instead of
// the closed planning shells over the public walks.
export function coversSouthExit(x,z,u){
 return z> -1922&&z< -1892&&x> -1371&&x< -1192&&(u==='461'||u==='454');
}

const northEntrance=[-1255.555,-2124.087],junction=[westLanding,-2096];
export const stationRoute=[
 northEntrance,[-1255.555,-2096],[-1279,-2096],junction,
 [westLanding,branchZ],[axisAt(branchZ),branchZ],...spine.filter(([,z])=>z>branchZ&&z<=-1909),
 [-1309.432,-1898.2],[-1288.65,-1898.2],[-1270.88,-1898.2],[-1268.7,-1898.2],
 [-1268.7,-1891.28],[-1303.32,-1891.28],southExit,streetCrossing
];
export const sideRoutes=[
 [[-1312.32,-2139.32],...spine.filter(([,z])=>z<branchZ),[axisAt(branchZ),branchZ]],
 [[axisAt(-1903.6),-1903.6],[-1333.5,-1903.6],[-1347.2,-1903.6],[-1351,-1903.6],
  [-1351,-1891.4],[-1327.3,-1891.4],[-1327.5,-1865.7]],
];

export const returnRoute=[
 streetCrossing,...sideRoutes[1].slice().reverse(),
 ...spine.filter(([,z])=>z>branchZ&&z< -1903.6).reverse(),...sideRoutes[0].slice().reverse(),
 [-1293.66,-2139.55],[-1293.55,-2130.77],[-1283.73,-2130.89],[-1283.65,-2123.76],northEntrance
];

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

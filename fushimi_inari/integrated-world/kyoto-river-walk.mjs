import {toe,towpathLevel,drawTowpath} from './kyoto-towpath.mjs';
import {drawFlight,flightX,flightY,south,width,toeY,upperY} from './kyoto-river-stairs.mjs';
import {archHeight,archEdge,beneath,drawUnderpass} from './kyoto-river-crossing.mjs';
import {verge} from './kyoto-river-shore.mjs';

export const riverLoop=[
 [-449.024,-2458.881],[-451.36,-2448],[-451.66,-2441.092],[-452.034,-2438.799],
 [-453.932,-2427.132],[-454.315,-2424.739],[-457.124,-2422.156],[-457.5,-2430],
 [-458.456,-2449.663],...beneath,[-452.764,-2520.095],[-452.144,-2502.128],
 [-451.323,-2483.994],[-449.088,-2479.875],[-449.06,-2474.666],[-449.051,-2469.69],
 [-449.033,-2463.189],[-449.024,-2458.881]
];

// East bank at Shichijō. Follow OSM ways 361127300 (steps), 361127310
// (turn onto the towpath) and 553116851. The 10 m DEM cannot distinguish
// the upper sidewalk and lower path less than one grid interval apart.
const {x:start,u:end,z:top,v:bottom}=south,first=-2450,last=-2340;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.min(1,Math.max(0,t));

const stairX=z=>flightX(z,south);
function lowerX(z){
 if(z< -2422.156)return lerp(-458.456,-457.124,(z+2449.663)/27.507);
 if(z< -2393.97)return lerp(-457.124,-455.847,(z+2422.156)/28.186);
 if(z< -2365.305)return lerp(-455.847,-454.88,(z+2393.97)/28.665);
 return lerp(-454.88,-453.831,(z+2365.305)/26.371);
}

function lowerY(z){
 const t=clamp((z+2394)/54);
 const landing=toeY(z);
 return lerp(landing,32.60,t*t*(3-2*t));
}


// Lower just the landward toe. The water polygon and road under the
// crossing still meet the original grid on all four sides of the insert.
export function gradeEastBank({xmin,zmin,cols,step,heights}){
 const at=(x,z)=>(z-zmin)/step*cols+(x-xmin)/step;
 for(let z=first+step;z<last;z+=step){
  heights[at(-460,z)]=lowerY(z)-.24;
  if(z===-2380||z===-2370)heights[at(-470,z)]=28.48;
 }
 heights[at(-460,last)]=heights[at(-450,last)];
}
export const riverTile=(x,z)=>z< -2590&&x>=-480&&x< -450||(x===-460&&z>=-2590&&z<last)||(x===-470&&z>=-2590&&z< -2440);
export function riverSegment(id,z,v){
 return id==='way/464674317'||id==='way/361127300'||id==='way/361127310'||id==='way/361127311'||
  id==='way/553116851'&&Math.max(z,v)<=-2338.93;
}
function edge(z){
 if(z< -2441.94)return -456.2;
 if(z<top)return start-width-.08;
 if(z<bottom)return Math.max(-452.19,stairX(z)+width+.04);
 if(z< -2420)return -452.19;
 return lerp(-452.19,-450.3,(z+2420)/80);
}
// Undefined leaves the street query in charge. Null rejects the retaining
// wall, rails and water side, even if an old projected path crosses them.
export function riverHeight(x,z,ground,previous){
 if(x< -470||x> -447.5||z>last||z< -2830)return;
 if(z< -2590)return Math.abs(x-toe(z))<=1.04?towpathLevel(x,z,ground):undefined;
 if(z<first)return archHeight(x,z,ground,previous);
 if(x< -460)return;
 if(x>=edge(z)+.28)return upperY(ground,z);
 if(z>=top&&z<=bottom&&Math.abs(x-stairX(z))<=width-.15)return flightY(z,ground,south);
 if(z>=bottom&&z<=-2421.34&&x<=end+.75&&x>=lowerX(z)-.95)return lowerY(z);
 if(Math.abs(x-lowerX(z))<.99)return lowerY(z);
 return null;
}
const metal='#47534c',granite='#bbb5a4',seam='#867f70';
const slab=(p,a,b,c,d,tint)=>p.quad(a,b,c,d,tint,'grit',1);
const up=(a,y)=>[a[0],a[1]+y,a[2]];

function restPoint(p){
 // Two cypress seats on the broad shoulder east of the path. The high
 // water staff is fixed to the downstream side of the abutment.
 for(const z of [-2417.7,-2413.5]){
  const x=lowerX(z)+2.13,y=lowerY(z)-.02;
  p.box(x,y-.082,z,1.09,.16,2.26,'#948c7b');
  for(const d of [-.706,.706]){
   p.box(x,y+.159,z+d,.47,.35,.147,'#68675e');
   p.beam([x+.175,y+.31,z+d],[x+.247,y+.88,z+d],.047,metal);
  }
  for(let j=0;j<4;j++)p.box(x-.19+j*.122,y+.383,z,.113,.094,2.025,'#b58c62');
  for(let j=0;j<2;j++)p.box(x+.18+j*.025,y+.628+j*.159,z,.07,.141,2.025,'#af815a');
 }
 const x=-456.343,y=29.12,z=-2454.2;
 p.box(x,y+1.46,z,.08,2.94,.21,'#f3eada');
 for(let i=0;i<29;i++){
  const width=i%5?.087:.169;
  p.panel(x-.046,y+.071+i*.1,z-.087+width*.5,width,.044,'paper',i%10<5?'#b64435':'#313b43',-Math.PI/2);
 }
}

// Each cross section closes the 10 m opening in the terrain, including
// the two return walls at the top landing. The treads share the same
// continuous line of nosings used by the walker.
export function drawEastBank(p,ground){
 const cuts=[first,-2441.94,top,bottom,-2424.739,-2422.156,-2420,-2393.97,-2365.305,last];
 for(let z=first+10;z<last;z+=10)if(!cuts.includes(z))cuts.push(z);
 cuts.sort((a,b)=>a-b);
 function section(z,lip){
  const h=upperY(ground,z),x=lowerX(z);
  const y=lowerY(z);
  const inner=x+1.1,outer=x-1.1;
  const slope=clamp((z+2420)/15);
  const toe=lerp(lip-.1,inner+.14,slope);
  return [[-460,archEdge(z,ground),z],[outer,y-.052,z],[outer+.11,y-.012,z],
   [inner-.11,y-.012,z],[inner,y-.052,z],[toe,y-.036,z],
   [lip,h-.065,z],[lip,h+.003,z],[-450,h-.049,z]];
 }
 let lastEdge;
 for(let j=1;j<cuts.length;j++){
  const a=cuts[j-1],b=cuts[j],n=Math.ceil((b-a)/2.18);
  for(let k=0;k<n;k++){
   const z=lerp(a,b,k/n),v=lerp(a,b,(k+1)/n);
   const f=section(z,edge(z+.0001)),t=section(v,edge(v-.0001));
   if(lastEdge&&Math.abs(lastEdge[7][0]-f[7][0])>.001){
    p.quad(lastEdge[5],f[5],f[7],lastEdge[7],granite,'masonry',.54);
   }
   const landing=z>=bottom-.001&&z< -2421.34;
   const colors=['#8b9b63',seam,k%2?'#d7cdbd':'#d4cabc',seam,landing?'#cbc5b5':'#94a069',
    z< -2415?'#bfb9a9':k%3?'#83955b':'#8a9966','#727167',k%2?'#b9b2a9':'#bdb7a9'];
   for(let i=0;i<colors.length;i++){
    if(i===5)p.quad(f[i],t[i],t[i+1],f[i+1],colors[i],z< -2415?'masonry':'grit',.59,1);
    else slab(p,f[i],t[i],t[i+1],f[i+1],colors[i]);
   }
   p.quad(up(f[8],-.089),up(t[8],-.089),t[8],f[8],seam);
   if(v===last){
    const cut=t;
    const base=pt=>[pt[0],ground(pt[0],pt[2])-.048,pt[2]];
    for(let i=1;i<8;i++)p.quad(base(cut[i]),base(cut[i+1]),cut[i+1],cut[i],seam);
   }
   if(z> -2447&&z< -2418){
    p.beam(up(f[7],.026),up(t[7],.026),.067,granite);
    p.beam(up(f[5],.037),up(t[5],.037),.047,'#585d4e');
   }
   if(z>=top&&z< -2360){
    const at=(a,h)=>[a[7][0]+.103,a[7][1]+h,a[7][2]];
    p.beam(at(f,-.08),at(f,1.05),.042,metal);
    for(const y of [.28,.78,1.04])p.beam(at(f,y),at(t,y),y===1.04?.043:.019,metal);
    if(v===-2360)p.beam(at(t,-.08),at(t,1.05),.042,metal,5,true);
   }
   lastEdge=t;
  }
 }
 // The survey's last bend falls just beyond the 10 m tile boundary.
 const next=x=>[x,ground(x,-2339.02)+.072,-2339.02];
 slab(p,lastEdge[2],lastEdge[3],next(-452.85),next(-454.82),'#d0c8b9');
 drawFlight(p,ground,south);
 drawUnderpass(p,ground);
 drawTowpath(p,ground);
 verge(p,lowerX,toeY,-2441,-2428);
 restPoint(p);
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

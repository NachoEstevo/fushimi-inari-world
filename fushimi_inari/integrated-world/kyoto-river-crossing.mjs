import {deckElevation} from './kyoto-central.mjs';
import {drawFlight,flightX,flightY,north,width,toeY,upperY} from './kyoto-river-stairs.mjs';
import {verge} from './kyoto-river-shore.mjs';

// At the actual arch the survey centreline passes too close to the spring
// of the soffit for a standing pedestrian. Bow the path toward the water
// by ~1.8 m and lower it 20 cm. Rejoin way 553116851 beyond both aprons.
const align=[
 [-458.47232,-2450],[-460.68,-2456.8],[-460.68,-2476.3],[-459.47,-2483.8],
 [-461.12,-2539.365],[-462.881,-2587.655]
];
export const beneath=align.slice(1,-1);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
function axis(z){
 for(let i=1;i<align.length;i++)if(z>=align[i][1]||i===align.length-1){
  const [x,a]=align[i-1],[u,b]=align[i];
  return mix(x,u,(z-a)/(b-a));
 }
}
function pathY(z,ground){
 if(z< -2540)return mix(toeY(z),ground(axis(z),z)+.09,clamp((-z-2540)/47.655));
 const apron=Math.min((-z-2450)/6.8,(z+2483.8)/7.5);
 return toeY(z)-.20*clamp(apron);
}
function rim(z){
 if(z>=-2475.75)return -456.2;
 if(z>=-2509.15)return mix(-456.4,-457.58,(-z-2475.75)/33.4);
 if(z>north.z)return mix(-457.58,-456.58,(-z-2509.15)/17.25);
 if(z>=north.v)return -454.39;
 return mix(-454.39,-457.98,(-z-2534.9)/55.1);
}
const upperWalk=(x,z,ground)=>z>=-2560?upperY(ground,z):
 mix(upperY(ground,z),ground(x,z)+.09,clamp((-z-2560)/30));

export function archHeight(x,z,ground,previous){
 const below=previous!==undefined&&previous<31;
 if(deckElevation(x,z)!==undefined&&!below)return;
 if(z>=-2475.25&&z<=-2458.1&&x>=-456.49&&!below)return;
 if(z>=-2484&&below&&Math.abs(x-axis(z))>=.99)return null;
 if(z>=-2484&&previous!==undefined&&!below&&x< -456.3)return null;
 if(x>=rim(z)+.28)return upperWalk(x,z,ground);
 if(z>=north.v&&z<=north.z&&Math.abs(x-flightX(z,north))<=width-.15)return flightY(z,ground,north);
 if(z<=north.v&&z> -2540.2&&x<=north.u+.71&&x>=axis(z)-.98)return pathY(z,ground);
 if(Math.abs(x-axis(z))<(Math.abs(z-north.v)<.56?.65:.99))return pathY(z,ground);
 return null;
}

export function archEdge(z,ground){
 if(z>=-2440)return ground(-460,z)-.048;
 return mix(toeY(-2450)-.288,ground(-460,-2440)-.048,(z+2450)/10);
}

export function drawUnderpass(p,ground){
 const cuts=[-2450,-2456.8,-2458,-2475.75,-2476.3,-2483.8,-2509.15,north.z,north.v,-2539.365,-2540.2,-2587.655];
 for(let z=-2460;z>=-2590;z-=10)cuts.push(z);
 cuts.sort((a,b)=>b-a);
 const surface=(x,z)=>[x,ground(x,z)-.048,z];
 p.quad(surface(-470,-2440),surface(-470,-2450),[-460,archEdge(-2450,ground),-2450],
  [-460,archEdge(-2440,ground),-2440],'#899861','grit');
 function section(z,lip){
  const x=axis(z),y=pathY(z,ground),h=upperWalk(lip,z,ground);
  const shore=Math.min(-460,x-1.48);
  const toe=mix(lip-.1,x+1.38,clamp((-z-2540)/9));
  const row=[surface(-470,z),[shore,y-.288,z],[x-1.1,y-.052,z],[x-.99,y-.012,z],
   [x+.99,y-.012,z],[x+1.1,y-.052,z],[toe,y-.036,z],[lip,h-.065,z],
   [lip,h+.003,z],[-450,upperY(ground,z)-.049,z]];
  // Merge back into the unsplit GSI surface beyond the north ramp.
  const t=clamp((-z-2587.655)/2.345);
  if(t)for(let i=0;i<row.length;i++){
   const a=row[i],path=i===3||i===4;
   a[1]=mix(a[1],path?ground(x,z)+.075:ground(a[0],z)-.048,t);
  }
  return row;
 }
 function rail(f,t,i,d,h){
  const at=(a,y)=>[a[i][0]+d,a[i][1]+y,a[i][2]];
  const ink='#46514b';
  p.beam(at(f,-.09),at(f,h),.041,ink);
  for(const v of [.37,h])p.beam(at(f,v),at(t,v),v===h?.046:.024,ink);
  if(t[i][2]===-2483.8||t[i][2]===-2570||t[i][2]===north.z){
   p.beam(at(t,-.09),at(t,h),.046,ink,5,true);
  }
 }
 let prev;
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],n=b===-2590?10:Math.ceil((a-b)/2.8);
  for(let j=0;j<n;j++){
   const z=mix(a,b,j/n),v=mix(a,b,(j+1)/n);
   const f=section(z,rim(z-.0001)),t=section(v,rim(v+.0001));
   if(prev&&Math.abs(prev[8][0]-f[8][0])>.005)p.quad(prev[6],f[6],f[8],prev[8],'#c0baac','masonry',.55);
   const tunnel=z<=-2458&&z> -2475.75,landing=z<=north.v&&z> -2540.2;
   const grass='#8b9b63',road=tunnel?'#bab3a8':'#d4cabc',seam='#867f70';
   const colors=[grass,grass,seam,road,seam,landing||tunnel?road:'#94a069',
    z> -2543?'#bfb9a9':grass,'#727167','#bcb5ab'];
   for(let k=0;k<colors.length;k++){
    const wall=k===6&&z> -2543;
    p.quad(f[k],t[k],t[k+1],f[k+1],colors[k],wall?'masonry':'grit',wall?.58:1);
   }
   p.quad(surface(-450,z),surface(-450,v),t[9],f[9],seam);
   if(z> -2483.8)rail(f,t,2,-.11,.86);
   if(z<=-2509.15&&z> -2570)rail(f,t,8,.087,1.05);
   prev=t;
  }
 }
 drawFlight(p,ground,north);
 verge(p,axis,toeY,-2524,-2485);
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

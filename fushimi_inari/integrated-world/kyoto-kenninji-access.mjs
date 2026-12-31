import {wayLine} from './kyoto-aeon-walk.mjs';

// Preserve the residences bordering the temple. The large PLATEAU
// kitchen adjoining the north gate, and two roofs over public corridors,
// overlap the measured precinct and are included in its construction.
const omitted=new Map([
 [100.28,-3814.68],[144.02,-3803.28],[148.31,-3781.21],[150.07,-3761.21],
 [168.55,-3747.37],[142.59,-3747.36],[94.48,-3744.93],[106.22,-3735.48],
 [135.09,-3724.09],[141.8,-3720.58],[91.94,-3712.21],[156.01,-3697.27],
 [74.91,-3628.12],[131.76,-3597.63],[120.22,-3588.96],[60.9,-3556.62]
]);
export const replacesKenninjiShell=(x,z)=>z!==undefined&&omitted.get(x)===z;

// North gate at the end of Hanamikoji. After reception, follow the
// mapped verandas around Chōon-tei and the Hōjō. Exit down the eastern
// stair to the public crossing behind the Dharma Hall.
const approach=[779900008,-487379416,456789053];
const gardens=[...approach,456789050,[850042438,0,3],850063636,850063633,
 [850063631,1,3],850063630,[850063637,1,3],850115311,[761019534,0,3],
 [211263838,1],[222910399,0,3],1218671391,222910404];
const leave=[-456789053,487379416,-779900008];
export const kenninjiRoute=paths=>wayLine(paths,approach);
export const kenninjiGarden=paths=>wayLine(paths,[...gardens,[-222910402,0,3],...leave]);
// The centreline through the Sanmon and the arched bridge is private.
// Approach from the south paths to see both, remaining outside the rope.
export const kenninjiLoop=paths=>wayLine(paths,[...gardens,[222910402,2,4],
 [542781936,0,2],[542781931,3],[-542781935,0,2],[222910402,4,6],
 [-487379415,0,5],[222910399,4],[487498265,1,3],[-760892797,2],[760892797,2],
 [487498265,2],-222910402,...leave]);

// Coordinates in metres along the colonnade and the ceremonial axis.
// The origin is the crossing of OSM ways 211263838 and 456789055.
export const tilt=-.165,deck=40.33;
const c=Math.cos(tilt),s=Math.sin(tilt);
export const position=(u,v)=>[93.414+u*c+v*s,-3738.331+v*c-u*s];
export const local=(x,z)=>[(x-93.414)*c-(z+3738.331)*s,(z+3738.331)*c+(x-93.414)*s];
const plans=new WeakMap();
export function kenninjiPlan(source){
 if(plans.has(source))return plans.get(source);
 const plots=new Map();
 for(const {id,points} of source.kenninji){
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  const outline=points.map(([x,,z])=>{
   const [u,v]=local(x,z);
   l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
   return [u,v];
  });
  plots.set(Number(id.slice(4)),{u:(l+r)/2,v:(t+b)/2,w:r-l,d:b-t,outline,points});
 }
 const plan={plots};plans.set(source,plan);return plan;
}

export const walks=[
 [11.5,14.26,-74.5,-5.94],[25.45,28.7,-74.5,-35.08],
 [14.26,25.45,-74.5,-71.72],[14.26,25.45,-63.39,-60.68],
 [14.26,25.45,-52,-49.27],[14.26,25.45,-37.71,-35.08],
 [28.7,32.27,-37.71,-35.08],[32.27,36.29,-37.71,-25.62],
 [-17.26,-14.19,-49.38,-43.635],[-16.641,-14.19,-43.635,-41.925],
 [-17.26,-14.19,-41.925,-23.25],[-14.19,11.5,-49.38,-46.8],
 [-14.19,11.5,-26.26,-23.25]
];
// Each step is visual only. Collision follows the same run as a
// continuous slope to keep the walking camera level at the landings.
export const steps=[
 [34.28,-25.62,3.77,3.34,5],[12.88,-5.94,3.57,2.63,6],[-16.641,-42.78,1.462,1.71,7]
];
export function kenninjiLevel(x,z,ground){
 if(x<29||x>187||z< -3817||z> -3547)return;
 const [u,v]=local(x,z);
 if(v< -1.42&&u>=-19.29&&u<=36.29){
  for(const [a,b,c,d] of walks){
   if(u>=a&&u<=b&&v>=c&&v<=d)return deck;
  }
  for(const [a,b,l,w] of steps){
   const side=a<0,run=side?a-u:v-b;
   if(run>=0&&run<=l&&Math.abs(side?v-b:u-a)<=w*.5)return deck+(ground(x,z)+.09-deck)*run/l;
  }
 }
 if(v< -6&&u>=-17.36&&u<=48.64&&v> -74.58&&(
   v< -23.191&&!(v< -49.5&&u<4.84)&&!(v< -55&&u>46.19)||
   v> -24&&u>=-17.36&&u<=14.29&&v< -8.67))return null;
 if(u> -29.1&&u<30.8){
  if(v>16.7&&v<44.12&&Math.abs(u)<15.34)return null;
  if(v>106.23&&v<116.36&&Math.abs(u)<10.1)return null;
  if(v>132.45&&v<151.16&&Math.abs(u)<15.37)return null;
  if(v>179.17&&v<189.28&&Math.abs(u)<4.67)return null;
  if(Math.abs(u)<2.57&&(v>2.79&&v<16.7||v>44.1&&v<50.53||
   v>56.67&&v<107||v>116.34&&v<117.93||v>122.54&&v<132.5||v>151.1&&v<155.14))return null;
 }
 if(v>102.1&&v<110.95&&u>38.05&&u<58.87)return null;
 const gate=v>=-29.426&&v<=-17.646&&u>=70.862&&u<=74.104;
 const porch=v>=-22.09&&v< -1.11&&u>=31.39&&u<=37.19;
 if(gate||porch||v>=-2.41&&v<2.49&&u>=-31.29&&u<=52.05||
  v>=50.67&&v<=56.62&&u>=-30.74&&u<=33.54||
  v>=117.93&&v<=122.5&&u>=-25.61&&u<=33.72||
  v>=155.2&&v<=160.13&&u>=-25.68&&u<=33.87)return ground(x,z)+.09;
}

export function kenninjiBounds(block,cover,source){
 const {plots}=kenninjiPlan(source);
 for(const id of [356056329,356056331,356313008,356318684,356318690]){
  const {u,v,w,d}=plots.get(id);
  block(...position(u,v),w*.777,d*.784);
 }
 block(...position(-5.971,-76.619),2.977,3.614);
 for(const sign of [-1,1])block(...position(72.61+sign*2.156,-21.921),.65,3.36);
 for(const [id,h] of [[356307116,3.09],[456789063,3.472],[356063985,3.472],
  [456789061,3.38],[456789062,3.38],[485918643,3.38],[356056565,5.21]]){
  const {points}=plots.get(id);
  const floor=id===356307116?39.939:id===356056565?39.55:deck;
  cover.push({id:'kenninji-'+id,floor,roofY:floor+h,points});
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

import {insideRing,segmentDistance} from './forest-floor.mjs';
import {points,clamp} from './kyoto-gojo-kamo-profile.mjs';
import {crossing} from './kyoto-shirakawa-access.mjs';
export const shirakawaEastPlots=new Set([546580436,550564461,550564462,550606844,550606845].map(id=>'way/'+id));

// Both crossings on the circuit are stone footbridges. In particular,
// the 1907 Furukawachō Bridge, known as Ipponbashi, is only 70 cm wide.
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000296/296183/R712bessatu04.pdf
export function shirakawaEastRoute(paths){
 const p=id=>points(paths,id);
 return p(190884470).reverse().concat(p(190884471).slice(0,1),p(190884469).slice(0,-1).reverse(),
  p(550606836).slice(0,6).reverse(),p(550606835).slice(1,4),p(190885238).slice(1),
  [p(190885239)[0],p(190885237)[1]],p(28412354).slice(12,23).reverse());
}

const crossings=[
 [190891715,3.18,'lane'],[550564473,2.07,'east path'],[550606898,2.24,'east lane'],
 [550606882,2.07,'east path'],[550606896,2.14,'east path'],[550606892,3,'east path'],
 [550564463,2.99,'drive'],[550606889,3,'east path'],[550582599,21.92,'Higashiōji'],
 [319270443,2.05,'drive'],[190884472,7,'Komonzen'],[190884471,.7,'Ipponbashi'],
 [190884597,4.1,'Karatohana'],[190885239,1.3,'Umemiya']
];

const cache=new WeakMap();
export function eastStreamPlan(source){
 if(cache.has(source))return cache.get(source);
 const w=id=>points(source.water,id);
 const main=w(546580436),mouth=w(550564461),broad=w(550564462),upper=w(550606845);
 const wet=main.slice(0,9).concat(broad.slice(17,-1),upper.slice(0,8),
  upper.slice(8,16),broad.slice(0,15),[mouth[1]],main.slice(10,15));
 const bends=[[0,59],[8,55],[9,53],[11,52],[13,48],[14,47],[17,43],[22,39],[23,38],[30,31]];
 const axis=w(550582581).reverse().concat(w(550582582).reverse().slice(1),w(553290101).reverse().slice(1),w(553290102).reverse().slice(1),
  w(550606842).reverse().slice(1),w(550606843).reverse().slice(1),w(83332204).reverse().slice(1));
 const bridges=crossings.map(spec=>crossing(source,spec));
 const plan={east:true,wet,axis,bends,bridges};
 cache.set(source,plan);
 return plan;
}

export function shirakawaEastGrade(source,ground){
 const {axis}=eastStreamPlan(source);
 return (x,z)=>{
  const h=ground(x,z);
  if(z> -4337||x>747||x<324||z< -4622)return h;
  let dist=23;
  for(let j=1;j<axis.length;j++){
   const a=axis[j-1],b=axis[j];
   if(x<Math.min(a[0],b[0])-23||x>Math.max(a[0],b[0])+23)continue;
   dist=Math.min(dist,segmentDistance(x,z,a,b));
  }
  return h-1.927*clamp((23-dist)/7);
 };
}

export function shirakawaEastLevel(x,z,ground,source){
 if(z> -4365||x>735||x<324||z< -4622)return;
 const {wet,bridges}=eastStreamPlan(source);
 for(const b of bridges){
  if(Math.abs(x-b.x)>23||Math.abs(z-b.z)>21)continue;
  const s=b.s(x,z);
  if(s<-.19||s>b.d+.19)continue;
  const t=b.t(x,z);
  if(b.name==='Higashiōji'){
   const k=clamp(s/b.d);
   if(t< -11.97+2.849*k||t>10.127-2.103*k)continue;
  }else{
   const slab=b.name==='Ipponbashi'||b.name==='Umemiya';
   const half=b.width*.5,limit=slab?half-.019:half-.216;
   if(Math.abs(t)>half+.043)continue;
   if(Math.abs(t)>limit)return null;
  }
  return ground(x,z)+b.rise(s);
 }
 if(insideRing(x,z,wet))return null;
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

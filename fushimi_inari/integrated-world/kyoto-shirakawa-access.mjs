import {insideRing,segmentDistance} from './forest-floor.mjs';
import {points,clamp} from './kyoto-gojo-kamo-profile.mjs';

export function shirakawaRoute(paths){
 const p=id=>points(paths,id);
 return p(556617387).slice(0,-1).reverse().concat(p(583926113).slice(1),
  p(190891717).slice(0,1),p(28143362).reverse().slice(1));
}
export function shimbashiRoute(paths){
 const p=id=>points(paths,id);
 return p(28143362).slice(0,2).concat(p(571020008).reverse().slice(1,-1),
  p(469961148),p(190892122).slice(2,3),p(28412344).slice(1));
}
export function replacesShirakawaShell(x,z){
 return x>151.13&&x<160.36&&z> -4295.26&&z< -4291.84;
}

// The municipal inventory gives the complete widths, including the
// timber balustrades and separate pavement ways on Yamato and Yūsai.
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000296/296183/R712bessatu04.pdf
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000149/149842/hashishirube03.pdf
const spans=[
 [190892121,8.3,'Yamato'],[571007317,3,'service'],[190891717,3.1,'Tatsumi'],
 [190891723,9.7,'Shinbashi',546580433],[190891721,5.8,'Shinmonzen'],
 [470237772,9.5,'Yūsai',546580443],[546580340,2.12,'east lane'],[546580342,2.12,'east path']
];
export function crossing(source,[id,width,name,area]){
 const line=points(source.paths,id),[x,z]=line[0],[u,v]=line.at(-1),d=Math.hypot(u-x,v-z);
 const dx=(u-x)/d,dz=(v-z)/d;
 const at=(s,t)=>[x+s*dx-t*dz,z+s*dz+t*dx];
 const ring=area?points(source.gion,area).slice(0,-1):null;
 const arch=name==='Tatsumi'?.082:name==='Ipponbashi'||name==='Umemiya'?.007:.04;
 const rise=s=>.098+arch*Math.sin(Math.PI*clamp(s/d));
 const s=(x0,z0)=>(x0-x)*dx+(z0-z)*dz;
 const t=(x0,z0)=>(z0-z)*dx-(x0-x)*dz;
 return {id,width,name,ring,x,z,u,v,d,dx,dz,at,s,t,rise};
}

const cache=new WeakMap();
export function shirakawaPlan(source){
 if(cache.has(source))return cache.get(source);
 const wet=points(source.water,546580436).slice(0,-2);
 const shrine=points(source.gion,1232496244).slice(0,-1);
 const axis=points(source.water,550582581);
 const bridges=spans.map(row=>crossing(source,row));
 const plan={wet,axis,shrine,bridges,bends:[[0,44],[4,38],[7,34],[12,29],[21,22]]};
 cache.set(source,plan);
 return plan;
}

export function shirakawaGrade(source,ground){
 const {axis}=shirakawaPlan(source);
 return (x,z)=>{
  const h=ground(x,z);
  if(x< -53||z> -4210||z< -4420)return h;
  let d=22;
  for(let i=1;i<axis.length;i++){
   d=Math.min(d,segmentDistance(x,z,axis[i-1],axis[i]));
  }
  return h-1.73*clamp((21-d)/8);
 };
}

export function shirakawaLevel(x,z,ground,source){
 if(z> -4225||z< -4409||x< -33)return;
 const {bridges,wet,shrine}=shirakawaPlan(source);
 for(const b of bridges){
  if(Math.abs(b.x-x)>23||Math.abs(b.z-z)>19)continue;
  const s=b.s(x,z),t=b.t(x,z);
  if(b.ring){
   if(!insideRing(x,z,b.ring)&&!(s>=-.22&&s<=b.d+.22&&Math.abs(t)<b.width*.5-.29))continue;
   if(b.name==='Shinbashi'){
    // The two ends flare by different amounts. Keep the junction with
    // Shinbashi and the bank walk open right to the splayed abutment.
    const lower=-3.7-.792*clamp(s/18.79),upper=4.505+.172*clamp(s/11.775);
    if(t<lower+.222||t>upper-.222)return null;
   }else if(t< -4.36||t>4.77)return null;
  }else{
   const w=Math.abs(t);
   if(s<-.192||s>b.d+.192||w>b.width*.5+.066)continue;
   if(w>b.width*.5-.224)return null;
  }
  return ground(x,z)+b.rise(s);
 }
 if(insideRing(x,z,wet))return null;
 if(x>150&&x<171&&z> -4298&&z< -4287){
  if(insideRing(x,z,shrine))return null;
  if(x>=160.478&&x<=166.64&&z> -4296.613&&z< -4290.719)return ground(x,z)+.096;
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

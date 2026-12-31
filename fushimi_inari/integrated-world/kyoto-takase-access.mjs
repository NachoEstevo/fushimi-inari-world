import {points,clamp} from './kyoto-gojo-kamo-profile.mjs';
import {centralRoadWidth} from './kyoto-street-cells.mjs';

export const canalStart=-4099.307,canalEnd=-4622;
export function takaseRoute(paths){
 const turn=points(paths,1560802831).sort((a,b)=>a[1]-b[1]);
 const start=turn.findIndex(p=>p[1]===-4353.839);
 const path=turn.slice(start,start+2);
 path.push(...points(paths,879654088).reverse());
 for(const id of [198690105,1101850044,37278111]){
  const piece=points(paths,id).reverse(),[x,z]=path.at(-1);
  path.push(...(x===piece[0][0]&&z===piece[0][1]?piece.slice(1):piece));
 }
 return path;
}

// Preserve all twelve public OSM crossings. The main street mesh leaves
// bridge=yes ways to the site so it does not pave the channel over.
function crossing(way,width=centralRoadWidth(way.tags)){
 const points=way.points.slice().sort((a,b)=>a[0]-b[0]);
 const [x,,z]=points[0],[u,,v]=points.at(-1);
 const d=Math.hypot(u-x,v-z);
 const dx=(u-x)/d,dz=(v-z)/d;
 const h=s=>.095+.041*Math.sin(Math.PI*clamp(s/d));
 function at(s,t){
  return [x+s*dx-t*dz,z+s*dz+t*dx];
 }
 const id=Number(way.id.slice(4));
 return {id,x,z,u,v,dx,dz,d,width,at,h,foot:way.tags.highway==='footway'};
}
const cache=new WeakMap();
export function takasePlan(source){
 if(cache.has(source))return cache.get(source);
 const line=points(source.water,482270827);
 const upper=line[0][1]<canalEnd;
 // Sanjō Kobashi's two pavements, road and crosswalk occupy a single
 // slab. Modelling the four linked ways as separate decks would put
 // railings across the pavement and leave gaps in the roadway.
 const bridges=[];
 for(const p of source.paths){
  if(p.tags.bridge!=='yes')continue;
  const id=Number(p.id.slice(4));
  if(upper){
   if(id===198690090)bridges.push(crossing(p,14.78));
   else if([37902555,37902557,37902559,1272025719].includes(id))bridges.push(crossing(p));
  }else if(p.points.length===2&&p.points.every(([x,,z])=>
   x>=-216&&x< -195&&z>=canalEnd&&z<canalStart))bridges.push(crossing(p));
 }
 if(upper){
  line.unshift(...points(source.water,482270852));
 }
 function axis(z){
  let a=0,b=line.length-1;
  while(a+1<b){
   const i=(a+b)>>1;
   if(line[i][1]<z)a=i;else b=i;
  }
  const [x,u]=line[a],[p,v]=line[b];
  return x+(p-x)*clamp((z-u)/(v-u));
 }
 // The western bank narrows against the shopfronts south of Kamiya.
 // Toward Rissei, keep the surveyed cherry trees on dry stone.
 const west=z=>axis(z)-1.599-.734*clamp((-z-4232)/29)-.357*clamp((-z-4388)/30);
 const east=z=>axis(z)+1.805+.387*clamp((-z-4355)/35);
 const plan={bridges,axis,west,east,upper,start:canalStart,stop:canalEnd};
 if(upper){
  plan.start=canalEnd;plan.stop=line[0][1];
  plan.tunnel=[-4853.118,-4902.878];
  // The west edge of the working canal opens onto the historic basin.
  // Keep the original outline, including its stepped north-west corner.
  const bay=points(source.water,312601582);
  const lip=-5022.37;
  plan.inlet=[[west(bay[6][1]),bay[6][1]],...bay.slice(0,7).reverse(),
   ...bay.slice(9,-1).reverse(),[west(lip),lip]];
 }
 cache.set(source,plan);
 return plan;
}
export function takaseGrade(source,ground){
 const {axis,upper,stop}=takasePlan(source);
 return (x,z)=>{
  const y=ground(x,z);
  if(upper){
   if(x< -323||x> -174||z<stop-21)return y;
   const t=clamp((21-Math.abs(x-axis(z)))/9)*clamp((z-stop+18)/10);
   const bay=clamp(Math.min((x+320)/11,(-205-x)/5,(22-Math.abs(z+5026))/7));
   return y-1.68*Math.max(bay,t);
  }
  if(x< -232||x> -177||z> -4080||z<canalEnd)return y;
  return y-1.68*clamp((-4080-z)/10)*clamp((21-Math.abs(x-axis(z)))/9);
 };
}

// Public lawn and its paved apron only, outside the restored school and
// the hotel. The entrance on Shōmen-bashi stops at the recessed doors.
export function publicCourt(x,z){
 return x> -230.09&&x< -205.073&&z> -4302.08&&z< -4252.36||
  x> -209.46&&x< -204.616&&z> -4329.91&&z< -4315.53||
  x> -211.68&&x< -209&&Math.abs(z+4323.48)<1.272||
  x> -243.676&&x< -241.066&&z> -4256.114&&z< -4252.9;
}

export function takaseLevel(x,z,ground,source){
 if(x< -307||x> -186||z>canalStart||z< -5047.382)return;
 const {bridges,west,east,upper,tunnel}=takasePlan(source);
 if(upper&&z<tunnel[0]&&z>tunnel[1])return;
 for(const b of bridges){
  if(Math.abs(z-b.z)>b.width*.5+1.55)continue;
  const s=(x-b.x)*b.dx+(z-b.z)*b.dz;
  if(s<-.26||s>b.d+.26)continue;
  const offset=Math.abs((z-b.z)*b.dx-(x-b.x)*b.dz);
  if(offset>b.width*.5+.11)continue;
  if(offset>b.width*.5-.238)return null;
  return ground(x,z)+b.h(s);
 }
 if(x>west(z)-.286&&x<east(z)+.286)return null;
 if(upper){
  if(x< -209&&z< -5013.65&&z> -5032.4)return null;
  return;
 }
 if(publicCourt(x,z))return ground(x,z)+.092;
 // The previous survey has an access spur ending inside the new hotel.
 if(x> -245&&x< -229.64&&z> -4343&&z< -4253.66)return null;
 if(z< -4302.92&&z> -4344&&x> -231&&x< -210.32)return null;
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

import {insideRing,segmentDistance} from './forest-floor.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';

export const clamp=t=>Math.min(1,Math.max(0,t));
export function axis(x,z,u,v){
 const d=Math.hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d;
 const at=(s,t=0)=>[x+s*dx-t*dz,z+s*dz+t*dx];
 const s=(a,b)=>(a-x)*dx+(b-z)*dz;
 const t=(a,b)=>(b-z)*dx-(a-x)*dz;
 return {x,z,u,v,d,dx,dz,at,s,t,yaw:Math.atan2(-dz,dx)};
}

// OSM 299212088: the double trolley railway enters the present district
// at the canal basin. It continues across the south district boundary.
export const incline=axis(1414.65,-4934.448,1596.919,-4622);
export const inclineLevel=s=>46.561+(64.974-46.561)*s/incline.d;
export const aqueduct=axis(1904.168,-4835.652,2001.541,-4838.813);
export const nanzenGate=axis(1808.711,-4914.499,1827.987,-4913.82);
export const pierStart=4.633,pitch=7.617,shaft=1.879;
export const pierAxis=i=>pierStart+pitch*i;
export const channelRim=s=>83.053-s*.001;

// Both halves of a bridge, including the public footways. Use the full
// width during geometry generation and keep the railing out of navigation.
const spans=[
 [486142438,3.16,3.16],[28559440,8.972,8.972],[28382575,7.797,7.417],
 [190880878,8.346,12.219],[28382579,10.961,11.632],[28382582,8.08,9.456],
 [190881207,6.478,6.478],[190882075,3.12,3.12],[190882076,1.43,1.43],
 [190882957,1.533,1.533],[190883496,3.477,3.477],[190883139,10.833,10.731],
 [470695083,2.412,2.412],[267446898,1.213,1.213],[307541528,1.173,1.173],
 [307541529,1.213,1.213],[267446936,9.873,10.796],
 [837513939,1.34,1.34],[837513940,1.34,1.34],[1238351661,1.213,1.213]
];

export function bridgeEdges(b,k){
 if(b.id===28382575){
  const tail=clamp((k-.648)/.352),head=clamp((.405-k)/.405);
  return [b.left+tail*4.347,b.right+head*4.079+tail*3.999];
 }
 if(b.id===28382582){
  const fan=clamp((k-.645)/.355);
  return [b.left+fan*3.996,b.right+fan*3.747];
 }
 return [b.left,b.right];
}
export const bridgeRise=(b,s)=>.094+.052*Math.sin(Math.PI*clamp(s/b.d));

export const waterIds=[432825129,432825130,433050322,433050324,105107267,550606849,
 550606865,550606867,550606847,550606874,550606873,550606845];

function outline(row){
 const ring=row.points.slice(0,-1).map(([x,,z])=>[x,z]);
 const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
 const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...zs),b=Math.max(...zs);
 const has=(x,z)=>x>=l&&x<=r&&z>=a&&z<=b&&insideRing(x,z,ring);
 return {ring,has,l,r,a,b,id:+row.id.slice(4)};
}

const plans=new WeakMap();
export function okazakiPlan(source){
 if(plans.has(source))return plans.get(source);
 const {paths,water,heian,nanzenji}=source;
 const halls=[...heian,...nanzenji].map(outline);
 const outlines=new Map(halls.map(h=>[h.id,h.ring]));
 const precincts=new Set([619903245,352013907,100398421,426155048,190876301,292177687,300890350,316390188]);
 const protectedHalls=halls.filter(r=>!precincts.has(r.id));
 const courts=[427050670,426372167,426372161].map(id=>outline(paths.find(p=>p.id==='way/'+id)));
 const dharma=outline(paths.find(p=>p.id==='way/316390201'));
 const pools=waterIds.map(id=>outline(water.find(p=>p.id==='way/'+id)));
 const bridges=spans.map(([id,left,right])=>{
  const points=wayLine(paths,[id]),line=axis(...points[0],...points.at(-1));
  return {...line,id,left,right};
 });
 const climbs=[267446911,267446894,267446899,267446912,267446896,267446902].flatMap(id=>{
  const q=wayLine(paths,[id]);
  return q.slice(1).map((r,j)=>({...axis(...q[j],...r),id,j}));
 });
 const street=wayLine(paths,[25146508]);
 const axisLine=[...wayLine(water,[-83332204]),...wayLine(water,[-380807759]).slice(1),
  ...wayLine(water,[-550606850]).slice(1)];
 const channelDistance=(x,z)=>{
  let distance=30;
  for(let i=1;i<axisLine.length;i++){
   const a=axisLine[i-1],b=axisLine[i];
   if(z<Math.min(a[1],b[1])-30||z>Math.max(a[1],b[1])+30)continue;
   distance=Math.min(distance,segmentDistance(x,z,a,b));
  }
  return distance;
 };
 const result={outlines,protectedHalls,courts,dharma,pools,bridges,climbs,street,axisLine,channelDistance};
 plans.set(source,result);
 return result;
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

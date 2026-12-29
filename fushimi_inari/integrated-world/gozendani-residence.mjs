import * as THREE from 'three';
import {precinctPanels,timberWalls} from './precinct-timber-panels.mjs';

// Kyoto PLATEAU 2025, 52353662, bldg_9a6594c1-66d2-4b42-9b2c-0e1d5a022cdd.
// Residential 411, timber/earthen 601, 1921, one storey. No public use is
// assumed here. The LoD1 solid rises 17.76 m on this wooded slope. Use the
// recorded storey count for scale, with an inferred hip and closed blinds.
const id='way/626313704';
const wood=0x805538,shade=0x53392c,bark=0x645144;
const plan=[[6.721,-5.778],[5.837,-1.139],[.522,-1.526],[-2.564,-3.657],[-1.291,-6.536]];
const eave=[[7.102,-5.974],[6.112,-.839],[.447,-1.233],[-2.878,-3.506],[-1.418,-6.88]];

function hipped({face,box},h){
 const ridge=[[4.39,h+1.357,-3.59],[.082,h+1.357,-3.968]];
 const roof=eave.map(([u,v])=>[u,h,v]);
 const a=[0,0,1,1,1];
 const edge=([x,y,z],dy)=>[x,y+dy,z];
 for(let i=0;i<5;i++){
  const j=(i+1)%5,p=roof[i],q=roof[j],u=ridge[a[i]],v=ridge[a[j]];
  face(u===v?[p,q,u]:[p,q,v,u],i%2?0x5d625e:0x525650);
  face([p,q,edge(q,-.112),edge(p,-.112)],0x424744);
  face([edge(p,-.112),edge(q,-.112),edge(q,-.205),edge(p,-.205)],wood);
  const [x,z]=plan[i],[w,t]=plan[j];
  face([edge(p,-.205),edge(q,-.205),[w,h-.126,t],[x,h-.126,z]],shade);
  // Cap the sloping hips, including the chamfer at the bend.
  const dx=u[0]-p[0],dz=u[2]-p[2],len=Math.hypot(dx,dz);
  const lip=(s,[x,y,z])=>[x+s*dz*.076/len,y+.014,z-s*dx*.076/len];
  for(const s of [-1,1])face([lip(s,p),lip(s,u),edge(u,.116),edge(p,.116)],0x707672);
 }
 const [p,q]=ridge;
 for(const s of [-1,1]){
  const side=([x,y,z])=>[x,y,z+s*.127];
  face([side(p),side(q),edge(q,.195),edge(p,.195)],0x626963);
 }
 for(const [x,y,z]of ridge)box(x,y+.077,z,.166,.213,.264,0x474843);
}

function frontage({face},i,bottom){
 const [x,z]=plan[i],[u,v]=plan[i+1],len=Math.hypot(u-x,v-z);
 const p=(s,y,d)=>[x+((u-x)*s+(v-z)*d)/len,y,z+((v-z)*s-(u-x)*d)/len];
 // The downhill stone plinth gets taller at the bend.
 for(let k=0;k<7;k++){
  const top=.115-.264*k,lo=Math.max(bottom,top-.245);
  if(top<=bottom)break;
  for(let j=-(k%2)*.347;j<len;j+=.723){
   const a=Math.max(0,j),b=Math.min(j+.709,len);
   if(b>a)face([p(a,lo,.012),p(b,lo,.012),p(b,top,.012),p(a,top,.012)],0x998f80,.69+.17*Math.cos(3*j+k));
  }
 }
 const bays=Math.round(len/2.08);
 for(let j=0;j<=bays;j++){
  const c=THREE.MathUtils.clamp(j*len/bays,.071,len-.071);
  face([p(c-.065,.134,.076),p(c+.065,.134,.076),p(c+.065,2.569,.076),p(c-.065,2.569,.076)],wood);
  for(const s of [-1,1]){
   const a=c+s*.065;
   face([p(a,.134,0),p(a,.134,.076),p(a,2.569,.076),p(a,2.569,0)],shade);
  }
 }
 for(const [y,tint]of [[2.455,bark],[2.402,shade]]){
  face([p(0,y,.048),p(len,y,.048),p(len,y-.071,.293),p(0,y-.071,.293)],tint);
 }
 face([p(0,2.395,.293),p(len,2.395,.293),p(len,2.329,.293),p(0,2.329,.293)],wood);
}

export function returnResidence(root,features,surfaces,materials,colliders){
 const b=features.buildings.find(o=>o.id===id);
 if(b?.tags?.building!=='yes'||b.points.length!==6)return null;
 const [a,p]=b.points.slice(1,3);
 if(Math.hypot(p[0]-1105.966,p[2]+265.92)>.04||Math.hypot(a[0]-1101.094,a[2]+269.371)>.04)return null;
 const yaw=Math.atan2(p[2]-a[2],a[0]-p[0]),c=Math.cos(yaw),s=Math.sin(yaw);
 const world=(x,z)=>[p[0]+x*c+z*s,p[2]-x*s+z*c];
 const samples=plan.map(pt=>surfaces.renderedFloor(...world(...pt)));
 if(!samples.every(Number.isFinite))return null;
 const floor=surfaces.renderedFloor(...world(2,-3.687));
 if(!Number.isFinite(floor))return null;
 const low=Math.min(...samples)-floor-.474;
 const parts=precinctPanels(),group=new THREE.Group();
 group.position.set(p[0],floor,p[2]);group.rotation.y=yaw;
 // Reserve the inferred posts along the two public facades. The angled
 // road-facing wall is set inside the mapped outline to clear its lintels.
 timberWalls(parts.face,plan,low,0,2.803,'residence');
 for(const i of [0,1,2,3])frontage(parts,i,low);
 hipped(parts,2.948);
 for(let i=0;i<plan.length;i++){
  const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length];
  const mid=world((x+u)/2,(z+v)/2),angle=yaw+Math.atan2(z-v,u-x);
  colliders.push({type:'box',args:[...mid,Math.hypot(x-u,z-v)*.5,.087,angle,floor+low,floor+2.754,'valley_residence']});
 }
 const triangles=parts.finish(group,materials,'North return · hillside residence');
 root.add(group);
 return {id,triangles,batches:1,level:floor};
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

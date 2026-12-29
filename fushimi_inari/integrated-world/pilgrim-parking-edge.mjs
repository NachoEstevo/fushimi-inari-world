import * as THREE from 'three';
import {clipConvex} from './entrance-area-surfaces-layout.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {hedgeTop} from './inari-jizo.mjs';
import {streetLines} from './inari-utility-lines.mjs';
import {streetBeam} from './keihan-rail-parts.mjs';

const zinc='#646b69',pine='#685341',sash='#454845',cement='#8d8981';

// OSM includes the eaves. At the bend of 305218202 the roof projects
// over the edge of the 3 m service alley. The closed walls and their
// colliders stop short of both paved shoulders.
function wallLine(spec){
 const {points,parking}=spec;
 const wall=points.map(p=>p.slice());
 if(parking==='wing'){
  wall[1][2]=80.254;wall[2][2]=80.404;
  wall.splice(3,2); // the roof has an 18 mm step
 }else if(parking==='store'){
  wall[0][2]=80.41;wall[1][2]=80.95;
  wall[1][0]=-97.96;wall[2][0]=-98.13;wall[3][0]=-98.32;
 }else if(parking==='house'){
  wall[0][0]=-93.91;wall[1][0]=-93.56;
  wall[2][0]=-93.55;wall[7][0]=-93.94;
 }else if(parking==='return'){
  wall[0][0]=-94.02;wall[3][0]=-94.06;
 }
 return wall;
}

// Split the two inclined planes before triangulating. Both the stepped
// bay at 619 and the rear recess at 102 stay inside the survey.
function roof(spec,floor,h){
 const d=merchantDisplay([0,0],[0,1],floor);
 const {points,height,parking}=spec,along=parking==='return'||parking==='wing';
 const ring=points.map(([x,,z])=>along?[z,x]:[x,z]);
 const lows=ring.map(p=>p[1]),a=Math.min(...lows),b=Math.max(...lows),mid=(a+b)/2;
 const u=Math.min(...ring.map(p=>p[0]))-1,v=Math.max(...ring.map(p=>p[0]))+1;
 const p=([x,z],y)=>along?[z,y,x]:[x,y,z];
 const high=q=>p(q,height-(height-h-.16)*Math.abs(q[1]-mid)/(b-mid));
 const tint=parking==='shed'?'#d0d5ce':parking==='store'?'#939d9e':'#50595e';
 for(const [i,l]of ring.entries()){
  const r=ring[(i+1)%ring.length],split=(l[1]-mid)*(r[1]-mid)<0;
  const peak=[l[0]+(r[0]-l[0])*(mid-l[1])/(r[1]-l[1]||1),mid];
  const edge=split?[l,peak,r]:[l,r];
  for(let j=1;j<edge.length;j++){
   const f=edge[j-1],g=edge[j];
   d.quad(p(f,h+.044),p(g,h+.044),high(g),high(f),zinc,'board',.45,.91);
  }
 }
 for(const side of [a-1,b+1]){
  const part=clipConvex(ring,[[u,mid],[v,mid],[v,side],[u,side]]);
  for(const [i,j,k]of THREE.ShapeUtils.triangulateShape(part.map(q=>new THREE.Vector2(...q)),[])){
   d.triangle(high(part[i]),high(part[j]),high(part[k]),tint);
  }
 }
 return d.finish();
}

function shed(d,w,h,i){
 d.panel(0,h*.45,.081,w-.017,h*1.1,'shutter','#d6d9cd');
 d.block(0,.089,.095,w,.577,.09,cement,'tile','rail');
 for(const s of [-1,1])d.block(s*(w/2-.084),h*.48,.105,.087,h*1.04,.125,zinc,'paper','post');
 d.block(0,h-.069,.141,w+.198,.139,.296,zinc,'board');
 d.block(0,h-.158,.185,w+.21,.046,.128,'#424d50','paper','rail');
 if(i===2){
  // The north side sits directly behind the line of the retaining wall.
  ribbon(d,-.513,2.088,3.692,.479,5,true);
  d.block(1.978,1.968,.104,.744,.492,.112,sash,'board','post');
  d.panel(1.978,1.968,.167,.682,.398,'shutter','#7b8179');
  for(const x of [-2.725,1.531,2.721])d.block(x,1.489,.087,.079,2.388,.058,zinc,'board','post');
  serviceRun(d,-w/2+.112,h-.124,false);
 }else if(i===1){
  d.block(0,1.329,.099,2.44,2.506,.112,sash,'board','post');
  d.panel(0,1.324,.165,2.301,2.421,'shutter','#c0c4bf');
  d.block(0,2.485,.163,2.47,.259,.314,zinc,'linen');
  d.panel(0,.113,.183,2.306,.08,'paper',sash);
 }else if(i===3){
  serviceRun(d,-1.421,h-.09,false);
  d.block(.416,1.557,.147,.531,.699,.206,'#727a70');
  d.panel(.416,1.667,.262,.383,.202,'blinds');
  d.block(.416,.756,.117,.062,1.061,.071,sash,'paper','post');
  d.panel(-.52,2.173,.112,1.12,.39,'shutter',sash);
 }
}

function alleyWall(d,w,h,kind,i){
 const dwelling=kind==='house'||kind==='return',light=kind==='store'||kind==='house';
 const tint=light?'#ded8cb':'#c2b19b';
 d.panel(0,h*.459,.078,w-.023,h*1.074,dwelling?'wall':'shutter',tint);
 d.panel(0,.071,.098,w,.937,'tile',cement);
 d.block(0,h-.085,.157,w+.152,.122,.348,light?zinc:pine,'board','rail');
 if(dwelling){
  const main=kind==='house'?i===2:i===3;
  const sashWidth=Math.min(w*.688,kind==='return'?2.85:3.44);
  ribbon(d,w*.057,h-.993,sashWidth,1.172,main?3:2,true);
  d.block(0,h*.492,.14,w,.147,.242,pine,'board','rail');
  if(main){
   d.panel(0,1.58,.107,w-.271,1.948,'slats','#967e70');
   d.block(.117,2.461,.191,w-.087,.112,.41,pine,'board','rail');
  }else d.panel(-w*.068,1.76,.103,w*.614,.71,'blinds','#bcc7bf');
 }else if(i===0&&kind==='store'){
  d.block(0,h-.286,.11,w-.536,.299,.109,sash,'board','post');
  for(const s of [-1,0,1]){
   const x=s*w*.305;
   d.panel(x,1.481,.099,w*.26,2.116,'board','#a1a49c');
   d.panel(x,h-.286,.189,w*.246,.216,'blinds','#bdc7c1');
   d.panel(x,2.037,.142,w*.227,.497,s?'shutter':'glass','#88918f');
  }
 }else{
  d.panel(0,h*.572,.112,w-.63,.873,'blinds','#b5c1bd');
  d.block(0,h*.572+.442,.144,w-.39,.082,.254,sash,'board','rail');
 }
 if(w>4.1)serviceRun(d,w/2-.173,h-.126,false);
}

// The public side ends at point 2 in inari-parking-border. Continue only
// the two remaining surveyed runs. Low concrete carries timber screening.
function fence(d,a,b,ground,colliders,retaining){
 const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz),n=Math.ceil(w/2.07);
 const curb=retaining?.69:.347,top=retaining?1.53:2.019;
 const at=(i,h,s=0)=>{
  const x=a[0]+dx*i/n,z=a[1]+dz*i/n;
  return [x+dz*s/w,ground(x,z)+h,z-dx*s/w];
 };
 const dark='#433736',beam=(a,b,r)=>streetBeam(d.quad,d.triangle,a,b,r,dark);
 const first=retaining?1:0;
 for(let i=first;i<=n;i++)beam(at(i,curb-.052),at(i,top),.064);
 for(let i=0;i<n;i++){
  const left=(h,s)=>at(i,h,s),right=(h,s)=>at(i+1,h,s);
  for(const s of [-.112,.112]){
   d.quad(left(-.138,s),right(-.138,s),right(curb,s),left(curb,s),'#a09e99','wall',.25,1);
  }
  d.quad(left(curb,-.112),right(curb,-.112),right(curb,.112),left(curb,.112),'#b0ada4');
  d.quad(left(curb),right(curb),right(top),left(top),'#796961','slats',.44,.814);
 }
 beam(at(0,top),at(n,top),.086);
 for(const i of [0,n])d.quad(at(i,-.138,-.112),at(i,-.138,.112),at(i,curb,.112),at(i,curb,-.112),cement);
 const y=ground(...a),v=ground(...b);
 colliders.push({type:'box',args:[a[0]+dx/2,a[1]+dz/2,w/2,.112,Math.atan2(-dz,dx),
  Math.min(y,v)-.18,Math.max(y,v)+top,'pilgrim_parking_edge']});
}

function southBorder(ground,barriers,colliders){
 const line=barriers?.ways?.find(w=>w.id==='way/1158581157')?.points;
 if(line?.length!==5||line[2][0]!==-97.756||line[2][1]!==49.782||line[3][0]!==-82.157||
  line[3][1]!==49.782||line[4][0]!==-82.157||line[4][1]!==64.821)return null;
 const d=merchantDisplay([0,0],[0,1],0);
 fence(d,line[2],line[3],ground,colliders,true);
 fence(d,line[3],line[4],ground,colliders,true);
 // Private lot edge, following the southern indentation in way/626313864.
 fence(d,[-95.977,65.189],[-71.146,65.589],ground,colliders,false);
 const posts=[[-94.96,65.94,-.786],[-71.944,66.13,-.826]];
 streetLines(d,posts,ground,true,60,70);
 for(const [x,z]of posts)colliders.push({type:'cylinder',args:[x,z,.156,ground(x,z)-.13,ground(x,z)+9.16,'pilgrim_parking_post']});
 // The tree here shares the leaf batch in inari-parking-border.
 const x=-82.992,z=54.45,y=ground(x,z);
 colliders.push({type:'cylinder',args:[x,z,.203,y-.19,y+3.49,'pilgrim_parking_tree']});
 for(const z of [61.81,63.35])hedgeTop(d,x,ground(x,z)-.049,z,1.298,1.908+.319*Math.sin(z));
 return d.finish();
}

export function parkingEdge(spec,floor,ground,barriers,colliders){
 const {parking,height}=spec,walls=wallLine(spec);
 const h=height-({shed:.38,store:.406,wing:.963,house:.881,return:1.106})[parking];
 const parts=[roof(spec,floor,h)];
 for(const [i,[x,,z]]of walls.entries()){
  const [u,,v]=walls[(i+1)%walls.length],dx=u-x,dz=v-z,w=Math.hypot(dx,dz);
  if(w<2.22||parking!=='shed'&&dx<-.8*w)continue;
  const d=merchantDisplay([(x+u)/2,(z+v)/2],[dz/w,-dx/w],floor);
  if(parking==='shed')shed(d,w,h,i);
  else alleyWall(d,w,h,parking,i);
  parts.push(d.finish());
 }
 const border=parking==='shed'&&southBorder(ground,barriers,colliders);
 if(border)parts.push(border);
 return {parts,walls,eaveHeight:h,evidence:{id:spec.id,reference:'docs/azumamaro-court.md',estimated:'secondary walls and roof pitch'}};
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

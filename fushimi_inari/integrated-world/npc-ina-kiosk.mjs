import {merchantDisplay} from './keihan-merchant-display.mjs';
import {streetBeam} from './keihan-rail-parts.mjs';
import {inariStreetParcel} from './inari-street-survey.mjs';
import {teaTerrace} from './npc-ina-terrace.mjs';

const cream='#eee3cd',shadow='#453a33',metal='#8f9995',charcoal='#323238';

// The gable faces Honmachi, with an open return toward the terrace. Keep
// the short fascia separate from the small, raised standing seams.
function roof(d){
 for(const s of [-1,1]){
  const point=(u,v,lift=0)=>[s*u,3.391-u*.783+lift,v];
  const plane=(a,b,h,v,k,tint,material)=>d.quad(point(a,v,h),point(b,v,h),point(b,k,h),point(a,k,h),tint,material);
  plane(0,1.575,0,.493,-4.273,charcoal,'board');
  plane(0,1.575,-.087,.493,-4.273,cream);
  for(const v of [.493,-4.273])d.quad(point(0,v,-.087),point(1.575,v,-.087),point(1.575,v),point(0,v),cream);
  for(let j=0;j<=15;j++){
   const v=.486-j*.317;
   d.quad(point(0,v),point(1.575,v),point(1.575,v,.035),point(0,v,.035),'#62646a');
  }
  d.block(s*1.561,2.103,-1.892,.114,.125,4.89,charcoal,'board');
  for(const v of [-3.759,-1.605,-.059])d.block(s*1.388,2.057,v,.335,.08,.08,cream);
 }
 d.block(0,3.401,-1.894,.154,.102,4.817,'#54565c');
 for(const z of [-3.936,-.019])d.triangle([-1.176,2.353,z],[1.176,2.353,z],[0,3.32,z],cream);
 d.block(0,2.238,-1.977,2.372,.324,3.927,cream,'shutter');
 d.block(0,2.658,.009,.758,.306,.095,shadow);
 d.panel(0,2.658,.062,.734,.286,'inaSoft');
 for(const u of [-.128,.128])streetBeam(d.quad,d.triangle,[u,2.955,-.018],[u,2.934,.089],.057,shadow,6,true);
}

function structure(d,counter){
 const w=counter.width,depth=counter.depth,height=counter.height;
 d.block(0,.093,-1.957,2.293,.48,3.906,'#99968e','linen','post');
 d.block(0,.578,-1.947,2.348,.572,3.915,cream,'shutter','post');
 d.block(0,.339,-1.952,2.403,.059,3.957,shadow,'board','post');
 d.panel(0,1.12,-3.939,2.33,2.558,'shutter',cream);
 d.quad([-1.151,0,0],[1.151,0,0],[1.151,0,-1.25],[-1.151,0,-1.25],shadow,'board');
 d.quad([-1.151,0,-1.25],[1.151,0,-1.25],[1.151,.125,-3.923],[-1.151,.125,-3.923],shadow,'board');
 d.block(0,height-.034,0,w,.068,depth,metal);
 d.block(1.234,height-.034,0,.368,.068,depth,metal);
 d.block(1.133,height-.035,-1.356,.57,.07,2.072,metal);
 d.block(0,height-.047,.324,2.096,.021,.015,'#667271','paper','rail');
 d.block(0,2.111,-.306,1.518,.077,.084,'#e1d9c1','paper','rail');
 // The dark jambs and header surround real openings. Neither window
 // contains an opaque display card in front of the person at the till.
 for(const s of [-1,1]){
  d.block(s*1.039,1.49,-.202,.255,1.185,.379,cream,'shutter','post');
  d.block(s*.884,1.492,-.038,.056,1.164,.119,shadow,'board','post');
  d.block(s*1.157,1.492,-.391,.054,1.164,.081,shadow,'board','post');
  d.block(s*1.114,1.485,-2.994,.111,1.194,1.886,cream,'paper','post');
  d.block(s*1.151,1.493,-2.057,.056,1.168,.082,shadow,'board','post');
 }
 d.block(-1.105,1.492,-1.22,.117,1.162,1.67,shadow,'paper','post');
 d.block(0,2.077,-.042,2.089,.065,.099,shadow,'board','rail');
 d.block(0,1.476,-3.849,2.279,2.207,.146,'#625248','board','post');
 d.panel(0,1.137,-3.768,2.124,1.128,'board','#816e56');
 d.panel(.399,1.478,-3.755,1.326,.737,'bottles','#c6ba97');
 d.block(0,1.066,-3.601,2.189,.068,.403,metal);
 d.block(0,1.915,-3.621,2.22,.059,.357,shadow,'board','rail');
 d.block(-.668,1.414,-3.518,.541,.652,.498,'#a6b4ae');
 for(const u of [-.769,-.57]){
  d.block(u,1.529,-3.237,.086,.12,.136,charcoal,'paper','post');
  d.block(u,1.369,-3.205,.04,.219,.066,metal,'paper','post');
 }
 d.block(-.668,1.157,-3.243,.49,.058,.264,'#544e46','board','rail');
 for(let k=0;k<3;k++){
  const u=.281+.169*k,h=.216-.042*k;
  streetBeam(d.quad,d.triangle,[u,1.097,-3.503],[u,1.097+h,-3.503],.064,k===1?cream:'#84985b',6,true);
 }
 for(const s of [-1,1]){
  const u=s*.841;
  const p=(i,y)=>[u+.049*Math.sin(i*Math.PI/3),height+y,.212+.049*Math.cos(i*Math.PI/3)];
  for(let i=-1;i<5;i++){
   const id=i<1?s>0?'soyCup':'teaCup':'paper',tint=i<1?'#fff7d8':s>0?'#d1995c':'#719452';
   d.quad(p(i,0),p(i+1,0),p(i+1,.119),p(i,.119),tint,id,.63,1.14,tint,(i+1)%2*.5,(1+(i+1)%2)*.5);
  }
  for(let i=1;i<5;i++)d.triangle(p(0,.119),p(i,.119),p(i+1,.119),'#b78d57');
 }
 for(const [u,print] of [[-.994,'ujiTea'],[1.038,'matchaSample']])d.panel(u,1.405,.003,.178,.331,print);
 for(const [v,print]of [[-.187,'matchaSample'],[-2.492,'matcha'],[-3.263,'cone']]){
  const u=1.181,h=v===-.187?.143:.261;
  d.quad([u,1.146,v+h],[u,1.146,v-h],[u,1.792,v-h],[u,1.792,v+h],'#f3eedf',print);
 }
 for(let i=0;i<5;i++){
  const u=1.247,v=-1.743+.104*i,h=.119+.042*(i%3);
  streetBeam(d.quad,d.triangle,[u,height,v],[u,height+h,v],.042,i%3===0?cream:i%2?'#6e915a':'#ad7943',5,true);
 }
 roof(d);
}

// Kyotopi's street and terrace views establish the type and orientation.
// Neither a point of sale nor a public walk polygon is inferred from a
// generic gap. Require both neighbouring outlines and the mapped road.
export function inaKiosk(records,paths,ground,colliders){
 for(const id of ['way/795552055','way/305214940']){
  const b=records.find(v=>v.id===id);
  if(!b||!inariStreetParcel(id,b.points))return null;
 }
 const road=paths?.find(p=>p.id==='way/79699850');
 if(!road?.points.some(([x,,z],i,p)=>{
  const q=p[i+1];
  return q&&Math.hypot(x+157.407,z-10.342,q[0]+157.261,q[2]+82.343)<.018;
 }))return null;
 const x=-152.432,z=-18.31,y=Math.round((ground(x,z)+.039)*1000)/1000;
 if(!Number.isFinite(y))return null;
 const counter={x,y,z,width:2.1,depth:.64,height:.91};
 const d=merchantDisplay([x,z],[-1,0],y);
 structure(d,counter);
 const rear=3.94,front=counter.depth/2;
 const pending=[{type:'box',args:[x+(rear-front)/2,z,(rear+front)/2,1.175,0,y-.151,y+3.38,'ina_kiosk']}];
 teaTerrace(d,counter,ground,pending);
 const geometry=d.finish();
 if(!geometry.attributes.position.array.every(Number.isFinite)){geometry.dispose();return null;}
 colliders.push(...pending);
 return {geometry,counter};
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

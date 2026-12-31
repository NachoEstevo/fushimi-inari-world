import {frame,cornice,pillar,spandrel,bracket,deep,oak,paper,dark,paperLamp} from './kyoto-chionin-timber.mjs';
import {ashlar} from './kyoto-okazaki-timber.mjs';
import {sanmon,sanmonPaving,lowerGate} from './kyoto-okazaki-nanzen-gates.mjs';
import {axis,nanzenGate} from './kyoto-okazaki-profile.mjs';
import {nanzenFloor} from './kyoto-okazaki-grade.mjs';
import {footway} from './kyoto-okazaki-stone.mjs';
import {planted,canopy} from './kyoto-okazaki-gardens.mjs';

function chamber(p,ground,x,z,yaw,w,d,h,full=false,hatto=false){
 const q=frame(p,x,ground(x,z)+.099,z,yaw);
 ashlar(q,0,0,.77,w*.865,d*.856,3.936);
 q.box(0,h/2,0,d*.605,h-.552,w*.71,paper);
 const n=Math.ceil(w/4.799),step=w*.712/n;
 for(const s of [-1,1]){
  q.box(d*.347*s,h-1.247,0,.529,.413,w*.856,deep);
  for(let i=0;i<=n;i++){
   const v=(i-n/2)*step;
   pillar(q,d*.352*s,v,.689,h-1.901,hatto?.366:.171,full);
   if(full)bracket(q,d*.35*s,h-1.162,v,.463,s,2);
   if(i===n)continue;
   q.panel(s*(d*.3025+.04),h*.482,v+step/2,step-.053,h-2.052,i%3?'lattice':'door',paper,s*Math.PI/2);
   if(full&&i%2)paperLamp(q,s*d*.386,h-2.374,v+step/2,.231);
  }
  q.box(0,h*.486,s*w*.355,d*.604,h-.731,.341,deep);
  for(let j=-1;j<=1;j++){
   const u=d*j*.195;
   q.panel(u,h*.456,s*(w*.355+.189),d*.191,h-2.431,'lattice',paper,s>0?0:Math.PI);
  }
  spandrel(q,s*d*.368,h-.758,0,w*.808,.727,s);
 }
 cornice(q,0,h,0,w,d,d*.233,full);
 if(!hatto)return;
 q.box(0,h+2.48,0,d*.594,4.685,w*.605,deep);
 for(const s of [-1,1]){
  spandrel(q,d*.298*s,h+3.011,0,w*.596,1.903,s);
  for(let i=-2;i<=2;i++){
   q.panel(d*.298*s,h+2.152,i*w*.111,w*.106,1.614,'lattice',paper,s*Math.PI/2);
   if(full)bracket(q,d*.295*s,h+3.492,i*w*.111,.477,s,2);
  }
 }
 cornice(q,0,h+5.126,0,w*.898,d*.901,7.163,full);
}

function path(p,{source,ground},id,r){
 const vertices=source.paths.find(t=>t.id==='way/'+id).points;
 for(let i=1;i<vertices.length;i++){
  const [x,,z]=vertices[i-1],[a,,b]=vertices[i];
  if(Math.hypot(a-x,b-z)<1)continue;
  const level=(u,v)=>id===190876249&&u>1766.74?nanzenFloor(u,v,ground):ground(u,v)+.105;
  footway(p,axis(x,z,a,b),level,r);
 }
}

function walks(p,o){
 const {ground}=o;
 path(p,o,190876249,2.109);
 path(p,o,732000955,2.193);
 path(p,o,755376927,1.187);
 sanmonPaving(p,o);
 for(const d of [-37,-25,31,46,64,82]){
  for(const s of [-1,1]){
   const [x,z]=nanzenGate.at(d,s*3.959),y=ground(x,z);
   p.box(x,y+.16,z,.783,.413,.783,'#a6a598');
   p.beam([x,y+.308,z],[x,y+1.446,z],.167,'#928c7d',7);
   p.box(x,y+1.474,z,.733,.201,.733,'#838170');
   p.box(x,y+1.851,z,.492,.61,.48,'#514839');
   for(const j of [-1,1])p.panel(x,y+1.826,z+j*.252,.438,.412,'lantern',paper,j>0?0:Math.PI);
   p.box(x,y+2.127,z,1.035,.177,1.053,'#74776a');
   p.box(x,y+2.261,z,.531,.149,.537,'#6d7060');
   p.beam([x,y+2.318,z],[x,y+2.603,z],.111,'#807f71',6,true);
  }
 }
}

function moat(p,o){
 const {ground,source,plan}=o;
 const stream=source.water.find(t=>t.id==='way/732000952').points;
 for(let i=1;i<stream.length;i++){
  const [x,,z]=stream[i-1],[a,,b]=stream[i];
  footway(p,axis(x,z,a,b),(x,z)=>ground(x,z)+.018,.694,'paper','#3e584f');
 }
 for(const b of plan.bridges.slice(-3)){
  footway(p,b,(x,z)=>ground(x,z)+.125,b.left,'paver');
  for(const s of [-1,1]){
   const pt=(u,h)=>{
    const [x,z]=b.at(u,s*b.left);return [x,ground(x,z)+h,z];
   };
   p.beam(pt(0,.616),pt(b.d,.616),.069,deep);
   for(const u of [0,b.d])p.beam(pt(u,-.103),pt(u,.768),.105,oak,5,true);
  }
 }
}

export function nanzenjiSite(o){
 const {ground,source,cover,plan}=o;
 for(const id of [190876301,292177687]){
  const points=plan.outlines.get(id),floor=ground(...points[0]);
  cover.push({id:'nanzenji-'+id,floor,roofY:floor+(id===190876301?5.531:4.116),points});
 }
 const trees=planted(ground,[[1738,-4947,1895,-4921,5.327,6.561],[1745,-4909,1902,-4887,5.39,6.65],
  [1906,-4953,1983,-4938,5.137,7.316],[1956,-4931,1974,-4886,4.346,6.25]],source.paths,
  (x,z,r)=>Math.abs(nanzenGate.t(x,z))<r+4.39||x>1800&&x<1834&&z< -4889&&z> -4943);
 return [
  ['Sanmon',1818,-4914,12,25,182,(p,full)=>sanmon(p,ground,full),68],
  ['Chūmon',1731,-4903,6,24,129,p=>{lowerGate(p,ground,true);lowerGate(p,ground,false);}],
  ['Hattō',1927,-4910,18,20,207,(p,full)=>chamber(p,ground,1926.984,-4909.787,
   Math.PI+nanzenGate.yaw,33.28,27.561,7.65,full,true),59],
  ['Monastery',1983,-4906,33,45,114,p=>{
   chamber(p,ground,1989.98,-4932.7,Math.PI,34.144,24.751,5.71);
   chamber(p,ground,1996.75,-4882.36,Math.PI,34.92,30.23,6.815);
   chamber(p,ground,1984.73,-4907.74,-Math.PI/2,27.01,11.11,4.391);
  }],
  ['Nanzen-in',1939,-4831,37,32,134,p=>{
   chamber(p,ground,1943.15,-4806.39,Math.PI/2,47.67,22.73,5.093);
   chamber(p,ground,1904.23,-4861.64,0,21.135,15.366,4.673);
   chamber(p,ground,1957.59,-4857.63,Math.PI,11.768,8.133,3.944);
   const q=frame(p,1913.051,ground(1913.051,-4819.399),-4819.399,Math.PI/2);
   for(const s of [-1,1])pillar(q,0,s*1.351,0,2.629,.143,true);
   cornice(q,0,2.913,0,3.834,2.931,1.036,true);
  }],
  ['Sandō',1829,-4915,91,35,93,p=>walks(p,o)],
  ['Stream crossings',1835,-4879,153,8,83,p=>moat(p,o)],
  ['Nanzen-ji grove',1849,-4913,113,46,129,p=>canopy(p,o,trees,true,'Nanzen-ji grove')]
 ];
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

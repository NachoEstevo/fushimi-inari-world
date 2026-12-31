import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

const bronze='#775742';
const iron='#39454a',black='#1a292f',silver='#b9bdb6',concrete='#948e83',chalk='#dbd6c9';
const ivory='#f1efe4',sky='#66949e',blue='#24557d',warm='#ffefba';

// Separate sides of the Kyoto Line. Preserve clearances along the *rail*
// centrelines, even where the OSM platform polygons have narrow returns.
// Station layout: https://www.kintetsu.co.jp/soukatsu/kounai/toji.html
function railway(points,z){
 for(let i=1;i<points.length;i++){
  const [x,,a]=points[i-1],[u,,b]=points[i];
  if(z>=Math.min(a,b)&&z<=Math.max(a,b)&&a!==b)return x+(u-x)*(z-a)/(b-a);
 }
 throw new Error('Missing Kintetsu track at '+z);
}

function platform(p,ground,rail,side){
 const east=side>0,id=east?1098310210:1098310211;
 const polygon=rail.find(t=>t.id==='way/'+id).points;
 const track=rail.find(t=>t.id==='way/'+(east?27211402:445218720)).points;
 const start=Math.min(...polygon.map(q=>q[2])),end=Math.max(...polygon.map(q=>q[2]));
 const canopy=east?-1450.28:-1468.51;
 // The railhead is at bed + .149, the walking surface another 1.11 m up.
 function edge(z){
  const x=railway(track,z),y=ground(x,z)+6.129+1.11;
  const span=polygon.slice(1).reduce((w,[u,,b],i)=>{
   const [l,,a]=polygon[i];
   if(b===a||z<Math.min(a,b)||z>Math.max(a,b))return w;
   return Math.max(w,side*(l+(u-l)*(z-a)/(b-a)-x));
  },4.188);
  const at=(d,h)=>[x+side*d,y+h,z];
  return {at,span};
 }
 let prev;
 const n=Math.ceil((end-start)/10.7);
 for(let j=0;j<=n;j++){
  const z=start+(end-start)*j/n,current=edge(z),{at,span}=current;
  if(prev){
   const {at:a,span:w}=prev;
   p.quad(a(1.638,0),at(1.638,0),at(span,0),a(w,0),concrete);
   p.quad(a(1.87,.011),at(1.87,.011),at(2.19,.011),a(2.19,.011),'#e7bf52');
   p.quad(a(1.638,-1.38),at(1.638,-1.38),at(1.638,0),a(1.638,0),iron);
   p.quad(a(w,-1.38),at(span,-1.38),at(span,.98),a(w,.98),chalk,'paper',.46,.92);
   p.quad(a(1.638,-1.38),at(1.638,-1.38),at(span,-1.38),a(w,-1.38),concrete);
   p.quad(a(w+.025,.76),at(span+.025,.76),at(span+.025,.953),a(w+.025,.953),blue);
   if(z<canopy){
    for(let k=0;k<3;k++){
     const x=k/3,u=(k+1)/3;
     const b=(r,h)=>a(w,h).map((v,i)=>v*(1-r)+at(span,h)[i]*r);
     p.quad(b(x,.96),b(u,.96),b(u,2.06),b(x,2.06),'#879295','wood');
    }
    p.beam(at(span-.48,-7.733),at(span-.48,-1.13),.566,concrete);
   }
  }
  prev=current;
 }
 const {at,span}=edge(end);
 p.quad(at(1.638,-1.379),at(span,-1.379),at(span,.981),at(1.638,0),chalk);
 // Cantilevered platform roof and frosted clerestory. Keep the roof
 // separate from the contact wires above each rail.
 const count=Math.ceil((end-canopy)/8.18);
 prev=null;
 for(let j=0;j<=count;j++){
  const z=canopy+(end-canopy)*j/count;
  const {at:b,span:w}=edge(z);
  p.beam(b(w-.17,.694),b(w-.17,3.92),.13,silver);
  p.beam(b(w-.18,3.03),b(1.42,3.57),.115,iron,3);
  if(prev){
   const {at:a,span:v}=prev;
   p.quad(a(1.34,3.654),b(1.34,3.654),b(w+.19,4.118),a(v+.19,4.118),silver);
   p.quad(a(1.34,3.459),b(1.34,3.459),b(1.34,3.654),a(1.34,3.654),iron);
   p.quad(a(v+.19,3.813),b(w+.19,3.813),b(w+.19,4.118),a(v+.19,4.118),iron);
   p.quad(a(v,.963),b(w,.963),b(w,3.835),a(v,3.835),j%3?sky:ivory,j%3?'glass':'paper');
   p.quad(a(2.294,3.576),b(2.294,3.576),b(2.466,3.576),a(2.466,3.576),warm,'lamp');
  }
  prev={at:b,span:w};
 }
}

// Low steel girders carrying the line over Kujō. Preserve the 5.05 m
// underpass and the 1.638 m gap from each track centre to its platform.
function viaduct(p,ground,rail){
 const tracks=[445218720,27211402].map(id=>rail.find(t=>t.id==='way/'+id).points);
 const at=(i,z,d,h)=>{
  const x=railway(tracks[i],z);
  return [x+(i?d:-d),ground(x,z)+6.129+h,z];
 };
 const first=-1379.71,last=-1346.19,mid=(first+last)/2;
 for(const i of [0,1]){
  const span=(a,h,d,k,c)=>p.quad(at(i,first,a,h),at(i,last,a,h),at(i,last,d,k),at(i,first,d,k),c);
  span(1.438,-1.004,2.021,-1.004,concrete);
  span(2.02,-1.004,2.02,.973,'#688c83');
  span(2.02,.97,1.848,.97,'#a8bbb2');
  span(1.852,.97,1.852,-.204,'#63847e');
  for(const h of [-.914,.846])span(2.041,h,2.041,h+.111,iron);
  for(let j=0;j<=12;j++){
   const z=first+(last-first)*j/12;
   p.quad(at(i,z-.063,2.032,-1.004),at(i,z+.063,2.032,-1.004),at(i,z+.063,2.032,.97),at(i,z-.063,2.032,.97),'#a2b7ac');
  }
  const a=Math.atan2(railway(tracks[i],last)-railway(tracks[i],first),last-first)+(i?Math.PI/2:-Math.PI/2);
  p.box(...at(i,mid,2.077,0),5.098,2.006,.11,iron,a);
  p.panel(...at(i,mid,2.146,0),4.958,4.958/signAspect('toji'),'toji','#fff',a);
 }
 for(let j=0;j<=7;j++){
  const z=first+(last-first)*j/7;
  p.beam(at(0,z,1.936,-.917),at(1,z,1.936,-.917),.101,iron,3);
 }
 const masts=[-1542,-1511,-1479,-1447,-1415,-1383,last];
 for(let j=0;j<masts.length;j++){
  const z=masts[j],overRoad=z===last,w=overRoad?1.932:3.874;
  p.beam(at(0,z,w,6.734),at(1,z,w,6.734),.127,iron,3);
  for(const i of [0,1]){
   p.beam(at(i,z,w,overRoad?0:1.058),at(i,z,w,6.741),.126,iron,3);
   p.beam(at(i,z,0,5.182),at(i,z,0,6.726),.047,silver,3);
   if(!j)continue;
   const a=masts[j-1],b=(a+z)/2;
   p.quad(at(i,a,0,5.182),at(i,z,0,5.182),at(i,z,0,5.22),at(i,a,0,5.22),black);
   for(const t of [a,z])p.quad(at(i,t,0,6.252),at(i,b,0,5.822),at(i,b,0,5.859),at(i,t,0,6.289),iron);
  }
 }
}

function gates(f){
 const {box,face,shelf,p,pt}=f;
 for(let j=-2;j<=2;j++){
  const x=j*1.067;
  box(x,.457,-4.28,.303,.93,1.486,iron);
  box(x,.816,-4.279,.315,.25,1.485,silver);
  face(x,.572,-3.524,.294,.238,black);
  face(x,.888,-3.518,.172,.035,black);
  const out=j<1,c=out?'#73ea94':'#e2634c';
  if(out){
   face(x,.543,-3.512,.032,.084,c,'lamp');
   p.tri(pt(x-.068,.577,-3.51),pt(x+.068,.577,-3.51),pt(x,.647,-3.51),c,'lamp');
  }else face(x,.576,-3.51,.134,.036,c,'lamp');
  shelf(x,.946,-3.826,.243,.322,'#258cc0','lamp');
  face(x,.692,-3.513,.307,.046,blue);
 }
 for(const d of [-1,1]){
  const key=d>0?'toNara':'toKyoto';
  box(d*1.62,2.552,-4.661,2.396,.563,.172,black);
  f.panel(d*1.62,2.556,-4.563,2.309,2.309/signAspect(key),key);
  for(const u of [-.856,.856])box(d*1.62+u,3.463,-4.661,.042,1.318,.046,iron);
 }
}

function guide(p,ground,x,z){
 const at=(u,v)=>[x+u,ground(x+u,z+v)+.15,z+v];
 const pt=(u,v)=>[x+u,ground(x,z)+.151,z+v];
 // Follow the slight kink in way/1282807534 to the zebra crossing.
 const stripe=(u,d)=>at(u,3.033-.0878*(u-.532)+d);
 for(let j=0;j<10;j++){
  const u=j-5.83;
  p.quad(stripe(u,.139),stripe(u+1,.139),stripe(u+1,-.139),stripe(u,-.139),'#f9e09b','guide');
 }
 for(const u of [-5.83,4.17]){
  const tile=(d,h)=>{const q=stripe(u+d,h);q[1]+=.008;return q;};
  p.quad(tile(-.26,.277),tile(.26,.277),tile(.26,-.277),tile(-.26,-.277),'#ffe5a9','tactile');
 }
 for(let j=0;j<6;j++){
  const v=2.978-j;
  const p1=v>1?at:pt,p2=v>2?at:pt;
  p.quad(p1(.392,v),p2(.392,v-1),p2(.682,v-1),p1(.682,v),'#ffeda7','guide');
 }
 for(const v of [3.032,-2.992]){
  const q=v>0?at:pt;
  const tile=(u,d)=>{const pos=q(u,v+d);pos[1]+=.008;return pos;};
  p.quad(tile(.268,.293),tile(.804,.293),tile(.804,-.293),tile(.268,-.293),'#ffe5a9','tactile');
 }
}

function ticketHall(p,ground,block){
 const x=-1833.579,z=-1377.523,y=ground(x,z)+.105;
 guide(p,ground,x,z);
 const f=shopFrame(p,{x,z,a:0},y),{box,face,shelf,panel,jamb}=f;
 // Recess the gates beyond the level public sidewalk. The dark background
 // and lit steps imply the continuation into the paid area.
 box(0,2.11,-12.383,10.174,4.605,.41,black);
 face(0,2.16,-12.157,5.482,3.23,'#424c4c','glass');
 for(const d of [-1,1]){
  const u=d*3.816;
  for(let j=0;j<12;j++){
   const y=j*.184,v=-6.778-j*.288;
   face(u,y+.092,v,2.29,.184,'#666862','room');
   shelf(u,y+.181,v-.144,2.29,.288,chalk,'room',1,.66);
  }
  box(d*6.128,2.469,-8.079,1.266,5.433,14.411,concrete);
  block(x+d*6.128,z-8.079,1.266,14.411);
  box(d*4.187,2.057,-3.854,2.644,4.174,3.496,chalk);
  face(d*4.187,1.652,-2.094,2.51,1.376,iron);
  panel(d*4.187,1.652,-2.081,2.362,1.244,'glass');
  box(d*4.187,1.002,-1.956,2.65,.095,.332,bronze);
  for(const v of [-1,1]){
   face(d*4.187+v*.391,1.609,-2.061,.037,1.188,silver);
  }
  if(d<0)for(const a of [-.577,.577]){
   const k=d*4.187+a;
   face(k,1.49,-2.04,.949,1.191,ivory);
   panel(k,1.637,-2.013,.723,.493,'map');
   face(k,1.221,-2.009,.395,.055,black);
   face(k,1.089,-2.001,.606,.046,blue,'lamp');
  }
 }
 gates(f);
 block(x,z-4.282,5.086,1.514);
 box(0,4.524,-6.793,14.052,.743,13.629,'#696961');
 for(const v of [-1.41,-3.378,-5.381,-7.779,-10.42]){
  shelf(0,4.138,v,11.51,1.928,silver,'room',.59,.68);
  for(const u of [-3.421,0,3.421])shelf(u,4.117,v,2.396,.089,warm,'lamp');
 }
 // A shallow stone forecourt with the ticket line and tactile guide.
 for(let j=0;j<5;j++)for(let i=-1;i<=1;i++)shelf(i*4.293,.019,-.762-j*2.184,4.293,2.184,ivory,'paving',.85-j*.066,.785-j*.066);
 for(const d of [-1,1]){
  box(d*5.98,2.43,-.606,1.444,5.043,1.683,chalk);
  face(d*5.98,.528,.247,1.444,1.118,iron);
  face(d*5.98,1.239,.255,1.444,.126,blue,'room');
  box(d*5.98,3.517,.312,1.523,1.065,.169,iron);
  panel(d*5.98,3.517,.404,1.365,.918,'map');
  jamb(d*5.251,2.069,-.614,4.153,1.701,concrete);
 }
 box(0,4.628,.131,14.08,.515,.618,chalk);
 box(0,4.946,.082,14.486,.158,.993,iron);
 face(0,4.354,.443,13.871,.121,blue,'room');
 box(0,3.523,.062,4.181,1.796,.317,iron);
 panel(0,3.47,.239,4.002,4.002/signAspect('toji'),'toji');
 face(0,2.673,.237,3.943,.032,warm,'lamp');
}

export function tojiStation(p,ground,block,rail){
 for(const d of [-1,1])platform(p,ground,rail,d);
 viaduct(p,ground,rail);
 ticketHall(p,ground,block);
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

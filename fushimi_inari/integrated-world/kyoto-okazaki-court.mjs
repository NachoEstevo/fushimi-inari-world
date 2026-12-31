import {red,lacquer,pine,cream,gold,ink,granite,frame,
 palaceRoof,post,pendant,balcony,ashlar} from './kyoto-okazaki-timber.mjs';
import {heianFloor} from './kyoto-okazaki-grade.mjs';
import {otenmon,daigokuden,cornerPavilion} from './kyoto-okazaki-heian.mjs';
import {canopy,planted} from './kyoto-okazaki-gardens.mjs';

const south=-Math.PI/2;
const risers=[838.706,864.158,918.883,948.494];

// On the two sides of the gate the stair and the collision ramp share
// their midpoints. Use the same technique again for Ryūbi-dan.
function steps(p,x,w,z,v,n,ground){
 const tread=(v-z)/n;
 for(let i=0;i<n;i++){
  const a=z+(i+.5)*tread,y=heianFloor(x,a,ground);
  const k=Math.ceil(w/1.761);
  for(let j=0;j<k;j++){
   const l=x+w*(j/k-.5),r=l+w/k,b=a-tread/2,c=b+tread;
   const col=(i+j)%5?'#c8bfae':'#d6cdb8';
   p.quad([l,y,b],[r,y,b],[r,y,c],[l,y,c],col,'gravel');
  }
  const h=a-tread/2;
  p.quad([x-w/2,y-.185,h],[x+w/2,y-.185,h],[x+w/2,y,h],[x-w/2,y,h],granite);
  p.box(x,y-.028,h,w,.058,.039,'#e9deca');
 }
 for(const side of [-1,1]){
  const a=x+side*(w/2+.085);
  p.beam([a,heianFloor(x,z,ground)+.088,z],[a,heianFloor(x,v,ground)+.088,v],.16,granite,4,true);
 }
}

function tile(p,ground,x0,x1,z0,z1,w,raise,print,tint){
 const m=Math.ceil((x1-x0)/w),n=Math.ceil((z1-z0)/w);
 function pt(i,j){
  const x=x0+(x1-x0)*i/m,z=z0+(z1-z0)*j/n;
  return [x,ground(x,z)+raise,z];
 }
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  p.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),tint,print,.986,1);
 }
}

function plaza(p,{ground}){
 tile(p,ground,863.33,920.21,-5373,-5334.415,4.57,.114,'gravel','#efe5d7');
 tile(p,ground,831.81,953.41,-5442.52,-5375.511,5.63,.114,'gravel','#fffaee');
 tile(p,ground,838.351,954.111,-5496.31,-5443.477,5.319,.556,'gravel','#fff8e9');
 tile(p,ground,885.199,898.309,-5366.582,-5334.405,3.27,.131,'paver','#ede6d9');
 tile(p,ground,885.199,898.309,-5408.618,-5385.411,3.27,.128,'paver','#fcf4df');
 p.box(891.753,50.335,-5375.997,26.603,1.151,14.669,'#b6ab98');
 tile(p,ground,878.457,905.049,-5383.333,-5368.661,2.687,.973,'paver','#dad2bd');
 for(const s of [-1,1]){
  const start=s>0?-5366.582:-5385.411,end=s>0?-5368.661:-5383.333;
  steps(p,891.753,13.991,start,end,6,ground);
  const q=frame(p,891.753,50.935,-5375.997,south);
  for(const i of [-1,1])balcony(q,s*7.161,0,i*10.173,5.728,false);
  for(const j of [-1,1]){
   const x=891.753+j*6.826;
   p.beam([x,50.921,start],[x,51.78,end],.077,red,6);
   for(const z of [start,end])p.box(x,heianFloor(x,z,ground)+.468,z,.137,.978,.137,red);
  }
 }
 for(const x of risers)steps(p,x,3.707,-5442.484,-5443.495,3,ground);
 const y=heianFloor(891.73,-5443.495,ground);
 let a=831.791;
 for(const b of [...risers,956.08]){
  const l=b-a-1.959,x=a+l/2;
  p.box(x,y-.388,-5443.26,l,.772,.74,granite);
  p.box(x,y-.051,-5443.21,l,.113,.919,'#e7decf');
  balcony(frame(p,x,y,-5443.153,south),0,0,0,l,false);
  a=b+1.959;
 }
}

function colonnade(p,ground,x,z,yaw,w,d,roof=3.72){
 const y=heianFloor(x,z,ground),q=frame(p,x,y,z,yaw);
 q.box(0,-.516,0,d*.744,1.046,w,granite);
 q.box(-d*.242,roof*.4,0,.172,roof*.83,w,cream);
 const n=Math.ceil(w/4.376),r=w/n;
 for(let i=0;i<=n;i++){
  const v=w*(i/n-.5);
  q.box(d*.273,roof*.397,v,.219,roof*.789,.229,red);
  q.box(-d*.218,roof*.409,v,.206,roof*.821,.243,red);
  q.box(d*.248,roof*.749,v,1.119,.204,.298,lacquer);
  if(i===n)continue;
  q.panel(-d*.242-.098,roof*.409,v+r/2,r,roof*.766,'latticeRed',cream,south);
  if(i%2===0)pendant(q,d*.283,roof*.501,v+r/2,false,.211);
 }
 q.box(d*.274,roof*.207,0,.161,.119,w,red);
 q.box(d*.274,roof*.716,0,.245,.207,w,red);
 palaceRoof(q,0,roof,0,w+.193,d,1.341);
}

function auxiliary(p,ground,x,z,yaw,w,d,h,n){
 const y=heianFloor(x,z,ground),q=frame(p,x,y,z,yaw);
 ashlar(q,0,0,.538,w-.318,d-.544);
 q.box(0,h/2,0,.66*d,h-.299,.859*w,cream);
 for(const s of [-1,1]){
  q.box(s*d*.356,.786,0,.271,.31,w*.91,red);
  q.box(s*d*.356,h-.899,0,.362,.279,w*.953,lacquer);
  const v=w*.855/n;
  for(let i=0;i<=n;i++){
   const b=(i-n/2)*v;
   post(q,s*d*.353,b,.539,h-1.461,.196,false);
   if(i===n)continue;
   q.panel(s*(d*.33+.015),h*.497,b+v/2,v-.112,h-.993,
    i===Math.floor(n/2)?'shutter':'latticeRed',cream,-south*s);
  }
 }
 palaceRoof(q,0,h,0,w,d,d*.218);
}

function mizuya(p,{ground}){
 const x=867.826,z=-5346.888,y=ground(x,z)+.132,q=frame(p,x,y,z,0);
 ashlar(q,0,0,.178,8.126,5.715);
 for(const i of [-1,1])for(const j of [-1,1])post(q,i*1.881,j*3.118,.189,3.048,.182,true);
 palaceRoof(q,0,3.881,0,9.301,6.373,1.821,true);
 q.box(0,.444,0,2.33,.598,4.359,granite);
 q.box(0,.748,0,2.226,.056,4.229,'#407a71');
 for(const s of [-1,1]){
  q.box(s*1.116,.771,0,.211,.203,4.32,'#a9a694');
  q.box(0,.771,s*2.169,2.443,.21,.189,'#a9a694');
  pendant(q,0,2.688,s*2.207,true);
  for(let i=-3;i<=3;i++)q.beam([.415*s,.934,i*.511],[1.167*s,.934,i*.511],.029,gold);
 }
 q.beam([0,.611,0],[0,1.461,0],.193,pine,8,true);
 q.beam([0,1.453,0],[.589,1.298,0],.136,pine,6,true);
 q.beam([.539,1.281,0],[.543,.781,0],.023,'#c5ece4');
}

function orchard(p,o,trees){
 const {ground}=o;
 // The sakura is on the east side of the imperial dais, the tachibana on
 // the west. Four rail fences surround the trunks, outside the stairs.
 for(const [x,z,r] of [[877.96,-5478.63,2.939],[902.267,-5478.11,3.11]]){
  const h=heianFloor(x,z,ground);
  trees.push([x,z,r,h,h+r*1.154,Math.round(x*429),true]);
  p.box(x,h+.043,z,4.387,.124,4.387,'#797942');
  for(const i of [-1,1])for(const j of [-1,1])p.box(x+2.357*i,h+.498,z+2.357*j,.135,.951,.143,red);
  for(const i of [-1,1])for(const k of [.313,.848]){
   p.box(x+i*2.357,h+k,z,.109,.119,4.731,red);
   p.box(x,h+k,z+i*2.357,4.731,.119,.107,red);
  }
 }
 return canopy(p,o,trees,true,'Shin-en');
}

export function heianSite(o){
 const {ground,block,cover,plan,source}=o;
 const trees=planted(ground,[[828,-5548,860,-5466,5.512,7.411],[934,-5551,994,-5471,5.7,7],
  [956,-5476,975,-5353,4.8,6.332],[815,-5459,829,-5391,4.273,5.396],
  [839,-5356,861,-5339,3.82,5.628],[923,-5364,953,-5337,4.239,6.188]],source.paths);
 for(const x of [877.96,902.267])block(x,-5478.38,4.81,5.178);
 cover.push({id:'heian-otenmon',floor:50.935,roofY:55.483,points:plan.outlines.get(426155048)});
 for(const x of [875.889,906.732])cover.push({id:'heian-wing-'+x,floor:50.076,roofY:53.199,
  points:[[x-1.43,-5373],[x+1.43,-5373],[x+1.43,-5379],[x-1.43,-5379]]});
 return [
  ['Ōtenmon',891.75,-5376,14,8,209,otenmon,64],
  ['Daigokuden',889.6,-5497,22,14,194,(p,full)=>daigokuden(p,ground,full),68],
  ['Sōryūrō & Byakkorō',891,-5463,52,10,153,(p,full)=>{
   cornerPavilion(p,ground,933.167,-5463.3,full);
   cornerPavilion(p,ground,848.25,-5461.824,full);
  },53],
  ['Ryūbi-dan',891,-5415,63,82,98,p=>plaza(p,o)],
  ['Ceremonial chambers',891,-5417,61,21,138,p=>{
   auxiliary(p,ground,841.4,-5416.35,0,27.85,17.155,5.711,7);
   auxiliary(p,ground,941.71,-5418,Math.PI,29.35,18.149,5.711,7);
   colonnade(p,ground,952.033,-5388.218,Math.PI,30.351,4.613);
   colonnade(p,ground,832.728,-5388.384,0,32.447,4.618);
  }],
  ['Shinden',890,-5504,47,45,138,p=>{
   auxiliary(p,ground,889.351,-5523.707,south,32.786,15.643,6.733,7);
   auxiliary(p,ground,889.35,-5541.294,south,21.021,15.659,7.044,5);
   colonnade(p,ground,861.033,-5494.34,south,17.916,6.152);
   colonnade(p,ground,920.921,-5495.61,south,23.072,6.131);
   colonnade(p,ground,850.158,-5481.738,0,25.156,6.202);
   colonnade(p,ground,930.505,-5483.681,Math.PI,25.703,6.205);
  }],
  ['Chōzuya',886,-5363,67,31,117,p=>{
   mizuya(p,o);
   auxiliary(p,ground,862.437,-5373.56,0,17.599,6.371,4.143,4);
   colonnade(p,ground,852.986,-5376.488,-south,39.861,7.761);
   colonnade(p,ground,931.171,-5376.491,-south,43.586,7.817);
   for(const x of [875.889,906.732]){
    const q=frame(p,x,50.076,-5376.498,south);
    palaceRoof(q,0,3.73,0,6.564,7.944,1.452);
    for(const u of [-2.25,2.25])for(const v of [-1.828,1.828])post(q,u,v,0,3.124,.146,false);
   }
  }],
  ['Shin-en',894,-5450,75,105,121,p=>orchard(p,o,trees)]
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

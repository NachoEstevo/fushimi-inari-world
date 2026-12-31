import {drawKamoReach} from './kyoto-gojo-kamo.mjs';
import {islandFloor,upperPlan} from './kyoto-upper-kamo-access.mjs';
import {riverY,trailY} from './kyoto-upper-kamo-profile.mjs';
import {sanjoRail} from './kyoto-sanjo-bridge.mjs';
import {steppingStones} from './kyoto-kamo-stones.mjs';
import {clamp} from './kyoto-gojo-kamo-profile.mjs';

function delta(p,rows,ground){
 // Low gravel point where the two stepping stone paths meet, followed
 // by the long stair terrace that rises to Demachi and Kawai bridges.
 let last;
 for(const {left,right,z}of rows){
  if(!left)continue;
  const water=riverY(z),y=trailY(z),a=left+.62,b=right-.62;
  const mix=clamp((-z-6996)/15),h=x=>islandFloor(z,ground,x)-.018;
  const path=x=>[x,h(x),z];
  const r=Math.min((b-a)*.45,2.21),x=Math.max(a+r,Math.min(-84.12,b-r));
  const k=z< -7018?clamp((-z-7018)/16):0;
  const L=a+Math.min(23,(b-a)*.41),R=b-Math.min(23,(b-a)*.41);
  const top=k<1?[path(a),path(x-r),path(x+r),path(b)]:[path(a),path(L),path(R),path(b)];
  const row=[
   [left-1.35,water-.27,z],[left+.24,water+.316,z],...top,
   [right-.24,water+.316,z],[right+1.35,water-.27,z]
  ];
  if(!last){
   p.quad([a,water-.17,z+1.25],[b,water-.17,z+1.25],top[3],top[0],'#a99c7a','masonry');
   p.quad([a,y-.019,z+1.25],[b,y-.019,z+1.25],top[3],top[0],'#bdb092','grit');
  }else{
   const lawn=mix<.2?'#b5a585':z< -7070?'#849453':'#93a551';
   const inks=['#8b8771','#aeab96',lawn,'#cfbe9c',lawn,'#aeab96','#8b8771'];
   for(let i=0;i<7;i++){
    if(k>=1&&i===3||i===3&&z<=-6998&&z>=-7014)continue;
    p.quad(last[i],row[i],row[i+1],last[i+1],inks[i],i===1||i===5?'masonry':'grit',i===1?.59:.96,i===5?.59:1);
   }
  }
  last=row;
 }
 const point=(j,s,h)=>{
  const f=j/28,z=-6996-f*18,x=-84.12+s*2.21;
  return [x,h??islandFloor(z,ground,x)-.011,z];
 };
 for(let j=0;j<28;j++){
  const h=point(j+.5,1)[1];
  p.quad(point(j,-1,h),point(j,1,h),point(j+1,1,h),point(j+1,-1,h),'#cabda4','grit');
  p.quad(point(j,-1,h-.212),point(j,1,h-.212),point(j,1,h),point(j,-1,h),'#a99780');
 }
}

function weir(p,a,b){
 const [x,,z]=a,[u,,v]=b,len=Math.hypot(x-u,z-v);
 const point=(t,w,h)=>{
  const k=z+(v-z)*t+w;
  return [x+(u-x)*t,riverY(k)+h,k];
 };
 for(let i=0,n=Math.ceil(len/2.312);i<n;i++){
  const s=i/n,t=(i+1)/n,k=.45+.485*Math.sin(i*2.075)**2;
  p.quad(point(s,-.23,.045),point(t,-.23,.045),point(t,.34,.074),point(s,.34,.074),'#879286','grit');
  p.quad(point(s,.34,.074),point(t,.34,.074),point(t,k,.012),point(s,k+.21,.013),'#a0cdc1','grit');
  for(let j=0;j<3;j++){
   const m=s+(t-s)*(j+.5)/3;
   p.tri(point(m-.11/n,.437,.104),point(m+.12/n,.383,.099),point(m,.863+k*.753,.018),'#d7e3d8');
  }
 }
}
function rapids(p,source){
 for(const {points,tags}of source.water){
  if(tags.waterway!=='weir')continue;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i];
   if(x< -370||x>169||z> -6060)continue;
   weir(p,points[i-1],points[i]);
  }
 }
}

export function drawUpperKamo(group,surface,paint,cover,source,waterMaterial){
 const plan=upperPlan(source);
 const extras=plan.crossings.map(c=>({
  x:(c.x+c.u)/2,z:(c.z+c.v)/2,w:c.distance/2,d:Math.abs(c.v-c.z)/2+2,r:129,
  name:'Stepping stones · '+c.kind,draw:p=>steppingStones(p,c)
 }));
 if(source.riverbeds){
  extras.push({name:'Demachi Delta',x:-83,z:-7189,w:247,d:250,r:209,draw:(p,ground)=>delta(p,plan.rows,ground)});
  extras.push({name:'Riffles',x:-121,z:-6850,w:242,d:608,r:125,draw:p=>rapids(p,source)});
 }
 return drawKamoReach({group,surface,paint,cover,source,waterMaterial,plan,extras,
  rail:bridge=>bridge.id===27794399?sanjoRail:undefined});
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

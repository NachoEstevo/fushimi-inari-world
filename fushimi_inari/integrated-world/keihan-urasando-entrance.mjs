import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';

// The two mapped gates share the merchant batch. The entry photo shows a
// continuous swept coping above the lintel, a stone shoe and a dark sleeve.
function lintel(d,span,h,stone){
 const timber=stone?'#a6a498':'#c94327',cap=stone?'#787c73':'#343439';
 const half=span*.5+.61;
 const section=u=>{
  const y=h+.13*(u*u-1);
  return [
   [u*(half-.16),y-.354,.145],
   [u*(half-.114),y-.098,.145],
   [u*(half-.066),y-.098,.199],
   [u*half,y,.199]
  ];
 };
 const reverse=([x,y,z])=>[x,y,-z];
 const cuts=[-1,-.76,-.43,0,.43,.76,1];
 let left=section(cuts[0]);
 for(let j=1;j<cuts.length;j++){
  const right=section(cuts[j]);
  for(let i=0;i<3;i++){
   const a=left[i],b=right[i],c=right[i+1],e=left[i+1];
   const pigment=i===0?timber:cap;
   d.quad(a,b,c,e,pigment,'linen',.95,i===0?.77:1);
   d.quad(reverse(b),reverse(a),reverse(e),reverse(c),pigment,'linen',.95,i===0?.77:1);
  }
  d.quad(left[3],right[3],reverse(right[3]),reverse(left[3]),cap);
  d.quad(right[0],left[0],reverse(left[0]),reverse(right[0]),timber);
  left=right;
 }
 for(const side of [-1,1]){
  const [a,b,c,e]=section(side);
  for(const [low,high,tint]of [[a,b,timber],[b,c,cap],[c,e,cap]]){
   const l=side===1?low:reverse(low),r=side===1?high:reverse(high);
   d.quad(l,reverse(l),reverse(r),r,tint,'linen',.74,.87);
  }
 }
}

export function marketGate({source,center,t,span,y,streetHeight,box,put,pending}){
 const stone=source.material==='stone',key=stone?'stone':'red';
 const h=source.height,yaw=-Math.atan2(t[1],t[0]),[x,z]=center;
 const d=merchantDisplay(center,[-t[1],t[0]],y);
 lintel(d,span,h,stone);
 put(d.finish(),key);
 for(const p of [source.a,source.b]){
  const py=streetHeight(...p);
  const turn=(profile,material)=>{
   const geometry=new THREE.LatheGeometry(profile.map(([r,v])=>new THREE.Vector2(r,v)),12);
   put(geometry.translate(p[0],py,p[1]),material);
  };
  const top=y+h-py;
  turn([[.234,-.026],[.234,.073],[.193,.13],[.144,.13]],'stone');
  if(!stone)turn([[.183,.126],[.155,.68],[.157,.716],[.137,.716]],'dark');
  turn([[stone?.162:.143,stone?.12:.70],[.132,top-.39]],key);
  turn([[.128,top-.523],[.17,top-.495],[.17,top-.439],[.142,top-.408]],key);
  pending.push({type:'cylinder',args:[p[0],p[1],.19,py,y+h,'urasando_torii_pillar']});
 }
 box(span+.54,.183,.203,x,y+h-.876,z,key,yaw);
 box(.223,.404,.173,x,y+h-.634,z,key,yaw);
 // Locking wedges set against the outside faces of the columns.
 for(const side of [-1,1]){
  const u=side*(span/2+.174);
  box(.115,.054,.128,x+t[0]*u,y+h-.759,z+t[1]*u,key,yaw);
 }
}

// A chamfered plinth and a carved-out fire chamber. The stone recesses and
// holes are modelled so the opposite shop shows through when passing by.
export function entryLantern(center,normal,base){
 const d=merchantDisplay(center,normal,base),stone='#a6a79e',moss='#8e9586';
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
 const ring=(y,r)=>corners.map(([x,z])=>[x*r,y,z*r]);
 function steps(profile){
  let lower=ring(...profile[0]);
  for(const [y,r,tint=stone,lo=.76,hi=1]of profile.slice(1)){
   const upper=ring(y,r);
   for(let i=0;i<4;i++){
    const k=(i+1)%4;
    d.quad(lower[i],lower[k],upper[k],upper[i],tint,'linen',lo,hi);
   }
   lower=upper;
  }
  return lower;
 }
 const shelf=steps([
  [-.025,.302],[.14,.302,moss,.48],[.181,.264],[.181,.183,stone,1,.58],
  [.271,.183],[.329,.146],[1.142,.103,stone,.73,.59],
  [1.183,.159],[1.223,.159],[1.25,.237],[1.328,.237],[1.354,.206]
 ]);
 d.quad(...shelf,stone,'linen',.81,.72);
 const eave=ring(1.692,.192);
 d.quad(...eave.reverse(),moss);
 const peak=steps([
  [1.692,.192],[1.765,.332,moss,.51,.89],[1.802,.332,moss],
  [1.888,.173,moss],[1.978,.081],[2.008,.053],[2.044,.079],
  [2.083,.074],[2.143,.019]
 ]);
 d.quad(...peak,stone);
 for(let side=0;side<4;side++){
  const [nx,nz]=[[0,1],[1,0],[0,-1],[-1,0]][side];
  const p=(x,y,r)=>[nz*x+nx*r,1.523+y,-nx*x+nz*r];
  const points=corners.flatMap(([x,z],j)=>[[x,-z],j%2?[x,0]:[0,-z]]);
  const aperture=points.map(([x,y])=>{
   const r=side%2?.099:.118/Math.hypot(x,y);
   return [p(x*.157,y*.169,.157),p(x*r,y*r,.157),p(x*r*.88,y*r*.88,.114),p(x*.114,y*.169,.114)];
  });
  for(let j=0;j<aperture.length;j++){
   const [a,b,c,e]=aperture[j],[u,v,w,h]=aperture[(j+1)%aperture.length];
   d.quad(a,u,v,b,stone,'linen',a[1]>1.6?.5:.68,.88);
   d.quad(b,v,w,c,'#767268','linen',.85,.47);
   // The far inner wall is visible through a side opening.
   d.quad(c,w,h,e,'#514d44','linen',.82,.42);
  }
 }
 return d.finish();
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

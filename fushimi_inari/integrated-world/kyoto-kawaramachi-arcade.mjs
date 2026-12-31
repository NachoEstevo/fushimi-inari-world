import {shopFrame} from './kyoto-shop-wares.mjs';
import {laneX} from './kyoto-kawaramachi-lots.mjs';
import {aspect} from './kyoto-kawaramachi-prints.mjs';

const gold='#ccab66',iron='#514a42',milk='#fff3cb',mint='#4c6b5c';

// Join the last cross ribs above Nishiki. These two southern spans bend
// slightly towards the east as the centre lines approach Shijō Street.
export function arcadeCover(lane,ground,cover){
 const {x,start,end,w,h}=lane;
 const points=[];
 for(const side of [-1,1])for(const z of side===1?[end,start]:[start,end]){
  const a=laneX(lane,z);
  points.push([a+side*w,ground(a,z),z]);
 }
 const ys=points.map(q=>q[1]);
 cover.push({id:'market-gate-'+x,floor:Math.min(...ys)-.23,roofY:Math.max(...ys)+h+w*.751,points});
}

function entrance(f,lane,full){
 const {w,name,h}=lane,{face,panel,box}=f;
 const width=w*1.483,height=width/aspect(name);
 for(const sign of [-1,1]){
  const u=sign*(w-.288);
  box(u,h/2,0,.282,h+.271,.328,mint);
  box(u,.358,0,.457,.815,.41,iron);
  box(u,3.389,0,.352,.117,.369,gold);
  if(full)f.shaft([u,h-1.843,0],[u*.624,h+.571,0],.142,mint,5);
 }
 face(0,h-.563,.269,w*2-.131,1.652,mint);
 box(0,h-.728,.299,width+.221,height+.211,.124,iron);
 panel(0,h-.728,.366,width,height,name);
 for(const v of [-1,1])face(0,h-.728+v*(height*.5+.036),.393,width+.163,.066,gold,'lamp');
 if(full)for(let j=-6;j<=6;j++)face(j*w/7,h-1.513,.384,.097,.087,milk,'lamp');
}

export function arcadeSpan(p,ground,lane,a,b,full){
 const {w,h,end}=lane,wide=w>3,tone=wide?mint:iron;
 const n=8,k=Math.PI/6;
 const point=(z,t,offset=0)=>{
  const x=laneX(lane,z);
  return [x+Math.sin(t)*w,ground(x,z)+h+Math.cos(t)*w*.745+offset,z];
 };
 const floor=(z,sign)=>{
  const x=laneX(lane,z)+sign*w;
  return [x,ground(x,z)+.132,z];
 };
 for(let i=0;i<n;i++){
  const start=a+i*(b-a)/n,finish=a+(i+1)*(b-a)/n;
  for(let j=0;j<6;j++){
   const s=k*j-Math.PI/2,t=s+k;
   p.quad(point(start,s),point(finish,s),point(finish,t),point(start,t),wide?'#e4eef4':'#f1f0df','sky');
   p.quad(point(start,s,-.19),point(start,t,-.19),point(start,t,.021),point(start,s,.021),tone);
  }
  p.quad(floor(start,-1),floor(finish,-1),floor(finish,1),floor(start,1),'#dfd7c8','floor');
  const x=laneX(lane,start),f=shopFrame(p,{x,z:start,a:0},ground(x,start));
  if(i%2===1||full){
   f.box(0,h-.118,0,2*w,.213,.171,tone);
   for(const side of [-1,1]){
    const u=w*side*.68;
    f.shaft([u,h-.196,0],[u,h-.68,0],.037,iron,3);
    f.box(u,h-.708,0,.379,.22,.392,tone);
    f.shelf(u,h-.828,0,.372,.389,milk,'lamp');
    if(full)f.shaft([side*w*.916,h-.135,0],[side*.535,h+w*.674,0],.068,tone,4);
   }
  }
  if(full)for(const sign of [-1,1]){
   const u=w*sign*.91;
   f.face(u,h-.446,.021,.396,.483,tone);
   f.face(u,h-.453,.034,.212,.29,gold,'lamp');
  }
 }
 for(const sign of [-1,1]){
  const u=sign*.5*Math.PI;
  p.quad(point(a,u,-.016),point(b,u,-.016),point(b,u,-1.501),point(a,u,-1.501),tone);
 }
 if(b===end){
  const x=laneX(lane,end),f=shopFrame(p,{x,z:end,a:0},ground(x,end));
  entrance(f,lane,full);
 }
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

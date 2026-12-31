import {aisleX,sanjoZ,teramachi,shinkyogoku} from './kyoto-sanjo-access.mjs';
import {shopFrame,vessel} from './kyoto-shop-wares.mjs';
import {aspect} from './kyoto-sanjo-paint.mjs';

const black='#383637',green='#36604e',accent='#9c3633',gold='#d4a14b',warm='#fff0c9',lime='#dae3c8';
const trim='#bcb7a5',rose='#b25054';
export const arcadeRows=[
 {lane:teramachi,print:'tera',r:4.165,h:7.862,c:green,
  cuts:[-4615.676,-4579.884,-4546.117,-4516.822,-4478.394,-4448.322,-4414.475,-4381.63,-4347.204,-4311.515,-4280.301,-4255.556]},
 {lane:shinkyogoku,print:'shin',r:2.756,h:6.936,c:'#585448',
  cuts:[-4622,-4578.771,-4543.72,-4514.94,-4481.033,-4459.258,-4412.003,-4378.29,-4345.79,-4311.07,-4280.824,-4253.571]},
 {lane:null,print:'sanjo',r:3.486,h:7.397,c:'#776574',
  cuts:[-511.914,-476.783,-440.32,-400.438,-354.914]}
];
function center(o,t){
 if(o.lane===teramachi)return [aisleX(teramachi,Math.max(t,-4609.261)),t];
 return o.lane?[aisleX(o.lane,t),t]:[t,sanjoZ(t)];
}

export function arcadeCover(o,cover,ground){
 for(let i=1;i<o.cuts.length;i++){
  const a=o.cuts[i-1],b=o.cuts[i];
  const [x,z]=center(o,a),[u,v]=center(o,b);
  const y=ground(x,z),h=ground(u,v);
  const l=o.lane?o.r:0,w=o.lane?0:o.r;
  cover.push({id:o.print+'-'+i,floor:Math.min(y,h)-.62,roofY:Math.max(y,h)+o.h+o.r*.745,
   points:[[x-l,y,z-w],[x+l,y,z+w],[u+l,h,v+w],[u-l,h,v-w]]});
 }
}

// Keep the same rib spacing and profile across LODs. The glass and
// fins meet the two covered streets already running through Nishiki.
function vault(p,ground,o,a,b,full,section){
 const {lane,r,h,c}=o,n=Math.max(1,Math.round((b-a)/6.01));
 const roof=(t,u,y)=>{
  const [x,z]=center(o,t);
  return [lane?x+u:x,ground(x,z)+y,lane?z:z+u];
 };
 for(let i=0;i<n;i++){
  const s=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n;
  const at=(t,j,dy=0)=>roof(t,r*Math.sin(j*Math.PI/6),h+.745*r*Math.cos(j*Math.PI/6)+dy);
  for(let j=-3;j<3;j++){
   const tint=lane===teramachi?'#eff8f6':lane?'#fff3db':'#ece3de';
   p.quad(at(s,j),at(e,j),at(e,j+1),at(s,j+1),tint,'vault');
   p.quad(at(s,j,-.164),at(s,j+1,-.164),at(s,j+1,.042),at(s,j,.042),c);
  }
  for(const sign of [-1,1]){
   const u=sign*r;
   p.quad(roof(s,u,h),roof(e,u,h),roof(e,u*.884,h-.402),roof(s,u*.884,h-.402),c);
   if(full){
    p.quad(roof(s,u*.884,h-.402),roof(e,u*.884,h-.402),roof(e,u*.699,h-.402),roof(s,u*.699,h-.402),trim);
    p.quad(roof(s,u*.729,h-.412),roof(e,u*.729,h-.412),roof(e,u*.773,h-.412),roof(s,u*.773,h-.412),warm,'lamp');
   }
  }
  if((i+section)%2)continue;
  const bar=(l,t,v,d,w,col)=>p.quad(roof(s,l,t),roof(s,v,d),roof(s,v,d+w),roof(s,l,t+w),col);
  bar(-r,h-.236,r,h-.236,.189,c);
  for(const sign of [-1,1]){
   const u=sign*r;
   bar(u*.762,h-.14,u*.28,h+.598*r,.146,trim);
   if(!full)continue;
   bar(u*.612,h-.12,u*.621,h-.879,.083,c);
   const [x,y,z]=roof(s,u*.616,h-.924);
   p.box(x,y,z,.417,.21,.417,c);
   p.lens(x,y-.114,z,.201);
  }
 }
}

function overhead(p,ground,o,t,gate=false){
 const [x,z]=center(o,t),y=ground(x,z),a=o.lane?0:Math.PI/2;
 const f=shopFrame(p,{x,z,a},y);
 const {h,c,print}=o;
 const w=gate?5.714:o.lane===teramachi?4.06:3.268;
 const v=h-1.704,b=w/aspect(print);
 f.box(0,v,0,w+.236,b+.226,.117,gate?rose:c);
 for(const s of [-1,1]){
  f.shaft([s*w*.416,v+.12,0],[s*w*.416,h+.366,0],.035,c,4);
  p.panel(...f.pt(0,v,s*.065),w,b,print,'#fff',a+(s===1?0:Math.PI));
  if(!gate)continue;
  for(let i=0;i<8;i++){
   const t=i*Math.PI/8,q=t+Math.PI/8;
   const pt=(j,d)=>f.pt(Math.cos(j)*d,v+.669+Math.sin(j)*d*.534,s*.11);
   p.quad(pt(t,3.226),pt(q,3.226),pt(q,3.421),pt(t,3.421),rose,'room');
   p.quad(pt(t,3.042),pt(q,3.042),pt(q,3.217),pt(t,3.217),warm,'lamp');
  }
 }
}

function decoration(p,ground,o,t){
 const [x,z]=center(o,t),a=o.lane?0:Math.PI/2;
 const f=shopFrame(p,{x,z,a},ground(x,z));
 const large=o.lane===teramachi&&t< -4595;
 const r=large?.694:.316,h=large?5.706:o.h-1.863;
 for(const sign of large?[0]:[-1,1]){
  const u=o.r*sign*.601;
  f.shaft([u,h+r,0],[u,o.h+.511,0],.024,black,3);
  vessel(f,u,h,0,[
   [-1.316*r,r*.421],[-1.192*r,r*.459,black],[-.932*r,.81*r,accent,'lamp'],
   [.8*r,r,large?warm:sign===1?'#e3553c':lime,'lamp'],[1.176*r,.418*r,accent,'lamp'],[1.276*r,.44*r,black]
  ],black,large?12:7);
  for(const s of [-1,1]){
   const w=r*(large?.762:1.732),key=large?'night':o.print,b=w/aspect(key);
   f.p.panel(...f.pt(u,h-.046,s*r*.968),w,b,key,'#fff',a+(s>0?0:Math.PI));
  }
  f.shaft([u,h-r*1.311,0],[u,h-r*1.66,0],r*.074,gold,4);
 }
}

export function arcadeRun(p,ground,o,i,full){
 const {lane,cuts,r}=o,a=cuts[i-1],b=cuts[i],mid=(a+b)/2;
 // The two streets cross at Rokkaku. Carry the glass over the diagonal,
 // preserve the triangular opening on its southwest side.
 vault(p,ground,o,a,b,full,i);
 if(lane===teramachi&&i===1)decoration(p,ground,o,-4608.36);
 else if(i%3===2)overhead(p,ground,o,mid);
 else if(full&&(lane||i!==1))decoration(p,ground,o,mid);
 if(!lane&&i===cuts.length-1)overhead(p,ground,o,b-.242,true);
 if(lane===teramachi&&i===1)overhead(p,ground,o,a+.372);
 if(lane===shinkyogoku&&i===1)overhead(p,ground,o,a+.279);
 pavement(p,ground,lane,a,b,r);
}

export function pavement(p,ground,lane,a,b,r,road=false){
 const base=road?.102:lane?.126:.144;
 const n=Math.ceil((b-a)/3.347);
 const at=(t,u,y=0)=>{
  const [x,z]=road?[t,sanjoZ(t)]:center({lane},t);
  const l=x+(lane?u:0),k=z+(lane?0:u);
  return [l,ground(l,k)+base+y,k];
 };
 const strip=(v,w,l,t,col,key,height=0)=>{
  p.quad(at(v,l,height),at(w,l,height),at(w,t,height),at(v,t,height),col,key,1);
 };
 for(let i=0;i<n;i++){
  const v=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n;
  const key=road?'street':'floor',pale=road?'#c3c1b8':lane===teramachi?'#c7cbc4':'#e5dfdb';
  for(const s of [-1,1]){
   strip(v,w,0,s*r,pale,key);
   if(road){
    strip(v,w,s*(r-1.324),s*(r-1.214),'#f6f1de','paper',.021);
    continue;
   }
   const t=s*r*.654,q=s*r*.785;
   strip(v,w,t,q,lane===teramachi?'#665e59':'#b47755','paper',.011);
   strip(v,w,q,q+s*.069,'#fff1cf','paper',.014);
  }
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

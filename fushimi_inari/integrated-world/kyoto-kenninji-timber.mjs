import {frame} from './kyoto-kiyomizu-timber.mjs';

export const cedar='#79543a',charcoal='#392821',plaster='#eee0c6',ridge='#464a49',iron='#29302f',ash='#acaa9f';
const {PI}=Math;
// A hipped lower skirt supports a gable with exposed tie beams and
// bargeboards. At distance the gable, upturned corners and ridge remain.
export function roof(p,w,d,eave,rise,full,kind='tile'){
 const straight=kind==='gable'||kind==='copper',skirt=kind==='skirt',shingle=kind==='shingle';
 const span=w*.5,run=d*.5,tile=shingle?'bark':kind==='copper'?'grain':'kawara';
 const tint=kind==='copper'?'#517977':shingle?'#f1dfce':'#e7e9ea';
 const thick=Math.min(.668,.147+d*.024),curl=Math.min(1.593,span*(straight?.031:.092));
 const shoulder=straight?0:skirt?1:.568,setback=straight?0:Math.min(run*.627,span*.391);
 const cap=skirt?0:Math.min(1.33,span*.084),n=full?6:2;
 const level=t=>eave+rise*t*(.551+.449*t);
 const width=t=>span-setback*Math.min(1,t/(shoulder||1))+(t>shoulder?cap:0);
 function point(end,s,t,u,h=0){
  const x=width(t),z=run*(1-t);
  const y=level(t)+curl*u*u*u*u*(1-t)**2+h;
  return [x*(end?s:u),y,z*(end?u:s)];
 }
 for(const end of [false,true])for(const s of [-1,1]){
  if(straight&&end)continue;
  const at=(t,u,h)=>point(end,s,t,u,h);
  const rows=straight?[0,.557,1]:skirt?[0,1]:end?[0,shoulder]:[0,shoulder,1];
  for(let i=0;i<n;i++){
   const a=i*2/n-1,b=(i+1)*2/n-1;
   for(let j=0;j<rows.length-1;j++){
    const t=rows[j],k=rows[j+1];
    p.quad(at(t,a),at(t,b),at(k,b),at(k,a),tint,tile,j?.843:.68,1);
   }
   const rim=u=>at(0,u,-thick),inner=u=>{
    const [x,,z]=rim(u);return [x*.669,eave-thick-.144,z*.669];
   };
   p.quad(rim(a),rim(b),at(0,b),at(0,a),shingle?tint:'#e4e2dc',shingle?'bark':'endTiles',.65,1);
   p.quad(inner(a),inner(b),rim(b),rim(a),'#dfc19d','soffit',.56,.952);
   if(full)p.beam(rim(a),rim(b),Math.min(.104,thick*.27),shingle?cedar:ridge);
  }
  if(!end&&!straight)for(const sign of [-1,1]){
   p.beam(at(0,sign,.079),at(shoulder,sign,.079),thick*.315,ridge);
  }
 }
 if(skirt)return;
 p.box(0,eave-thick-.116,0,w*.684,.134,d*.684,charcoal);
 const x=width(shoulder),top=eave+rise;
 for(const s of [-1,1]){
  const out=x*s,peak=[width(1)*s,top,0],low=level(shoulder)-thick;
  const z=run*(1-shoulder);
  const pts=[[-z,low],[z,low],[0,top]];
  p.tri(...pts.map(([d,h])=>[out*.991,h,d]),plaster);
  for(const sign of [-1,1]){
   const corner=point(false,sign,shoulder,s);
   const inner=[out,low-.053,z*sign];
   p.quad(corner,peak,[peak[0],top-thick,0],inner,cedar,'grain');
   p.beam(inner,[peak[0],top-.171,0],thick*.393,charcoal);
   if(full)p.beam(corner,peak,thick*.271,shingle?cedar:ridge);
   if(full&&w>7)p.beam([out*.995,low,z*sign*.417],[out*.995,low+(top-low)*.537,z*sign*.417],.112,cedar);
  }
  p.beam([out*.995,low,-z],[out*.995,low,z],thick*.416,cedar);
  p.beam([out*.995,low,0],[out*.995,top,0],thick*.411,charcoal);
 }
 const r=width(1)+.137,k=Math.min(1,w/10);
 p.box(0,top+.137*k,0,2*r,.391*k,.529*k,ridge);
 if(full)p.box(0,top+.339*k,0,2*r+.671*k,.089*k,.638*k,'#737b77');
 for(const s of [-1,1]){
  p.box(r*s,top+.285*k,0,.454*k,.637*k,.715*k,ridge);
  if(full&&w>9)for(const t of [-1,1]){
   p.beam([r*s,top+.438*k,0],[r*s,top+1.118*k,.553*t*k],.137*k,iron,5,true);
  }
 }
}

// The posts and upper lintels cast a dark reveal over each printed
// door. Keep the central bays open for the reception corridor.
export function frontage(p,w,d,base,h,nx,nz,full,kind='lattice',door=0){
 for(let side=0;side<4;side++){
  const q=frame(p,0,0,0,side*PI/2),half=(side%2?w:d)/2;
  const n=side%2?nz:nx,len=side%2?d:w,bay=len/n,r=Math.min(.217,bay*.065);
  for(let i=0;i<n;i++){
   const x=(i+.5)*bay-len*.5;
   if(side===0&&Math.abs(x)<door*.5)continue;
   const print=kind==='lattice'&&Math.abs(x)<bay*.98&&side%2===0?'door':kind;
   const a=x-bay*.5,b=x+bay*.5,cut=base+h*.848;
   q.quad([a,base,half],[b,base,half],[b,cut,half],[a,cut,half],
    kind==='shoji'?'#f1e9d6':'#e4d1b5',print,.942,.641);
   q.panel(x,base+h*.896,half+.063,bay,h*.199,'bracket','#ab9177');
   if(full)q.box(x,base+h*.736,half+.092,bay,.124,.129,charcoal);
  }
  for(let i=0;i<n;i++){
   const u=i*bay-len*.5;
   q.beam([u,base,half],[u,base+h,half],r*1.238,cedar,full?7:4);
   if(full&&kind==='lattice'){
    q.box(u,base+.184,half,r*2.49,.368,r*2.49,'#3d3933');
    q.box(u,base+h*.869,half+.097,bay*.37,h*.086,.59,cedar);
   }
  }
  q.box(0,base+h,half,len+.233,.242,.341,charcoal);
 }
}
export function cappedWall(p,x,z,w,h,full,turn=false){
 const q=frame(p,x,0,z,turn?PI/2:0);
 q.box(0,h*.439,0,w,h*1.122,.377,plaster);
 q.box(0,.274,0,w,.754,.533,'#756f64');
 q.box(0,h-.095,0,w+.08,.197,.47,charcoal);
 const n=Math.ceil(w/(full?5.328:16));
 for(let i=0;i<n;i++){
  const a=w*(i/n-.5),b=a+w/n;
  for(const s of [-1,1]){
   q.quad([a,h,.441*s],[b,h,.441*s],[b,h+.226,0],[a,h+.226,0],'#e1e4df','kawara');
   q.panel((a+b)*.5,h-.072,.447*s,w/n,.149,'endTiles','#c5c6b8');
   if(full)q.panel((a+b)*.5,.311,.272*s,w/n,.611,'stone','#9b978f');
  }
 }
 q.box(0,h+.242,0,w+.14,.11,.176,ridge);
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

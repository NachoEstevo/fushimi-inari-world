import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';

const steel='#696765',cement='#a09b92',tile='#47545b',frame='#4d453c';
export const npcRoofRise=1.785;

export function tiledReturn(d,w,h){
 // A single stretch makes an individual brick more than a metre wide.
 // Align the cladding courses on the narrow and long faces of this house.
 const nx=Math.ceil(w/3.91),ny=6;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  d.panel(w*((i+.5)/nx-.5),h*(j+.5)/ny,.087,w/nx,h/ny,'brickField','#f1d6ba');
 }
}
export function npcGable(d,w,h,eave){
 const r=w/2+.21,mid=-3.154,a=.347,b=-6.651;
 for(const s of [-1,1]){
  const x=r*s;
  d.triangle([x,eave-.116,a],[x,eave-.116,b],[x,h-.137,mid],'#c5b4a1');
  for(const z of [a,b]){
   d.quad([x,eave-.151,z],[x,h-.161,mid],[x,h,mid],[x,eave,z],tile);
  }
 }
 for(const z of [a,b]){
  d.quad([-r,eave,z],[r,eave,z],[r,h,mid],[-r,h,mid],tile,'board');
  d.quad([-r,eave-.167,z],[r,eave-.167,z],[r,eave,z],[-r,eave,z],steel);
  d.quad([-r,eave-.168,z],[r,eave-.168,z],[r,eave-.168,z-.405*Math.sign(z)],[-r,eave-.168,z-.405*Math.sign(z)],'#957965');
 }
}

export function npcReturn(d,id,i,w,h){
 const clinic=id==='way/305215313',brick=id==='way/795552055';
 const distant=id==='way/305214944',timber=id==='way/305215282'||id==='way/305215314';
 const low=distant?5.65:0;
 const tint=clinic?'#e6e2d9':timber?'#c7af95':distant?'#cba997':'#d0c6b5';
 if(brick)tiledReturn(d,w-.022,h);
 else d.panel(0,(low+h)/2,.087,w-.022,h-low-.072,'wall',tint);
 d.block(0,h-.14,.139,w+.08,.11,.306,tile,'board','rail');
 if(!distant)d.panel(0,.129,.112,w,.789,'tile',cement);
 if(w<3.7||id==='way/795552054'){
  d.panel(0,h-.948,.122,w*.527,.537,'blinds',steel);
  return;
 }
 if(brick){
  const main=i===3;
  d.block(0,h-.286,.188,w+.083,.08,.457,steel,'paper','rail');
  if(main){
   // Pale brick return, rain hopper and a single high sash, set back
   // behind the two green flags. No second public opening on this side.
   ribbon(d,-w*.229,h-1.55,1.232,.967,2,true);
   d.block(-w*.274,2.577,.104,.382,.281,.243,cement,'board');
   for(const u of [-w*.397,w*.423])serviceRun(d,u,h-.185,false);
   d.panel(w*.098,1.693,.108,2.891,.479,'shutter',steel);
   d.block(w*.098,1.985,.149,3.053,.071,.211,frame,'board','rail');
  }else d.panel(0,h-.832,.121,1.248,.541,'blinds',frame);
  return;
 }
 const bays=Math.max(1,Math.floor(w/(distant?3.51:3.996)));
 const high=distant?h-1.582:clinic?h-1.413:h-1.147;
 for(let j=0;j<bays;j++){
  const x=w*((j+.5)/bays-.5);
  const span=Math.min(2.171,w/bays*.614);
  for(const y of [high,...(distant?[high-3.08]:[])]){
   d.panel(x,y,.13,span+.143,1.179,'board',frame);
   d.panel(x,y,.153,span,1.043,j%2?'window':'blinds','#c5caca');
   d.panel(x,y,.18,.065,1.043,'paper',steel);
   d.block(x,y-.619,.145,span+.219,.082,.272,frame,'board','rail');
  }
  if(distant)continue;
  d.panel(x,1.667,.105,span+.27,1.187,timber?'slats':'shutter',timber?'#7a5b50':'#a29e96');
 }
 d.block(0,distant?8.749:2.402,.109,w,.122,.202,timber?frame:steel,'board','rail');
 if(!distant&&w>5)serviceRun(d,w/2-.212,h-.225,!timber);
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

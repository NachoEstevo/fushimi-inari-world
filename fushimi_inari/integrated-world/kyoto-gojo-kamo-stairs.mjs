import {section} from './kyoto-gojo-kamo-profile.mjs';

// Match treads to the mitered strips used by the movement query. The
// walking support follows the line through the nosings continuously.
export function flight(p,a,ground,rows,atSection=section){
 const metal='#4f5e5a',stone='#ccc6b6',side='#a79e8a';
 for(const q of a.spans){
  const rise=q.stop-q.start;
  const n=Math.max(1,Math.ceil(q.d/(a.ramp?2.05:1.361)),
   a.ramp?0:Math.ceil((a.height(ground,q.stop)-a.height(ground,q.start))/.128));
  const step=k=>a.height(ground,q.start+rise*k/n);
  function at(j,w,h=step(j)){
   const f=j/n,s=f*q.d+w*(q.begin+(q.end-q.begin)*f);
   const x=q.x+q.dx*s-q.dz*w,z=q.z+q.dz*s+q.dx*w;
   return [x,h-.009,z];
  }
  for(let j=0;j<n;j++){
   const w=a.r,h=step(j),u=step(j+1),end=a.ramp?u:(u+h)*.5;
   const start=a.ramp?h:end;
   p.quad(at(j,-w,start),at(j,w,start),at(j+1,w,end),at(j+1,-w,end),stone,'grit');
   if(!a.ramp&&u>h+.001){
    p.quad(at(j,-w,h-.092),at(j,w,h-.092),at(j,w,start),at(j,-w,start),side);
    p.quad(at(j,-w,start+.003),at(j,w,start+.003),at(j+.101,w,start+.003),at(j+.101,-w,start+.003),'#dad1ac');
   }
   for(const d of [-1,1]){
    const x=d*w,left=at(j,x,h+.024),right=at(j+1,x,u+.024);
    const lower=v=>[v[0],a.low(v[2],a.east)-.194,v[2]];
    p.quad(left,right,lower(right),lower(left),side,'masonry');
   }
  }
  if(!rise)continue;
  for(const d of [-1,1]){
   const x=d*(a.r-.061);
   const sections=Math.max(1,Math.ceil(q.d/2.457));
   for(let j=0;j<sections;j++){
    const b=n*j/sections,c=n*(j+1)/sections;
    const [bx,,bz]=at(b,x),row=atSection(rows,bz);
    if((a.east?bx-row.e:row.w-bx)<1.13)continue;
    p.beam(at(b,x,step(b)-.092),at(b,x,step(b)+.92),.044,metal,4);
    if(j===sections-1)p.beam(at(c,x,step(c)-.083),at(c,x,step(c)+.92),.04,metal,4);
    for(const h of [.164,.53,.913]){
     p.beam(at(b,x,step(b)+h),at(c,x,step(c)+h),h===.164?.093:.042,h===.164?side:metal,4);
    }
   }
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

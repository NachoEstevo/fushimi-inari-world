// The sleeper boxes used to spend half their vertices on buried or hidden
// faces. Keep the profile and spacing but emit just top and long sides in
// one pass, leaving the triangle budget for running gear visible at KH34.
export function stationSleepers(parts,material,u){
 const faces=[];
 const panel=(a,b,c,d)=>faces.push(...a,...b,...c,...a,...c,...d);
 for(let v=-155;v<=20;v+=.78){
  const a=[u-1,-.1,v+.08],b=[u+1,-.1,v+.08],c=[u+1,-.1,v-.08],d=[u-1,-.1,v-.08];
  panel(a,b,c,d);
  panel([u-1,-.2,v+.08],[u+1,-.2,v+.08],b,a);
  panel([u+1,-.2,v-.08],[u-1,-.2,v-.08],d,c);
 }
 parts.sheet(faces,material);
}

export function undercarriage(parts,p,spec,center,lead){
 const {train,track,railTop}=spec;
 const radius=.36,railY=railTop+.03-train.floor,hubY=railY+radius;
 const tread=[],hubs=[];
 const count=lead?12:8;
 for(const truck of [center-6,center+6]){
  parts.box(2.09,.48,2.16,0,-.396,truck,p.dark);
  for(const side of [-1,1]){
   parts.box(.154,.174,1.89,side*.906,hubY+.034,truck,p.dark);
   for(const dz of [-.68,.68]){
    const x=side*track.gauge/2,z=truck+dz;
    const at=(i,d)=>{
     const a=i*Math.PI*2/count;
     return [x+d,hubY-Math.cos(a)*radius,z+Math.sin(a)*radius];
    };
    for(let i=0;i<count;i++){
     const a=at(i,-.063),b=at(i,.063),c=at(i+1,.063),d=at(i+1,-.063);
     tread.push(...a,...b,...c,...a,...c,...d);
     if(i>0&&i<count-1)hubs.push(...at(0,-.063),...a,...d,...at(0,.063),...c,...b);
    }
    if(lead){
     parts.box(.112,.158,.22,side*.99,hubY+.02,z,p.metal);
     parts.box(.065,.065,.134,side*1.04,hubY+.02,z,p.dark);
    }
   }
  }
 }
 parts.sheet(tread,p.metal);parts.sheet(hubs,p.dark);
 // The sill encloses the otherwise open full-height gap between bogies.
 parts.box(2.193,.36,7.34,0,-.325,center,p.dark);
 for(const sign of [-1,1]){
  parts.box(.117,.214,train.carLength-.29,sign*1.21,-.164,center,p.dark);
  if(lead)for(let k=-1;k<=1;k++){
   parts.box(.239,.402,2.22,sign*1.044,-.422,center+2.34*k,p.floor);
   parts.box(.049,.061,2.17,sign*1.182,-.515,center+2.34*k,p.dark);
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

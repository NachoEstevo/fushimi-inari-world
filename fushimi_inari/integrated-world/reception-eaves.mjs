import {roofHeight} from './roof-profile.mjs';

// The small upturned ends, louvred gable and red-and-white exposed rafters
// follow the east end visible in iqK2tg-TxbY at 03:41 and pzqrZKD0eR8 at 10:37.
const lacquer='#ce381c',tile='#4a4241',edge='#302c2b';

export function receptionEaves(d,{left,right,z,back,upper,legacy,eave}){
 const x=(left+right)/2,w=right-left,padding=legacy?.655:1.194,l=left-padding,r=right+padding;
 const ridge=z-(legacy?2.4:upper?3.9:2.59),height=legacy?1.04:upper?1.45:2.30;
 const lift=u=>(legacy?.09:.25)*((u-x)/(w/2+padding))**6;
 const yAt=(u,t)=>eave+roofHeight(t,height)-height*.28+lift(u)*t*t;
 const n=10,m=6;
 for(const side of [-1,1]){
  const ez=side<0?back-padding:z+padding;
  const point=(i,j,dy=0)=>{
   const u=l+(r-l)*i/n,t=j/m;
   return [u,yAt(u,t)+dy,ridge+(ez-ridge)*t];
  };
  for(let i=0;i<n;i++){
   for(let j=0;j<m;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),e=point(i,j+1);
    d.quad(a,b,c,e,upper?'#d2d8db':'#eee9dc','roof',1,.96);
   }
   // Close the stepped fascia, then return the soffit past the top plate.
   for(const [a,b,color]of [[0,-.045,edge],[-.045,-.158,tile],[-.158,-.205,edge]]){
    d.quad(point(i,m,b),point(i+1,m,b),point(i+1,m,a),point(i,m,a),color);
   }
   const inner=m-m*padding*1.25/Math.abs(ez-ridge);
   d.quad(point(i,m,-.204),point(i+1,m,-.204),point(i+1,inner,-.2),
    point(i,inner,-.2),'#d6c2a4','paper',.76,.35);
   // The low dark gutter runs along the exposed service eaves.
   if(upper&&side>0){
    const lip=(j,a,b)=>{const p=point(j,m,a);p[2]+=b;return p;};
    d.quad(lip(i,-.18,.112),lip(i+1,-.18,.112),lip(i+1,-.015,.112),lip(i,-.015,.112),'#493a33');
    d.quad(lip(i,-.18,.112),lip(i+1,-.18,.112),lip(i+1,-.18,-.04),lip(i,-.18,-.04),'#332c2a');
   }
  }
  for(const sign of [-1,1]){
   const end=sign<0?left:right,idx=sign<0?0:n;
   for(let j=0;j<m;j++){
    const t=j/m,t2=(j+1)/m;
    const a=point(idx,j,-.2),b=point(idx,j+1,-.2);
    d.quad(a,b,point(idx,j+1),point(idx,j),tile);
    // Gable lattice sits back from the verge. Fill under each rake,
    // including the triangular corners where the eave tips turn up.
    const at=(t,h)=>[end,h,ridge+(ez-ridge)*t];
    const q=Math.min(t,1-padding/Math.abs(ez-ridge)),q2=Math.min(t2,1-padding/Math.abs(ez-ridge));
    if(q2>q){
     const y=yAt(end,q),u=yAt(end,q2);
     d.quad(at(q,eave-.25),at(q2,eave-.25),at(q2,u),at(q,y),'#9a928b','lattice');
     for(const [depth,h,color]of [[.09,.125,lacquer],[.14,.057,tile]]){
      const rim=(f,v)=>[end+sign*depth,v-.09,ridge+(ez-ridge)*f];
      d.quad(rim(q,y-h),rim(q2,u-h),rim(q2,u),rim(q,y),color);
     }
    }
    d.quad(a,b,[end,b[1],b[2]],[end,a[1],a[2]],'#5c3321','cedar',.62,.34);
   }
  }
  // Beam tails follow the lifted outer edge. The short underside of every
  // rafter is visible from the counter. Rear tails use wider spacing.
  const steps=Math.ceil((r-l)/(side>0?.285:.56));
  for(let j=0;j<=steps;j++){
   const u=l+.075+(r-l-.15)*j/steps,v=ez-side*.097;
   const a=yAt(u,1)-.29,b=yAt(u,1-padding/Math.abs(ez-ridge))-.274;
   const at=(s,t,h=0)=>[u+s*.056,a+(b-a)*t+h,v-side*padding*t];
   d.quad(at(-1,0),at(1,0),at(1,1),at(-1,1),lacquer);
   for(const s of [-1,1])d.quad(at(s,0),at(s,1),at(s,1,.112),at(s,0,.112),'#a22a16');
   d.quad(at(-1,0),at(1,0),at(1,0,.108),at(-1,0,.108),'#fff3d6');
  }
 }
 const y=yAt(x,0);
 d.block(x,y+.05,ridge,r-l+.048,.214,.26,tile);
 for(const sign of [-1,1]){
  const u=sign<0?l:r;
  d.block(u,y+.064,ridge,.14,.285,.319,edge);
  const px=u+sign*.072;
  d.quad([px,y+.017,ridge-.068],[px,y+.017,ridge+.068],[px,y+.149,ridge+.068],[px,y+.149,ridge-.068],'#d4ad57');
  const tx=(sign===1?right:left)+sign*.17;
  const top=y-.19,depth=Math.min(.57,(top-eave)*.54);
  const crest=(a,b)=>[tx,top+b*depth,ridge+a*depth];
  d.quad(crest(-.51,-1),crest(.51,-1),crest(.51,0),crest(-.51,0),'#fff2c5','crest');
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

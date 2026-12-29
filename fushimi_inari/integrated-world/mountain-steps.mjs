import {mountainTreadUV} from './mountain-path-layout.mjs';

// The shared 512 × 256 granite tile is read from top to bottom. Leave
// gutters around the narrow coping and the riser to protect their mip edges.
const treadStart=.96875,lip=1,wallTop=78/256,wallFoot=8/256;
const copingInner=97/256,copingOuter=85/256;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1],a[2]+(b[2]-a[2])*t];
const at=(p,y,u,v)=>[p[0],y,p[2],u,v];

export function mountainStep(s,corners,length,buckets,quad){
  const uv=mountainTreadUV(s),up=s.riserAt!=='b';
  const [a,b,c,d]=corners;
  const left=up?a:b,right=up?d:c;
  const depth=Math.min(.012,.18*length,.2*s.rise),drop=Math.min(.009,.15*s.rise);
  const bevel=depth>1e-4&&drop>1e-4;
  const start=bevel?mix(left,up?b:a,depth/length):left;
  const end=bevel?mix(right,up?c:d,depth/length):right;
  const top=up?[start,b,c,end]:[a,start,end,d];
  // Source counts can leave a long, nearly level landing at the end of a
  // flight. Lay short stone courses on that plate instead of stretching
  // a single step across it. None of these joints changes the elevation.
  const courses=length>1.05?Math.ceil(length/.78):1;
  const v0=uv[0][1]===1?treadStart:uv[0][1],v1=uv[1][1]===1?treadStart:uv[1][1];
  for(let j=0;j<courses;j++){
    const u=uv[0][0]+j*.37,w=uv[2][0]+j*.37,t0=j/courses,t1=(j+1)/courses;
    const p=courses===1?top:[mix(top[0],top[1],t0),mix(top[0],top[1],t1),mix(top[3],top[2],t1),mix(top[3],top[2],t0)];
    quad(buckets.mountainTread,[...p[0],u,v0],[...p[1],u,v1],[...p[2],w,v1],[...p[3],w,v0]);
  }
  if(s.rise<1e-5)return;
  const l=uv[0][0],r=uv[2][0],y=s.ya,h=bevel?y-drop:y;
  const face=points=>quad(buckets.mountainRiser,...(up?points:points.reverse()));
  // Only the one-centimetre leading edge recedes. The walking plate and
  // authored rise stay put, with a real angled normal even at grazing angles.
  if(bevel)face([at(left,h,l,lip),at(start,y,l,treadStart),at(end,y,r,treadStart),at(right,h,r,lip)]);
  face([at(left,y-s.rise,l,wallFoot),at(left,h,l,wallTop),at(right,h,r,wallTop),at(right,y-s.rise,r,wallFoot)]);
}

// A continuous inclined runner follows the higher tread at each junction.
// The inner cheek closes the slit that used to show soil between every step.
export function stairCoping({s,prev,next,a,b,oa,ob,side,part,cuts,len,lip},buckets,quad){
  const y0=Math.max(s.ya,prev?.yb??s.ya),y1=Math.max(s.yb,next?.ya??s.yb);
  const y=t=>y0+lip+(y1-y0)*t;
  const ua=(s.distance+len*part/cuts)/1.25,ub=(s.distance+len*(part+1)/cuts)/1.25;
  const left=y(part/cuts),right=y((part+1)/cuts);
  const emit=points=>quad(buckets.mountainRiser,...(side<0?points.reverse():points));
  emit([at(a,left,ua,copingInner),at(b,right,ub,copingInner),at(ob,right,ub,copingOuter),at(oa,left,ua,copingOuter)]);
  emit([at(a,a[1]-.014,ua,wallFoot),at(b,b[1]-.014,ub,wallFoot),at(b,right,ub,wallTop),at(a,left,ua,wallTop)]);
  if(!prev&&part===0||!next&&part===cuts-1){
    const cover=(p,q,h,u)=>quad(buckets.mountainRiser,at(p,h-.25,u,wallFoot),at(p,h,u,wallTop),
      at(q,h,u+.1,wallTop),at(q,h-.25,u+.1,wallFoot));
    if(!prev&&part===0)cover(a,oa,left,ua);
    if(!next&&part===cuts-1)cover(ob,b,right,ub);
  }
  return [[oa[0],left,oa[2]],[ob[0],right,ob[2]]];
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

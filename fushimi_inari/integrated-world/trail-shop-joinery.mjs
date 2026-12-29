import {shopPrintUv} from './trail-shop-signs.mjs';

// Linear RGB modulation, packed into the existing opaque batches. These
// finishes share the cedar grain and mineral relief maps with nearby buildings.
export const shopFinish={
 cedar:{kind:'timber',tint:[100,76,59]},joinery:{kind:'timber',tint:[63,48,39]},
 stone:{kind:'mineral',tint:[68,72,64]},coping:{kind:'mineral',tint:[116,114,99]},
 weathered:{kind:'timber',tint:[133,101,73]},recess:{kind:'timber',tint:[29,23,20]},
 granite:{kind:'mineral',tint:[93,94,84]},bronze:{kind:'mineral',tint:[44,44,34]},
 tatami:{kind:'timber',tint:[225,201,148]},matEdge:{kind:'timber',tint:[43,55,38]},
 shutter:{kind:'mineral',tint:[158,152,116]},brass:{kind:'mineral',tint:[184,148,72]},
 grey:{kind:'mineral',tint:[61,60,53]},shade:{kind:'mineral',tint:[24,26,22]},
 sky:{kind:'mineral',tint:[108,139,147]},pine:{kind:'mineral',tint:[45,65,48]},
 terracotta:{kind:'mineral',tint:[168,67,42]},leaf:{kind:'mineral',tint:[51,105,38]},
 vermilion:{kind:'mineral',tint:[224,32,19]},paper:{kind:'mineral',tint:[255,239,174]},
};

// Directly emit the four mountain storefronts into their existing opaque
// surface buckets. All profiles are in metres from each shop's threshold.
export function shopJoinery(at,floor,append){
 const quad=(kind,p,q,r,s,print)=>{
  const surface=shopFinish[kind]?.kind??kind,tint=shopFinish[kind]?.tint;
  const tile=surface==='timber'||surface==='plaster'?1:3;
  const u=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/tile,v=Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2])/tile;
  const uv=print?[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>shopPrintUv(print,x,y,u/v)):[[0,0],[u,0],[u,v],[0,v]];
  const pts=[p,q,r,s];for(const i of [0,1,2,0,2,3])append(surface,pts[i],uv[i],tint);
 };
 // Local coordinates in metres with depth increasing into the footprint.
 const P=(u,y,v)=>at(u,floor+y,v);
 const face=(kind,u0,u1,y0,y1,v,print)=>quad(kind,P(u0,y0,v),P(u1,y0,v),P(u1,y1,v),P(u0,y1,v),print);
 const end=(kind,u,y0,y1,v0,v1)=>quad(kind,P(u,y0,v0),P(u,y0,v1),P(u,y1,v1),P(u,y1,v0));
 const shelf=(kind,u0,u1,y,v0,v1)=>quad(kind,P(u0,y,v0),P(u1,y,v0),P(u1,y,v1),P(u0,y,v1));
 function board(kind,u0,u1,y,v0,v1,thickness){
  shelf(kind,u0,u1,y,v0,v1);shelf(kind,u0,u1,y-thickness,v0,v1);
  face(kind,u0,u1,y-thickness,y,v0);face(kind,u0,u1,y-thickness,y,v1);
  end(kind,u0,y-thickness,y,v0,v1);end(kind,u1,y-thickness,y,v0,v1);
 }
 function post(u,v,y0,y1,w,d){
  // Both ends meet the supported board or floor and have no exposed cap.
  face('joinery',u,u+w,y0,y1,v);face('joinery',u,u+w,y0,y1,v+d);
  end('joinery',u,y0,y1,v,v+d);end('joinery',u+w,y0,y1,v,v+d);
 }
 return {P,quad,face,end,shelf,post,board};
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

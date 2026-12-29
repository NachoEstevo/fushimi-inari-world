// Omit an inferred gate if either post obstructs a mapped walking centreline
// (a tight bend or a side junction). Rendering and collision share the decision.
export function toriiPosts(x,z,yaw,sx,sz,thickness){
  return [-1,1].map(side=>({x:x+Math.cos(yaw)*1.24*sx*side,
    z:z-Math.sin(yaw)*1.24*sx*side,radius:.144*thickness*Math.max(sx,sz)}));
}
export function toriiClearsPaths(posts,nearestPath){
  return posts.every(p=>{
    const near=nearestPath(p.x,p.z);
    return !near||near.distance>=p.radius+.28+.10;
  });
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

import {pathSampler} from './spatial.mjs';

// OSM gives the shared fork and both horizontal alignments, not individual
// paving elevations. The nearby DEM samples diverge across the twin mouths.
// Photographs show a shared entrance grade; blend to their mean only here.
const ids=['way/260121328','way/377968455'],forkNode=3055919122;
export function senbonEntranceGrades(paths,ground){
 const branches=ids.map(id=>{
  const path=paths.find(p=>p.id===id);if(!path)return null;
  const start=path.nodeIds?.[0]===forkNode,end=path.nodeIds?.at(-1)===forkNode;
  if(!start&&!end)return null;
  return {id,sampler:pathSampler(path.points),reversed:!start};
 });
 if(branches.some(b=>!b))return ()=>0;
 const height=(b,d)=>{const f=Math.min(1,d/b.sampler.total),p=b.sampler.at(b.reversed?1-f:f).point;return ground(p[0],p[2]);};
 return (id,distance)=>{
  const own=branches.find(b=>b.id===id);if(!own)return 0;
  const d=own.reversed?own.sampler.total-distance:distance;
  if(d<0||d>=30)return 0;
  const t=Math.max(0,Math.min(1,(d-10)/20)),weight=1-t*t*(3-2*t);
  return ((height(branches[0],d)+height(branches[1],d))/2-height(own,d))*weight;
 };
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

import {pathOffset} from './path-frame.mjs?v=10';
import {makePathSurfaces} from './path-surfaces.mjs?v=68-near-precinct';

// Between the two mapped fox housings, the steps run all the way out to
// the stone copings. 06:02–06:18 in iqK2tg-TxbY shows the outer edges and
// a level paved court above the last riser. The width outside the mapped
// 6 m path is a photographic estimate. Keep that distinction in telemetry.
const stairs='way/626313768',landing='way/1392716577',turn='way/105449724';
const enclosures=['way/1051399549','way/301527738'];
const span=14.52;

function surveyed(features){
  const pair=enclosures.map(id=>features.buildings?.find(b=>b.id===id));
  if(pair.some(b=>!b?.points?.length))return false;
  const f=features.paths.find(p=>p.id===stairs),l=features.paths.find(p=>p.id===landing);
  if(f?.points?.length!==2||l?.points?.length!==2||Number(f.tags.width)!==6||Number(l.tags.width)!==6)return false;
  const [x,,z]=f.points.at(-1),[a,,b]=l.points[0];
  return Math.hypot(x-a,z-b)<.001&&Math.hypot(x-114.952,z+18.023)<.06&&
    pair.every((building,i)=>building.points.every(([u,,v])=>Math.abs(u-x)<2.2&&Math.abs(v-z-6.28*(i?1:-1))<1.21));
}

export function okumiyaApproach(features,ground){
  if(!surveyed(features))return makePathSurfaces(features,ground);
  const paths=features.paths.map(p=>p.id===stairs||p.id===landing?{...p,tags:{...p.tags,width:String(span)}}:p);
  const network=makePathSurfaces({...features,paths},ground);
  // Bound both branches by the same bisectors as their neighbours. The
  // way IDs split at the last tread and the turn into the lower court.
  const spur=network.segments.findLast(s=>s.id==='way/1133055117');
  const steps=network.segments.filter(s=>s.id==='way/297888105');
  const arm=network.segments.filter(s=>s.id==='way/1133055118');
  const beyond=network.segments.find(s=>s.id==='way/1385037576');
  for(const [a,b] of [[spur,steps[0]],[steps.at(-1),arm[0]],[arm.at(-1),beyond]]){
    if(!a||!b||Math.hypot(a.b[0]-b.a[0],a.b[2]-b.a[2])>.001)continue;
    a.endNormal=b.startNormal=pathOffset(a.a,a.b,b,true);
  }
  const flight=network.segments.filter(s=>s.id===stairs),court=network.segments.filter(s=>s.id===landing);
  const start=flight[0],last=flight.at(-1),y0=start.ya-start.rise,top=court.at(-1).yb;
  // The coarse terrain sample used to put a third of the entire rise into
  // the final 2 m landing. Distribute it over the existing 22 treads.
  const rise=(top-y0)/flight.length;
  if(flight.length!==22||!Number.isFinite(rise)||rise<.035||rise>.18||start.riserAt!=='a')
    return makePathSurfaces(features,ground);
  for(const [i,s] of flight.entries()){
    s.ya=s.yb=y0+(i+1)*rise;
    s.rise=rise;
    s.squareEnds=true;
  }
  for(const s of court){s.ya=s.yb=top;s.squareEnds=true;}
  const dx=last.b[0]-last.a[0],dz=last.b[2]-last.a[2],length=Math.hypot(dx,dz);
  court[0].startNormal=[-dz/length,dx/length];
  const lower=network.segments.findLast(s=>s.id==='way/1133055119');
  if(lower)lower.endNormal=court[0].startNormal;
  // Gentle rise towards the two high gates. Eliminate the shallow dip
  // produced by blending two overlapping DEM neighbourhoods.
  const lane=network.segments.filter(s=>s.id===turn);
  if(lane.length>10&&lane[9].yb>top&&lane[9].yb-top<.32){
    const delta=(lane[9].yb-top)/10;
    for(let i=0;i<10;i++){lane[i].ya=top+delta*i;lane[i].yb=top+delta*(i+1);}
  }
  // A second shallow dip, this time across the Byakko paving. Keep
  // the mapped bend and endpoints, spreading the rise over the flags.
  const branch=network.segments.filter(s=>s.id==='way/1385048220');
  if(branch.length===8&&Math.abs(branch.at(-1).yb-top)<.8){
    const run=branch.reduce((d,s)=>d+Math.hypot(s.b[0]-s.a[0],s.b[2]-s.a[2]),0);
    const slope=(branch.at(-1).yb-top)/run;
    let h=top;
    for(const s of branch){
      s.ya=h;
      h+=slope*Math.hypot(s.b[0]-s.a[0],s.b[2]-s.a[2]);s.yb=h;
    }
  }
  network.stats.okumiyaFlight={mappedWidth:6,span,rise,treads:flight.length,y0,top,estimated:true};
  return network;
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

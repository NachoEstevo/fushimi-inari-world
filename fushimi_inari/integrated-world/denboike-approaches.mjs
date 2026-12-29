import * as THREE from 'three';
import {buildDenboikeVerges} from './denboike-verges.mjs';
import {denboikeSites} from './denboike-worship-courts.mjs';

const NAME='Denboike · granite approaches';

// Stop before the altar solids. The last slab slips under the pavilion, and
// the narrower walk between the Tsukihi posts widens to meet the path end.
function approach(site,surfaces){
  const end=surfaces.segments.findLast(s=>s.id===site.path);
  if(!end||Math.hypot(end.b[0]-site.endpoint[0],end.b[2]-site.endpoint[2])>.01)return;
  const south=site.kind==='daiyashiro',count=south?6:10,half=south?.512:.61;
  const depth=site.along+(south?.465:.524),run=depth/count;
  if(Math.abs(site.across)>.2||run<.43||run>.69||end.width<1.6)return;
  const base=(x,z)=>surfaces.renderedFloor?.(x,z)??surfaces.height(x,z);
  const point=(u,t)=>site.world(u+site.across*(1-t/depth),site.along-t);
  const levels=[end.yb+.014];
  // Follow the rendered soil, keeping each adjacent row within a gentle rise.
  for(let i=1;i<=count;i++){
    const next=Math.max(...[-half,0,half].map(u=>base(...point(u,i*run))))+.06;
    const prev=levels.at(-1);
    levels.push(THREE.MathUtils.clamp(next,prev-.075,prev+.075));
  }
  if(!levels.every(Number.isFinite))return;
  const height=t=>{
    const i=Math.min(count-1,Math.floor(t/run));
    return THREE.MathUtils.lerp(levels[i],levels[i+1],t/run-i);
  };
  return {site,point,height,base,depth,run,count,south,half};
}

function pave(lane,positions,uv,colors){
  const {point,height,run,depth,count,half,south}=lane;
  function vertex(u,t,shade,drop=0){
    const [x,z]=point(u,t),h=height(t)-drop;
    const edge=Math.abs(u)/half;
    const shadow=south?Math.min(1,.60+.24*(depth-t)):Math.min(1,.74+.5*(depth-t));
    return [x,h,z,u,(h+t),shade*shadow*(1-.21*edge**3)];
  }
  function quad(a,b,c,d,gain=1){
    for(const [x,y,z,u,t,k] of [a,b,c,a,c,d]){
      positions.push(x,y,z);uv.push(u*.61,t*.61);
      colors.push(k*gain*.93,k*gain*.921,k*gain*.889);
    }
  }
  for(let i=0;i<count;i++){
    const start=i*run,stop=(i+1)*run,cut=.166*(i%2?1:-1)+.026*Math.cos(i*9);
    const strips=[[-half,cut-.012,1],[cut-.012,cut+.012,.44],[cut+.012,half,.935]];
    for(const [l,r,tint] of strips){
      const line=(t,g,d)=>[vertex(l,t,g,d),vertex(r,t,g,d)];
      const span=(near,far,k)=>quad(near[0],near[1],far[1],far[0],k);
      const gain=tint*(.79+.075*Math.cos(i*7.5+r*13));
      // A recessed joint has its own faces. No overlay or competing coplanar
      // geometry, so the visible top and the floor ray see the same surface.
      const a=line(start,.55,.006),b=line(start+.016,1.06,0);
      const c=line(stop-.016,.98,0),d=line(stop,.55,.006);
      span(a,b,gain);span(b,c,gain);span(c,d,gain*.94);
    }
    for(const side of [-half,half]){
      const wall=t=>[vertex(side,t,.78,.006),vertex(side,t,.35,.38)];
      const [a,b]=wall(start),[c,d]=wall(stop);
      quad(a,b,d,c);
    }
  }
  for(const t of [0,depth]){
    quad(vertex(-half,t,.68,.006),vertex(half,t,.68,.006),vertex(half,t,.31,.38),vertex(-half,t,.31,.38));
  }
}

export function buildDenboikeApproaches(root,features,surfaces,materials){
  const existing=root.getObjectByName(NAME);
  if(existing)return existing;
  const lanes=denboikeSites(features,surfaces.height).map(site=>approach(site,surfaces)).filter(Boolean);
  if(!lanes.length)return null;
  const positions=[],uv=[],colors=[];
  for(const lane of lanes)pave(lane,positions,uv,colors);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  const stone=(materials.entryStoneMat??materials.stoneMat).clone();
  stone.vertexColors=true;stone.side=THREE.DoubleSide;
  const mesh=new THREE.Mesh(geometry,stone);
  mesh.receiveShadow=true;mesh.name=NAME;mesh.userData.publicWalkSupport=true;
  root.add(mesh);mesh.updateWorldMatrix(true,false);
  buildDenboikeVerges(root,lanes,materials);
  return mesh;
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

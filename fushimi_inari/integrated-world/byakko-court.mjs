import * as THREE from 'three';
import {pavedEdge} from './path-frame.mjs?v=10';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {upperEnclosureR96Runs} from './upper-enclosure-r96.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {cutGraniteSteps} from './granite-steps.mjs';

// The last bend of the shared approach tracks the south of the shrine,
// about a metre above the raw DEM at the guardian. Join the actual outer
// mitre of each kerb. Leave the mapped lane and its heights in charge.
export function byakkoCourt(features,network){
  if(network.byakkoCourt)return null;
  const run=upperEnclosureR96Runs(features)[0];
  const path=network.segments.filter(s=>s.id==='way/1385048220');
  if(!run||path.length<3)return null;
  const {a:[west,north],b:[east]}=run;
  const branch=path.findIndex(s=>s.b[0]-s.a[0]>Math.abs(s.b[2]-s.a[2]));
  if(branch<1||path.at(-1).b[0]>=east)return null;
  const rim=pavedEdge(path,-1,0);
  const start=rim.findIndex(p=>p[0]>west);
  if(start<1||start>=rim.length-1)return null;
  const p=rim[start-1],q=rim[start],t=(west-p[0])/(q[0]-p[0]);
  const edge=[p.map((v,i)=>v+(q[i]-v)*t),...rim.slice(start)];
  const last=edge.at(-1);
  if(last[0]>=east)return null;
  edge.push([east,last[1],last[2]]);
  const top=last[1]-.13,apron=north+5.31;
  if(edge.some(p=>p[2]<apron+.5))return null;
  const gravel=[],base=p=>[p[0],top,north];
  const row=([x,y,z],k)=>[x,top+(y-top)*k/4,apron+(z-apron)*k/4];
  for(let i=1;i<edge.length;i++){
    const l=edge[i-1],r=edge[i];
    // Split each sloping return. A single face reaching the corner
    // exceeds the floor query's 30 cm window, cutting the court in two.
    let a=base(l),b=base(r);
    for(let k=0;k<=4;k++){
      const c=row(l,k),d=row(r,k);
      gravel.push(...a,...c,...d,...a,...d,...b);
      a=c;b=d;
    }
  }
  // Sweep the two end vertices of the clipped flagstone lane and the
  // last point of Okumiya's gravel to the same rear rail. The third
  // point sits lower and must respect the preceding bank's crossfall.
  const tail=network.okumiyaTail;
  if(tail){
    let l=last,r=edge.at(-1);
    for(const point of tail.points){
      const q=[east,point[1],point[2]];
      gravel.push(...l,...point,...q,...l,...q,...r);
      l=point;r=q;
    }
    const [[x,,z],[,h,v]]=tail.points;
    const {rear,south}=tail;
    gravel.push(rear,h,v,rear,h,south,east,h,south,rear,h,v,east,h,south,east,h,v);
    network.okumiyaCut.push([[x,z],[east,z],[east,v],[x,v]],
      [[rear,v],[east,v],[east,south],[rear,south]]);
  }
  for(const s of path.slice(2))s.flushApron=true;
  const cover=makeShoulderTriangleHeight(gravel);
  const south=tail?.south??Math.max(...edge.map(p=>p[2]));
  const grade=(x,z)=>x>=west&&x<=east&&z>=north&&z<=south?cover(x,z):null;
  const {height,sample,terrainHeight}=network;
  const loose={...path[branch],kind:'gravel'};
  network.height=(x,z)=>grade(x,z)??height(x,z);
  network.sample=(x,z)=>{
    const y=grade(x,z);
    return y==null?sample(x,z):{height:y,segment:loose,distance:Math.abs(z-apron)};
  };
  network.terrainHeight=(x,z)=>{
    const floor=terrainHeight(x,z);
    if(x<west-2||x>east+2||z<north-2||z>south+2)return floor;
    const level=z<north?top:grade(Math.max(west,Math.min(east,x)),Math.min(z,south));
    if(level===null)return floor;
    const t=THREE.MathUtils.smoothstep(Math.max(west-x,x-east,north-z,z-south),.66,2);
    return THREE.MathUtils.lerp(level-.032,floor,t);
  };
  network.byakkoCourt={west,north,east,south,top,grade};
  return {top,edge,gravel,west,north,east};
}

// The photographed two exposed nosings are cut into the face of a
// granite platform. The remainder of the upper course is a level walk.
export function buildByakkoCourt(root,group,layout,m){
  const out=staticParts(root),{gravel,top,edge,north,west}=layout;
  out.sheet(gravel,m.gravelMat);
  const gravelStats=out.flush();
  const deck=staticParts(group);
  const granite=m.entryStoneMat??m.flagstoneMat;
  const width=3.90,front=3.49,back=-2.335;
  deck.box(width,.224,front-back,0,-.112,(front+back)/2,granite);
  for(let i=0;i<2;i++){
    const d=.277;
    for(const side of [-1,1])deck.box(.085,.146-i*.075,d,side*(width/2-.044),-.106-i*.038,front+d*(i+.5),granite);
  }
  deck.flush();
  const steps={start:front+.554,end:front,count:2,bottom:-.22,rise:.22,width:width-.152};
  cutGraniteSteps(group,granite,[steps],'Byakko granite approach');
  return {gravelTriangles:gravelStats.triangles,top,side:west,limit:north,mitres:edge.length-2};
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

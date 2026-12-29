import {senbonFork} from './senbon-fork.mjs';
import {myobuWay} from './myobu-layout.mjs';
import {pathFrame} from './path-frame.mjs?v=10';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

// Four paths meet at differing inclines. Replace their overlapping ends
// with one level centre, two sloping side entrances and the apron up to
// the actual three vertices at the bottom of the twin-gate landing.
export function senbonCrossing(network){
  const {segments}=network;
  const fork=senbonFork(segments);
  if(!fork)return null;
  const route=id=>segments.filter(s=>s.id===id);
  const back=route(myobuWay).at(-1);
  const north=route('way/301527746').slice(-3);
  const south=route('way/626313773').slice(0,3);
  const front=route('way/1057050889');
  if(!back||north.length!==3||south.length!==3||front.length!==3)return null;
  const [x,,z]=back.b;
  if([north.at(-1).b,south[0].a,front[0].a].some(a=>Math.hypot(a[0]-x,a[2]-z)>.002))return null;
  const y=back.yb;
  function ends(s,begin){
    const {startNormal,endNormal}=pathFrame(segments,segments.indexOf(s));
    const n=begin?startNormal:endNormal,p=begin?s.a:s.b;
    return [-.5,.5].map(t=>[p[0]+t*s.width*n[0],begin?s.ya:s.yb,p[2]+t*s.width*n[1]]);
  }
  const [a,b]=ends(back,true),[ne,nw]=ends(north[0],true),[se,sw]=ends(south.at(-1),false);
  const [l,m,r]=fork.mouth;
  const dx=m[0]-x,dz=m[2]-z,len=Math.hypot(dx,dz);
  if(Math.abs(len-4.27)>.2)return null;
  const at=(u,v)=>[x+(u*dx-v*dz)/len,y+(m[1]-y)*u/len,z+(u*dz+v*dx)/len];
  const left=at(1.47,-1.48),right=at(1.47,1.48);
  const p=at(3.06,-1.39),q=at(3.06,1.39);
  const tops=[],walls=[];
  function patch(...polygon){
    for(let i=2;i<polygon.length;i++)tops.push(...polygon[0],...polygon[i],...polygon[i-1]);
  }
  patch(a,left,right,b);
  patch(a,nw,ne,left);
  patch(b,right,se,sw);
  patch(left,p,q,right);
  patch(p,l,m);patch(p,m,q);patch(q,m,r);
  const borders=[[a,nw],[ne,left],[left,p],[p,l],[r,q],[q,right],[right,se],[sw,b]];
  // The first stones beyond the two corners sit just above the lower
  // pedestal ledges. Return each exposed face up to the next paving joint
  // so the ground cannot show under the slab when viewed from the side.
  const first=route('way/260121328')[0],last=route('way/377968455').at(-1);
  const beyond=(corner,end,y)=>[corner[0]+end[0]-m[0],y,corner[2]+end[2]-m[2]];
  const returns=[[l,beyond(l,last.a,last.ya)],[beyond(r,first.b,first.yb),r]];
  for(const [a,b] of [...borders,...returns]){
    const low=v=>[v[0],v[1]-1.12,v[2]];
    walls.push(...a,...low(b),...low(a),...a,...b,...low(b));
  }
  for(const s of [back,...north,...south,...front])s.crossing=true;
  const plate=makeShoulderTriangleHeight(tops);
  const {height,sample,terrainHeight}=network;
  const near=(x,z)=>x>180&&x<193&&z>9&&z<22;
  network.height=(x,z)=>near(x,z)?plate(x,z)??height(x,z):height(x,z);
  network.sample=(x,z)=>{
    const old=sample(x,z);
    if(!near(x,z))return old;
    const h=plate(x,z);
    return h===null?old:{height:h,segment:old?.segment??back,distance:old?.distance??0};
  };
  network.terrainHeight=(x,z)=>{
    const base=terrainHeight(x,z);
    if(!near(x,z))return base;
    const h=plate(x,z);
    if(h!==null)return h-.149;
    // Backfill the exposed toes on the downhill side, with a low rim
    // reserved for the actual stone face and no change to other roads.
    const parent=sample(x,z)?.segment;
    if(parent&&!parent.crossing)return base;
    let best=2.56,edge;
    for(const [a,b] of borders){
      const dx=b[0]-a[0],dz=b[2]-a[2];
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));
      const d=(x-a[0]-dx*t)**2+(z-a[2]-dz*t)**2;
      if(d<best){best=d;edge=a[1]+(b[1]-a[1])*t;}
    }
    if(edge===undefined)return base;
    const t=Math.max(0,(Math.sqrt(best)-.64)/.96),target=edge-.171;
    return target+(base-target)*t*t*(3-2*t);
  };
  return network.senbonCrossing={tops,walls,toes:[[p,l],[q,r]]};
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

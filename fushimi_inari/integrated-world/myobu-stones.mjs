import * as THREE from 'three';
import {pathFootprint} from './path-frame.mjs?v=10';
import {myobuLayout,myobuWay} from './myobu-layout.mjs';

export {myobuWay};

// The pale worn strip sits within the original 3 m walk. Fine gravel runs
// along the coping and under the stone feet. Trim at each crossing using
// the actual mitres of the other paths, including their 13 cm kerbs.
export function myobuStones(network,clip){
  const {segments,renderedFloor}=network;
  const cuts=[];
  for(const [i,s] of segments.entries()){
    if(s.id===myobuWay||s.a[0]<117||s.a[0]>192||s.a[2]< -9||s.a[2]>21)continue;
    const p=pathFootprint(segments,i);
    cuts.push({x:s.a[0],z:s.a[2],p:p.map(([x,z],k)=>{
      const a=k===1||k===2?s.b:s.a,r=1+.26/s.width;
      return [a[0]+(x-a[0])*r,a[2]+(z-a[2])*r];
    })});
  }
  const gates=myobuLayout(network);
  function emit(s,point,len,buckets,quad){
    const va=s.distance;
    const [x,,z]=s.a;
    const local=cuts.filter(v=>Math.abs(v.x-x)<6&&Math.abs(v.z-z)<6).map(v=>v.p);
    const slab=1.018;
    const at=(u,v,t,h=0)=>{
      const a=point(s.a,s.ya,u),b=point(s.b,s.yb,u);
      return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+h,a[2]+(b[2]-a[2])*t,v,va+t*len];
    };
    function paving(p,period){
      p[4]/=period;
      return p;
    }
    quad(buckets.senbon,...[at(-slab,0,0),at(-slab,0,1),at(slab,1,1),at(slab,1,0)].map(p=>paving(p,.88)));
    const strip=(side,corners)=>{
      if(side<0)corners.reverse();
      if(!local.length)quad(buckets.senbonGravel,...corners);
      else for(const poly of clip(corners,local))quad(buckets.senbonGravel,...poly);
    };
    for(const sign of [-1,1]){
      const inner=(d,t,v)=>paving(at(sign*d,v,t),2.29);
      const a=inner(slab,0,0),b=inner(slab,1,0);
      strip(sign,[a,b,inner(1.5,1,1),inner(1.5,0,1)]);
      const steps=6,lateral=[1.624,1.829,2.193,2.478,2.684,2.899];
      const row=t=>lateral.map((d,i)=>{
        const p=paving(at(sign*d,.183+(d-1.624)*1.29,t),4.14);
        const y=renderedFloor?.(p[0],p[2]);
        const h=i===0?-.042:-.056;
        p[1]=Number.isFinite(y)?Math.max(y+.012,p[1]+h-.023*i):p[1]+h;
        return p;
      });
      let prev=row(0);
      for(let j=1;j<=steps;j++){
        const next=row(j/steps);
        for(let i=1;i<lateral.length;i++)strip(sign,[prev[i-1],next[i-1],next[i],prev[i]]);
        prev=next;
      }
    }
  }
  function shade(geometry){
    const p=geometry.attributes.position;
    const tint=new Float32Array(3*p.count).fill(1);
    // Cache the nearby feet along X. The two Senbon branches reuse the
    // same material, but keep their original vertex values and illumination.
    const feet=new Map();
    for(const gate of gates)for(const [x,z] of gate.feet){
      for(let k=Math.floor(x)-1;k<=Math.floor(x)+1;k++){
        if(!feet.has(k))feet.set(k,[]);
        feet.get(k).push({x,z,r:gate.radius});
      }
    }
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),near=feet.get(Math.floor(x));
      if(!near||x>188)continue;
      let d=1;
      for(const a of near)d=Math.min(d,Math.hypot(a.x-x,a.z-z)-a.r);
      const ao=THREE.MathUtils.smoothstep(d,-.093,.407);
      tint[3*i]=.27+.85*ao;tint[3*i+1]=.22+.78*ao;tint[3*i+2]=.19+.73*ao;
    }
    geometry.setAttribute('color',new THREE.BufferAttribute(tint,3));
  }
  return {emit,shade};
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

// The mapped ways share one node, then diverge in opposite source directions.
// A single landing fans out to the transverse drain in the entrance photograph.
// Distances along the two straight arms are in metres, inferred from gate scale.
const first='way/260121328',second='way/377968455';
const length=s=>Math.hypot(s.b[0]-s.a[0],s.b[2]-s.a[2]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const end=7.62,drainStart=end-.245;

export function senbonFork(segments){
  const a=[],b=[];
  for(const s of segments){if(s.id===first)a.push(s);else if(s.id===second)b.push(s);}
  b.reverse();
  if(!a.length||!b.length)return null;
  const origin=a[0].a,last=b[0],total=last.distance+length(last);
  if(Math.hypot(origin[0]-last.b[0],origin[2]-last.b[2])>.001)return null;
  const distance=(s,t)=>s.id===first?s.distance+length(s)*t:total-s.distance-length(s)*t;
  const arms=[a,b].map((path,i)=>{
    const next=i?path[0].a:path[0].b,dx=next[0]-origin[0],dz=next[2]-origin[2],run=Math.hypot(dx,dz);
    const tx=dx/run,tz=dz/run;
    const outer=i?1:-1;
    const grade=d=>{
      const s=path.find(s=>distance(s,1-i)>=d-1e-6)??path.at(-1);
      const t=(d-distance(s,0))/(distance(s,1)-distance(s,0));
      return s.ya+(s.yb-s.ya)*t;
    };
    return {tx,tz,grade,outer,width:path[0].width/2};
  });
  const yaw=Math.atan2(arms[0].tx+arms[1].tx,arms[0].tz+arms[1].tz);
  const sin=Math.sin(yaw),cos=Math.cos(yaw),advance=arms[0].tx*sin+arms[0].tz*cos;
  const height=d=>(arms[0].grade(d)+arms[1].grade(d))*.5;
  const center=d=>[origin[0]+d*sin/advance,height(d),origin[2]+d*cos/advance];
  const outside=(arm,d)=>[origin[0]+arm.tx*d+arm.outer*arm.width*arm.tz,arm.grade(d),origin[2]+arm.tz*d-arm.outer*arm.width*arm.tx];
  // Match every boundary vertex in the legacy strips and on the shared seam.
  const cuts=[0,drainStart,end,...[a,b].flatMap((path,i)=>path.map(s=>distance(s,1-i)).filter(d=>d>0&&d<drainStart))].sort((x,y)=>x-y);
  function landing(buckets,quad){
    for(const arm of arms){
      for(let j=1;j<cuts.length;j++){
        const from=cuts[j-1],to=cuts[j];if(to-from<1e-6)continue;
        const drain=from>=drainStart;
        const corners=[center(from),center(to),outside(arm,to),outside(arm,from)].map((p,k)=>{
          const dx=p[0]-origin[0],dz=p[2]-origin[2];
          return drain?[...p,(dx*arm.tz-dz*arm.tx)/.49,k===0||k===3?0:1]:
            [...p,(dx*cos-dz*sin)/2,(dx*sin+dz*cos)/2];
        });
        quad(drain?buckets.senbonDrain:buckets.precinct,...(arm.outer<0?corners:corners.reverse()));
      }
    }
  }
  const mouth=[outside(arms[1],0),center(0),outside(arms[0],0)];
  return {distance,center,yaw,landing,end,mouth};
}

// Clip the two paving courses and their shoulders at the same drain, without
// touching the original walking heights, centre lines, or the Okusha junction.
export function senbonRibbon(s,point,fork,buckets,quad){
  const run=length(s),w=.66;
  let start=0,stop=1;
  if(fork){
    const da=fork.distance(s,0),db=fork.distance(s,1);
    if(Math.max(da,db)<=end)return;
    if(Math.min(da,db)<end){
      const t=(end-da)/(db-da);
      if(da<db)start=t;else stop=t;
    }
  }
  const at=(offset,t,u,period)=>[...mix(point(s.a,s.ya,offset),point(s.b,s.yb,offset),t),u,(s.distance+run*t)/period];
  // Preserve the arm and shoulder through the existing polygon clippers.
  // Whole repeats leave the grain unchanged. Decode only after clipping.
  const arm=!fork?0:s.id===second?12:8;
  const strip=(out,l,r,period,u=arm)=>quad(out,at(l,start,u,period),at(l,stop,u,period),at(r,stop,u+1,period),at(r,start,u+1,period));
  strip(buckets.senbon,-w,w,.65);
  if(!fork){
    // Isolated arm fragments use the ordinary untrimmed earth shoulder.
    for(const side of [-1,1])quad(buckets.earth,point(s.a,s.ya,side*w),point(s.b,s.yb,side*w),point(s.b,s.yb,side*s.width/2),point(s.a,s.ya,side*s.width/2));
    return;
  }
  strip(buckets.senbonGravel,-s.width/2,-w,1.84);
  strip(buckets.senbonGravel,w,s.width/2,1.84,arm+2);
}

// Each lane keeps the surveyed way's original direction, including the
// reversed one. Both pebbled edges sit on the same chart as the paving.
export const SENBON_ATLAS=Object.freeze({width:4096,height:192,length:86,span:2.24});
export function senbonLightUV(u,v,gravel){
  // Myobu shares these two materials. Keep its old UVs at full light,
  // sampling the unused part of the first chart under the fork landing.
  if(u<7.5)return [.04,.25];
  const arm=u>11.5?1:0,side=gravel&&u-8-4*arm>1.5?1:0;
  const t=u-8-4*arm-2*side;
  const offset=gravel?(side?.66:-1)+t*.34:(t-.5)*1.32;
  return [v*(gravel?1.84:.65)/SENBON_ATLAS.length,(arm+.5+offset/SENBON_ATLAS.span)*.5];
}

// A one-metre terrain cell can straddle both the landing and the steep bank
// west of it. Lower its outside samples as well as the centre of the roadbed.
// This is a visual support surface, separate from the walking sampler.
export function senbonRoadbed(network){
  const fork=senbonFork(network.segments),before=network.terrainHeight;
  if(!fork)return before;
  const firstArm=network.segments.filter(s=>s.id===second&&fork.distance(s,1)<24);
  return (x,z)=>{
    const base=before(x,z);
    if(x<187||x>212||z<15||z>38)return base;
    let y=base;
    for(const s of firstArm){
      const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2];
      const t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/(dx*dx+dz*dz)));
      const r=Math.hypot(x-s.a[0]-dx*t,z-s.a[2]-dz*t);
      if(r<2.35){
        const target=s.ya+(s.yb-s.ya)*t-.12;
        y=Math.min(y,target+Math.max(0,r-1.86)*1.1);
      }
    }
    return y;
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

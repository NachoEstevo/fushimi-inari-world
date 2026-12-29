import * as THREE from 'three';
import {pathFrame} from './path-frame.mjs?v=10';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {myobuWay} from './myobu-layout.mjs';

// The stair on the left, two rising stringers and closed rail are visible
// in iqK2tg-TxbY at 06:56–07:01. The private way has no surveyed profile.
// Estimate the rise locally, leaving the public lane and route graph intact.
const id='way/1385037957',first=3.968,run=.487,count=9,rise=.144,last=first+run*count;
const radius=1.13; // half the mapped width plus the stone coping
function stairFrame(spur){
  const edges=spur.map((s,i)=>{
    const {startNormal:a,endNormal:b}=pathFrame(spur,i);
    return {...s,len:Math.hypot(s.b[0]-s.a[0],s.b[2]-s.a[2]),left:a,right:b};
  });
  const length=edges.at(-1).distance+edges.at(-1).len;
  function at(u,d,y){
    const e=edges.find(s=>s.distance+s.len>=d)??edges.at(-1);
    const t=(d-e.distance)/e.len;
    const value=(a,b)=>a+(b-a)*t;
    return [value(e.a[0],e.b[0])+u*value(e.left[0],e.right[0]),y,value(e.a[2],e.b[2])+u*value(e.left[1],e.right[1])];
  }
  return {at,length};
}

export function myobuSpur(network,apron){
  const {segments,height,sample,terrainHeight}=network;
  const spur=segments.filter(s=>s.id===id);
  if(network.myobuSpur||spur.length!==8||spur.some(s=>s.kind!=='restricted'||s.width!==2||s.crossing))return;
  const origin=spur[0].a,tip=spur.at(-1).b;
  const shared=segments.findIndex(s=>s.id===myobuWay&&Math.hypot(s.a[0]-origin[0],s.a[2]-origin[2])<.001);
  if(shared<1||Math.hypot(origin[0]-143.14,origin[2]+2.705,tip[0]-146.935,tip[2]+13.692)>.01)return;
  const {at,length}=stairFrame(spur);
  const base=spur[2].ya+.026,upper=base+count*rise;
  const stone=[],walls=apron.returns,bevels=[];
  function face(bucket,a,b,c,d){bucket.push(...a,...c,...b,...a,...d,...c);}
  // Meet the kink in the north edge of the Myōbu slab, not its centre.
  const curb=(p,y,n)=>[p[0]-1.018*n[0],y,p[2]-1.018*n[1]];
  const main=segments[shared],prev=segments[shared-1];
  const m=pathFrame(segments,shared),start=pathFrame(segments,shared-1);
  const knee=curb(main.a,main.ya,m.startNormal);
  function meet(u,p){
    const [a,,b]=at(u,0,0),[x,,z]=at(u,1,0);
    const cross=q=>(q[0]-a)*(z-b)-(q[2]-b)*(x-a);
    const t=cross(knee)/(cross(knee)-cross(p));
    return knee.map((v,i)=>v+t*(p[i]-v));
  }
  const left=meet(-radius,curb(prev.a,prev.ya,start.startNormal)),right=meet(radius,curb(main.b,main.yb,m.endNormal));
  const landing=spur[2].distance;
  const p=at(-radius,landing,base),q=at(radius,landing,base);
  face(stone,left,p,q,knee);stone.push(...knee,...right,...q);
  face(stone,p,at(-radius,first,base),at(radius,first,base),q);
  for(let i=0;i<count;i++){
    const a=first+run*i,b=a+run,y=base+rise*(i+1);
    const t=(u,d,h=0)=>at(u,d,y+h);
    // Slightly recessed riser, bevel and a split between the flags.
    face(walls,t(-.93,a,-rise),t(-.93,a,-.012),t(.93,a,-.012),t(.93,a,-rise));
    face(bevels,t(-.93,a,-.012),t(-.93,a+.012),t(.93,a+.012),t(.93,a,-.012));
    const split=i%2?.29:-.23;
    for(const [l,r] of [[-.93,split-.005],[split+.005,.93]])face(stone,t(l,a+.012),t(l,b),t(r,b),t(r,a+.012));
    for(const [l,h,r,k] of [[split-.005,0,split,-.006],[split,-.006,split+.005,0]])
      face(bevels,t(l,a+.012,h),t(l,b,h),t(r,b,k),t(r,a+.012,k));
  }
  face(stone,at(-radius,last,upper),at(-radius,length,upper),at(radius,length,upper),at(radius,last,upper));
  const foot=(u,d)=>at(u,d,base-.587);
  for(const sign of [-1,1]){
    const edge=sign*radius,lip=.926*sign;
    const cheek=(a,b,c,d)=>sign<0?face(walls,a,b,c,d):face(walls,d,c,b,a);
    const stations=[first,...spur.map(s=>s.distance).filter(d=>d>first&&d<last),last];
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      const y=d=>base+rise*(d-first)/run+.223;
      const top=(u,d)=>at(u,d,y(d));
      cheek(top(edge,a),top(edge,b),top(lip,b),top(lip,a));
      cheek(top(lip,a),top(lip,b),at(lip,b,y(b)-.231),at(lip,a,y(a)-.231));
      cheek(foot(edge,a),foot(edge,b),top(edge,b),top(edge,a));
    }
    cheek(at(edge,first,base),at(edge,first,base+.223),at(lip,first,base+.223),at(lip,first,base));
    cheek(at(edge,last,upper),at(lip,last,upper),at(lip,last,upper+.223),at(edge,last,upper+.223));
    cheek(foot(edge,last),foot(edge,length),at(edge,length,upper),at(edge,last,upper));
    cheek(foot(edge,landing),foot(edge,first),at(edge,first,base),at(edge,landing,base));
    const lipPoint=sign===-1?left:right;
    cheek([lipPoint[0],lipPoint[1]-.45,lipPoint[2]],foot(edge,landing),at(edge,landing,base),lipPoint);
  }
  face(walls,foot(-radius,length),foot(radius,length),at(radius,length,upper),at(-radius,length,upper));
  walls.push(...bevels);
  const tops=makeShoulderTriangleHeight([...stone,...bevels]);
  const atSpur=(x,z)=>x>=142&&x<=148.1&&z>=-14.1&&z<=-3.1?tops(x,z):null;
  network.height=(x,z)=>atSpur(x,z)??height(x,z);
  network.sample=(x,z)=>{
    const hit=sample(x,z);
    if(hit?.segment.id!==id)return hit;
    const y=atSpur(x,z);
    return y===null?hit:{...hit,height:y};
  };
  // Shoulder of earth supporting the landing. Shrink to the original
  // ground behind it and before either public gate footing.
  const dx=(tip[0]-origin[0])/length,dz=(tip[2]-origin[2])/length;
  network.terrainHeight=(x,z)=>{
    const ground=terrainHeight(x,z);
    if(x<140||x>152||z< -18||z> -5)return ground;
    const d=(x-origin[0])*dx+(z-origin[2])*dz;
    if(d<first||d>length+3)return ground;
    const w=Math.abs((x-origin[0])*dz-(z-origin[2])*dx);
    const level=base+Math.min(count,(d-first)/run)*rise-.49;
    const fade=THREE.MathUtils.smoothstep(Math.max(w,d-length+1),1.67,3.97);
    return ground+Math.max(0,level-ground)*(1-fade);
  };
  for(const s of spur)s.crossing=true;
  apron.stone.push(...stone);
  network.myobuSpur={base,upper,at,length,radius};
}

// One low closed rail in the existing court batches. Its collision box
// stays behind the 2.90 m gravel shoulder and outside the public lane.
export function spurClosure(boards,out,m,network,colliders){
  if(!network.myobuSpur)return;
  const {base:y,at}=network.myobuSpur;
  const d=3.443,post=0x53564d;
  for(const u of [-1.01,1.01]){
    const [x,,z]=at(u,d,y);
    boards.box(x,y+.043,z,.199,.182,.199,0xa2a095);
    boards.box(x,y+.509,z,.081,.919,.081,post);
    boards.box(x,y+.973,z,.096,.039,.096,0xb3b09c);
    boards.box(x,y+.817,z,.093,.101,.093,0x272d29);
  }
  out.beam(at(-1.023,d,y+.817),at(1.023,d,y+.817),.029,m.entryStoneMat??m.stoneMat,.029,8);
  const [x,,z]=at(0,d,y),p=at(1,d,y);
  const yaw=Math.atan2(z-p[2],p[0]-x);
  colliders.push({type:'box',args:[x,z,1.109,.095,yaw,y-.07,y+1.001,'myobu_private_rail']});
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

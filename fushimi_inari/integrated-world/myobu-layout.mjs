import {pathSampler} from './spatial.mjs';
import {senbonFork} from './senbon-fork.mjs';

// Walk iqK2tg-TxbY 06:22–07:59. Way 260121354 is tagged "path with large
// torii". Gate spacing and colour cohorts are estimates, not a survey.
// Distances are in the paved path's frame. Leave the two cross paths open.
export const myobuWay='way/260121354';
export const myobuDimensions={half:2.075,stoneFoot:.444,radius:.373,topRadius:.323,
  sleeve:1.23,beam:4.33,head:5.69,peak:5.987,reach:3.45};

function track(segments,id){
  const lane=segments.filter(s=>s.id===id);
  if(!lane.length)return null;
  const last=lane.at(-1);
  const sample=pathSampler([...lane.map(s=>[s.a[0],s.ya,s.a[2]]),[last.b[0],last.yb,last.b[2]]]);
  return {total:sample.total,pose(d){
    const at=s=>sample.at(s/sample.total).point;
    const a=at(d-2.93),b=at(d+2.93);
    return {point:at(d),yaw:Math.atan2(b[0]-a[0],b[2]-a[2])};
  }};
}

export function myobuLayout(network){
  const {segments}=network,lane=track(segments,myobuWay),turn=track(segments,'way/105449724');
  const fork=senbonFork(segments);
  if(!lane||!turn||!fork||Math.abs(lane.total-67)>2||Math.abs(turn.total-20.76)>1)return [];
  const gates=[];
  function station(pose,d,scale,paint,detail=null){
    const {point:[x,y,z],yaw}=pose;
    const half=myobuDimensions.half*scale[0],radius=myobuDimensions.stoneFoot*Math.max(scale[0],scale[2]);
    const feet=[-1,1].map(s=>[x+Math.cos(yaw)*half*s,z-Math.sin(yaw)*half*s]);
    gates.push({x,y,z,scale,yaw,feet,radius,d,paint,detail});
  }
  station(turn.pose(10.11),-10,[1.26,1.23,1.31],0xea7160,'kao');
  // Pale replacement coats, the first stone gate and a recess at the
  // north lane. Three distinct spans keep the fork and side trails open.
  station(lane.pose(3.34),3.34,[1.135,1.103,1.18],0xed704e,'plaque');
  station(lane.pose(6.57),6.57,[1.16,1.08,1.18],0xe58672);
  station(lane.pose(8.54),8.54,[.997,.901,1],null);
  station(lane.pose(11.86),11.86,[1.105,1.064,1.136],0xee4d16);
  station(lane.pose(16.42),16.42,[1.074,1.045,1.126],0xee7558);
  const coats=[0xf6551c,0xe45622,0xef5423,0xe44a15,0xd95b32,0xec4812,0xf06419,0xec4c11,0xda3f13,0xef7141,0xdb6339];
  const start=21.92,end=lane.total-3.71;
  for(let i=0;i<=32;i++){
    const d=start+(end-start)*i/32+.104*Math.sin(i*2.43);
    const height=1+.046*Math.sin(i*.465)+.023*Math.sin(i*1.62);
    const stone=i===15||i===19;
    station(lane.pose(d),d,[1+.031*Math.sin(i*.73),stone?.864:height,.966+.052*Math.sin(i*.46)],stone?null:coats[i%coats.length],
      i===0||i===11||i===24||i===32?'lantern':null);
  }
  station({point:fork.center(2.74),yaw:fork.yaw},lane.total+7,[.948,.949,.96],0xeb6651,'fork');
  return gates;
}

// Limit the cut to the edges of the approach. Keep the centreline grades,
// other paths and the independent approaches of the small twin gates.
export function myobuRoadbed(network){
  const {segments,terrainHeight}=network;
  const line=segments.filter(s=>s.id===myobuWay).map(s=>{
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2];
    return {x:s.a[0],z:s.a[2],dx,dz,l2:dx*dx+dz*dz,a:s.ya,rise:s.yb-s.ya};
  });
  if(!line.length)return terrainHeight;
  return (x,z)=>{
    const base=terrainHeight(x,z);
    if(x<120||x>190||z< -7||z>20)return base;
    let d2=17.64,goal;
    for(const s of line){
      const u=x-s.x,v=z-s.z;
      if(Math.abs(u)>6||Math.abs(v)>6)continue;
      const t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.l2));
      const e=(u-s.dx*t)**2+(v-s.dz*t)**2;
      if(e<d2){d2=e;goal=s.a+s.rise*t-.044;}
    }
    if(goal===undefined)return base;
    const lane=network.sample(x,z);
    if(lane&&lane.segment.id!==myobuWay)return base;
    const f=Math.max(0,(Math.sqrt(d2)-2.72)/1.48);
    return goal+(base-goal)*f*f*(3-2*f);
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

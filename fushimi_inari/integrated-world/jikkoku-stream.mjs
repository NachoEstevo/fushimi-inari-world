import * as THREE from 'three';
import {isRestricted,pathWidth} from '../geography/geo-core.mjs';
import {createWaterAppearance} from './water-appearance.mjs';

const roadId='way/301527751',channelId='way/301527773';

// Keep the two mapped junctions. OSM joins the pedestrian way to the lane
// on each bank, so only the centre of the 17 m segment spans the stream.
export function jikkokuPlan(features,surfaces,terrain){
 const road=features.paths?.find(p=>p.id===roadId);
 const water=features.water?.find(w=>w.id===channelId);
 if(!road||road.tags.bridge!=='yes'||road.tags.highway!=='footway'||isRestricted(road.tags)||
   road.points.length!==2||pathWidth(road.tags)!==2||water?.tags.waterway!=='stream')return null;
 const [a,b]=road.points,dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
 if(length<17||length>17.3||Math.hypot(a[0]-178.827,a[2]+44.639)>.05||Math.hypot(b[0]-190.175,b[2]+57.519)>.05)return null;
 for(const [id,end]of [['way/301527763',a],['way/301527756',b]]){
  const lane=features.paths.find(p=>p.id===id);
  if(!lane||isRestricted(lane.tags)||!lane.points.some(p=>Math.hypot(p[0]-end[0],p[2]-end[2])<.05))return null;
 }
 const ux=dx/length,uz=dz/length;
 const xy=(s,t)=>[a[0]+s*ux-t*uz,a[2]+s*uz+t*ux];
 const along=(x,z)=>(x-a[0])*ux+(z-a[2])*uz;
 const across=(x,z)=>-(x-a[0])*uz+(z-a[2])*ux;
 const stream=water.points.map(([x,y,z])=>[along(x,z),across(x,z),y]);
 const k=stream.findIndex(([s,t],i)=>i>0&&t<0&&stream[i-1][1]>0&&Math.abs(s-8)<1);
 if(k<1)return null;
 const [s0,t0,y0]=stream[k],[s1,t1,y1]=stream[k-1];
 const axis=t=>s0+(s1-s0)*(t-t0)/(t1-t0);
 const level=t=>y0+(y1-y0)*(t-t0)/(t1-t0)-.548;
 if(Math.abs(axis(0)-8)>.6||t1<5.8||t0> -5.8)return null;

 // The existing walk query accepts a real paving face within 24 cm above
 // the local floor. Use the actual junction elevations, with a small cross
 // fall following this DEM, rather than a flat chord over the whole way.
 const start=length*.177,end=length*.823;
 const stops=[0,start,length*.397,length*.61,end,length];
 const heights=stops.map((s,i)=>surfaces.height(...xy(s,0))+[.034,.113,.101,.11,.116,.054][i]);
 if(!heights.every(Number.isFinite))return null;
 const deck=(s,t)=>{
  const i=Math.max(1,stops.findIndex(d=>d>=Math.min(s,length)));
  const y=heights[i-1]+(heights[i]-heights[i-1])*(s-stops[i-1])/(stops[i]-stops[i-1]);
  // Match the crossing paths at their oblique edges. The far earth path
  // enters the penultimate flagstone before reaching the centre line.
  const endDistance=length-s;
  const apron=.04*THREE.MathUtils.smoothstep(endDistance,0,.456)*(1-THREE.MathUtils.smoothstep(endDistance,.542,1.46));
  const camber=.055*Math.max(0,1-Math.abs(t))*THREE.MathUtils.smoothstep(endDistance,0,.44)*
   (1-THREE.MathUtils.smoothstep(endDistance,.96,1.20));
  const startLip=.042*Math.max(0,t)*(1-THREE.MathUtils.smoothstep(s,.58,1.727));
  const grade=y+t*.044+apron+camber+startLip;
  if(s>=.5&&endDistance>=.47)return grade;
  const endAt=s<.5?0:length;
  const joint=surfaces.height(...xy(endAt,t))+.014;
  return THREE.MathUtils.lerp(joint,grade,Math.min(s,endDistance)/(s<.5?.5:.47));
 };

 // A bounded incision in the visual terrain only. Never lower the walking
 // elevation or change the grade of a neighbouring measured path.
 function bed(x,z){
  const source=terrain(x,z);
  if(x<175||x>194||z< -61||z> -41)return source;
  const s=along(x,z),t=across(x,z),bank=Math.abs(t);
  if(bank>8.2||s<.95||s>length-.95)return source;
  let h=source;
  if(bank<2.36){
   const blend=1-THREE.MathUtils.smoothstep(bank,1.47,2.36);
   h+=Math.min(0,deck(s,t)-.237-h)*blend;
  }
  const offset=Math.abs(s-axis(t));
  if(offset>2.78)return h;
  const weight=(1-THREE.MathUtils.smoothstep(offset,1.118,2.78))*(1-THREE.MathUtils.smoothstep(bank,6.3,8.2));
  return h+Math.min(0,level(t)-.34-h)*weight;
 }
 return {id:roadId,channelId,xy,deck,axis,level,start,end,length,terrainHeight:bed,yaw:Math.atan2(-uz,ux)};
}

export function jikkokuStream(root,plan,face,ground){
 const {axis,level,xy}=plan;
 const vertices=[],colors=[],uv=[];
 const emit=(t,side)=>{
  const [x,z]=xy(axis(t)+side*1.146,t);
  const shadow=.61+.12*Math.sin(t*2.6)-.035*Math.cos(t*8);
  const margin=1-.67*Math.abs(side);
  const shade=shadow*margin*(Math.abs(t)<1.1?.31:1);
  vertices.push(x,level(t),z);colors.push(.72*shade,shade,.795*shade);uv.push(x,z);
 };
 const strips=[-1,-.54,0,.54,1];
 for(let j=0;j<32;j++){
  const a=(j-16)*.478,b=a+.478;
  for(let i=1;i<strips.length;i++){
   const u=strips[i-1],v=strips[i];
   emit(a,u);emit(b,u);emit(a,v);
   emit(b,u);emit(b,v);emit(a,v);
  }
 }
 for(const sign of [-1,1]){
  const point=(t,offset,y)=>{
   const [x,z]=xy(axis(t)+sign*offset,t);return [x,y,z];
  };
  for(let i=-11;i<11;i++){
   const t=i*.573,u=t+.573,bank=level(t);
   const high=Math.max(bank+.38,ground(...xy(axis(t)+sign*1.67,t))+.078);
   const lo=.942+.172*Math.cos(i*3.3+sign),h=high+.12*Math.sin(i*1.62);
   const edge=[point(t,lo,bank-.209),point(u,lo,bank-.181),point(u,lo+.32,h),point(t,lo+.34,h-.053)];
   const color=[0x817d6b,0x888877,0x595e50,0x747568][Math.abs(i+sign)%4];
   const center=point(t+.266,lo-.092,(h+bank)*.5);
   for(let j=0;j<4;j++)face([edge[j],edge[(j+1)%4],center],color,j===2?.88:.59);
   const back=point(t,1.96,h-.188),far=point(u,1.96,h-.211);
   face([edge[2],edge[3],back,far],0x66694a);
   face([edge[0],edge[3],back],color,.64);
   face([edge[1],edge[2],far],color,.64);
   const r=.18+.084*Math.cos(i*4.35+sign);
   const d=i%4===0?.498:lo-.016,cap=point(t+.18,d,bank+r*.93);
   const rock=(j,y)=>{
    const a=j*Math.PI/3;
    return point(t+.229+r*Math.sin(a),d+r*.917*Math.cos(a),bank+y+.052*Math.sin(a+i));
   };
   for(let j=0;j<6;j++){
    const a=rock(j,r*.51),b=rock(j+1,r*.51);
    face([rock(j,-.276),rock(j+1,-.276),b,a],color,.63);
    face([a,b,cap],i%3?color:0x5e674c,1.12);
   }
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
 // Both surfaces use the same water clock. The shoreline pass enables
 // vertex colours on the pond after static batching. Keep the stream
 // geometry separate so terrain clipping cannot overwrite its vertices.
 const pond=root.getObjectByName('Yashimaga level water')?.material;
 const material=pond?.userData.waterAppearance?.kind==='pond'?pond:createWaterAppearance({kind:'pond'});
 if(material!==pond)material.vertexColors=true;
 const mesh=new THREE.Mesh(geometry,material);mesh.name='Jikkoku · stream below the bridge';mesh.receiveShadow=true;
 root.add(mesh);
 return vertices.length/9;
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

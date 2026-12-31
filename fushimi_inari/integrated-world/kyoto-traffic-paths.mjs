import {districtRoutes} from './kyoto-district-traffic.mjs';

// Signed survey IDs give direction. Offsets are metres to the driver's
// right. Stay off the kerbside taxi ranks and use the inside bus lanes.
const north=[
 [27574598,.92],[174742689,.97],[296213731,1.32],[174762074,.97],[273924610,.35],[27524670,1.1]
];
const east=[
 [296688029,-2.25],[-46699201,-2.25],[711986122,-2.25],[273673348,-2.25],[1271571707,-2.25],
 [46699202,-1.34],[28048315,-1.34],[28048316,-1.3],[199311754,-1.3],[199311753,-1.29],[-991946027,-2.4],[612282795,-1.55]
];
const west=[
 [-285033502,-2.41],[273501214,.92],[273501226,.92],[273501223,1.1],[273501227,1.24],
 [-1271571707,-2.34],[-273673348,-2.34],[-711986122,-2.34],[46699201,-2.34],[-296688029,-2.34]
];
const south=[
 [46699200,1.18],[27524725,.96],[174762075,-1.73],[-711986119,-1.36],[27279149,-1.27],
 [1213977763,-1.25],[273673333,-1.25],[526402646,-1.38],[526402643,-1.34],[199311771,-1.36]
];
const hachijoEast=[[116670876,1.88],[967817043,.79],[1014513766,-.82],[116670896,-1.72],[65658044,-1.57]];
const hachijoWest=[[-65658044,-1.6],[-116670896,-1.72],[243206479,-.76],[515579034,.58],
 [946510944,.57],[888812526,.57],[1498679961,.56],[243206478,.39]];

// x, z, signal group. Stop lines are on the approach to the crosswalk.
const routes=[
 [hachijoEast,[[-1332,-1885,1],[-1192,-1894,1]]],
 [hachijoWest,[[-1160,-1884,1],[-1298,-1877,1]]],
 [north,[[-1206,-2234,1],[-1181,-2296,1],[-1181,-2445,1]]],
 [south,[[-1173,-2474,1],[-1173,-2312,1],[-1173,-2252,0],[-1068,-2238,1],[-929,-2240,1],[-786,-2239,1]]],
 [east,[[-1195,-2462,0],[-787,-2465,1],[-451,-2471,1]]],
 [west,[[-414,-2464,1],[-757,-2461,1],[-1159,-2458,0]]],
 ...districtRoutes
];

function sweep(ways,links){
 const points=[];
 for(const [id,offset,first=offset,lastOffset=offset] of links){
  const part=ways.get('way/'+(typeof id==='string'?id:Math.abs(id)));
  if(!part)return;
  const step=id<0?-1:1;
  for(let i=step===1?0:part.length-1;part[i];i+=step){
   const [x,,z]=part[i];
   const [a,,b]=part[i-step]??part[i],[u,,v]=part[i+step]??part[i];
   const laneOffset=!part[i-step]?first:!part[i+step]?lastOffset:offset;
   const ratio=laneOffset/Math.hypot(u-a,v-b);
   const px=x-(v-b)*ratio,pz=z+(u-a)*ratio;
   const last=points.at(-1);
   if(!last||Math.hypot(x-last.cx,z-last.cz)>.4)points.push({x:px,z:pz,cx:x,cz:z});
   else{last.x=(last.x+px)*.5;last.z=(last.z+pz)*.5;}
  }
 }
 return points;
}

function path(points){
 const result=[];
 let length=0;
 function append(x,z){
  const prev=result.at(-1);
  if(prev){
   const size=Math.hypot(x-prev.x,z-prev.z);
   if(size<.01)return;
   length+=size;
  }
  result.push({x,z,s:length});
 }
 // Start the turn before the OSM node. A short quadratic fillet keeps
 // long buses from pivoting on the centre of the junction.
 for(let i=0;i<points.length;i++){
  const {x,z}=points[i],p=points[i-1],q=points[i+1];
  if(!p||!q){append(x,z);continue;}
  const a=Math.hypot(p.x-x,p.z-z),b=Math.hypot(q.x-x,q.z-z);
  const r=Math.min(10,a*.47,b*.47);
  if(!r||Math.abs((p.x-x)*(q.z-z)-(p.z-z)*(q.x-x))<a*b*.035){append(x,z);continue;}
  for(let j=0;j<=7;j++){
   const u=(1-j/7)**2*r/a,v=(j/7)**2*r/b;
   append(x+(p.x-x)*u+(q.x-x)*v,z+(p.z-z)*u+(q.z-z)*v);
  }
 }
 return result;
}

function nearest(line,x,z){
 let min=Infinity,s;
 for(let i=1;i<line.length;i++){
  const p=line[i-1],q=line[i],dx=q.x-p.x,dz=q.z-p.z;
  const t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz)));
  const d=(x-p.x-t*dx)**2+(z-p.z-t*dz)**2;
  if(d<min){min=d;s=p.s+(q.s-p.s)*t;}
 }
 return s;
}

export function roadLanes(paths,through=[]){
 const ways=new Map(paths.map(p=>[p.id,p.points]));
 for(const part of through)ways.set(part.id,part.points);
 const lanes=[];
 for(const [id,[waysAlong,signals]] of routes.entries()){
  const points=sweep(ways,waysAlong);
  if(!points)continue;
  const line=path(points);
  const stops=signals.map(([x,z,main])=>({s:nearest(line,x,z),main:!!main}));
  lanes.push({id,line,length:line.at(-1).s,stops});
 }
 return lanes;
}

// Reuse caller-owned frames. Coordinates are in metres along the road.
export function lanePoint(lane,s,out){
 const p=lane.line;
 let a=0,b=p.length-1;
 while(b>a+1){
  const i=(a+b)>>1;
  if(p[i].s<s)a=i;else b=i;
 }
 const t=Math.max(0,Math.min(1,(s-p[a].s)/(p[b].s-p[a].s)));
 out.x=p[a].x+(p[b].x-p[a].x)*t;
 out.z=p[a].z+(p[b].z-p[a].z)*t;
 return out;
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

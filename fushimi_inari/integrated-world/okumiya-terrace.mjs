import {okumiyaThreshold} from './okumiya-threshold.mjs';
import {pavedEdge} from './path-frame.mjs?v=10';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

// IMG_6628_20210309 and the precinct photograph 03. The square flags
// continue from the flight to two low granite courses, with a gravel
// return on the north. Fit the masonry to the existing two-level grade
// instead of balancing the legacy box on the higher ground behind it.
export function okumiyaTerrace(shrine,network,apron){
  const flight=network.stats?.okumiyaFlight;
  if(!flight||!apron||!shrine?.userData.okumiyaDetail||network.okumiyaCut)return null;
  shrine.updateWorldMatrix(true,false);
  const m=shrine.matrixWorld.elements,x=m[12],z=m[14];
  if(Math.hypot(x-123.481,z+15.941)>.03||Math.abs(m[8]+1)>.001||Math.abs(m[2]-1)>.001)return null;
  const branch=network.segments.filter(s=>s.id==='way/1385048220');
  const lane=network.segments.filter(s=>s.id==='way/105449724');
  const north=pavedEdge(branch.slice(0,3),1).filter(p=>p[2]>=-20.34);
  const south=pavedEdge(lane,-1).filter(p=>p[2]<=-11.61);
  if(south.length<6||north.length<4||!branch[0].accessJunction||!lane[0].accessJunction)return null;
  const level=flight.top+Math.min(.21,Math.max(.139,network.height(x,z)-flight.top));
  const step=.122,first=level+step,upper=first+step;
  const toe=x-3.406,sill=x-2.955;
  const northEnd=z-3.842,southEnd=z+3.842;
  const stone=[],gravel=[],walls=[];
  function triangle(path,a,b,c){
    const area=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);
    if(Math.abs(area)<1e-9)return;
    path.push(...a,...(area<0?b:c),...(area<0?c:b));
  }
  function wall(a,b,base){
    const v=[a[0],base,a[2]],w=[b[0],base,b[2]];
    walls.push(...a,...b,...w,...a,...w,...v);
  }
  // Share the vertices of both clipped road edges, including the short
  // turn backwards at their mitre. Their join is a single short fan.
  const edge=[...north,...south];
  const last=north.at(-1),seam=[toe,level,last[2]-.58];
  // Fan across the bend before the right angle. Projecting the two
  // banks on Z alone flips the triangle on the 29 mm return.
  const vertex=(p,incoming)=>[toe,level,incoming?
    p[2]-.58*(p[2]-edge[0][2])/(last[2]-edge[0][2]):p[2]];
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],join=i===north.length;
    const left=i===north.length+1?seam:vertex(a,i<north.length);
    const right=join?seam:vertex(b,i<north.length);
    const path=b[2]>southEnd+.01?gravel:stone;
    triangle(path,a,b,right);
    if(!join)triangle(path,a,right,left);
  }
  const tip=edge[0],foot=edge.at(-1);
  // Turn the infill round the north corner to the end of the path.
  // Sweep along X. At the mitre several outside points share one
  // inside corner and form a fan, without leaving any open wall.
  const rim=pavedEdge(branch,1,0).filter(p=>p[0]>=tip[0]-1e-6);
  const back=rim.at(-1)[0];
  const inside=[vertex(tip),[toe,level,northEnd],[sill,level,northEnd],
    [sill,level,z-3.57],[back,level,z-3.57]];
  // The two returns are re-entrant corners. Both must fan towards
  // a point east of the higher sill to avoid laying faces twice.
  const turn=rim.findIndex(p=>p[0]>sill);
  if(turn<1)return null;
  for(let i=1;i<rim.length;i++)
    triangle(gravel,rim[i-1],i<=turn?inside[0]:inside.at(-1),rim[i]);
  for(let i=1;i<inside.length;i++)
    triangle(gravel,inside[i-1],inside[i],rim[turn]);
  network.okumiyaTail={points:[rim.at(-1),inside.at(-1)],rear:x+2.544,south:z+3.57};
  wall(rim.at(-1),inside.at(-1),level-.5);
  wall(vertex(foot),foot,level-.577);
  // Two unequal depths, the second landing flush with the top of the
  // original solid. Thin margins wrap the sides and die into the bank.
  function tread(left,right,min,max,h){
    const ul=[left,h,min],ll=[left,h,max],lr=[right,h,max],ur=[right,h,min];
    triangle(stone,ul,ll,lr);triangle(stone,ul,lr,ur);
    wall(ll,ul,level-.41);wall(ul,ur,level-.41);wall(lr,ll,level-.42);
  }
  tread(toe,sill,northEnd,southEnd,first);
  const flags=makeShoulderTriangleHeight(stone),loose=makeShoulderTriangleHeight(gravel);
  tread(sill,x+2.544,z-3.57,z+3.57,upper);
  // Under the wooden veranda the top covers only the plinth, never a
  // new interior walking domain. Cut the old thin draped gravel there.
  const cut=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  network.okumiyaCut=[cut(118.265,tip[2],toe,foot[2]),cut(toe,northEnd,sill,southEnd),
    cut(sill,z-3.57,x+2.545,z+3.57),cut(tip[0],rim.at(-1)[2],back,tip[2]),
    cut(toe,tip[2],back,northEnd),cut(sill,northEnd,back,z-3.57)];
  const bed={...branch[3],kind:'gravel'};
  const {height,sample,terrainHeight}=network;
  const at=(u,v)=>u>118&&u<=back&&v> -21.7&&v< -11.58?flags(u,v)??loose(u,v):null;
  network.height=(u,v)=>at(u,v)??height(u,v);
  network.sample=(u,v)=>{
    const y=at(u,v);
    return y==null?sample(u,v):{height:y,segment:flags(u,v)===null?bed:lane[1],distance:Math.abs(u-lane[1].a[0])};
  };
  network.terrainHeight=(u,v)=>{
    const floor=terrainHeight(u,v);
    const y=at(u,v);
    return y==null?floor:Math.min(floor,y-.075);
  };
  okumiyaThreshold(network,apron,foot,level);
  for(const s of lane.slice(0,5))s.openSouthEdge=true;
  for(const s of branch.slice(0,2))s.flushApron=true;
  const shift=upper-.492-m[13];
  shrine.position.y+=shift;
  apron.stone.push(...stone);apron.gravel.push(...gravel);apron.returns.push(...walls);
  const stats={level,step,upper,shift,triangles:(stone.length+gravel.length+walls.length)/9};
  shrine.userData.okumiyaDetail.terrace=stats;
  return {stats,adaptCollider(colliders){
    const box=colliders.find(c=>c.type==='box'&&c.args.at(-1)==='okumiya');
    if(!box)return;
    const a=box.args,extension=(x-a[2]-sill)/2;
    a[0]-=extension;a[2]+=extension;a[5]+=shift;a[6]+=shift;
  }};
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

import {precinctPanels,timberWalls} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';
import {hillsideLeaves} from './forest-hillsides.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';

// Kyoto PLATEAU 2025, 52353661_bldg_6697_op.gml. Both records are 3001
// ordinary buildings with unknown usage (461) and structure (611). Keep
// the upper level of the first solid. The second solid is entirely below
// this DEM, so place its 3 m rise on the rendered bank. No use is inferred.
const buildings=[
 ['way/305214600','bldg_fc36b1b3-ad1a-41fb-bc39-f21e9e7e01d9',59.88],
 ['way/305214606','bldg_4e39ca51-2beb-438e-b727-a60482e5f6e0',null]
];

function house(face,feature,ground,source,peak){
 const points=feature.points;
 if(feature.tags.building!=='yes'||points.length!==5)return;
 const ring=points.slice(0,4).map(([x,,z])=>[x,z]);
 const edge=i=>Math.hypot(ring[i+1][0]-ring[i][0],ring[i+1][1]-ring[i][1]);
 if(edge(0)<edge(1))ring.push(ring.shift());
 const [a,b,c]=ring,x=(a[0]+c[0])/2,z=(a[1]+c[1])/2;
 if(x<149||x>185||z< -75||z> -42)return;
 const support=ring.map(([x,z])=>ground(x,z));
 if(!support.every(Number.isFinite))return;
 const floor=Math.max(...support)+.047,base=Math.min(...support)-.26;
 const top=peak??floor+3,rise=peak?1.46:.692,eave=top-.234-rise-floor;
 const length=edge(0),depth=edge(1),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
 if(length<3||length>6||depth<2||depth>4.5||eave<2||eave>5)return;
 const overhang=peak?.58:.414;
 timberWalls(face,ring,base,floor,eave-.109,peak?'service':'annex');
 ochayaRoof(face,floor,[x,z,length+2*overhang,depth+2*overhang,angle,eave,rise,'gable']);
 const tx=Math.cos(angle),tz=Math.sin(angle);
 for(const sign of [-1,1]){
  const p=(u,y,v)=>[x+tx*u-tz*sign*v,floor+y,z+tz*u+tx*sign*v];
  // Narrow raised seams follow the two pitches of the dark roof.
  const w=length*.5+overhang,d=depth*.5+overhang;
  const skin=(u,t,h)=>p(u,eave+rise*t*(.8+.2*t)+.072*(1-t)**3+h,d*(1-t));
  const courses=[0,.4,1],runs=Math.ceil(2*w/.232);
  for(let i=0;i<runs;i++){
   const u=w*((2*i+1)/runs-1);
   for(let j=1;j<courses.length;j++){
    const a=courses[j-1],b=courses[j];
    for(const side of [-1,1]){
     const v=u+.037*side;
     face([skin(u,a,.032),skin(v,a,.003),skin(v,b,.003),skin(u,b,.032)],side<0?0x555859:0x898c87);
    }
   }
  }
  for(const side of [-1,1]){
   const u=side*length/2,d=depth/2,x=u+side*.092,z=d+.092;
   const l=.087,h=eave-.12;
   face([p(u-side*.131,l,z),p(x,l,z),p(x,h,z),p(u-side*.131,h,z)],0x634733);
   face([p(x,l,d-.124),p(x,l,z),p(x,h,z),p(x,h,d-.124)],0x503c32);
   for(const y of [.118,.454,h-.461]){
    face([p(u-side*.13,y,z+.006),p(x,y,z+.006),p(x,y+.095,z+.006),p(u-side*.13,y+.095,z+.006)],0x352f2b);
    face([p(x+side*.006,y,d-.124),p(x+side*.006,y,z),p(x+side*.006,y+.095,z),p(x+side*.006,y+.095,d-.124)],0x352f2b);
   }
  }
  // Splayed stone courses bridge the sloped ground and level sill.
  const n=Math.ceil(length/.868),step=length/n,rows=Math.ceil((floor-base+.15)/.371);
  const courseHeight=(floor-base+.15)/rows;
  for(let j=0;j<rows;j++){
   const l=base-floor+j*courseHeight+.008;
   for(let i=0;i<n;i++){
    const u=step*i-length/2+.007,w=u+step-.014;
    const near=depth*.5+.066-j*.009,far=near-.013;
    face([p(u,l,near),p(w,l,near),p(w,l+courseHeight-.014,far),p(u,l+courseHeight-.014,far)],0xa7a18f,.83+.14*Math.sin(8*i-j));
   }
  }
  const l=length/2+.138,b=depth/2+.046,f=b+(peak?.577:.348),h=peak?2.419:eave-.296;
  face([p(-l,h,b),p(l,h,b),p(l,h-.115,f),p(-l,h-.115,f)],0x676962);
  face([p(-l,h-.115,f),p(l,h-.115,f),p(l,h-.181,f),p(-l,h-.181,f)],0x46362a);
  face([p(-l,h-.181,f),p(l,h-.181,f),p(l,h-.069,b),p(-l,h-.069,b)],0x583d2e);
  const count=peak?4:3;
  for(let i=0;i<count;i++){
   const u=(length-.177)*(i/(count-1)-.5);
   for(const x of [u-.039,u+.039]){
    face([p(x,h-.421,b),p(x,h-.272,b),p(x,h-.156,f-.057),p(x,h-.247,f-.057)],0x7e563c);
   }
  }
  if(!peak){
   for(let i=1;i<22;i++){
    const u=length*(i/22-.5);
    face([p(u-.014,.162,b-.017),p(u+.014,.162,b-.017),p(u+.014,.471,b-.017),p(u-.014,.471,b-.017)],0x342821);
   }
   continue;
  }
  // A high sheltered vent line, leaving the screened lower panels intact.
  const top=eave-.31;
  for(let i=0;i<3;i++){
   const u=(i/3-.5)*length+.143,v=u+length/3-.286,d=depth*.5+.035;
   face([p(u,3.172,d),p(v,3.172,d),p(v,top,d),p(u,top,d)],0x38302a);
   const lattice=i===(sign>0?0:2);
   if(!lattice)for(let j=0;j<4;j++){
    const y=top-j*(top-3.172)/4;
    face([p(u,y,d),p(v,y,d),p(v,y-.066,d+.043),p(u,y-.066,d+.043)],0x866d52);
   }
   if(lattice){
    const n=14;
    for(let j=0;j<n;j++){
     const x=u+(j+.5)*(v-u)/n;
     face([p(x-.025,3.172,d+.048),p(x+.025,3.172,d+.048),p(x+.025,top,d+.048),p(x-.025,top,d+.048)],0x93704d);
    }
   }
  }
 }
 return {id:feature.id,source,base,floor,top};
}

// Low dressed retaining stones and a line of shrubs opposite the tea house.
// https://fushimiinari-guide.com/shinden/ (approach to Jikkoku-bashi).
function gardenEdge(face,features,ground,near,plants){
 const path=features.paths?.find(p=>p.id==='way/301527763');
 if(!path)return 0;
 let stones=0;
 for(let k=1;k<path.points.length;k++){
  const [bx,,bz]=path.points[k-1],[ax,,az]=path.points[k];
  if(ax<129||bx>161)continue;
  const len=Math.hypot(bx-ax,bz-az),n=Math.ceil(len/.68);
  const dx=(bx-ax)/len,dz=(bz-az)/len;
  const point=(u,v)=>[ax+dx*u-dz*v,az+dz*u+dx*v];
  const joint=t=>len*t/n+(t===0||t===n?0:.114*Math.sin(t*2.126));
  for(let j=0;j<n;j++){
   const u=joint(j),v=joint(j+1),[x,z]=point((u+v)/2,1.975);
   if(near(x,z,.64))continue;
   const y=ground(x,z);
   if(!Number.isFinite(y))continue;
   const cap=y+.412+.085*Math.sin(3.416*j-k);
   const corner=(at,out,height)=>{const [x,z]=point(at,out);return [x,height,z];};
   const ring=[[u,1.789],[v,1.789],[v,2.218],[u,2.218]];
   const low=ring.map(([u,r])=>corner(u,r-.064,y-.275));
   const high=ring.map(([u,r])=>corner(u,r,cap-.057));
   const rim=ring.map(([u,r],i)=>corner(u+([0,3].includes(i)?.041:-.041),r+(i<2?.046:-.045),cap));
   const stone=[0x88806d,0x928e79,0x756f5b,0xa09a89][stones%4];
   for(let i=0;i<4;i++){
    const b=(i+1)%4;
    face([low[i],low[b],high[b],high[i]],stone,.72);
    face([high[i],high[b],rim[b],rim[i]],stone);
   }
   face(rim,0x80805e);
   if(stones%2===0)plants.push([...point((u+v)/2,2.827),1.345+.116*Math.sin(j)]);
   stones++;
  }
 }
 return stones;
}

export function buildMyobuEast(root,features,surfaces,materials,bridge){
 const panels=precinctPanels(bridge),records=[],ground=surfaces.renderedFloor;
 if(ground)for(const [id,source,peak] of buildings){
  const building=features.buildings?.find(b=>b.id===id);
  if(!building)continue;
  const record=house(panels.face,building,ground,source,peak);
  if(record)records.push(record);
 }
 if(!records.length)return {builtIds:[],triangles:0};
 const near=makeOmotesandoShoulderExclusion({...features,water:features.water?.filter(w=>w.tags.natural==='water')},[122,198,-86,-31]);
 const plants=[];
 let stones=0;
 if(records.some(r=>r.id==='way/305214600')){
  stones=gardenEdge(panels.face,features,ground,near,plants);
  plants.push([137.12,-47.36,6.93],[141.11,-42.88,8.33],[144.37,-49.21,7.14],
   [158.92,-47.49,6.52],[161.07,-42.18,6.41],[152.37,-35.34,8.53],
   [134.23,-48.47,2.55],[135.42,-47.65,1.61],[138.65,-44.83,2.31],
   [144.29,-45.87,2.73],[146.52,-46.31,1.92],[147.05,-40.44,1.82],
   [150.79,-47.76,2.28],[154.13,-47.58,1.72],[156.87,-46.57,1.48],
   [157.72,-43.42,2.24],[154.51,-38.35,2.24],[149.68,-39.47,1.43],
   [150.19,-49.44,2.13],[148.31,-47.98,2.61],[155.31,-48.59,2.43],
   [161.24,-48.14,2.56],[156.83,-37.23,4.51],[144.76,-40.34,4.17]);
 }
 if(records.some(r=>r.id==='way/305214606'))plants.push(
  [185.16,-82.64,7.02],[176.77,-82.51,6.52],[188.69,-78.96,6.48],[187.28,-68.81,4.39],
  [182.56,-78.19,2.15],[178.97,-75.81,1.62],[186.79,-74.26,1.46],
  [184.9,-70.92,1.72],[183.49,-69.89,1.26],[186.22,-72.13,1.18]);
 if(bridge)for(const sign of [-1,1]){
  for(const [s,t,height]of [[-1.962,6.48,1.72],[-.63,7.78,2.18],[.47,7.14,2.36],
   [1.85,7.42,2.68],[-2.28,4.76,1.39],[2.29,3.84,1.23],[2.44,5.39,1.87],[-2.14,3.13,1.66]]){
   const offset=sign*(t+.217*Math.sin(3*t+sign));
   plants.push([...bridge.xy(bridge.axis(offset)+s,offset),height]);
  }
 }
 const grove=hillsideLeaves(root,panels.face,ground,near,plants,'Myobu east · garden crowns');
 const solid=panels.finish(root,materials,'Myobu east · surveyed footprints and retaining stones');
 return {builtIds:records.map(r=>r.id),records,stones,plants:grove.plants,solid,foliage:grove.triangles,triangles:solid+grove.triangles};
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

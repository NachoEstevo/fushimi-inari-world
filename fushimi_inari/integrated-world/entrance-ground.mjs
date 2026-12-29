import {officeApproach} from './gonden-office-terrace.mjs';
import {pathWidth} from '../geography/geo-core.mjs';
import {rotateXZ} from './spatial.mjs';
import {entryWallRuns,entryGardenTiers} from './entrance-layout.mjs';
import {atInariBend,inariBendFinish} from './inari-street-survey.mjs';

const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
function segmentDistance(x,z,a,b){
  const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t);
}
function inRing(x,z,points){
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[i],b=points[j];
    if((a[2]>z)!==(b[2]>z)&&x<(b[0]-a[0])*(z-a[2])/(b[2]-a[2])+a[0])inside=!inside;
  }
  return inside;
}

// North-close and pzqrZKD0eR8 at 10:24 show the shuttered bay across
// the gap on the same apron. The toilet photo shows the adjoining stall
// on a higher shelf. Ease the DEM into the stepped returns under their
// footings, stopping before the washroom approach.
function northApron(features){
  const [east,west,right,left]=features.buildings?.find(b=>b.id==='way/305214357')?.points??[];
  const [stall,,,end]=features.buildings?.find(b=>b.id==='way/305214370')?.points??[];
  if(!left||!end||!features.paths?.some(path=>path.id==='way/105449712'))return null;
  if(Math.hypot(left[0]-15.563,left[2]+30.969,right[0]-24.43,right[2]+31.637,
    west[0]-24.339,east[0]-27.586,stall[0]-28.599,stall[2]+34.153,end[0]-37.639,end[2]+35.177)>.025)return null;
  const line=(x,a,b)=>a[2]+(b[2]-a[2])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));
  return (x,z)=>{
    if(x<=left[0]-3||x>=end[0]+1.38||z<=end[2]-1.5||z>=-28)return 0;
    let edge=line(x,left,right);
    edge+=(line(x,west,east)-edge)*smooth(west[0]-1,west[0],x);
    edge+=(line(x,stall,end)-edge)*smooth(east[0]-.8,stall[0],x);
    const t=smooth(left[0]-3,left[0]-.82,x)*(1-smooth(end[0]-.16,end[0]+1.38,x));
    const limit=-28-2.28*smooth(right[0],end[0],x);
    return t*smooth(edge-1.42,edge-.52,z)*(1-smooth(limit-1.45,limit,z));
  };
}

// June 2012 north-close reference shows a near-flat public mineral apron.
// Its level is inferred; mapped shop walls and crossing own its footprint.
export function makeNorthCourtGrade(romon,features){
  const ids=['way/305214355','way/305214375','way/305214356'];
  const shops=(features.buildings??[]).filter(p=>ids.includes(p.id));
  const crossing=features.paths?.find(p=>p.id==='way/105449672');
  if(shops.length!==ids.length||!crossing)return (x,z,existing)=>existing;
  const points=shops.flatMap(p=>p.points),xmin=Math.min(...points.map(p=>p[0])),xmax=Math.max(...points.map(p=>p[0]));
  const crossingPoints=crossing.points.filter(p=>p[0]>=xmin&&p[0]<=xmax);
  if(!crossingPoints.length)return (x,z,existing)=>existing;
  const south=Math.max(...crossingPoints.map(p=>p[2]));
  const steps=(features.paths??[]).filter(p=>p.tags?.highway==='steps');
  const apron=northApron(features),office=officeApproach(features);
  return (x,z,existing)=>{
    if(office&&x>44.2&&x<79.6){
      // Meet the stair landing, with a slight rise toward the portal.
      const level=romon.target[1]+2.285+Math.max(0,-33.35-z)*.002;
      return existing+(level-existing)*office(x,z);
    }
    let weight=smooth(xmin-1.5,xmin,x)*(1-smooth(xmax,xmax+1.5,x))*(1-smooth(south,south+2,z));
    const extension=apron?.(x,z)??0;
    if(!weight&&!extension)return existing;
    const sx=Math.max(xmin,Math.min(xmax,x));
    let front=-Infinity;
    for(const shop of shops)for(let i=1;i<shop.points.length;i++){
      const a=shop.points[i-1],b=shop.points[i];
      if(sx<Math.min(a[0],b[0])||sx>Math.max(a[0],b[0]))continue;
      const t=(sx-a[0])/(b[0]-a[0]||1);
      front=Math.max(front,a[2]+(b[2]-a[2])*t);
    }
    // Release within the front footing; never flatten the shops' rear land.
    weight=Math.max(extension,Number.isFinite(front)?weight*smooth(front-.8,front,z):0);
    if(!weight)return existing;
    for(const path of steps)for(let i=1;i<path.points.length;i++)
      weight*=smooth(pathWidth(path.tags)/2+1,pathWidth(path.tags)/2+2,segmentDistance(x,z,path.points[i-1],path.points[i]));
    // Inferred 0.76 m split matches the walking datum at the central
    // stall bay. The last shoulder meets the unchanged upper pavement.
    const rise=extension ? .76*smooth(23.78,30.35,x)+.28*smooth(35.6,39.1,x) : 0;
    return existing+(romon.target[1]+rise-existing)*weight;
  };
}

// The small court east of the mapped Azumamaro approach connects to the
// Gehaiden court. A coarse DEM slope here made gravel berms between the
// approach and its side access. Dimensions are inferred courtyard shoulders;
// the mapped approach owns position/direction, and the main court owns level.
export function makeAzumamaroCourtGrade(romon,features,rawGround=null){
  const approach=features.paths?.find(p=>p.id==='way/105449706');
  if(!approach||approach.points.length<2)return (x,z,existing)=>existing;
  const a=approach.points[1],b=approach.points[0];
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  if(length<1)return (x,z,existing)=>existing;
  const tx=dx/length,tz=dz/length;
  const project=p=>[(p[0]-a[0])*tx+(p[2]-a[2])*tz,(p[0]-a[0])*tz-(p[2]-a[2])*tx];
  // Release beyond the open yard: the western wall of the long mapped
  // eastern building and rear worship hall bound it. The previous 15 m
  // shoulder ended in open gravel, exposing a 2 m DEM berm beside the garden.
  const east=features.buildings?.find(p=>p.id==='way/952815193');
  const rear=features.buildings?.find(p=>p.id==='way/305214824');
  const sideEnd=east?Math.min(...east.points.map(p=>project(p)[1])):15;
  const rearEnd=rear?Math.max(...rear.points.map(p=>project(p)[0])):20;
  const steps=(features.paths??[]).filter(p=>p.tags?.highway==='steps');
  const lane=rawGround&&features.paths?.find(p=>p.id==='way/223276650');
  const la=lane?.points[0],lb=lane?.points.at(-1);
  const laneLength=lane?Math.hypot(lb[0]-la[0],lb[2]-la[2]):0;
  const ltx=laneLength?(lb[0]-la[0])/laneLength:0,ltz=laneLength?(lb[2]-la[2])/laneLength:0;
  const laneStart=laneLength?Math.max(0,(rearEnd-project(la)[0])/(ltx*tx+ltz*tz)):0;
  const laneEnd=laneLength?rawGround(lb[0],lb[2]):0;
  const laneHalf=lane?pathWidth(lane.tags??{})/2:0;
  const laneExclusions=laneLength?[...(features.buildings??[]),...(features.water??[])].filter(p=>p.points.some(v=>
    v[0]>=Math.min(la[0],lb[0])-10&&v[0]<=Math.max(la[0],lb[0])+10&&v[2]>=Math.min(la[2],lb[2])-10&&v[2]<=Math.max(la[2],lb[2])+10)):[];
  return (x,z,existing)=>{
    const ox=x-a[0],oz=z-a[2],along=ox*tx+oz*tz,lateral=ox*tz-oz*tx;
    const weight=smooth(-5,0,along)*(1-smooth(rearEnd,rearEnd+12,along))
      *smooth(-4,-1,lateral)*(1-smooth(sideEnd,sideEnd+8,lateral));
    const laneAlong=laneLength?(x-la[0])*ltx+(z-la[2])*ltz:0;
    const laneSide=laneLength?Math.abs((x-la[0])*ltz-(z-la[2])*ltx):Infinity;
    const laneWeight=laneAlong>=laneStart&&laneAlong<=laneLength?1-smooth(laneHalf,laneHalf+2,laneSide):0;
    if(!weight&&!laneWeight)return existing;
    // Never replace an authored/mapped stair profile with a courtyard plane.
    for(const path of steps)for(let i=1;i<path.points.length;i++)
      if(segmentDistance(x,z,path.points[i-1],path.points[i])<pathWidth(path.tags)/2+1)return existing;
    const court=existing+(romon.target[1]-existing)*weight;
    if(!laneWeight)return court;
    // Inferred service-corridor grade, not a surveyed road profile. Continue
    // the shared court monotonically to the unchanged DEM endpoint instead
    // of following the artificial court-release crest. Two-metre shoulders
    // release locally; mapped buildings and water retain their prior grade.
    if(laneExclusions.some(p=>inRing(x,z,p.points)))return court;
    const level=romon.target[1]+(laneEnd-romon.target[1])*smooth(laneStart,laneLength,laneAlong);
    return court+(level-court)*laneWeight;
  };
}

// Photo 1/2: grey mineral surfaces around the entry, planting contained by
// walls. This envelope is inferred, not an OSM landuse or surveyed paving map.
// Recolor the existing terrain instead of adding floating, collidable slabs.
export function makeEntranceGroundMask(romon,features){
  const nearby=points=>{
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[2]);
    return Math.min(...xs)<romon.target[0]+150&&Math.max(...xs)>romon.target[0]-150&&
      Math.min(...zs)<romon.target[2]+150&&Math.max(...zs)>romon.target[2]-150;
  };
  const paths=(features.paths??[]).filter(p=>nearby(p.points)),rings=[...(features.buildings??[]),...(features.water??[])].filter(p=>nearby(p.points));
  return (x,z)=>{
    const [lx,lz]=rotateXZ(x-romon.target[0],z-romon.target[2],-romon.yaw);
    const lateral=smooth(25,30,Math.abs(lx))*(1-smooth(61,68,Math.abs(lx)));
    const approach=smooth(-64,-55,lz)*(1-smooth(28,37,lz));
    // Front forecourt ties the existing central gravel to the side aprons.
    const front=(1-smooth(58,66,Math.abs(lx)))*smooth(19,23,lz)*(1-smooth(31,38,lz));
    let weight=Math.max(lateral*approach,front);
    if(!weight)return 0;
    const authoredX=lx+romon.source[0],authoredZ=lz+romon.source[2];
    if(entryWallRuns.some(([a,b])=>authoredX>a-.4&&authoredX<b+.4)&&
      entryGardenTiers.some(t=>authoredZ>t.back-.35&&authoredZ<t.front+.35))return 0;
    for(const ring of rings){
      if(inRing(x,z,ring.points))return 0;
      for(let i=1;i<ring.points.length;i++)weight*=smooth(.25,.8,segmentDistance(x,z,ring.points[i-1],ring.points[i]));
      if(!weight)return 0;
    }
    for(const path of paths){
      const half=pathWidth(path.tags??{})/2;
      for(let i=1;i<path.points.length;i++)weight*=smooth(half+.2,half+1,segmentDistance(x,z,path.points[i-1],path.points[i]));
      if(!weight)return 0;
    }
    return weight;
  };
}

// The last part of this grade traverses two coarse columns of the DEM.
// Sample the existing roadbed there so a triangle from the higher garden
// cannot cut across the rendered lane. Neither endpoint changes height.
function azumamaroLane(features){
  const lane=features.paths?.find(p=>p.id==='way/223276650');
  if(lane?.points.length!==2)return null;
  const [a,b]=lane.points;
  return Math.hypot(a[0]-25.908,a[2]-19.904,b[0]-19.285,b[2]-85.972)<.025?lane:null;
}

export function azumamaroLaneDetail(features){
  return azumamaroLane(features)?[[18,24,49,87]]:[];
}

// P3600508_20190331, IMG_6999_20210312 and the shrine's official side
// photograph show open gravel from the Honden fence to the approach paving.
// Follow the axis of the OSM outline, with conservative photo-inferred limits
// ending before the well, rear votive wall and the step up towards Tamayama.
// Buildings and water remain exclusions in the public walk domain.
export function makeHondenGravel(features){
  const p=features.buildings?.find(b=>b.id==='way/899425893')?.points;
  if(p?.length!==5||Math.hypot(p[0][0]-56.24,p[0][2]-4.809,p[1][0]-69.54,p[1][2]-4.108)>.025)return null;
  const dx=p[1][0]-p[0][0],dz=p[1][2]-p[0][2],length=Math.hypot(dx,dz);
  const c=dx/length,s=dz/length;
  return (x,z)=>{
    if(x<47||x>75||z< -22||z>17)return 0;
    const u=x-p[0][0],v=z-p[0][2];
    const along=c*u+s*v,side=c*v-s*u;
    return smooth(-7.7,-6.3,along)*(1-smooth(length+2.96,length+4.25,along))*
      smooth(-24,-22.8,side)*(1-smooth(9.85,11.02,side));
  };
}

// Lower landing only, directly between Mitsurugiya and the small canopy.
// Keep expensive distance tests out of the rest of the terrain build.
const isMitsurugiLanding=(x,z)=>x>1192&&x<1204&&z> -181&&z< -171;
const isArakiCourt=(x,z)=>x>282&&x<318&&z> -291&&z< -253;
const isUpperCourt=(x,z)=>x>88&&x<132&&z> -35&&z<5;
export const hasDistantGravel=(x,z)=>isMitsurugiLanding(x,z)||isArakiCourt(x,z)||isUpperCourt(x,z)||atInariBend(x,z);

// Mineral ground wraps the base of the horse pavilion and the two shrine
// courts, stopping at the green banks flanking the staircase. See the
// photographs at nabesan.cloudfree.jp/sk18fushimiinari.html (1481–1483).
function upperCourtFinish(x,z){
  const rectangle=(l,r,b,t)=>smooth(l,l+1.45,x)*(1-smooth(r-1.45,r,x))*
    smooth(b,b+1.36,z)*(1-smooth(t-1.36,t,z));
  const horse=rectangle(89.6,103.14,-26.32,-5.6);
  const foot=rectangle(92.53,104.5,-26.51,-10.37);
  const gate=rectangle(96.95,103.88,-32.92,-23.74);
  const lantern=rectangle(90.18,96.82,-33.25,-26.1);
  const edge=rectangle(91.94,94.377,-28.463,-20.394);
  const shrine=rectangle(113.21,130.1,-31.7,-7.65);
  const turn=rectangle(114.49,123.92,-13.83,2.3);
  const mouth=rectangle(116.72,131.62,-5.43,1.52);
  return .974*Math.max(horse,foot,gate,lantern,edge,shrine,turn,mouth);
}

// Araki-jinja's guide map and the views back through the gates show the
// stone path crossing a mineral forecourt between the two lines of shrines.
export function arakiGravel(features){
  const path=features.paths?.find(p=>p.id==='way/105449681');
  if(path?.points?.length!==2||!features.buildings?.some(b=>b.id==='way/626313826'))return null;
  const [[x,,z],[u,,v]]=path.points;
  if(Math.hypot(x-287.411,z+286.314,u-300.21,v+271.642)>.065)return null;
  const length=Math.hypot(u-x,v-z),c=(u-x)/length,s=(v-z)/length;
  return (a,b)=>{
    const t=(a-x)*c+(b-z)*s,side=(b-z)*c-(a-x)*s;
    const across=smooth(-5.94,-4.68,side)*(1-smooth(5.44,6.79,side));
    return .947*across*smooth(-.65,1.34,t)*(1-smooth(31.35,34.37,t));
  };
}

// A mineral shoulder under the eaves is a finish only. The public walk
// domain continues to use makeEntranceGroundMask and the original paths.
export function makeEntranceGroundFinish(romon,features){
  const mask=makeEntranceGroundMask(romon,features),apron=northApron(features),approach=officeApproach(features);
  const lane=azumamaroLane(features),honden=makeHondenGravel(features),araki=arakiGravel(features);
  const court=lane&&features.buildings?.some(p=>p.id==='way/305214840');
  const cafe=features.buildings?.find(f=>f.id==='way/626313723'&&f.points?.length===11);
  const basin=cafe&&features.buildings.find(f=>f.id==='way/1270763274'&&f.points?.length===5);
  const upper=features.buildings?.some(b=>b.id==='way/305214599')&&features.buildings.some(b=>b.id==='way/301527733');
  const bend=inariBendFinish(features,smooth);
  if(!apron&&!lane&&!honden&&!cafe&&!araki&&!upper&&!bend)return mask;
  const office=apron&&features.buildings.some(p=>p.id==='way/1263632487')&&features.buildings.some(p=>p.id==='way/305214361');
  return (x,z)=>{
    if(upper&&isUpperCourt(x,z))return upperCourtFinish(x,z);
    if(araki&&isArakiCourt(x,z))return araki(x,z);
    if(bend&&atInariBend(x,z))return bend(x,z);
    if(cafe&&isMitsurugiLanding(x,z)){
      const d=segmentDistance(x,z,cafe.points[1],cafe.points[2]);
      const f=basin?segmentDistance(x,z,basin.points[0],basin.points[2]):Infinity;
      return .89*(1-smooth(.77,1.86,Math.min(d,f)));
    }
    const apronWeight=approach&&x>44.2&&x<66.4&&z> -53 ? approach(x,z)*(1-smooth(63.2,66.4,x)) : 0;
    const base=Math.max(mask(x,z),honden?.(x,z)??0,apronWeight);
    if(lane&&x>11&&x<30&&z>18&&z<90){
      const d=segmentDistance(x,z,...lane.points);
      const paving=1-smooth(2.57,4.13,d);
      const forecourt=court?smooth(11,13,x)*(1-smooth(20.4,22,x))*smooth(18,21,z)*(1-smooth(39,41,z)):0;
      return Math.max(base,paving,forecourt);
    }
    if(!apron||x<12||x>61||z< -49||z> -28)return base;
    let edge=apron(x,z);
    if(office){
      const facade=smooth(36,39,x)*(1-smooth(59.4,61,x))*smooth(-38.6,-37,z)*(1-smooth(-33.45,-31.65,z));
      const returnSide=smooth(58.25,59.25,x)*(1-smooth(60.44,61,x))*smooth(-49,-48.4,z)*(1-smooth(-36,-35,z));
      edge=Math.max(edge,facade,returnSide);
    }
    return Math.max(base,edge);
  };
}

// Call after blendCourtyardGround and before spatialMeshes splits the geometry.
export function blendEntranceGround(geometry,material,gravel,romon,features){
  const mask=makeEntranceGroundFinish(romon,features),p=geometry.attributes.position,weights=new Float32Array(p.count),cache=new Map();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    if((Math.abs(x-romon.target[0])>100||Math.abs(z-romon.target[2])>100)&&!hasDistantGravel(x,z))continue;
    const key=`${x},${z}`;
    if(!cache.has(key))cache.set(key,mask(x,z));
    weights[i]=cache.get(key);
  }
  geometry.setAttribute('entranceGround',new p.constructor(weights,1));
  const previous=material.onBeforeCompile,previousKey=material.customProgramCacheKey();
  material.onBeforeCompile=shader=>{
    previous.call(material,shader);
    shader.uniforms.entranceGravel={value:gravel.map};
    shader.vertexShader='attribute float entranceGround;\nvarying float entranceWeight;\nvarying vec2 entranceXZ;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nentranceWeight=entranceGround;entranceXZ=position.xz;');
    shader.fragmentShader='varying float entranceWeight;\nvarying vec2 entranceXZ;\nuniform sampler2D entranceGravel;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 entranceMineral=texture2D(entranceGravel,entranceXZ/1.5).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,entranceMineral,entranceWeight);`);
    // Keep the gravel's flatter finish rather than the forest leaf normal.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>','vec3 entranceBaseNormal=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,entranceBaseNormal,entranceWeight));');
  };
  material.customProgramCacheKey=()=>`${previousKey}-entrance-mineral-v2`;
  material.needsUpdate=true;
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

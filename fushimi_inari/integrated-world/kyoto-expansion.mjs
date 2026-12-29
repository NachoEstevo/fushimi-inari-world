import {centralPlaces,inCentral,nearCentral,installCentral} from './kyoto-central.mjs';
import {heightAt} from '../geography/geo-core.mjs';

export function kyotoHeight(height,levels,profile,sacred=false){
 if(Number.isFinite(height)&&height>0)return height;
 if(profile?.[0]>0)return profile[0];
 return Number.isFinite(levels)&&levels>0?levels*3:sacred?4:6;
}

// The old water sheet follows DEM elevations above ground. Cut the actual
// projected footprint of the bridge out of the sheet, retaining both banks.
export function bridgeWater(triangle,ground,vertices){
 const distance=([x,,z])=>x+170.516-(z+1056.077)*.0652;
 for(const side of [-1,1]){
  const ring=[];
  let a=triangle[2],s=distance(a)*side-2.96;
  for(const b of triangle){
   const d=distance(b)*side-2.96;
   if(s*d<0){
    const t=s/(s-d);
    ring.push([a[0]+(b[0]-a[0])*t,0,a[2]+(b[2]-a[2])*t]);
   }
   if(d>=0)ring.push(b);
   a=b;s=d;
  }
  for(let i=2;i<ring.length;i++)for(const p of [ring[0],ring[i-1],ring[i]]){
   const [x,,z]=p;
   vertices.push(x,ground(x,z)+Math.min(.3,.04+Math.max(0,Math.abs(distance(p))-3)*.04),z);
  }
 }
}

async function read(name,signal){
 const timeout=AbortSignal.timeout(15000);
 const response=await fetch('../geography/kyoto/'+name+'.json',{signal:signal?AbortSignal.any([signal,timeout]):timeout});
 if(!response.ok)throw Error(name+' HTTP '+response.status);
 return response.json();
}

export function loadKyotoProfiles(){
 return read('buildings',AbortSignal.timeout(6000)).catch(error=>{
  console.warn('Kyoto profiles unavailable, retaining OSM heights',error);
  return {};
 });
}

export const northPlaces=[
 ...centralPlaces,
 {id:'tofukuji',label:'Tōfukuji Station',target:[-241.626,33.02,-1572.043],routePoint:[-205.482,33.45,-1572.499],
  checkpoint:[-205.482,33.45,-1572.499],lookAt:[-222.7,35,-1572.21]},
 {id:'hommachi_north',label:'Hommachi North',target:[-216.019,35.17,-1923.189],
  checkpoint:[-216.019,35.17,-1923.189],lookAt:[-215.59,37,-1902.806]}
];

// Do not cut across the bank or the shops. Reuse the platform walk only
// through the exact shared OSM junction, then follow Hommachi north.
export function northRoute(approach,walk,floor){
 const first=walk[0];
 const fork=approach.findIndex(p=>Math.hypot(p[0]-first[0],p[2]-first[2])<.01);
 if(fork<0)throw Error('Missing Hommachi junction');
 const points=approach.slice(0,fork+1);
 for(let i=1;i<walk.length;i++){
  const [x,,z]=walk[i-1],dx=walk[i][0]-x,dz=walk[i][2]-z;
  const steps=Math.ceil(Math.hypot(dx,dz)/1.9);
  for(let j=1;j<=steps;j++){
   const u=x+dx*j/steps,v=z+dz*j/steps;
   points.push([u,floor(u,v,points.at(-1)[1]),v]);
  }
 }
 return points;
}

export function installKyotoExpansion({scene,assembly,features,wallMaterial,waterMaterial,buildingGroup,pathGroup,report}){
 const {walkHeight,isWalkable,ground}=assembly;
 let lamps=0,live=true,world,data,request,near=false,high,px,pz,retry=0,cellRetry=0;
 const nearNorth=(x,z)=>z< -815&&z> -2400&&x> -1010&&x<640&&(z< -1205||x> -475&&x<100);
 const inRange=(x,z)=>nearNorth(x,z)||nearCentral(x,z);
 const floor=(x,z)=>z< -1550&&data?heightAt(data.terrain,x,z):ground(x,z);
 const stats={active:0,buildings:0,released:0,failures:0};
 const cityStats={active:0,buildings:0,triangles:0,released:0,failures:0};
 function totals(){
  const combined={central:cityStats.active};
  for(const k in cityStats)combined[k]=(stats[k]??0)+cityStats[k];
  report(combined);
 }
 const central=installCentral({assembly,scene,wallMaterial,waterMaterial,buildingGroup,pathGroup,read,report:({reset,...delta})=>{
  if(reset)cityStats.released+=cityStats.active;
  Object.assign(cityStats,delta);totals();
 }});
 const publish=delta=>{
  if(delta.failures>stats.failures)cellRetry=Date.now()+10010;
  Object.assign(stats,delta);totals();
 };
 function survey(){
  if(!request)request=read('north').then(source=>{
   if(live){
    data=source;
    if(street)street.update(streetZ,data.walk);
    assembly.kyotoSurvey={...source,buildings:[]};
   }
   return source;
  }).catch(error=>{request=null;throw error;});
  return request;
 }
 const oldRoad=features.paths.find(p=>p.id==='way/57832384')?.points;
 let street,streetTask,streetZ,streetRetry=0,gardens;
 function alongStreet(x,z,force){
  if(x< -460||x>100||z> -300||z< -2220){
   streetZ=undefined;street?.dispose();street=null;return;
  }
  if(!force&&Math.abs(streetZ-z)<12&&(street||streetTask||Date.now()<streetRetry))return;
  streetZ=z;
  if(street){street.update(z,data?.walk??oldRoad);return;}
  if(!streetTask&&Date.now()>streetRetry){
   streetTask=Promise.all([gardens??read('gardens'),import('./kyoto-hommachi.mjs')])
    .then(([plants,module])=>{
     gardens=plants;
     if(!live||streetZ===undefined)return;
     street=module.buildHommachi({scene,ground:floor,gardens,segments:assembly.surfaces.segments});
     street.setLight(lamps);street.update(streetZ,data?.walk??oldRoad);
    }).catch(error=>{
     streetRetry=Date.now()+10000;
     console.warn('Hommachi street details unavailable',error);
    }).finally(()=>{streetTask=null;});
  }
  return streetTask;
 }
 let task;
 function prepare(force){
  if(world)return world.update(px,pz,high,force);
  if(!task)task=Promise.all([survey(),import('./kyoto-north-world.mjs')]).then(async([source,module])=>{
   if(!live||!near)return;
   world=await module.buildNorthWorld({source,scene,assembly,wallMaterial,buildingGroup,pathGroup,ground:floor,load:read,report:publish});
   if(!live||!near){world.dispose();world=null;return;}
   world.setLight(lamps);await world.update(px,pz,high,force);
  }).catch(error=>{
   retry=Date.now()+10000;publish({failures:stats.failures+1});
   console.warn('Northern Kyoto unavailable',error);
  }).finally(()=>{task=null;});
  return task;
 }
 let provisional=false;
 function update(x,z,quality,force=false){
  if(!live)return;
  // Retain resident sectors while the destination is being checked. Commit
  // or rollback on the first regular tick, including a cancelled journey.
  const refresh=provisional&&!force;
  provisional=force;
  if(refresh){px=pz=undefined;}
  const city=central.update(x,z,quality,force,refresh);
  const north=updateNorth(x,z,quality,force);
  if(force||city&&north)return Promise.all([city,north]);
  return city??north;
 }
 // A user can cancel while the shared survey is still on the network.
 // Return control immediately and reselect the origin's cells. The shared
 // survey remains reusable by the route planner and a subsequent trip.
 async function prepareTravel([x,,z],quality,signal,origin){
  if(signal?.aborted)return;
  const task=update(x,z,quality,true);
  let rollback;
  try{
   if(signal){
    const aborted=new Promise(done=>{
     rollback=()=>{update(origin.x,origin.z,quality);done();};
     signal.addEventListener('abort',rollback,{once:true});
    });
    await Promise.race([task,aborted]);
   }else await task;
   if(signal&&!signal.aborted&&z< -1550&&!assembly.isWalkable(x,z)){
    throw Error('The arrival area is unavailable. Please try again.');
   }
  }finally{if(rollback)signal.removeEventListener('abort',rollback);}
 }
 function updateNorth(x,z,quality,force){
  if(!live)return;
  if(streetZ!==undefined||z< -300)alongStreet(x,z,force);
  if(!nearNorth(x,z)){
   if(near&&!force){
    near=false;world?.dispose();world=null;
    publish({active:0,buildings:0,released:stats.released+stats.active,triangles:0});
   }
   return;
  }
  if(!force&&near&&quality===high&&Math.abs(px-x)<7&&Math.abs(pz-z)<7){
   if(!retry&&!cellRetry||Date.now()<(retry||cellRetry))return;
  }
  near=true;px=x;pz=z;high=quality;
  if(!force&&retry>Date.now())return;
  retry=0;
  if(cellRetry&&Date.now()>=cellRetry)cellRetry=0;
  const pending=prepare(force);
  if(force)return Promise.all([pending,streetTask]).then(()=>street?.update(z,data?.walk??oldRoad));
  return pending;
 }
 assembly.walkHeight=(x,z,previous)=>{
  if(z< -1550&&inCentral(x,z))return central.height(x,z)??walkHeight(x,z,previous);
  if(z< -1550&&data)return floor(x,z)+.09;
  if(z< -1055&&world?.supports(x,z))return floor(x,z)+.09;
  return walkHeight(x,z,previous);
 };
 assembly.isWalkable=(x,z)=>{
  if(street&&z< -220&&street.blocked(x,z))return false;
  if(z< -1550)return inCentral(x,z)?central.supports(x,z):!!world?.supports(x,z);
  return isWalkable(x,z)||(z< -1055&&!!world?.supports(x,z));
 };
 const routeHeight=(x,z,y)=>z<=-1056?(inCentral(x,z)?central.routeGround(x,z):floor(x,z))+.09:walkHeight(x,z,y);
 return {
  update,prepareTravel,inRange,routeHeight,setRain:central.setRain,animate:central.animate,
  setMode(mode){
   lamps=mode==='night'?.96:mode==='gold'?.43:.12;
   world?.setLight(lamps);street?.setLight(lamps);central.setLight(lamps);
  },
  async route(approach,stop='kyoto_north'){
   const {walk}=await survey();
   // The planner can sample the bridge and approach before the viewer is
   // close enough to need any of the 3D assets.
   const first=northRoute(approach,walk,routeHeight);
   if(stop==='kyoto_north')return first;
   const city=await central.survey();
   if(!Object.hasOwn(city.stops,stop))throw Error('Unknown Kyoto destination');
   return northRoute(first,city.walk.slice(0,city.stops[stop]+1),routeHeight);
  },
  dispose(){live=false;central.dispose();street?.dispose();world?.dispose();world=null;}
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

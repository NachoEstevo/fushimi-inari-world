import {heightAt} from '../geography/geo-core.mjs';

export const centralPlaces=[
 {id:'shichijo',label:'Shichijō Station',target:[-442.88,32.94,-2437.11],
  checkpoint:[-449.024,32.91,-2458.881],lookAt:[-441.7,34.8,-2442.1],routePoint:[-449.024,32.91,-2458.881]},
 {id:'kamo',label:'Shichijō Bridge',target:[-498.44,32.94,-2458.57],
  checkpoint:[-498.44,32.94,-2458.57],lookAt:[-467,34.15,-2422],aimHeight:true},
 {id:'sujin',label:'Sujin Festival Float',target:[-897.68,30.1,-2259.44],
  checkpoint:[-905.966,30.1,-2255.812],lookAt:[-897.68,33.1,-2259.5],aimHeight:true,
  routePoint:[-905.966,30.1,-2255.812]},
 {id:'kyoto_tower',label:'Kyoto Tower',target:[-1216.98,30,-2272.3],
  checkpoint:[-1226.673,30.01,-2179.4],lookAt:[-1216.98,103,-2272.3],aimHeight:true,
  routePoint:[-1201.249,30,-2243.756]},
 {id:'kyoto_steps',label:'Grand Staircase',target:[-1318.64,42.35,-2096],
  checkpoint:[-1306.37,42.35,-2095.52],lookAt:[-1345,56.7,-2096],aimHeight:true},
 {id:'kyoto_station',label:'Kyoto Station',target:[-1255.555,30,-2124.087],
  checkpoint:[-1226.254,30.03,-2143.39],lookAt:[-1251,42.6,-2118],aimHeight:true}
];

export const itineraries={
 kyoto_north:{label:'Keihan → Tōfukuji · North Kyoto',name:'North along Hommachi',
  extra:'',note:'Turn left at the bank and continue north. The route passes east of Tōfukuji Station.'},
 shichijo:{label:'Keihan → Shichijō Station',name:'Hommachi to Shichijō',
  extra:' → Shichijō Station',note:'Turn west after Hommachi North, follow the sidewalk under the railway, then cross Kawabata.'},
 kyoto_station:{label:'Keihan → Kyoto Station',name:'Across the Kamo to Kyoto Station',
  extra:' → Shichijō Station → Shichijō Bridge → Sujin Festival Float → Kyoto Tower → Kyoto Station',
  note:'Cross on the south side of Shichijō Bridge. Head south to Shiokōji Street and follow the plaza path to the station.'}
};

export const inCentral=(x,z)=>x>=-1724&&x<324&&z>=-2830&&z< -1550&&(x< -700||z< -2062);
export const nearCentral=(x,z)=>x> -2040&&x<640&&z> -3145&&z< -1235&&(x< -385||z< -1747);

// Centre of the two surveyed road decks. South pedestrian walk is +7.65 m.
// Keep a slight crown, with endpoints matching both riverbank approaches.
export const bridgeZ=x=>-2466.29-(x+498.47)*.0061;
export function deckElevation(x,z){
 if(x< -540.431||x> -456.489||Math.abs(z-bridgeZ(x))>9.18)return;
 const t=(x+540.43)/83.94;
 return 32.19+.71*t+.42*4*t*(1-t);
}

export function installCentral({assembly,scene,wallMaterial,waterMaterial,buildingGroup,pathGroup,read,report}){
 let live=true,near=false,data,request,task,world,px,pz,quality,lamps=0,rain=0,retry=0;
 function survey(){
  if(!request)request=read('central/survey').then(result=>{
   data=result;
   if(live)assembly.kyotoCentralSurvey={...data,buildings:[]};
   return data;
  }).catch(error=>{request=null;throw error;});
  return request;
 }
 function routeGround(x,z){
  return deckElevation(x,z)??heightAt(data.terrain,x,z);
 }
 function publish(stats){
  if(stats.failures)retry=Date.now()+10010;
  report(stats);
 }
 function update(x,z,high,force=false,refresh=false){
  if(!live)return;
  if(!nearCentral(x,z)){
   if(near&&!force){
    near=false;world?.dispose();world=null;retry=0;
    report({active:0,buildings:0,triangles:0,reset:true});
   }
   return;
  }
  if(!force&&!refresh&&near&&quality===high&&Math.abs(px-x)<7&&Math.abs(pz-z)<7&&(!retry||Date.now()<retry))return;
  px=x;pz=z;quality=high;near=true;
  if(!world&&!task&&(force||Date.now()>=retry)){
   retry=0;
   task=Promise.all([survey(),import('./kyoto-central-world.mjs')]).then(([source,module])=>{
    if(!live||!near)return;
    world=module.buildCentralWorld({source,assembly,scene,wallMaterial,waterMaterial,buildingGroup,pathGroup,load:read,report:publish});
    world.setLight(lamps,rain);
   }).catch(error=>{
    retry=Date.now()+10000;report({failures:1});
    console.warn('Central Kyoto unavailable',error);
   }).finally(()=>{task=null;});
  }
  const stream=()=>{
   if(!live||!near||!world)return;
   if(retry&&Date.now()>=retry)retry=0;
   return world.update(px,pz,quality,force);
  };
  return task?task.then(stream):stream();
 }
 return {survey,update,routeGround,
  animate(camera,time,options){world?.animate(camera,time,options);},
  height:(x,z)=>world?.height(x,z)??(data?routeGround(x,z)+.09:undefined),
  supports:(x,z)=>!!world?.supports(x,z),
  setLight(value){lamps=value;world?.setLight(lamps,rain);},
  setRain(value){rain=value;world?.setLight(lamps,rain);},
  dispose(){live=false;world?.dispose();world=null;}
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

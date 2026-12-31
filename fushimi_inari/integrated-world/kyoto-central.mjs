import {heightAt} from '../geography/geo-core.mjs';
import {eastPlaces,eastItineraries} from './kyoto-east-places.mjs';
import {stalls,ekibenStall} from './kyoto-shop-stalls.mjs';

export const centralPlaces=[
 ...eastPlaces,
 ...[...stalls,ekibenStall].map(({id,label,point,approach})=>({id,label,target:point,checkpoint:approach,
  ...(id==='ekiben'?{level:'2F',labelBounds:[-1317,-1310,-1935,-1928,37,41]}:{}),
  lookAt:[point[0],point[1]+1.26,point[2]],aimHeight:true})),
 {id:'underground',label:'Karasuma Gallery',target:[-1176.81,24.769,-2415.38],
  labelBounds:[-1210,-1168,-2490,-2208,23,30.72],level:'B1',
  checkpoint:[-1176.81,24.769,-2415.38],lookAt:[-1173.42,26.23,-2419.63],aimHeight:true},
 {id:'toji',label:'Tō-ji Temple',target:[-2184.6,24.16,-1417.3],
  labelBounds:[-2409,-2144,-1663,-1374,20,82],
  checkpoint:[-2213.172,23.88,-1517.763],lookAt:[-2184.6,40.9,-1417.3],aimHeight:true,
  routePoint:[-2213.172,23.88,-1517.763]},
 {id:'nishi',label:'Nishi Hongan-ji',target:[-1908.75,30.53,-2700.57],
  labelBounds:[-2025,-1806,-2867,-2579,24,72],
  checkpoint:[-1849.37,30.69,-2701.488],routePoint:[-1849.37,30.69,-2701.488],
  lookAt:[-1908.75,42.1,-2700.57],aimHeight:true},
 {id:'umekoji',label:'Umekōji Park',target:[-2233,27.67,-2256],
  labelBounds:[-2581,-2148,-2358,-2053,20,62],
  checkpoint:[-2235,27.809,-2241.65],lookAt:[-2233,33,-2256],aimHeight:true},
 {id:'umekoji_station',label:'Umekōji-Kyōtonishi',target:[-2691.5,27,-2345.91],
  labelBounds:[-2702,-2664,-2359,-2321,23,41],
  checkpoint:[-2691.004,27.06,-2340.259],lookAt:[-2687,30.63,-2347.62],aimHeight:true},
 {id:'railway_museum',label:'Kyoto Railway Museum',target:[-2709.27,26.89,-2166.93],
  labelBounds:[-2852,-2643,-2288,-2045,22,56],
  checkpoint:[-2689.8,26.89,-2172.47],lookAt:[-2709.27,28.85,-2166.93],aimHeight:true},
 {id:'toji_station',label:'Tōji Station',target:[-1832.54,24.9,-1414.96],
  labelBounds:[-1850,-1819,-1450,-1357,20,40],
  checkpoint:[-1833.46,24.95,-1374.462],lookAt:[-1833.48,28.92,-1381.48],aimHeight:true,
  routePoint:[-1833.46,24.95,-1374.462]},
 {id:'imakumano',label:'Imakumano Shrine',target:[92.38,42.9,-1945.02],
  labelBounds:[63,115,-1975,-1905,36,58],
  checkpoint:[90.649,42.729,-1926.684],lookAt:[92.38,46,-1945.02],aimHeight:true,
  routePoint:[90.649,42.729,-1926.684]},
 {id:'museum',label:'Kyoto National Museum',target:[-52.764,41.428,-2560.348],
  labelBounds:[-92,-7,-2586,-2468,34,56],
  checkpoint:[-52.764,41.428,-2560.348],lookAt:[18.765,48.4,-2542.582],aimHeight:true},
 {id:'shosei',label:'Shōsei-en Garden',target:[-840.24,32.31,-2680.02],
  labelBounds:[-981,-783,-2795,-2595,28,50],
  checkpoint:[-850.146,32.31,-2682.199],lookAt:[-836,33.06,-2679.62],aimHeight:true,
  routePoint:[-977.54,31.2,-2693.063]},
 {id:'honganji',label:'Higashi Hongan-ji',target:[-1207.9,30.5,-2655.82],
  labelBounds:[-1329,-1166,-2721,-2496,25,55],
  checkpoint:[-1176,30.5,-2656],lookAt:[-1208,41,-2656],aimHeight:true,
  routePoint:[-1187.03,30.5,-2656.15]},
 {id:'sanjusangendo',label:'Sanjūsangen-dō',target:[-82.9,40.4,-2306.15],
  labelBounds:[-118,-35,-2407,-2219,34,56],
  checkpoint:[-57,40.4,-2305.55],lookAt:[-79,46.3,-2306.08],aimHeight:true},
 {id:'shichijo',label:'Shichijō Station',target:[-442.88,32.94,-2437.11],
  checkpoint:[-449.024,32.91,-2458.881],lookAt:[-441.7,34.8,-2442.1],routePoint:[-449.024,32.91,-2458.881]},
 {id:'kamo',label:'Shichijō Bridge',target:[-498.44,32.94,-2458.57],
  checkpoint:[-451.36,32.96,-2448],lookAt:[-492,33.1,-2474],aimHeight:true,
  routePoint:[-498.44,32.94,-2458.57]},
 {id:'kamo_walk',label:'Kamo Riverside',target:[-457.5,29.21,-2430],
  checkpoint:[-457.5,29.21,-2430],lookAt:[-494,30.7,-2459],aimHeight:true},
 {id:'sujin',label:'Sujin Festival Float',target:[-897.68,30.1,-2259.44],
  checkpoint:[-905.966,30.1,-2255.812],lookAt:[-897.68,33.1,-2259.5],aimHeight:true,
  routePoint:[-905.966,30.1,-2255.812]},
 {id:'kyoto_tower',label:'Kyoto Tower',target:[-1216.98,30,-2272.3],
  checkpoint:[-1226.673,30.01,-2179.4],lookAt:[-1216.98,103,-2272.3],aimHeight:true,
  routePoint:[-1201.249,30,-2243.756]},
 {id:'kyoto_steps',level:'4F',label:'Grand Staircase',target:[-1318.64,42.35,-2096],
  labelBounds:[-1402,-1296,-2104,-2088,41,83],
  checkpoint:[-1306.37,42.35,-2095.52],lookAt:[-1345,56.7,-2096],aimHeight:true},
 {id:'kyoto_station',label:'Kyoto Station',target:[-1255.555,30,-2124.087],
  checkpoint:[-1226.254,30.03,-2143.39],lookAt:[-1251,42.6,-2118],aimHeight:true},
 {id:'kyoto_passage',level:'2F',label:'North–South Passage',target:[-1310.92,37.5,-2020.5],
  labelBounds:[-1319,-1302,-2126,-1908,37,41],
  checkpoint:[-1305.6,37.5,-2020.5],lookAt:[-1260,33.9,-2021],aimHeight:true,
  routePoint:[-1310.92,37.5,-2020.5]},
 {id:'hachijo',label:'Hachijō Exit',target:[-1309.43,37.5,-1898.2],
  labelBounds:[-1354,-1258,-1908,-1861,28,42],
  checkpoint:[-1303.4,29.55,-1865.3],lookAt:[-1309.42,39.6,-1903],aimHeight:true,
  routePoint:[-1303.4,29.55,-1865.3]}
];

const toStation=' → Shichijō Station → Shichijō Bridge → Sujin Festival Float → Kyoto Tower → Kyoto Station';
const toExit=' → North–South Passage → Hachijō Exit';
const passageNote='Take the first two flights on the west side of the hall. Turn left at 2F, follow the yellow signs and take the east stairs down to Hachijō Street.';
export const itineraries={
 ...eastItineraries,
 kyoto_north:{label:'Keihan → Tōfukuji · North Kyoto',name:'North along Hommachi',
  extra:'',note:'Turn left at the bank and continue north. The route passes east of Tōfukuji Station.'},
 shichijo:{label:'Keihan → Shichijō Station',name:'Hommachi to Shichijō',
  extra:' → Shichijō Station',note:'Turn west after Hommachi North, follow the sidewalk under the railway, then cross Kawabata.'},
 kyoto_station:{label:'Keihan → Kyoto Station',name:'Across the Kamo to Kyoto Station',
  extra:toStation,note:'Cross on the south side of Shichijō Bridge. Head south to Shiokōji Street and follow the plaza path to the station.'},
 kyoto_south:{label:'Keihan → Hachijō Exit',name:'From Fushimi to the south side of Kyoto Station',extra:toStation+toExit,note:passageNote},
 hachijo:{label:'Kyoto Station → Hachijō Exit',name:'Across Kyoto Station',stops:'Kyoto Station'+toExit,note:passageNote},
 karasuma:{label:'Hachijō → Karasuma',name:'Back through the west entrance',stops:'Hachijō Exit → West stairs → North–South Passage → Karasuma',
  note:'Cross at the west lights, climb to the terrace and turn north. Continue past the hall and descend to the plaza.'},
 toji:{area:'west',label:'Tōji Station → Tō-ji Temple',name:'Along the temple wall',stops:'Tōji Station → Kujō Street → Keigamon → Hyōtan Pond',
  note:'Follow Kujō Street west. Cross Ōmiya, turn right along the wall and enter at Keigamon. Pass the dining hall and turn south for the pond.'},
 toji_michi:{area:'west',crossesCity:true,label:'Hachijō → Tō-ji Temple',name:'Along Tōji-michi',stops:'Hachijō Exit → AEON Mall → Tōji-michi → Tō-ji Temple',
  note:'Turn south between the malls. Continue west under the railway to Ōmiya, cross at the lights and follow the path through the temple gates.'},
 toji_garden:{area:'west',label:'Tō-ji garden loop',name:'A circuit of Hyōtan Pond',stops:'Hyōtan Pond → Five-storey Pagoda → Kōjitsumon → Hyōtan Pond',
  note:'Keep the water on your left. Pass the pagoda, follow the east bank north and return past the garden gate.'},
 nishi:{area:'west',crossesCity:true,label:'Higashi → Nishi Hongan-ji',name:'Between the two temples',stops:'Higashi Hongan-ji → Shichijō Street → Horikawa → Nishi Hongan-ji',
  note:'Follow Karasuma south and turn west at Shichijō. Cross Horikawa and walk north beside the temple moat.'},
 umekoji:{area:'west',crossesCity:true,label:'Kyoto Station → Umekōji Park',name:'West from the station',stops:'Karasuma Exit → Shiokōji Street → Umekōji Park → Kyoto Aquarium',
  note:'Leave the square to the west. Take Shiokōji past the railway and follow the residential streets to the east entrance of the park.'},
 umekoji_station:{area:'west',label:'Nishi Hongan-ji → Umekōji Station',name:'Along Shichijō Street',stops:'Goei-dō → Horikawa → Shichijō → Umekōji-Kyōtonishi',
  note:'Leave by the main gate and turn south. Walk west along Shichijō, enter the park on the left and follow the path under the railway.'},
 museum_spur:{area:'west',label:'Umekōji Station → Railway Museum',name:'From the JR station to the roundhouse',stops:'Umekōji-Kyōtonishi → Old Nijō Station → Roundhouse',
  note:'Walk back into the park and turn west at the main path. Go past the station building and follow the exhibition towards the engines.'},
 railway_museum:{area:'west',label:'Umekōji → Railway Museum',name:'From streetcars to steam',stops:'Park entrance → Kyoto Aquarium → Streetcars → Old Nijō Station → Roundhouse',
  note:'Follow the promenade west past the streetcars. Walk along the old station building and turn south into the former railway yard.'},
 toji_station:{area:'west',crossesCity:true,label:'Hachijō → Tōji Station',name:'Past the shopping arcades',stops:'Hachijō Exit → AEON Mall → Kintetsu Tōji',
  note:'Keep to the south sidewalk of Hachijō Street. Turn left between the two shopping buildings, then follow Tōji Street west and the railway south.'},
 imakumano:{label:'Sanjūsangen-dō → Imakumano',name:'Across the railway cutting',stops:'Sanjūsangen-dō → Higashiōji → Imakumano Shrine',
  note:'Go north through the garden and turn east along Shichijō. Follow Higashiōji south, across the railway, and enter through the torii on the right.'},
 museum:{label:'Sanjūsangen-dō → National Museum',name:'Between the temple and the Meiji hall',stops:'Sanjūsangen-dō → Shichijō Street → Museum fountain',
  note:'Leave by the north path and cross Shichijō at the lights. Enter through the south gate and follow the courtyard around the fountain.'},
 sanjusangendo:{label:'Shichijō → Sanjūsangen-dō',name:'From the river to the temple garden',stops:'Shichijō Station → Yamato-ōji → Sanjūsangen-dō',
  note:'Walk east on the south side of Shichijō. Cross Yamato-ōji, turn right and follow the path through the north reception into the garden.'},
 underground:{label:'Porta → Karasuma–Shichijō',name:'Under Karasuma Street',stops:'Kyoto Station → Porta → Exit 4 → Karasuma–Shichijō',
  note:'Follow the yellow paving toward Kyoto Tower. Take the stairs down at Exit 4 and follow the passage north to the west sidewalk near Higashi Hongan-ji.'},
 shosei:{label:'Higashi Hongan-ji → Shōsei-en',name:'Across the garden bridges',stops:'Lotus fountain → Shōmen Street → Shōsei-en → North Island',
  note:'Take the crossing north of the fountain. Follow Shōmen Street to the west gate, turn left at the stone wall and cross both bridges on the garden path.'},
 honganji:{label:'Kyoto Tower → Higashi Hongan-ji',name:'North on Karasuma',stops:'Kyoto Tower → Karasuma → Higashi Hongan-ji',
  note:'Stay on the west sidewalk, past the shops and the Shichijō crossing. Look for the timber gate across the moat.'},
 kamo_walk:{label:'Shichijō · Riverside loop',name:'Under Shichijō Bridge',stops:'Shichijō Station → Kamo Riverside → Shichijō Bridge → Shichijō Station',
  note:'Take the steps south of the bridge. Turn back along the water, walk under the arch and return by the north steps.'}
};

export const inCentral=(x,z)=>x>=-1724&&x<324&&z>=-2830&&z< -1550&&(x< -700||z< -2062);
export const inWest=(x,z)=>x>=-3004&&x< -700&&z>=-3086&&z< -1038&&(x< -1724||z>=-1550);
export const nearWest=(x,z)=>x> -3300&&x< -404&&z> -3382&&z< -742&&(x< -1428||z> -1846);
export const nearCentral=(x,z)=>x> -2040&&x<640&&z> -3145&&z< -1235&&(x< -385||z< -1747);

// Centre of the two surveyed road decks. South pedestrian walk is +7.65 m.
// Keep a slight crown, with endpoints matching both riverbank approaches.
export const bridgeZ=x=>-2466.29-(x+498.47)*.0061;
export function deckElevation(x,z){
 if(x< -540.431||x> -456.489||Math.abs(z-bridgeZ(x))>9.18)return;
 const t=(x+540.43)/83.94;
 return 32.19+.71*t+.42*4*t*(1-t);
}

export function installCityDistrict({assembly,scene,bell,wallMaterial,waterMaterial,buildingGroup,pathGroup,read,report,styles,area}){
 const {name:prefix,nearby,mapKey}=area;
 let live=true,near=false,data,request,task,world,px,pz,quality,lamps=0,rain=0,retry=0;
 function survey(){
  if(!request)request=read(prefix+'/survey').then(result=>{
   data=result;
   if(live)assembly[mapKey]={...data,buildings:[]};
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
 function update(x,z,high,force=false,refresh=false,eye){
  if(!live)return;
  if(!nearby(x,z)){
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
   const build=area.load();
   task=Promise.all([survey(),build]).then(([source,make])=>{
    if(!live||!near)return;
    world=make({source,styles,mapKey,assembly,scene,bell,wallMaterial,waterMaterial,buildingGroup,pathGroup,load:read,report:publish});
    world.setLight(lamps,rain);
   }).catch(error=>{
    retry=Date.now()+10000;report({failures:1});
    console.warn(prefix+' Kyoto unavailable',error);
   }).finally(()=>{task=null;});
  }
  const stream=()=>{
   if(!live||!near||!world)return;
   if(retry&&Date.now()>=retry)retry=0;
   return world.update(px,pz,quality,force,eye);
  };
  return task?task.then(stream):stream();
 }
 return {survey,update,routeGround,
  animate(camera,time,options){world?.animate(camera,time,options);},
  height:(x,z,previous)=>world?.height(x,z,previous)??(data?routeGround(x,z)+.09:undefined),
  supports:(x,z,eye)=>!!world?.supports(x,z,eye),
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

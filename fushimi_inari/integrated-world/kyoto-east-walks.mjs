import {okazakiLevel,okazakiTerrain} from './kyoto-okazaki-access.mjs';
import {upperLine} from './kyoto-upper-walks.mjs';
import {districtFloors} from './kyoto-upper-levels.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {localWalks,sampleWalk} from './kyoto-city-walks.mjs';
import {riverProfile} from './kyoto-central-ground.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';
import {seiryuenRoute} from './kyoto-seiryuen-access.mjs';
import {chioninRoute,mieidoRoute,chioninBellRoute,chioninViewRoute,onnazakaRoute} from './kyoto-chionin-access.mjs';
import {kodaijiRoute,kodaijiGarden,kodaijiExit} from './kyoto-kodaiji-access.mjs';
import {maruyamaNorth,maruyamaRoute,maruyamaPond,maruyamaFalls,maruyamaLoop} from './kyoto-maruyama-access.mjs';
import {kenninjiLoop} from './kyoto-kenninji-access.mjs';
import {yasakaRoute,yasakaSouth,yasakaLoop,yasakaEast} from './kyoto-yasaka-access.mjs';
import {shirakawaEastRoute} from './kyoto-shirakawa-east-access.mjs';
import {shirakawaRoute,shimbashiRoute} from './kyoto-shirakawa-access.mjs';
import {takaseRoute} from './kyoto-takase-access.mjs';
import {downtownLevel,hanamikoji} from './kyoto-gion-access.mjs';
import {kamoRoute,shijoRoute,pontochoRoute} from './kyoto-gojo-kamo-access.mjs';
import {stoneLanes} from './kyoto-stone-lanes.mjs';
import {kiyomizuLoop,kiyomizuRoute} from './kyoto-kiyomizu-route.mjs';
import {riverLoop} from './kyoto-river-walk.mjs';

// The survey is clipped at each district edge. Join the two pieces of
// 568156489 at the north border and 272268222 at the foot of Gojōzaka.
function ascent(central,gojo,east){
 const eastward=wayLine(central,[-370684043,-370684040,-215690032,361127306,[510791014,0,6],510790992,
  [510790991,0,4],-510790974,[493193140,3,12],-911415849,[493193131,3],911415865,-568156486,-568156489]);
 const north=wayLine(gojo,[-568156489,[-568156485,0,7],1315867737,551671302,179116790,272268222]);
 const hill=wayLine(east,[272268222,[551671293,0,3],[-1574407521,0,28],[-409367262,18],
  [545679617,2],545679621,545679623,545679622,[28514434,1]]);
 return [...eastward,...north.slice(1),...hill.slice(1),...kiyomizuRoute(east).slice(1)];
}
export function oldLanes(east){
 return wayLine(east,[[-28514434,1],1251544286,179116810,1569088146,-1569088147,526198271,[-710696944,2]]);
}
export function ninenzaka(east){
 return wayLine(east,[[710696944,2],-550360170,-30882783,-30913263,-1491152444,157527438]);
}
// South sidewalk of Shijō-dōri. At Hanamikoji the Gion walk turns
// south, while the Yasaka walk continues to the stair at Nishi-rōmon.
const shijoEast=[[546092783,0,3],546092776,-465066436,546092775,[465066440,7],609145329,609145330];

function nishikiFromKarasuma(central,gojo){
 const temple=wayLine(central,[[-891757265,0,8]]);
 const north=wayLine(gojo,[-891757265,[-569648944,7],-569649022,-569649023,[-569649025,4],
  1119724084,1119724083,1119724085,[569649016,3],[-569649015,5],308203789,[384086851,5,9],
  [1119721973,0,17],1120450785,1120450784,1120450786,[1120450777,31],907059194,
  [465069406,0,3],465069429,[465066447,2,10],[1148700851,1]]);
 return [...temple,...north.slice(1)];
}
function ishibei(east){
 const north=wayLine(east,[[30882780,0,6],526198278,[179958185,0,4],[179958183,0,2],
  371739402,[371739400,1],[30882777,15,20],[-549735938,1],[328731632,6,8]]);
 return [...north,...yasakaSouth(east).reverse().slice(1)];
}
function pagodaFromGion(gojo,east){
 const climb=wayLine(east,[-27885662,[-1596844204,2],[549930507,1],549930487,
  [-30882777,9,13],-179958183,[-179958185,0,4],-526198278,[-30882780,0,6]]);
 return [...wayLine(gojo,[-27885662]),...climb.slice(1),...ninenzaka(east).reverse().slice(1)];
}
export function eastLine(id,paths){
 const {central,gojo,higashiyama:east}=paths;
 switch(id){
  case 'kiyomizu':return ascent(central,gojo,east);
  case 'otowa':return kiyomizuLoop(east);
  case 'sannenzaka':return [...kiyomizuRoute(east).slice().reverse(),...oldLanes(east).slice(1)];
  case 'ninenzaka':return ninenzaka(east);
  case 'seiryuen':return [...wayLine(east,[179116810,1569088146,-1569088147]),...seiryuenRoute()];
  case 'yasaka':return [...wayLine(gojo,[...shijoEast,609145333,465066434]),
   ...wayLine(east,[[465066434,0,7],465066432,[465066431,3,5]]).slice(1),...yasakaRoute(east).slice(1)];
  case 'maruyama':return [...yasakaEast(east),...maruyamaRoute(east).slice(1),
   ...maruyamaPond(east).slice(1),...maruyamaFalls(east).slice(1)];
  case 'maruyama_loop':return maruyamaLoop(east);
  case 'chionin':return [...maruyamaNorth(east),...chioninRoute(east).slice(1)];
  case 'mieido':return mieidoRoute(east);
  case 'chionin_bell':return chioninBellRoute(east);
  case 'seishido':return chioninViewRoute(east);
  case 'onnazaka':return [...onnazakaRoute(east),...maruyamaNorth(east).reverse().slice(1)];
  case 'kodaiji':return kodaijiRoute(east);
  case 'kodaiji_loop':return kodaijiGarden(east);
  case 'ryozen':return kodaijiExit(east);
  case 'yasaka_loop':return yasakaLoop(east);
  case 'ishibei':return ishibei(east);
  case 'ipponbashi':return shirakawaEastRoute(east);
  case 'shirakawa':return shirakawaRoute(gojo);
  case 'shimbashi':return shimbashiRoute(gojo);
  case 'gion':return wayLine(gojo,[...shijoEast,[609145333,0,2],...hanamikoji]);
  case 'kenninji':return pagodaFromGion(gojo,east);
  case 'kenninji_loop':return kenninjiLoop(gojo);
  case 'kawaramachi':return wayLine(gojo,[-537428264,-537428266,[-66703316,1],[1568699671,5,13],
   [465066447,29,37],465069409,[465066445,17],571488126,571488127,532008170,532008165,
   571523296,532008159,[532008167,0,2],-465069412,-532008187,-465066439]);
  case 'nishiki':return wayLine(gojo,[66703315,66703316,537428265,537428266,537428264]);
  case 'karasuma_north':return nishikiFromKarasuma(central,gojo);
  case 'pontocho':return [...shijoRoute(gojo),...pontochoRoute(gojo).slice(1)];
  case 'kiyamachi':return [...takaseRoute(gojo).slice(0,-1),...wayLine(gojo,[[-465066445,12,15],-465069413,
   [1111262910,1,3],[-551655091,0,5],[1568699671,0,6],537428265,537428266,537428264]).slice(1)];
  case 'shijo':{
   const bend=riverLoop.findIndex(([x])=>x===-461.12);
   return [...riverLoop.slice(0,bend),...wayLine(central,[[553116851,9]]),...kamoRoute(gojo).slice(1)];
  }
  default:return upperLine(id,paths);
 }
}

// The lower riverbank and temple floors differ from the unmodified DEM.
// Match them even when planning from Inari, before any meshes are loaded.
export function easternWalks(city){
 const paths={},levels=new Map();
 function prepare(id,data){
  const area=city[id];
  if(levels.has(area))return;
  paths[id]=data.paths;
  if(id==='central'){
   const {shaped}=riverProfile(data);
   const ground=(x,z)=>heightAt(shaped,x,z);
   const walk=localWalks(ground,data);
   levels.set(area,(x,z,y)=>walk.level(x,z,y)??ground(x,z)+.09);
  }else if(id==='gojo'){
   levels.set(area,(x,z,y)=>downtownLevel(x,z,area.routeGround,data,y)??area.routeGround(x,z)+.09);
  }else if(id==='higashiyama'){
   const {ground,level}=stoneLanes(data);
   levels.set(area,(x,z)=>level(x,z)??ground(x,z)+.09);
  }else if(id==='okazaki'){
   const terrain=okazakiTerrain(data.terrain);
   const ground=(x,z)=>heightAt(terrain,x,z);
   levels.set(area,(x,z,y)=>okazakiLevel(x,z,ground,data,y)??ground(x,z)+.09);
  }else{
   const floor=districtFloors[id];
   levels.set(area,(x,z,y)=>floor?.(x,z,area.routeGround,data,y)??area.routeGround(x,z)+.09);
  }
 }
 const level=(area,x,z,y)=>levels.get(area)?.(x,z,y);
 return {level,async sample(id,areas){
  await Promise.all(areas.map(async name=>prepare(name,await city[name].survey())));
  return sampleWalk(eastLine(id,paths),(x,z,y)=>level(city.at(x,z),x,z,y));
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

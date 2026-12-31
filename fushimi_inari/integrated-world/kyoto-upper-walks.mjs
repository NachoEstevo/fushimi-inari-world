import {toriiRoute,heianRoute,heianCourtRoute,keageRoute,nanzenjiRoute,suirokakuRoute} from './kyoto-okazaki-access.mjs';
import {nijoStationLoop,omiyaLoop} from './kyoto-nijo-stations-access.mjs';
import {nijoRoute,nijoKeep,nijoGarden,nijoReturn} from './kyoto-nijo-access.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';
import {shinkyogokuRoute,teramachiRoute,sanjoEastRoute,mangaRoute,seiganjiRoute} from './kyoto-sanjo-walks.mjs';
import {fordPath} from './kyoto-upper-kamo-access.mjs';

// Finish a clipped way on the other side of the boundary. Leave the
// shared endpoint in the first section so distance stays continuous.
function join(a,b){
 const [x,z]=a.at(-1);
 if(Math.hypot(x-b[0][0],z-b[0][1])>.051)throw new Error('Disconnected street at '+[x,z]);
 return [...a,...b.slice(1)];
}
const downhill=[273471562,[571549173,0,2],268683778,268683772,268683774];
const nijobridge=[[161443060,3],553116854,553116853,[-105051325,6]];
const toKojin=[[-105051325,0,7],-105051310,-105051315];

const horikawa=[-267676666,-476097620,-476097621,-476097622,476097623,
 256843836,725231787,725231786,256843838,725231783,725231782,476097624,256843840,
 256843842,476097612,256843844,476097607,256843845,476097604,256843847];
const eastGate=[[-267676705,1],[-273890353,1],1414715174,379108663,[179287334,0,14]];
export function upperLine(id,{sanjo,gyoen,gojo,nijo,okazaki}){
 switch(id){
  case 'heian_torii':return toriiRoute(okazaki);
  case 'heian':return heianRoute(okazaki);
  case 'heian_court':return heianCourtRoute(okazaki);
  case 'keage':return keageRoute(okazaki);
  case 'nanzenji':return nanzenjiRoute(okazaki);
  case 'suirokaku':return suirokakuRoute(okazaki);
  case 'manga_museum':return mangaRoute(sanjo);
  case 'seiganji':return seiganjiRoute(gojo);
  case 'funairi':return wayLine(sanjo,[-273471585,-465069396,[-465069397,0,2],[-198690094,0,12],
   [-190551088,6],[269173493,1],-476097655]);
  case 'shijo_bank':return join(wayLine(gojo,[[546092783,0,3],[546092776,0,7],[378872712,0,2],
   -1212639596,-378872713,-1212639595,[553116851,37],378872690,161443060]),
   wayLine(sanjo,[[161443060,0,4],-268683774,-268683772,-268683778,[-571549173,0,2],-273471562]));
  case 'gion_sanjo':return join(wayLine(gojo,[-571017981,[571017982,9],[28412344,2,4],484167000,
   [190891727,2,4],[28412345,0,2],-571017980,[571017982,2,4],[190891727,5],[190892122,3,5],
   [-28111855,3],[571017994,4],[571007342,2],-273471647,-273471538]),
   wayLine(sanjo,[-273471538,[465069395,0,2],465069392,-273471562]));
  case 'shinkyogoku':return shinkyogokuRoute(gojo,sanjo);
  case 'teramachi':return teramachiRoute(gojo);
  case 'meitengai':return sanjoEastRoute(gojo,sanjo);
  case 'sanjo':return join(wayLine(gojo,[[469895829,0,2],[571525880,11],571549076,-273471558]),
   wayLine(sanjo,[-273471558, -273471569,[-465069395,1],465069392,-273471562]));
  case 'sanjo_street':return wayLine(sanjo,[[1111262910,3,8],273471636,[273471544,4],465066428,
   571549133,465069397,465069396,273471585]);
  case 'sanjo_east':return wayLine(sanjo,[273471562,[571549173,0,3],268683797,600657687,465069390,
   542775403,542775404,542775402]);
  case 'kamo_steps':return wayLine(sanjo,[...downhill,...nijobridge]);
  case 'chidori':return fordPath(sanjo,0).reverse();
  case 'oike':return wayLine(sanjo,[[-318351163,1],[112551699,30,45],-318351171,-318351172]);
  case 'kojin':return join(wayLine(sanjo,toKojin),wayLine(gyoen,[[-105051315,48]]));
  case 'kojin_stones':return fordPath(gyoen,1).reverse();
  case 'demachi':return wayLine(gyoen,[[-112551699,25,59]]);
  case 'delta':return join(fordPath(gyoen,2),fordPath(gyoen,3));
  case 'delta_stairs':return wayLine(gyoen,[-297202404,[-297202401,0,3],[-297202402,1],112550551,
   -350273989,-278316619,-278316618]);
  case 'kamo_east':return wayLine(gyoen,[[105051315,22,49]]);
  case 'castle_approach':return join(join(wayLine(gojo,[[160731913,0,3],[-267676666,0,2]]),wayLine(sanjo,horikawa)),
   wayLine(nijo,[256843847,-267676697,-1309501773,-257090168,-1309501772,-476097596,
    -476097598,-379428640,[-551375299,1],...eastGate]));
  case 'castle':return nijoRoute(nijo);
  case 'keep':return nijoKeep(nijo);
  case 'castle_garden':return nijoGarden(nijo);
  case 'castle_exit':return nijoReturn(nijo);
  case 'nijo_station':return nijoStationLoop(nijo);
  case 'omiya':return omiyaLoop(nijo);
  case 'nijo_link':return wayLine(nijo,[[-179287334,0,14],-379108663,-1414715174,[273890353,1],
   [267676705,1],[-551375299,0,2],551375303,-551375306,377863822,-1574222641,-1389229218,
   -1389229219,-1239064940,907636938,1389229223,907636937,1389229222,907636936]);
  case 'omiya_link':return wayLine(nijo,[551260296,[551260293,1],551260295,551260294,-551260274,
   551260271,551260281,[-551260310,0,5],-1149323140,-1149323139,268366813,268366798,-1149323138,
   -379428638,-551375304,-379428639,-551375305,-551375303,[551375299,0,2],...eastGate]);
  default:throw new Error('Unknown Kyoto walk '+id);
 }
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

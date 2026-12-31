import {aeonWalk,pastMall,tojiPavement,wayLine} from './kyoto-aeon-walk.mjs';
import {sampleWalk} from './kyoto-city-walks.mjs';
import {westLevel} from './kyoto-west-level.mjs';
import {nishiRoute} from './kyoto-nishi-access.mjs';
import {umekojiRoute,umekojiStationRoute,umekojiNorthRoute} from './kyoto-umekoji-access.mjs';

// Keep to the public approach via Keigamon. The older east gate by the
// pond is shut, so walks from both stations share this last stretch.
function tojiApproach(paths){
 return wayLine(paths,[1255597410,[1255597409,0,2],[1551357024,3,10],
  [-1551357026,4],[-466050530,6],196174801,1551357035,1551357034,[-187658652,31,37],[-360114363,0,2]]);
}

function fromToji(paths){
 return wayLine(paths,[[-1282807534,0,2],-618008406,-618008405,[-466074113,18],
  -618008400,-273608970,[187657256,3]]);
}

function throughShops(city,paths){
 return [...pastMall(city,paths),...wayLine(paths,[[1120094089,14,16]]),...tojiPavement(paths),
  ...wayLine(paths,[[-466074113,5,8],273608920,187657256])];
}

export function tojiGarden(paths){
 return wayLine(paths,[[360114363,0,2],[-187658652,0,32],[-187658652,31],[-360114363,0,2]]);
}

function shiokoji(city,paths){
 const square=wayLine(city,[[-536429007,0,15],[-536429016,2,5],-536519459,[-1583096088,0,2],
  -798538981,-536429018,-536429008,[533152907,1],533152906,533152905,533152904,502499221]);
 return [...square,...wayLine(paths,[[502499221,0,8],-536519487,[536519492,4],507684861,
  530272224,591701091,[591701092,0,2],529138615,529138623,905127331,529212997,1119991328,
  [-38748547,0,3],27574698,[591701081,0,5],[-1149257511,0,2],[-1119844172,2],
  -1504408263,-1504408262,-1149257510,[-698084198,2]]).slice(1)];
}

function shichijo(city,paths){
 const east=wayLine(city,[[891757265,7],891757266,891757267,1311816546,1311816547,
  891757268,[1308709389,2]]);
 return [...east,...wayLine(paths,[1308709389,[-384086853,24,26],-724814717,[591701087,4,10]]).slice(1)];
}

function fromNishi(paths){
 const street=wayLine(paths,[[-591701087,1,10],[1119844174,0,7],1538958382,[-1119844173,0,6],
  724814705,724814703,[724814702,0,3],[-449092839,5]]);
 return [...nishiRoute(paths).reverse(),...street.slice(1),...umekojiStationRoute(paths).slice(1)];
}

export function westLine(id,paths,city){
 switch(id){
  case 'toji_station':return aeonWalk(city,paths);
  case 'toji':return [...fromToji(paths),...tojiApproach(paths).slice(1)];
  case 'toji_michi':return [...throughShops(city,paths),...tojiApproach(paths).slice(1)];
  case 'toji_garden':return tojiGarden(paths);
  case 'umekoji':return [...shiokoji(city,paths),...umekojiRoute(paths).slice(1,6)];
  case 'umekoji_station':return fromNishi(paths);
  case 'museum_spur':return [...umekojiStationRoute(paths).slice(4).reverse(),...umekojiNorthRoute(paths).slice(5)];
  case 'railway_museum':return umekojiRoute(paths);
  case 'nishi':return [...shichijo(city,paths),...nishiRoute(paths).slice(1)];
  default:throw Error('Unknown western walk');
 }
}

export function westernWalks(west,ground){
 return {
  level:(x,z,y)=>westLevel(x,z,ground,west,y)??ground(x,z)+.09,
  sample:(id,city,level)=>sampleWalk(westLine(id,west.paths,city?.paths),level)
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

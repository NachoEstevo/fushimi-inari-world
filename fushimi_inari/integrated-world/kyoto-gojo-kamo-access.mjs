import {bankFlight,stairHeight} from './kyoto-river-steps.mjs';
import {takaseLevel} from './kyoto-takase-access.mjs';
import {shirakawaLevel} from './kyoto-shirakawa-access.mjs';
import {points,section,bankData,mouth,north,lowLevel,eastWalk} from './kyoto-gojo-kamo-profile.mjs';
import {bridgeData,roadHeight} from './kyoto-gojo-kamo-crossings.mjs';
export {kamoGrade} from './kyoto-gojo-kamo-profile.mjs';

// A bridge or riverbed owns the surface, including closed water (null).
export function gojoLevel(x,z,ground,source,y){
 const canal=x> -34?shirakawaLevel(x,z,ground,source):takaseLevel(x,z,ground,source);
 return canal===undefined?kamoLevel(x,z,ground,source,y):canal;
}
function append(list,section){
 const [x,z]=list.at(-1),[u,v]=section[0];
 list.push(...(x===u&&z===v?section.slice(1):section));
}
export function kamoRoute(paths){
 const line=points(paths,553116851);
 line.length=line.findIndex(([x,z])=>x===-93.04&&z===-4017.732)+1;
 for(const id of [1212639595,378872713,1212639596])append(line,points(paths,id));
 append(line,points(paths,378872712).slice(0,2).reverse());
 append(line,points(paths,546092776).slice(0,7).reverse());
 append(line,points(paths,546092783).slice(0,3).reverse());
 return line;
}
export function shijoRoute(paths){
 return points(paths,465066439);
}

export function pontochoRoute(paths){
 const line=points(paths,532008187);
 append(line,points(paths,465069412));
 append(line,points(paths,532008167).slice(1));
 const lane=points(paths,542888416),turn=points(paths,469895829).reverse();
 append(line,lane.slice(0,lane.findIndex(([x,z])=>x===turn[0][0]&&z===turn[0][1])+1));
 append(line,turn);
 return line;
}

export const kamoPlots=new Set([
 'way/27793848','way/585323695','way/585323696',
 'way/546580436','way/623354037','way/571007341'
]);
const lower=new Set([
 553116851,378872690,161443060,112551699,1080465998,1080465999,378872721,
 378872720,464674318,573191870,1212639379,541458350,1212639595,378872713,
 1212639596,532008136,532008134,585323697,532008138,1212641601,1576620979,
 571007343,378872731
].map(id=>'way/'+id));
export function kamoSegment(id,z,v){
 return lower.has(id)||id==='way/378872722'&&Math.min(z,v)>=-3140.302;
}

// Keep a flat pad at the foot of each flight. Stairs occupy their own
// small cut in the revetment, beside rather than over the lower walkway.
function access(paths){
 const pts=id=>points(paths,id);
 const stairs=[];
 function add(east,ids,lo=1,hi=0,ramp=false){
  const line=[];
  for(const id of ids){
   const q=typeof id==='number'?pts(Math.abs(id)):id;
   if(id<0)q.reverse();
   if(line.length)append(line,q);else line.push(...q);
  }
  // At the west turn by Shijō the PLATEAU corner sits just beside
  // the centreline. Fit the narrower flight in the remaining gap.
  const shijo=ids.includes(585323697);
  if(shijo){line.at(-2)[0]+=.218;line.at(-1)[0]+=.09;}
  const r=ramp?1.396:shijo||ids.includes(378872713)?.966:1.193;
  stairs.push(bankFlight(line,{east,lo,hi,r,ramp,low:lowLevel,landing:ids.includes(378872713)?1.458:undefined}));
 }
 add(true,[pts(378872722).slice(6).reverse()],0,0,true);
 add(true,[-378872720,-378872721],1);
 add(true,[464674318,573191870]);
 add(true,[541458350,1212639379]);
 add(true,[1212639595,378872713,1212639596],1,1);
 add(true,[-571007343,-378872731]);
 add(false,[pts(1080465998).slice(1),1080465999],2);
 add(false,[532008136,532008134,585323697,532008138,1212641601],1);
 add(false,[-1576620979],0);
 return stairs;
}
const cache=new WeakMap();
export function kamoPlan(source){
 let plan=cache.get(source);
 if(!plan){
  const {rows}=bankData(source);
  plan={rows,stairs:access(source.paths),bridges:bridgeData(source.paths),row:{},local:{}};
  cache.set(source,plan);
 }
 return plan;
}

// Previous is the previous ground support in world metres. At a bridge
// the XY footprint is shared but a towpath never teleports to the road.
export function kamoLevel(x,z,ground,source,previous){
 if(x< -548||x> -15||z>mouth||z<north)return;
 const plan=kamoPlan(source);
 const row=section(plan.rows,z,plan.row);
 if(x<row.westRim-28||x>row.eastRim+24)return;
 const east=x>(row.l+row.r)*.5;
 const low=east?eastWalk(x,row,source):lowLevel(z,false);
 const onPath=east?Math.abs(x-row.e)<1.11:z<=-3221.13&&Math.abs(x-row.w)<1.36;
 for(const b of plan.bridges){
  if(z<Math.min(b.z,b.v)+b.lo-3||z>Math.max(b.z,b.v)+b.hi+3)continue;
  const {s,t}=b.axes(x,z,plan.local);
  if(s<-.22||s>b.d+.22||t<b.lo-.23||t>b.hi+.23)continue;
  if(Number.isFinite(previous)&&Math.abs(previous-low)<1.21)return onPath?low:null;
  if(t<b.lo+.26||t>b.hi-.26)return null;
  return b.height(x,z,s,ground)+roadHeight(b,t);
 }
 if(onPath&&Math.abs((east?row.e:row.w)-x)<.705&&Math.abs(previous-low)<.126)return low;
 for(const stair of plan.stairs){
  if(x<stair.x0||x>stair.x1||z<stair.z0||z>stair.z1)continue;
  const level=stairHeight(stair,x,z,ground);
  if(level!==undefined&&(!Number.isFinite(previous)||Math.abs(previous-level)<.42||!onPath))return level;
 }
 if(onPath)return Number.isFinite(previous)&&Math.abs(previous-low)>1.21?null:low;
 if(x>row.westRim&&x<row.eastRim)return null;
 if(Number.isFinite(previous)&&Math.abs(previous-low)<.31&&Math.abs(previous-ground(x,z))>1.21)return null;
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

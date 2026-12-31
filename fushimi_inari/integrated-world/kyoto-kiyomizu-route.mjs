// OSM nodes are retained at every fork, including the two connections
// between the upper galleries and the lower return path. The GSI raster
// describes the hillside beneath these stairs and timber floors.
export const stageHeight=113.22;
export const kiyomizuStop=[1128.15,-3062.12];
export const okunoinStop=[1171.319,-3046.77];
export const otowaStop=[1142.97,-3037.81];
const pathsCache=new WeakMap();
const join=(...parts)=>parts.flatMap((part,i)=>i?part.slice(1):part);

export function courses(paths){
 if(pathsCache.has(paths))return pathsCache.get(paths);
 const index=new Map(paths.map(t=>[+t.id.slice(4),t.points]));
 function line(id,first,last){
  const p=index.get(Math.abs(id)).map(([x,,z])=>[x,z]);
  return (id<0?p.reverse():p).slice(first,last);
 }
 const lifts=[];
 function sweep(name,type,r,way,heights){
  const points=way.map(([x,z],i)=>[x,Array.isArray(heights)?heights[i]:heights,z]);
  lifts.push({name,type,r,points});
  return way;
 }
 function approach(type,r,way,y){return sweep('approach',type,r,way,y);}
 const before=(id,r)=>{
  const [[x,z],[u,v]]=line(id);
  return [x+r*(u-x),z+r*(v-z)];
 };
 const walkIn=join(
  approach('stone',3.46,join(line(191042138),line(374520202)),[97.02,98.14,98.25]),
  approach('steps',4.05,line(-179958187),[98.25,99.17]),
  approach('stone',5.48,join(line(550352937),line(191038773)),[99.17,99.34,100.82]),
  approach('steps',4.36,line(339358818),[100.82,103.51]),
  approach('stone',2.48,line(339358815),103.51),
  approach('steps',2.92,[line(-191039228)[0],before(-191039228,.72)],[103.51,104.91]),
  approach('stone',1.26,[before(-191039228,.72),...line(-191038775,1,3)],104.91),
  approach('steps',2.43,line(179958180),[104.91,110.59]),
  approach('stone',2.55,line(339273444),[110.59,110.66,110.77,111.02,111.04,111.04]),
  approach('steps',2.26,[line(339550501)[0],before(339550501,.677)],[111.04,112.17]),
  approach('stone',2.05,[before(339550501,.677),...line(541044926,0,3)],112.17)
 );
 // Steps to the west gate and a second way around the three-tiered pagoda.
 approach('stone',1.97,line(191038775,0,3),[103.68,104.12,104.91]);
 approach('steps',1.8,line(-191038772),[101.15,103.68]);
 approach('stone',1.81,line(191039569,0,2),[104.12,104.14]);
 approach('stone',1.93,line(339551495),[104.14,105.18]);
 approach('steps',2.72,line(339551496),[105.18,111.18]);
 approach('stone',1.94,join(line(339551498),line(541044924),line(541044930)),[111.18,111.24,111.37,111.47]);
 approach('stone',1.81,line(339550509),[112.17,111.94,111.62,111.47,111.38]);
 approach('stone',1.82,join(line(541044926,2),line(339550507)),[112.17,111.99,111.38]);

 const gallery=line(1272415019);
 const gate=sweep('gate','stone',2.82,line(339550498),[112.17,112.12,112.12,112.12,112.17,112.17]);
 const link=sweep('gate','wood',2.39,join(line(568435448),line(1238168977),
  line(1238168976),line(1238168975)),[112.17,112.17,112.17,113.22,113.22]);
 // A stop on the projecting section gives an unobstructed panorama. The
 // eastern exit starts on the same boards, not in the enclosed sanctuary.
 const up=join(walkIn,gate,link,line(1272414940),gallery.slice(0,3));
 up.push([1127.56,-3067.28],kiyomizuStop);
 const east=[[...kiyomizuStop],[1134.44,-3068.56],...gallery.slice(3)];
 const bridge=sweep('east','stone',2.17,line(1272415027),[113.22,113.46,113.46,113.68,114.14,114.14,114.14,114.14,114.14]);
 const halls=sweep('east','wood',1.97,line(1340239544),114.14);
 const steps=sweep('east','steps',2.22,line(1272415028),[114.14,115.12]);
 const outlook=line(1272415075);
 const ridge=join(east,bridge,halls,steps,outlook.slice(0,2));
 const lower=join(outlook.slice(1),line(1340239545),
  sweep('forest','steps',1.59,line(1272415076),[115.12,114.37]),
  sweep('forest','sand',1.75,join(line(1272415089),line(1272415090)),[114.37,114.56,114.66,114.81])
 );
 const loop=line(105449696);
 const pines=sweep('forest','sand',1.67,loop.slice(0,19),[
  114.81,114.89,115.04,115.44,115.41,115.11,115.04,114.97,114.89,
  115.01,115.27,115.29,115.19,115.01,115.54,116.99,117.16,117.26,117.54
 ]);
 const back=sweep('forest','sand',1.5,[loop[18],[1160.67,-2884.01],...loop.slice(19,41)],[
  117.54,117.54,115.36,114.99,113.18,111.09,108.45,107.29,106.16,105.49,102.43,
  101.86,101.38,100.58,99.86,99.5,99.44,99.44,99.49,99.52,99.5,99.5,99.73,99.73
 ]);
 const spur=sweep('south','sand',1.58,line(191040804),[
  117.54,118.23,118.55,118.71,118.77,118.79,118.82,117.49,115.69,
  114.24,114.24,114.24,114.24,114.24,114.24,114.24,114.24,114.24
 ]);
 const falls=[loop[40],otowaStop,loop[41]];
 const down=join(lower,pines,back,falls.slice(0,2));
 const out=join(falls.slice(1),
  sweep('valley','stone',1.99,loop.slice(41),[99.73,99.59,98.88,98.51,98.26,98.24,98.29,98.35,98.45]),
  sweep('valley','sand',1.99,line(1272415143),[
   98.45,98.48,98.5,99.81,99.97,100.11,100.09,100.04,100.02,100,99.98,99.95,99.93,99.89,99.85,99.81,99.77
  ]),
  sweep('valley','steps',1.88,line(-191042139),[99.77,98.56]),
  sweep('valley','stone',1.45,join(line(191042136),line(105449731,7,9)),[98.56,98.32,99.28]),line(105449731,8)
 );
 sweep('east','stone',1.76,line(191041221),[113.46,113.46]);
 sweep('east','steps',1.68,line(191041219),[113.46,112.06]);
 sweep('east','stone',1.86,line(191041223),112.06);
 sweep('east','steps',1.57,line(-191041217),[112.06,114.14]);
 sweep('east','stone',1.64,line(191041218),112.06);
 sweep('east','steps',1.58,line(191041222),[112.06,100.74,100.21]);
 sweep('east','stone',1.48,line(191041224),[100.21,99.79,99.73]);
 sweep('east','stone',1.52,line(340393745),99.73);
 const short=join(east,bridge.slice(0,3),line(191041221),line(191041219),line(191041223,0,2),
  line(191041218),line(191041222),line(191041224),line(340393745),falls.slice(1).reverse());
 const whole=join(up,ridge,down,out);
 const data={lifts,up,ridge,down,out,short,spur,whole};
 pathsCache.set(paths,data);return data;
}
export const kiyomizuRoute=paths=>courses(paths).up;
export const okunoinRoute=paths=>courses(paths).ridge;
export const otowaRoute=paths=>courses(paths).down;
export const kiyomizuReturn=paths=>courses(paths).out;
export const kiyomizuShortcut=paths=>courses(paths).short;
export const koyasuRoute=paths=>courses(paths).spur;
export const kiyomizuLoop=paths=>courses(paths).whole;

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

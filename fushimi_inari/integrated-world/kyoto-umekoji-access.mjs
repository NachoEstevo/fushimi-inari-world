import {insideRing,segmentDistance} from './forest-floor.mjs';
import {index,key} from './kyoto-north-ground.mjs';

// Only the individual PLATEAU volumes replaced below are removed. In
// particular the bus depot, hotels, terraces and workshops stay in place.
const shells=new Map([
 [-2276.95,-2273.16],[-2389.24,-2256.28],[-2357.12,-2191.19],
 [-2566.37,-2214.62],[-2687.1,-2232.27],[-2756.44,-2222.93],
 [-2820.37,-2116.98],[-2719.91,-2187.44],[-2657.22,-2185.04],
 [-2633.59,-2141.26],[-2720.52,-2234.95],[-2691.5,-2345.91],[-2676.66,-2347.49]
]);
export const replacesUmekojiShell=(x,z)=>z!==undefined&&shells.get(x)===z;
const loop=(collection,id)=>collection.find(w=>w.id==='way/'+id).points.map(([x,,z])=>[x,z]);

// The broad continuous pedestrian plaza between Ōmiya and the museum
// is missing as a line in OSM. Use the park manager's flower walk between
// surveyed points. Keep the two entrances and the museum galleries on OSM.
// https://www.kyoto-ga.jp/umekouji/facilities/pdf/facility_walkingmap_2022.pdf
// https://www.kyoto-ga.jp/umekouji/facilities/pdf/facility_map_2025.pdf
// https://www.kyotorailwaymuseum.jp/en/assets/pdf/floor-guide.pdf
function promenade(paths){
 const east=loop(paths,698084198)[2];
 return [east,[-2163,-2254.08],[-2175,-2252.91],[-2182.46,-2247.14],
  [-2194,-2242.34],[-2235,-2241.65],[-2272,-2241.97],[-2292,-2240.16],
  [-2312,-2236.05],[-2344,-2228.18],[-2362,-2225.77],[-2371.48,-2225.4],
  [-2389.23,-2225.16],loop(paths,370376527).at(-1),[-2457,-2227.21],
  [-2475,-2225.95],[-2494,-2222.62],[-2510,-2224.36],[-2536,-2232.24],
  [-2552,-2236.48],[-2579,-2236.62],[-2587.3,-2243.71],[-2604,-2251.27],
  [-2615,-2255.68],[-2631,-2262.04],[-2646,-2276.21],[-2657,-2278.82],
  [-2673.44,-2272.94],[-2693.51,-2265.83],[-2711.61,-2265.71],[-2724,-2265.21]];
}

export function umekojiRoute(paths){
 return [...promenade(paths),[-2727,-2260.46],...loop(paths,1164606475).slice(0,4),
  ...loop(paths,1164606481).reverse().slice(1),...loop(paths,290375263).reverse().slice(2),
  [-2653,-2161.8],[-2667,-2161.43],[-2680,-2166.7],[-2689.8,-2172.47]];
}

// The north entrance follows the surveyed Shichijō walkway up to its
// junction with the museum promenade. Both branches leave it at the tram.
function northApproach(paths){
 return [...loop(paths,1597927695).slice(0,2),[-2642.52,-2284]];
}
function stationSpur(paths){
 return [[-2666.58,-2296.09],[-2671.8,-2316.25],[-2675,-2330.45],
  [-2678.7,-2335.71],[-2689.07,-2335.67],loop(paths,1457687300)[0]];
}
export function umekojiNorthRoute(paths){
 return [...northApproach(paths),...umekojiRoute(paths).slice(25)];
}
export function umekojiStationRoute(paths){
 return [...northApproach(paths),...promenade(paths).slice(25,27),...stationSpur(paths)];
}

// The steam platform is above the service rails. Follow only its public
// western approach and keep a setback from the edge of the running line.
function platformEdge(rail){
 const {points}=rail.find(w=>w.id==='way/284120374');
 const [x,,z]=points[2],[u,,v]=points[1];
 const d=Math.hypot(x-u,z-v),dx=(u-x)/d,dz=(v-z)/d;
 const at=(a,b)=>[x+dx*a-dz*b,z+dz*a+dx*b];
 return {x,z,dx,dz,d,at};
}
export function steamGrade(x,z,v,edge,ground){
 const t=Math.max(0,Math.min(1,(v+14.21)/11.49));
 const y=walkGrade(x,z,ground);
 return y+t*(ground(edge.x,edge.z)+1.414-y);
}
function steamLanding(x,z,edge,ground){
 const u=(x-edge.x)*edge.dx+(z-edge.z)*edge.dz;
 const v=(z-edge.z)*edge.dx-(x-edge.x)*edge.dz;
 if(u>=1.42&&u<=3.28&&v>=-14.35&&v<=-1.19||
  u>.88&&u<50.18&&v>=-1.982&&v<=-.479)return steamGrade(x,z,v,edge,ground);
}

export const turnX=-2709.27,turnZ=-2166.93;
export const nijoSite={x:-2687.5,z:-2232.8,a:2.788};
export function nijoCourt(u,v){
 const {x,z,a}=nijoSite;
 return [x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)];
}
export function walkGrade(x,z,ground){
 const normal=ground(x,z)+.142;
 if(x<turnX+40&&z>turnZ-40){
  const t=Math.min(1,Math.max(0,(40-Math.hypot(x-turnX,z-turnZ))/11));
  return normal+t*(26.89-normal);
 }
 return normal;
}

const plans=new WeakMap();
export function umekojiPlan(source){
 if(plans.has(source))return plans.get(source);
 const {paths,rail,plots,water}=source;
 const main=promenade(paths),route=umekojiRoute(paths);
 const cells=new Map(),streets=[];
 function path(line,r,kind){
  const spans=[];
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],length=Math.hypot(u-x,v-z);
   if(length<.03)continue;
   const edge={a:line[i-1],b:line[i],dx:(u-x)/length,dz:(v-z)/length,length,r,kind};
   index(cells,Math.min(x,u)-r-3,Math.min(z,v)-r-3,Math.max(x,u)+r+3,Math.max(z,v)+r+3,edge);
   spans.push(edge);
  }
  streets.push({line,r,spans,kind});
 }
 path(main,3.71,'walk');
 path(route.slice(main.length-1),1.52,'gallery');
 path(loop(paths,1164606475).slice(3),1.41,'gallery');
 path(loop(paths,1164606474),1.53,'gallery');
 path(loop(paths,1164606476),1.6,'gallery');
 path(loop(paths,1328370618),1.61,'gallery');
 path([main[12],[-2389.2,-2242.15],[-2389.29,-2269.9]],2.46,'tram');
 path([main[11],loop(paths,346010056)[0]],2.34,'spur');
 path([main[5],loop(paths,59586903).at(-1)],2.5,'spur');
 path([main[5],[-2234.6,-2222.65]],1.78,'spur');
 path([main[9],loop(paths,346010052).at(-1)],1.92,'spur');
 path([main[20],[-2574.13,-2249.39],loop(paths,370376525)[0]],1.82,'spur');
 path([main[23],[-2613.38,-2243.91],loop(paths,1149330155)[0]],2.25,'spur');
 path([main[25],...northApproach(paths).slice(1).reverse()],3.09,'spur');
 path([main[27],[-2680,-2261.1],[-2683.09,-2249]],1.85,'spur');
 path([main[26],...stationSpur(paths)],1.84,'spur');
 const outlines=new Map(source.umekoji.map(({id,points})=>[+id.slice(4),points.map(([x,,z])=>[x,z])]));
 const nijo=outlines.get(191034998);
 const lawn=loop(plots,370376532),park=loop(plots,121131295);
 const squares=[1164606468,1164606469].map(id=>loop(paths,id));
 const pools=[290375277,310929416,502499227].map(id=>loop(water,id));
 const steam=loop(rail,284120373),tram=loop(rail,370376520);
 const landing=platformEdge(rail);
 const plan={route,main,park,lawn,nijo,squares,pools,steam,tram,streets,cells,rail,outlines,landing};
 plans.set(source,plan);
 return plan;
}

export function onParkWalk(plan,x,z,pad=0){
 const spans=plan.cells.get(key(x,z));
 if(spans)for(const {a,b,r} of spans)if(segmentDistance(x,z,a,b)<r+pad)return true;
 return false;
}

export function umekojiLevel(x,z,ground,source){
 if(x> -2145||x< -2865||z> -2072||z< -2358)return;
 const plan=umekojiPlan(source);
 if(x< -2664&&x> -2711&&z> -2248.22&&z< -2217.54&&insideRing(x,z,plan.nijo))return null;
 if(x< -2350&&x> -2365&&z> -2202&&z< -2180&&insideRing(x,z,plan.outlines.get(502499223)))return null;
 if(z> -2214&&plan.pools.some(ring=>insideRing(x,z,ring)))return null;
 if(x< -2611&&x> -2665&&z> -2164&&z< -2127){
  const deck=steamLanding(x,z,plan.landing,ground);
  if(deck!==undefined)return deck;
 }
 if(onParkWalk(plan,x,z,-.31))return walkGrade(x,z,ground);
 // The public apron follows the stationary displays. Stay behind the
 // ring fence and off the southern wedge used by the excursion engine.
 if(Math.abs(x-turnX)<28&&Math.abs(z-turnZ)<28){
  const r=Math.hypot(x-turnX,z-turnZ);
  if(r>14&&r<27.3&&z-turnZ<.18*r)return walkGrade(x,z,ground);
 }
 if(x> -2268.46&&x< -2198.24&&z> -2250.96&&z< -2242)return ground(x,z)+.097;
 if(x< -2658&&z> -2294&&z< -2154&&plan.squares.some(ring=>insideRing(x,z,ring))){
  return walkGrade(x,z,ground);
 }
 if(x> -2370&&z> -2229&&insideRing(x,z,plan.lawn)){
  return ground(x,z)+(onParkWalk(plan,x,z,.62)?.076:.024);
 }
 // The roundhouse turntable, service roads behind the museum and running
 // tracks on the south side are not extensions of public walkways.
 if(x< -2631&&x> -2819&&z> -2256&&z< -2110)return null;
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

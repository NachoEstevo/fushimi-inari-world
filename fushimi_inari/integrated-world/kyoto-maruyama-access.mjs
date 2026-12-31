import {heightAt} from '../geography/geo-core.mjs';
import {insideRing} from './forest-floor.mjs';

export const maruyamaStop=[693.3,-4044.204];
export const pondStop=[743.4405,-4051.579];
export const fallsStop=[832.3295,-4042.84];
export const cherry=[696.02,-4060.12];

function way(paths,id){
 const points=paths.find(t=>t.id==='way/'+Math.abs(id)).points.map(([x,,z])=>[x,z]);
 return id<0?points.reverse():points;
}
export function maruyamaRoute(paths){
 const [start]=way(paths,-328731585);
 const [x,z]=start,[u,v]=maruyamaStop;
 const quarter=t=>[x+t*(u-x),z+t*(v-z)];
 return [start,quarter(.25),quarter(.5),quarter(.75),maruyamaStop];
}
export function maruyamaPond(paths){
 return [maruyamaStop,...way(paths,-328731585).slice(1,3),...way(paths,430590824).slice(1),pondStop];
}
export function maruyamaFalls(paths){
 return [pondStop,...way(paths,328731643).slice(0,16),way(paths,-430590818)[1],fallsStop];
}
export function maruyamaNorth(paths){
 return [maruyamaStop,...way(paths,-328731585).slice(1,4),...way(paths,544527131),way(paths,1560972829)[1]];
}
export function maruyamaLoop(paths){
 const first=maruyamaPond(paths),bank=way(paths,328731643);
 return [...first,...bank.slice(0,3),...way(paths,-430590819),...way(paths,112552671).slice(2,7).reverse(),
  ...way(paths,328731670).slice(1,3),...way(paths,430590816),...bank.slice(0,16).reverse(),...first.slice().reverse()];
}
export function maruyamaCherry(paths){
 const spine=way(paths,-328731585);
 return [maruyamaStop,...spine.slice(1),...way(paths,-544527133).slice(1),...way(paths,536115195).slice(1),
  ...spine.slice(1,3).reverse(),maruyamaStop];
}

const replaced=new Map([
 [652.13,-4026.27],[678.58,-4003.07],[652.98,-4005.92],[698.96,-4027.18],
 [713.31,-4031.13],[747.35,-4081.79],[619.84,-4075.16],[647.93,-4108.14]
]);
export const replacesMaruyamaShell=(x,z)=>x!==undefined&&replaced.get(x)===z;
export const pondY=58.021;
// Cross-sections of the stream restored between the mapped bridges.
// x, centre z, water elevation and half width in metres, downstream first.
// The level of Hyōtan-ike is fixed even though GSI rises by two metres
// along the shoreline. The waterfall and channel beyond it are inferred.
export const channel=[
 [750,-4056.83,pondY,2.766],[755.2,-4057.41,58.038,2.643],
 [759.5,-4056.32,58.097,1.751],[763.2,-4055.83,58.144,2.229],
 [767.8,-4057.63,58.183,2.343],[772.6,-4057.83,58.229,1.644],
 [773.5,-4057.64,58.542,1.747],[777.4,-4056.56,58.589,1.868],
 [781.7,-4054.87,58.655,2.048],[785.59,-4054.48,58.687,1.992],
 [789.8,-4053.26,58.724,2.236],[794.1,-4051.11,58.781,1.992],
 [797.7,-4050.65,58.846,2.262],[801,-4049.47,58.928,2.11],
 [802.1,-4049.31,59.291,1.554],[805.9,-4048.55,59.367,1.851],
 [810.1,-4048.97,59.47,2.492],[814.4,-4048.51,59.719,2.351],
 [817.1,-4047.79,60.21,1.986],[821.9,-4045.14,60.433,1.924],
 [824.1,-4044.51,60.584,2.212],[825.47,-4043.87,61.321,2.343],
 [829.69,-4043.19,61.493,2.487],[832.34,-4042.84,61.643,2.264],
 [835.56,-4043.22,61.738,2.434],[838.71,-4043.88,61.891,2.348],
 [840.04,-4044.02,62.717,1.717],[844.37,-4044.04,62.893,2.326],
 [846.83,-4044.39,63.021,2.522],[848.99,-4045.08,63.481,3.028],
 [852.49,-4045.61,63.554,3.679],[856.31,-4045.94,63.592,3.111],
 [858.28,-4046.09,63.614,2.584]
];
const terrainCache=new WeakMap();
export function maruyamaTerrain(terrain){
 if(terrainCache.has(terrain))return terrainCache.get(terrain);
 const {xmin,zmin,cols,heights,step}=terrain;
 const tr={...terrain,heights:heights.slice()};
 // Lower just the samples supporting the pool and stream. A local
 // garden mesh restores both banks to the original GSI diagonals.
 for(let x=720;x<=870;x+=step){
  const up=channel.findIndex(p=>p[0]>=x);
  const y=up<=0?(x<760?pondY:63.614):channel[up-1][2];
  for(let z=-4070;z<=-4000;z+=step){
   if(x>770&&(z> -4030||z< -4060&&x>=810))continue;
   const k=(z-zmin)/step*cols+(x-xmin)/step;
   tr.heights[k]=Math.min(heights[k],y-1.009);
  }
 }
 terrainCache.set(terrain,tr);
 return tr;
}

function bridge(source,id,rise,r){
 const [[x,z],[u,v]]=way(source.paths,id);
 const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
 function point(t,s){
  const a=x+len*t*dx-s*dz,b=z+len*t*dz+s*dx;
  return [a,heightAt(source.terrain,a,b)+.09+4*t*(1-t)*rise,b];
 }
 return {x,z,u,v,r,len,dx,dz,id,point,rise};
}
const plans=new WeakMap();
export function maruyamaPlan(source){
 if(plans.has(source))return plans.get(source);
 const section=o=>o.points.slice(0,-1).map(([x,,z])=>[x,z]);
 const areas=new Map(source.maruyama.map(t=>[+t.id.slice(4),section(t)]));
 const park=section(source.plots.find(t=>t.id==='way/54170783'));
 const pond=section(source.water.find(t=>t.id==='way/88108418'));
 const bridgeEdge=areas.get(536115197);
 pond.push(bridgeEdge[5],bridgeEdge[0],[740.83,-4057.01],[743.76,-4058.51],[747.996,-4059.021]);
 const north=channel.map(([x,z,,w])=>[x,z-w]);
 const south=channel.map(([x,z,,w])=>[x,z+w]);
 const water=[...pond,...north,...south.slice().reverse(),bridgeEdge[1],bridgeEdge[2]];
 const bridges=[bridge(source,430590820,.628,2.309),bridge(source,430590819,.126,1.342),
  bridge(source,430590816,.142,1.487),bridge(source,1560972829,0,2.231)];
 const plan={areas,park,pond,water,bridges,north,south,grade:(x,z)=>heightAt(source.terrain,x,z)+.09};
 plans.set(source,plan);
 return plan;
}

export function maruyamaLevel(x,z,ground,source){
 if(x<593.35||x>882||z< -4145||z> -3987)return;
 const {areas,park,water,bridges,grade}=maruyamaPlan(source);
 for(const b of bridges){
  const t=((x-b.x)*b.dx+(z-b.z)*b.dz)/b.len;
  if(t<0||t>1)continue;
  const side=Math.abs((z-b.z)*b.dx-(x-b.x)*b.dz);
  if(side>b.r+.18)continue;
  return side>b.r-.338?null:grade(x,z)+4*t*(1-t)*b.rise;
 }
 if(z> -4064&&z< -4007&&x>723&&x<860&&insideRing(x,z,water))return null;
 if(x>677&&x<709&&z< -4047&&z> -4074&&insideRing(x,z,areas.get(479716147)))return null;
 if(x>618&&x<696&&z> -4040){
  for(const id of [328903292,328903227,328903314])if(insideRing(x,z,areas.get(id)))return null;
 }
 if(x>599&&x<880&&z> -4114&&(x<=778||z>=-4087)&&insideRing(x,z,park))return grade(x,z);
 if(x>=710&&x<=880&&z>=-4080&&z<=-3990)return grade(x,z);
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

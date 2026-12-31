// Match only the PLATEAU records represented by the new exteriors. The
// two hall records include portions of their covered passages and porches.
const sites=new Map([
 [-1921.4,-2719.81],[-1924.61,-2784.47],[-1864.67,-2846.13],[-1920.74,-2645.83],
 [-1853.03,-2605.45],[-1835.59,-2746.57],[-1824.52,-2711.05],[-1831.76,-2854.13],
 [-1904.31,-2746.67],[-1854.11,-2821.73],[-1825.52,-2770.72],[-1831.64,-2805.43],
 [-1820.39,-2593.02],[-1852.01,-2747.09],[-1830.17,-2635.3],[-1841.85,-2684.82],
 [-1841.64,-2664.59],[-1843.51,-2711.16],[-1834.87,-2841.54],[-1849.99,-2655.75],
 [-1836.89,-2643.45],[-1849.83,-2711.03],[-1836.48,-2628.55],[-1878.62,-2645.92],
 [-1777.37,-2711.57],[-1967.38,-2585.65]
]);
export const replacesNishiShell=(x,z)=>z!==undefined&&sites.get(x)===z;
export const terrace=30.69;
export const nishiStop=[-1849.37,-2701.488];
const line=(items,id)=>items.find(t=>t.id==='way/'+id).points.map(([x,,z])=>[x,z]);

// Main public entrances and the two smaller bridges at either end of
// Horikawa. x is the curb, z the crossing and r the opening at the doors.
export const bridges=[
 {x:-1809.824,z:-2711.76,r:3.06,d:4.63,id:372432409},
 {x:-1810.143,z:-2770.42,r:2.41,d:3.79,id:99182450},
 {x:-1811.211,z:-2841.16,r:1.53,d:2.4},
 {x:-1807.562,z:-2590.22,r:2.15,d:3.066,id:99182465}
];
export const lanterns=[
 [-1878.39,-2706.67],[-1878.39,-2694.14],[-1882.37,-2791.17],[-1882.37,-2778.06],
 [-1868.4,-2741.33],[-1868.4,-2753.06],[-1849.8,-2710.98]
];
// Locations of the information boards by both stairs and the ginkgos
// correspond to the information nodes in the west survey. The small
// directional board and paper lamps stand just outside the granite walk.
export const boards=[
 [-1885.82,-2720.18,1.571,'hall'],[-1888.65,-2770.55,1.571,'amida'],
 [-1857.36,-2713.32,.612,'ginkgo'],[-1856,-2789.39,.13,'ginkgo'],
 [-1844,-2719.56,1.105,'plan'],[-1854.86,-2787.98,.49,'plan'],
 [-1856.12,-2698.44,1.232,'guide']
];
export const pathLights=[[-1855.57,-2704.36],[-1868.36,-2697.88],[-1854.86,-2775.162],[-1874.52,-2788.181]];
export const seats=[[-1841.75,-2684.86],[-1841.54,-2664.59],[-1849.99,-2655.75]];
const plans=new WeakMap();
export function nishiPlan(source){
 if(plans.has(source))return plans.get(source);
 const plots=new Map();
 for(const {id,points} of source.nishi){
  let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
  for(const [x,,z] of points){
   l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,z);b=Math.max(b,z);
  }
  plots.set(+id.slice(4),{x:(l+r)/2,z:(a+b)/2,w:b-a,d:r-l,points});
 }
 const trees=source.trees.filter(([x,z])=>x> -1902&&x< -1821&&z> -2830&&z< -2628);
 const ginkgo=trees.filter(([x,z])=>x< -1852&&z< -2696).sort((a,b)=>b[1]-a[1]);
 const pond=line(source.water,1244556443).slice(0,-1);
 const promenade=line(source.paths,159312713).filter(([x,z])=>x< -1807.5&&z>=-2852.417&&z<=-2590.616);
 const plan={plots,ginkgo,trees,pond,promenade};plans.set(source,plan);return plan;
}

export function nishiRoute(paths){
 return [...line(paths,196176008),...line(paths,372590174).slice(1),...line(paths,196176010).slice(1),
  ...line(paths,801776297).slice(1),line(paths,196176016)[1],nishiStop];
}

export function amidaRoute(paths){
 return [...line(paths,372590173).reverse(),...line(paths,196176011).reverse().slice(1),
  ...line(paths,196176015).reverse().slice(1),...line(paths,196176007).reverse().slice(1)];
}

// The stone terrace conceals the stepped base of the halls. Ease back
// to the original terrain at the city sidewalk, under the two portals.
export function approach(x,z,ground,gate){
 if(!gate)return terrace;
 const t=Math.max(0,Math.min(1,(x+1830.67)/(gate.x+1830.67)));
 return terrace+t*(ground(gate.x,z)+.127-terrace);
}

function onCourt(x,z,plan){
 if(x< -1931||x> -1825.38||z< -2860.69||z> -2641.48)return false;
 // The hall steps begin behind both north-south paths. Keep the
 // covered link between halls separate from the ground-level public path.
 if(z< -2829.07&&x> -1888.289||z> -2810.01&&z< -2759.46&&x< -1893.75)return false;
 if(z> -2795.55&&z< -2773.92&&x< -1887.87)return false;
 if(z>=-2759.46&&z<=-2734.16&&x< -1898.13)return false;
 if(z> -2734.16&&z< -2665.1&&x< -1888.43)return false;
 if(z> -2712.69&&z< -2688.89&&x< -1884.09)return false;
 if(z> -2665.46&&x< -1906.56)return false;
 for(const [a,b] of plan.ginkgo)if((x-a)**2+(z-b)**2<6.893**2)return false;
 return true;
}

// A number supplies the deck or court, null closes a private area, and
// undefined leaves the surrounding residential streets to the district.
export function nishiLevel(x,z,ground,source){
 if(x> -1974.41&&x< -1960.21&&z> -2580.87&&z< -2577.29)return ground(x,z)+.106;
 if(x< -1941||x> -1772.93||z< -2864.36||z> -2585.6)return;
 if(z< -2860.69&&x> -1910.91&&x< -1903.19){
  const t=(-2860.69-z)/3.67;
  return terrace+t*(ground(x,-2864.36)+.09-terrace);
 }
 if(x> -1781.41){
  if(Math.abs(z+2711.36)<1.66)return ground(x,z)+.112;
  return;
 }
 if(x> -1811.95&&x< -1803.6&&z>=-2852.417&&z<=-2590.616){
  const {promenade}=nishiPlan(source);
  for(let i=1;i<promenade.length;i++){
   const [a,b]=promenade[i-1],[u,v]=promenade[i];
   if(z> b||z<v)continue;
   const edge=a+(u-a)*(z-b)/(v-b);
   if(x>=edge-.302&&x<edge+3.494)return ground(x,z)+.127;
  }
 }
 if(x> -1807.37)return;
 for(const gate of bridges){
  if(x< -1830.67||Math.abs(z-gate.z)>gate.d||x>gate.x)continue;
  const south=gate===bridges[3];
  const wide=x>(south?-1817.09:-1819.51);
  if(Math.abs(z-gate.z)>(wide?gate.d-.44:gate.r-.24))return x>gate.x-.69?undefined:null;
  return south?ground(x,z)+(x< -1824.96?.09:.122):approach(x,z,ground,gate);
 }
 if(z> -2838&&z< -2596.13&&x> -1830.67){
  const edge=-1810.87+.011*(z+2711.8);
  if(x>edge)return;
  return null;
 }
 if(x> -1830.67)return;
 if(z< -2838&&z> -2846.31&&x> -1841.54){
  if(Math.abs(z+2841.13)<1.39||x< -1838.86&&z< -2840)return terrace;
 }
 if(z< -2640.23&&z> -2860.83){
  if(z< -2828.16&&x< -1929.87)return;
  return onCourt(x,z,nishiPlan(source))?terrace:null;
 }
 if(z< -2597.3&&z> -2641.7&&x> -1938)return null;
}

export function nishiBounds(block,cover,source){
 const {plots,ginkgo,trees}=nishiPlan(source);
 for(const id of [99182224,99182436,99182460,99182498,99182283]){
  const {x,z,w,d}=plots.get(id),inset=id===99182224?0:.68;
  block(x,z,d-inset,w-inset);
 }
 for(const id of [372432409,99182450,99182465,159312671]){
  const {points}=plots.get(id);
  cover.push({id:'nishi-'+id,floor:id===99182465?29.42:29.75,roofY:id===99182465?33.69:35.24,points});
 }
 for(const [x,z] of [[-1803.89,-2722.589],[-1779.093,-2700.594],[-1806.61,-2746.94],[-1778.78,-2698.14]]){
  block(x,z,.56,.68);
 }
 for(const [x,z,a,key] of boards){
  const w=key==='plan'?2.22:1.522,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
  block(x,z,w*c+.472*s,w*s+.472*c);
 }
 for(const [x,z] of pathLights)block(x,z,.5,.5);
 for(const [x,z] of lanterns)block(x,z,1.22,1.22);
 for(const [x,z] of seats)block(x,z,z< -2657?2.39:6.31,z< -2657?13.35:1.91);
 for(const tree of trees)if(!ginkgo.includes(tree))block(...tree,3.026,3.026);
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

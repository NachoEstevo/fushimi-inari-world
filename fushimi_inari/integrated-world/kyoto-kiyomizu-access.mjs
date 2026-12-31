import {courses,stageHeight} from './kyoto-kiyomizu-route.mjs';

// PLATEAU splits the large stage and the east veranda into separate
// objects. Preserve unrelated structures in the neighbouring forest.
const sites=new Map([
 [973.66,-3150.48],[999.79,-3116.3],[1001.91,-3139.76],[960.16,-3172.83],
 [1018.23,-3108.91],[1016.59,-3139.69],[1042.8,-3125.73],[1040.15,-3105.51],
 [1032.08,-3091.6],[1051.36,-3080.68],[1063.78,-3098.07],[1075.89,-3076.87],
 [1086.7,-3091.59],[1089.64,-3077.92],[1124,-3082.57],[1129.18,-3066.2],
 [1181.93,-3092.85],[1180.13,-3074.53],[1178.51,-3055.33],[1167.41,-3055.28],
 [1160.94,-3104.93],[1139.81,-3041.16],[1139.38,-3019.97],[1143.21,-3030.46],
 [1121.03,-2870.33],[993.37,-3064.69],[1055.06,-3040.81],[1106.09,-3202.66],
 [1124.48,-3110.22],[1122.17,-3123.61],[1109.18,-3112.17],[1065.26,-3122.75],
 [1134.82,-3005.49],[1131.17,-2995.49],[1137.66,-3123.99],[1108.86,-3126.58],
 [1079.31,-3124],[984.99,-3186.79],[1048.51,-3141.06],[1053.28,-3113.55]
]);
export const replacesKiyomizuShell=(x,z)=>z!==undefined&&sites.get(x)===z;
const adjusted=new WeakMap();
// A 10 m DEM blends stair landings, the edge of a retaining wall and the
// drop below its parapet. Trim grid corners on the uphill side only. Deck
// surfaces and walkable grades are evaluated separately from this cut.
export function kiyomizuTerrain(terrain){
 if(adjusted.has(terrain))return adjusted.get(terrain);
 const {step,xmin,zmin,cols}=terrain,heights=terrain.heights.slice();
 for(let z=-3170;z<=-2840;z+=step)for(let x=930;x<=1200;x+=step){
  const i=(z-zmin)/step*cols+(x-xmin)/step;
  let cap=Infinity;
  if(z<=-3130&&x<=1010){
   if(x===940&&z>=-3160)cap=97.24;
   if(x===950&&z<=-3140)cap=98.1;
   if(x===960)cap=100.05;
   if(x===970)cap=102;
   if(x===980&&z<=-3140)cap=103.17;
   if(x>=980&&z>=-3150)cap=Math.min(cap,103.42+.218*(x-980));
  }
  if(x===980&&z===-3120)cap=103.42;
  if(x===950&&z===-3100)cap=98.1;
  if(x===960&&z===-3100)cap=99.52;
  if(z>=-3130&&z<=-3090&&x>=990&&x<=1030)cap=Math.min(cap,110.42);
  if(z>=-3140&&z<=-3070&&x>=1020&&x<=1150)cap=Math.min(cap,110.45+.011*(x-1020));
  if(x>=960&&x<=990&&z>=-3100&&z<=-3080)cap=Math.min(cap,99.26);
  if(x>=990&&x<=1090&&z>=-3090+Math.min(30,(x-990)*.39)&&z<=-3050)cap=Math.min(cap,99.14-(x-990)*.021);
  if(x>=1150&&z>=-3110&&z<=-3010){
   cap=Math.min(cap,x>=1170&&z>=-3060?113.51:112.94);
   if(x<=1160&&z>=-3100&&z<=-3050)cap=Math.min(cap,110.41-.251*(z+3090)+.17*(x-1160));
  }
  if(x>=1130&&x<=1160&&z>=-3050&&z<=-3030)cap=98.84;
  if(x>=1120&&x<=1140&&z>=-3030&&z<=-2940)cap=Math.min(cap,98.64+Math.max(0,x-1130)*.073);
  if(x>=1150&&z>=-3010&&z<=-2940)cap=Math.min(cap,114.08);
  if(x>=1130&&x<=1170&&z>=-2950&&z<=-2890){
   cap=Math.min(cap,102.91+.34*(x-1130)+.10*(z+2950));
  }
  if(x>=1140&&x<=1170&&z>=-2940&&z<=-2890){
   if(x<=1160)cap=Math.min(cap,103.69+.24*(x-1140)+.131*(z+2940));
   if(x===1170)cap=Math.min(cap,116.41);
  }
  if(z>=-2890&&x>=1100&&x<=1170)cap=Math.min(cap,113.73+Math.max(0,x-1140)*.119);
  heights[i]=Math.min(heights[i],cap);
 }
 const tr={...terrain,heights};
 adjusted.set(terrain,tr);adjusted.set(tr,tr);return tr;
}

export const yaw=Math.atan2(2.616,15.545);
const c=Math.cos(yaw),s=Math.sin(yaw);
export const stagePoint=(u,v)=>[1128.9725+u*c+v*s,-3059.154+v*c-u*s];
function gallery(x,z){
 const dx=x-1128.9725,dz=z+3059.154,u=c*dx-s*dz,v=c*dz+s*dx;
 if(v>-.42||v< -28.08||u< -24.66||u>18.29)return false;
 if(v> -5.79)return Math.abs(u)<7.47;
 if(v> -11.52)return u> -18.33;
 if(u>14.78)return true;
 if(u> -11.27)return false;
 return u> -18.31?v> -17.42:v> -26.06&&v< -14.23;
}

function edges(points,j,r){
 const p=points[j];
 const norm=(a,b)=>{
  const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
  return [dz/d,-dx/d];
 };
 const [a,b]=j?norm(points[j-1],p):norm(p,points[1]);
 const [u,v]=j+1===points.length?[a,b]:norm(p,points[j+1]);
 const f=r/Math.max(.315,1+a*u+b*v);
 const side=k=>[p[0]+k*(a+u)*f,p[1],p[2]+k*(b+v)*f];
 return [side(1),side(-1)];
}
const plans=new WeakMap(),key=(x,z)=>Math.floor(x/8)+256*Math.floor(z/8);
export function kiyomizuPlan(source){
 if(plans.has(source))return plans.get(source);
 const plots=new Map(),runs=new Map(),strips=[];
 for(const {id,points} of source.kiyomizu){
  let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
  for(const [x,,z] of points){l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,z);b=Math.max(b,z);}
  plots.set(+id.slice(4),{x:(l+r)/2,z:(a+b)/2,w:r-l,d:b-a,points});
 }
 for(const lift of courses(source.paths).lifts){
  const {points,r,name,type}=lift;
  let [a,b]=edges(points,0,r);
  for(let j=1;j<points.length;j++){
   const [d,c]=edges(points,j,r),start=points[j-1],end=points[j];
   const dx=end[0]-start[0],dz=end[2]-start[2],length=Math.hypot(dx,dz);
   const strip={name,type,r,start,end,length,a,b,c,d};
   strips.push(strip);
   const seg={start,dx,dz,h:end[1]-start[1],d2:length*length,r2:(r-.22)**2};
   const xmax=Math.max(start[0],end[0])+r+8,zmax=Math.max(start[2],end[2])+r+8;
   for(let x=Math.min(start[0],end[0])-r;x<=xmax;x+=8){
    for(let z=Math.min(start[2],end[2])-r;z<=zmax;z+=8){
     const k=key(x,z);
     if(!runs.has(k))runs.set(k,[]);
     runs.get(k).push(seg);
    }
   }
   a=d;b=c;
  }
 }
 const plan={plots,runs,strips};
 plans.set(source,plan);return plan;
}
export function pathLevel(x,z,plan){
 const near=plan.runs.get(key(x,z));
 if(!near)return;
 let best=Infinity,y;
 for(const s of near){
  const u=x-s.start[0],v=z-s.start[2],along=(u*s.dx+v*s.dz)/s.d2;
  const t=along>1?1:along<0?0:along,d=(u-t*s.dx)**2+(v-t*s.dz)**2;
  if(d>=s.r2||d>=best)continue;
  best=d;y=s.start[1]+t*s.h;
 }
 return y;
}
// The player follows the continuous grade of each staircase. The visible
// heights of individual nosings deviate at most half a riser each way.
export function approachGrade(x,z,ground){
 const t=(x-932)/2.765;
 return (ground(932,z)+.09)*(1-t)+97.02*t;
}

export function returnGrade(x,z,ground){
 const t=Math.max(0,Math.min(1,(z+3155.43)/2.06));
 return (ground(x,z)+.09)*t+(97.02+.1521*(x-934.765))*(1-t);
}

export function kiyomizuLevel(x,z,ground,source){
 if(x<932||x>1200||z< -3240||z> -2832)return;
 if(x<934.765&&Math.abs(z+3158.512)<3.29)return approachGrade(x,z,ground);
 if(x>=934.765&&x<939.31&&z>=-3155.43&&z< -3153.37)return returnGrade(x,z,ground);
 if(x>1098&&x<1149&&z< -3058&&z> -3091&&gallery(x,z))return stageHeight;
 if(x>1168&&x<1178&&z> -3063.59&&z< -3044.21){
  const dx=x-1169.09+.057*(z+3045.1);
  if(dx>.1&&dx<5.04&&z< -3045.32||dx>1.12&&dx<7.58&&z> -3048.6)return 115.12;
 }
 if(x>1137.28&&x<1151.31&&z> -3044.51&&z< -3031.83){
  const f=x-1144.81+.187*(z+3037.91);
  if(f>-.28&&f<3.46&&z> -3040.94&&z< -3033.89)return null;
  return 99.73;
 }
 const y=pathLevel(x,z,kiyomizuPlan(source));
 if(y!==undefined)return y;
 if(x>945&&x<951&&z>=-3103.8&&z< -3098.46)return ground(x,z)+.09;
 if(x>946&&x<961&&z>-3166&&z< -3141)return ground(x,z)+.135;
 if(x>962&&x<1189&&z>=-3152.2&&z< -3045.99)return null;
 if(x>954&&x<992&&z>=-3101.5&&z< -3077.8)return null;
 if(x>1102&&x<1174&&z>=-3046&&z< -2840)return null;
}

export function kiyomizuBounds(block,cover,source){
 const {plots}=kiyomizuPlan(source);
 for(const [id,floor,rise] of [[102164608,103.51,5.1],[102164575,111.18,5.7],[102164595,112.17,4.98],
  [102164590,stageHeight,7.82],[102164636,114.14,4.9],[102164641,115.12,4.9]]){
  cover.push({id:'kiyomizu-'+id,floor,roofY:floor+rise,points:plots.get(id).points});
 }
 for(const [id,w,d] of [[102164638,8.32,8.32],[102164586,15.6,12.94],[102164614,5.72,5.46],
  [102164570,17.11,10.38],[102164632,9.72,9],[102164640,12.3,9.25],[333894528,5.76,5.76]]){
  const {x,z}=plots.get(id);block(x,z,w,d);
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

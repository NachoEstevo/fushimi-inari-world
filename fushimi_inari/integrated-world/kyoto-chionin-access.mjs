import {insideRing,segmentDistance} from './forest-floor.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';

// The walking directions and the 3D precinct share the same OSM axes.
// The return uses Onnazaka, south of the main stair and through Minamimon.
// https://www.chion-in.or.jp/en/guide/
export function chioninRoute(paths){
 return wayLine(paths,[1560972828,-481495300,-179116811,[-228663036,9],[179116796,1],[429300343,0,2]]);
}
export function mieidoRoute(paths){
 return wayLine(paths,[[429300343,1],429300345,481495299,179116800,179116801,[179116818,0,4]]);
}
export function chioninBellRoute(paths){
 return wayLine(paths,[[-479511458,0,4],-479511460]);
}
export function onnazakaRoute(paths){
 return wayLine(paths,[[-179116818,1,4],-788202087,-788202088,-577323229,[-577323230,1],
  [179116811,1],481495300,-1560972828]);
}
export function chioninViewRoute(paths){
 return wayLine(paths,[[179116818,3],456122956,479511451,479511450,479511449,479511445,479511444]);
}

// Small service rooms, storehouses and covered passages. Keep their
// PLATEAU axes, but cap the height of narrow polygons on the hillside
// where the source envelope includes part of the surrounding slope.
// x, z, frontage, depth, azimuth, height at the bottom of the skirt
export const annexes=[
 [734.1,-4150.11,5.418,2.27,-.458,3.21],[838.03,-4241.19,5.49,3.47,-.192,3.51],
 [834.55,-4147.83,9.16,5.91,1.218,3.189],[898.79,-4141.41,3.21,3.37,-.201,2.969],
 [898.14,-4134.62,6.36,4.54,1.371,3.224],[885.46,-4137.38,6.66,7.49,1.414,3.859],
 [885.38,-4124.48,14.81,8.419,1.409,4.029],[914.4,-4152.47,6.286,6.371,1.311,3.868],
 [916.77,-4160.68,5.091,7.611,1.332,4.118],[929.58,-4151.29,17.334,4.125,1.343,3.041],
 [901.25,-4252.91,12.81,7.35,-.061,4.721],[906.77,-4261.79,5.761,2.513,-1.63,2.475],
 [957.42,-4283.62,20.831,4.069,-1.634,3.27],[972.01,-4282.09,5.482,2.769,-1.633,2.918],
 [1000.78,-4162.56,8.129,5.77,1.55,3.375],[1032.66,-4264.81,16.188,2.894,-.06,3.068],
 [1069.82,-4266.39,9.726,6.871,-1.656,4.448],[1085.90,-4183.34,23.33,13.046,2.954,5.019],
 [1091.35,-4238.03,4.386,3.193,3.023,2.61],[1100.77,-4279.72,17.589,5.261,-.361,3.689],
 [1101.1,-4261.05,5.217,4.638,-.237,3.388],[1125.9,-4252.58,7.583,7.207,2.868,4.024],
 [1139.7,-4288.7,13.469,13.021,2.921,4.341]
];
const shells=new Map([
 ...annexes,
 [741.8,-4150.45],[795.52,-4239.9],[833.15,-4191.86],[909.01,-4227.84],[904.53,-4196.67],
 [910.7,-4181.27],[930.42,-4199.32],[932.57,-4190.63],[935.03,-4159.7],[940.74,-4287.98],
 [977.48,-4247.52],[978.88,-4163.9],[1033.07,-4204.98],[1037.97,-4163.11],[1030.62,-4130.86],
 [974.43,-4294.38],[1117.37,-4300.33],[1135.16,-4275.76]
]);
export const replacesChioninShell=(x,z)=>z!==undefined&&shells.get(x)===z;

// Measured axis of the central opening in the broad gate. Positive U
// runs uphill, positive V faces the south stair and Yūzen'en garden.
export const sanmon=[833.9215,-4191.2175];
export const gateAngle=Math.atan2(-5.221,23.837);
export const gateLevel=59.52;
export const pondLevel=76.756;
const c=Math.cos(gateAngle),s=Math.sin(gateAngle);
export const gateU=(x,z)=>(x-sanmon[0])*c-(z-sanmon[1])*s;
export const gateV=(x,z)=>(x-sanmon[0])*s+(z-sanmon[1])*c;
export const gateAt=(u,v)=>[sanmon[0]+u*c+v*s,sanmon[1]-u*s+v*c];
const clamp=t=>Math.min(1,Math.max(0,t));
const terrainCache=new WeakMap();

// A 10 m sample on the slope would put the two sides of the gate 3 m
// apart. Cut three benches for the gate, the temple court and the belfry.
// Keep the same DEM diagonals at every seam with the surrounding hill.
export function chioninTerrain(terrain){
 if(terrainCache.has(terrain))return terrainCache.get(terrain);
 const {step,cols,xmin,zmin}=terrain;
 const heights=terrain.heights.slice();
 for(let z=-4300;z<=-4100;z+=step)for(let x=790;x<=1120;x+=step){
  const i=(z-zmin)/step*cols+(x-xmin)/step;
  let h=heights[i];
  const u=gateU(x,z),v=Math.abs(gateV(x,z));
  const bench=clamp(Math.min((u+43)/12,(76-u)/9,(40-v)/13));
  const approach=55.43+3.96*clamp((u+22.31)/10.09);
  const hill=13.267*clamp((u-19.12)/45.34);
  h+=(approach+hill-h)*bench;
  const court=clamp(Math.min((x-892)/10,(1050-x)/38,(z+4300)/29,(-4140-z)/33));
  h+=(72.756+.034*(x-900)-h)*court;
  const south=clamp(Math.min((gateV(x,z)-9)/9,(40-v)/10,(x-829)/12,(915-x)/10));
  h+=(59.817+13.12*clamp((x-847.5)/61)-h)*south;
  const pool=clamp(Math.min((x-985)/15,(1044-x)/14,(z+4204)/14,(-4154-z)/6));
  h+=(pondLevel-.081-h)*pool;
  const bell=clamp(Math.min((x-990)/25,(1060-x)/20,(z+4160)/23,(-4100-z)/20));
  h+=(86.168-h)*bell;
  const upper=clamp(Math.min((x-1040)/18,(1120-x)/14,(z+4270)/15,(-4220-z)/13));
  h+=(82.27+12.371*clamp((x-1061)/44)-h)*upper;
  heights[i]=Math.round(h*1000)/1000;
 }
 const result={...terrain,heights};
 terrainCache.set(terrain,result);
 return result;
}

// Width, then number of risers by leg. 21, 51 and 70 are the three
// step_count tags in the survey. Upper flights use the sampled ascent.
const flights=[
 [429300345,20.6,21],[179116801,9.68,51],[788202088,3.81,54,4,3,9],
 [479511460,3.34,5,31],[479511451,3.58,3],[479511449,3.71,4],[479511444,4.06,63]
];
export const chioninSteps=new Set(flights.map(a=>'way/'+a[0]));

const plans=new WeakMap();
export function chioninPlan(source){
 if(plans.has(source))return plans.get(source);
 const outlines=new Map(source.chionin.map(w=>[+w.id.slice(4),w.points.slice(0,-1).map(([x,,z])=>[x,z])]));
 const ponds=[328894164,328894165].map(id=>source.water.find(r=>r.id==='way/'+id).points.map(([x,,z])=>[x,z]));
 const stairs=[];
 for(const [id,width,...steps]of flights){
  const line=wayLine(source.paths,[id]);
  for(const [j,n]of steps.entries()){
   const [x,z]=line[j],[u,v]=line[j+1],d=Math.hypot(u-x,v-z);
   const dx=(u-x)/d,dz=(v-z)/d;
   const at=(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t];
   stairs.push({id,x,z,u,v,d,dx,dz,at,width,n,j});
  }
 }
 const pondsPath=wayLine(source.paths,[387294307,479511463,479511461,479511465]);
 const gates=new Set([186983976,88108403,429300322,455947749]);
 const privateLots=[];
 for(const [id,ring]of outlines){
  if(gates.has(id))continue;
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  privateLots.push({ring,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)});
 }
 for(const [x,z,w,d,a]of annexes){
  const c=Math.cos(a),s=Math.sin(a),m=w*.42,l=d*.403;
  const ring=[[l,m],[l,-m],[-l,-m],[-l,m]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]);
  privateLots.push({ring,x0:x-w-d,x1:x+w+d,z0:z-w-d,z1:z+w+d});
 }
 const approaches=[[[179116818,0,4]], [[479511458,0,4]],
  [456122956], [479511450], [479511445], [179116800], [788202087]
 ].map(ids=>wayLine(source.paths,ids));
 const threshold=wayLine(source.paths,[478615058]);
 const plan={outlines,ponds,stairs,privateLots,pondsPath,approaches,threshold};
 plans.set(source,plan);return plan;
}

export function chioninLevel(x,z,ground,source){
 if(x<730||x>1152||z< -4335||z> -4090)return;
 const {privateLots,stairs,ponds,pondsPath,approaches}=chioninPlan(source);
 if(x>=790&&x<=904&&z< -4153&&z> -4232){
  const u=gateU(x,z),v=Math.abs(gateV(x,z));
  if(u>=-5.391&&u<=5.851&&v>18.781&&v<=26.318)return null;
  if(u>=-12.21&&u<12.41&&v<=18.781){
   if(v>7.42||Math.abs(v-2.78)<.543)return null;
   return gateLevel;
  }
  if(v<=10.35&&u>=-32&&u< -12.21){
   const top=ground(...gateAt(-12.21,gateV(x,z)))+.119;
   return ground(x,z)+.119+clamp((u+22.28)/10.07)*(gateLevel-top);
  }
  if(v<5.7&&u>=12.41&&u<19.2)return ground(x,z)+.119;
 }
 for(const leg of stairs){
  const dx=x-leg.x,dz=z-leg.z;
  const a=dx*leg.dx+dz*leg.dz,b=dz*leg.dx-dx*leg.dz;
  if(a<-.148||a>leg.d+.148||Math.abs(b)>leg.width*.5-.219)continue;
  if(leg.id===179116801&&Math.abs(Math.abs(b)-1.819)<.14)return null;
  return ground(x,z)+.139;
 }
 if(x>=997&&x<=1033&&z>=-4190&&z<=-4161){
  for(let j=1;j<pondsPath.length;j++)if(segmentDistance(x,z,pondsPath[j-1],pondsPath[j])<.93)return ground(x,z)+.153;
  if(ponds.some(r=>insideRing(x,z,r)))return null;
 }
 for(const {x0,x1,z0,z1,ring}of privateLots){
  if(x>=x0&&x<=x1&&z>=z0&&z<=z1&&insideRing(x,z,ring))return null;
 }
 if(x>=897&&x<=1016&&z>=-4249&&z<=-4176){
  if(z> -4211||x>924&&x<946||x>=1006)return ground(x,z)+.116;
 }
 if(x>=843&&x<=1063){
  for(const line of approaches)for(let j=1;j<line.length;j++){
   if(segmentDistance(x,z,line[j-1],line[j])<1.206)return ground(x,z)+.116;
  }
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

import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {paving} from './kyoto-north-ground.mjs';
import {frame} from './kyoto-kiyomizu-timber.mjs';
import {lantern} from './kyoto-kenninji-halls.mjs';
import {position,local,tilt} from './kyoto-kenninji-access.mjs';

const places={
 gate:[[68.871,-16.63],[75.057,-11.001]],
 entry:[[29.691,-20.194],[38.894,-20.469],[28.529,4.059]],
 hall:[[3.526,48.789],[-3.51,48.718]],
 sanmon:[[-11.332,115.76],[11.168,115.273]],
 pond:[[-4.847,152.927],[4.17,152.389]]
};
const ropes={hall:[4.65,49.252,57.313],sanmon:[124.353],pond:[154.257]};

export function groundsFinish(plan,trees){
 return gardenFinish('Kennin-ji',-4,-3824,293,mark=>{
  const shade=(u,v,w,d,str,lit=0)=>mark(...position(u,v),w,d,str,lit,tilt);
  for(const id of [338084496,356056329,356056331,356056565,356056650,356063985,356307116,
   356313008,356318684,356318690,456789063,485918642,356692070,356692895]){
   const {u,v,w,d}=plan.plots.get(id);
   shade(u,v,w*.843+1.48,d*.855+1.349,.78);
   for(const s of [-1,1]){
    shade(u,v+s*d*.445,w*.69+1,3.666,.38,.098);
    shade(u+s*w*.46,v,4.657,d*.67+1,.47);
   }
  }
  for(const tree of trees){
   const {x,z,r,h}=tree;
   mark(x,z,1.34,1.29,.755);mark(x,z,r*1.05,r*1.058,.45);
   for(let j=0;j<5;j++){
    const a=tree.s+2.39996*j;
    mark(x+h*.364+Math.cos(a)*r*.568,z-h*.156+Math.sin(a)*r*.612,r*.692,r*.67,.347);
   }
  }
  for(const [u,v] of Object.values(places).flat()){
   shade(u,v,3.34,3.72,.615,.917);
   shade(u,v,1.47,1.42,.808,.068);
  }
  for(const u of [-5.476,-1.879,1.879,5.476])for(const v of [109.147,113.624])shade(u,v,2.581,2.91,.724);
  for(const v of [107.119,115.647])shade(0,v,10.411,6.157,.383,.084);
  for(const v of [-25.489,-23.367])shade(34.311,v,11.561,4.347,.464,.238);
  for(const v of [135.84,147.174])shade(0,v,4.091,5.143,.778,.123);
  for(const v of [-8.776,-6.732])shade(0,v,6.218,4.289,.592,.171);
  for(const v of [-23.569,-20.91])for(const u of [70.514,74.768])shade(u,v,1.454,1.42,.681,.137);
  for(const v of [17.47,43.636])for(let i=-2;i<=2;i++)shade(i*4.49,v,4.36,5.127,.212,.294);
  for(let i=0;i<7;i++)shade(-21.727+i*4.528,-12.674,5.362,2.117,.49);
 });
}

export function pavingStones(root,ground,material,source){
 const base=paving(ground);
 function area(u,v,x,z,h,k){
  base.paint([position(u,v),position(x,v),position(x,z),position(u,z)],h,k);
 }
 area(-35.338,-49.36,37.9,181.637,.034,0x8a9956);
 area(37.9,4.87,61.96,155.634,.034,0x81904c);
 area(38,-25.898,77.677,4.87,.044,0xb8ac91);
 area(-32.921,-5.374,40.98,5.148,.054,0xd8c5a7);
 area(-29.128,46.521,32.48,59.17,.052,0xd2c2a6);
 area(-25.682,114.544,31.77,124.374,.054,0xd1c0a5);
 area(24.481,-27.198,49.853,-5.353,.056,0xc8b696);
 area(-5.35,5.17,5.463,180.894,.053,0xd1c6ad);
 // Paving never approximates a path by a straight chord. Clip every
 // segment to the terrain grid so long runs sit on the original slope.
 const rows=[
  [779900008,2.14],[487379416,1.927],[456789053,2.279],[456789050,1.687],
  [211263838,2.378],[222910399,1.367],[1218671391,1.456],[222910404,2.317],
  [222910402,1.521],[487379415,1.966],[487498265,1.59],[760892797,1.22],
  [542781936,1.29],[542781931,1.188],[542781935,1.272],[542781932,1.244],
  [456789055,1.726],[760890281,1.825],[542781952,1.643],[542781902,1.482]
 ];
 for(const [j,[id,r]] of rows.entries()){
  const pts=source.paths.find(t=>t.id==='way/'+id).points;
  for(let i=1;i<pts.length;i++){
   const [x,,z]=pts[i-1],[u,,v]=pts[i],len=Math.hypot(u-x,v-z);
   if(len<.1)continue;
   const a=(u-x)/len,b=(v-z)/len,f=(w,t)=>[x+w*a-t*b,z+w*b+t*a];
   const start=-.207,end=len+.207;
   const y=.093+.0036*((j*3+i)%5);
   base.paint([f(start,-r),f(end,-r),f(end,r),f(start,r)],y,j%3?0xd7d3c3:0xc9c8be);
   if(len>3.416&&r>1.33)for(const s of [-1,1]){
    const a=s*r,b=s*(r-.166);
    base.paint([f(start,a),f(end,a),f(end,b),f(start,b)],y+.008,0x99998f);
   }
  }
 }
 const mesh=base.mesh(material,'Kyoto · Kennin-ji sand and granite');
 textureFloor(mesh.geometry);
 const {position:pos,uv}=mesh.geometry.attributes;
 for(let i=0;i<pos.count;i++){
  const [a,b]=local(pos.getX(i),pos.getZ(i));uv.setXY(i,a/2.83,b/2.83);
 }
 mesh.receiveShadow=false;root.add(mesh);return mesh;
}

export function trees(grade,source){
 const list=[];
 function plant(u,v,r,species,seed){
  const [x,z]=position(u,v),h=r<2?r*.414:Math.max(2.763+r*.921,r*(1.588+.248*Math.cos(seed)));
  list.push({x,z,r,s:seed,species,y:grade(u,v),h});
 }
 for(const [x,z] of source.trees){
  const [u,v]=local(x,z);
  if(u< -35||u>74||v<3.325||v>179.96)continue;
  if(Math.abs(u)<12&&v>106&&v<116.31||Math.abs(u)<3||u>60&&v>17.5)continue;
  plant(u,v,4.06+.718*Math.sin(x),v>155||v<13?'pine':'maple',Math.round(x*913));
 }
 const close=[
  [67.47,-19.65,3.87],[76.298,-15.097,3.559],[64.193,-15.272,5.36],
  [56.281,-8.511,4.516],[46.736,-9.36,3.738],[70.67,5.92,4.893],
  [41.529,-13.651,3.941],[64.368,3.65,3.319],[29.37,-15.291,4.571],
  [20.31,-18.29,5.262],[19.967,-8.691,4.195],[6.447,-8.023,3.78],
  [-6.466,-7.647,3.51],[-17.521,-6.58,5.626],[-25.293,-7.843,5.171],
  [30.124,8.13,4.437],[24.11,17.849,4.51],[22.516,32.296,6.38],
  [26.41,44.743,4.317],[-25.508,12.18,4.04],[-24.789,40.27,4.364],
  [-19.84,46.27,3.987],[18.49,48.262,3.81],[71.641,10.197,3.38]
 ];
 const south=[
  [-17.264,60.475,5.416],[17.833,59.368,4.391],[7.871,66.326,4.637],
  [-8.22,67.817,5.328],[-23.642,75.338,5.728],[24.66,77.241,5.317],
  [10.047,80.338,4.891],[-10.462,81.811,4.829],[5.731,94.412,5.133],
  [-7.137,93.031,5.986],[-22.741,96.81,6.262],[23.348,93.591,5.857],
  [-18.291,106.319,5.339],[16.631,107.444,5.913],[29.418,113.051,5.938],
  [40.734,83.818,5.711],[46.283,98.021,4.319],[55.641,114.698,6.11],
  [-19.915,128.821,5.529],[18.731,127.629,4.681],[-8.238,128.595,4.173],
  [6.813,127.811,4.106],[-19.298,141.481,5.239],[16.79,141.217,5.873],
  [24.983,149.466,4.771],[-18.193,150.671,4.712],[8.31,169.261,4.946],
  [5.817,175.463,3.398],[-12.582,177.918,4.126],[10.617,178.87,3.331],
  [-16.617,172.015,4.172],[37.248,42.138,4.35],[45.814,56.918,4.914]
 ];
 for(const [i,[u,v,r]] of [...close,...south].entries()){
  const [x,z]=position(u,v);
  if(list.some(t=>Math.hypot(x-t.x,z-t.z)<2.873))continue;
  plant(u,v,r,i%7===5?'sakura':i%3===1?'maple':'pine',1637+i*613);
 }
 for(const [i,[u,v]] of [[69.61,-18.741],[66.931,-19.321],[65.384,-17.192],[63.94,-18.211],
  [75.421,-14.231],[74.429,-13.521],[29.647,-15.173],[29.08,-13.731],[29.53,-11.347],
  [-14.349,132.841],[-12.973,132.038],[-9.681,151.272],[13.593,149.486],[12.618,151.731],
  [4.151,179.163],[5.368,178.811],[6.994,178.272],[-4.912,178.687],[-6.32,178.96],
  [10.976,152.681],[8.616,151.129],[9.791,151.414],[10.832,151.034],[-11.635,150.362],
  [-9.18,150.2],[-7.427,151.163],[-12.579,153.014],[20.482,9.076],[22.763,10.742],
  [39.839,102.389],[43.132,110.096],[51.947,111.523],[53.632,111.499]].entries()){
  plant(u,v,1.394+.238*Math.sin(i),'bank',8643+i*67);
 }
 return list;
}

export function fittings(parts,grade,full,area){
 const p=frame(parts,93.414,0,-3738.331,tilt);
 if(full)for(const [x,z] of places[area])lantern(p,x,z,grade(x,z),.926);
 for(const z of ropes[area]??[]){
  const x=0;
  const y=grade(x,z);
  for(const s of [-1,1])p.beam([x+s*2.796,y-.13,z],[x+s*2.796,y+.911,z],.093,'#836048');
  p.beam([x-2.79,y+.71,z],[x+2.79,y+.71,z],.032,'#d7c996');
 }
}

export function teaRows(parts,grade,full){
 const p=frame(parts,93.414,0,-3738.331,tilt);
 // The tea memorial and its clipped rows sit beside the public walk.
 p.box(12.064,grade(12.064,68.172)+.2,68.172,2.141,.602,1.246,'#a9a395');
 p.box(12.064,grade(12.064,68.172)+1.071,68.172,1.314,1.928,.672,'#575952');
 for(let j=0;j<6;j++){
  const x=15.676+j*2.37;
  p.beam([x,grade(x,64.311)+.474,64.311],[x,grade(x,71.42)+.474,71.42],.987,
   j%2?'#668743':'#5e7839',full?8:6,true);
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

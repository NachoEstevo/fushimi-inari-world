import {insideRing,segmentDistance} from './forest-floor.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {cherry} from './kyoto-maruyama-access.mjs';
import {benches,lamps} from './kyoto-maruyama-walk.mjs';

const exclusions=[
 [618,625,-4081,-4072],[643,653,-4112,-4102],[647,681,-4124,-4106],[706,727,-4004,-3988],
 [743,763,-4004,-3990],[765,781,-4008,-3987],[794,804,-4006,-3996],[745,751,-4086,-4077],
 [774,811,-4096,-4074],[822,837,-4077,-4063],[836,882,-4096,-4064],[865,887,-4006,-3986],
 [622,685,-4038,-4009],[691,720,-4039,-4016],[703,712,-4064,-4052],[831,843,-4012,-4001]
];
export function planting(source,plan,paths){
 const list=[];
 let seed=478301;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function place(x,z,r,species){
  if(x>771&&z< -4088||x>882||x<595||z> -3993||z< -4114)return;
  if(Math.hypot(x-cherry[0],z-cherry[1])<15.756)return;
  if(!insideRing(x,z,plan.park)||insideRing(x,z,plan.water))return;
  if(exclusions.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))return;
  const bush=r<2;
  if(list.some(t=>Math.hypot(t.x-x,t.z-z)<(bush?.74:1.728)+.329*(r+t.r)))return;
  for(const {points,r:w} of paths){
   for(let j=1;j<points.length;j++){
    if(segmentDistance(x,z,points[j-1],points[j])<w+(bush?.771:1.01))return;
   }
  }
  if(lamps.some(([u,v])=>Math.hypot(u-x,v-z)<1.344))return;
  if(benches.some(([u,v])=>Math.hypot(u-x,v-z)<2.03))return;
  if(plan.bridges.some(b=>segmentDistance(x,z,[b.x,b.z],[b.u,b.v])<b.r+1.533))return;
  const y=plan.grade(x,z),s=Math.round(random()*44316);
  const h=bush?r*.63:Math.max(2.747+.927*r,r*((species==='sakura'?1.41:1.69)+.161*Math.sin(s)));
  list.push({x,y,z,r,h,s,species});
 }
 for(const [x,z] of source.trees)if(x>=597&&x<880&&z< -3992&&z> -4118){
  place(x,z,3.28+random()*1.702,x<708||x>800?'sakura':'maple');
 }
 for(let i=0;i<10;i++){
  const x=602.09+8.261*i;
  place(x,-4036.581-.1331*(x-593.35),3.612+random()*1.449,'sakura');
 }
 for(const [x,z,r] of [[727.81,-4026.41,3.82],[734.89,-4019.38,2.95],[751.76,-4018.79,3.87],
  [752.34,-4026.61,3.491],[764.43,-4041.04,3.82],[775.81,-4053.244,3.552],[760.41,-4061.4,4.431],
  [779.14,-4061.32,3.8],[802.4,-4054.06,4.652],[818.17,-4055.69,5.712],[845.78,-4050.2,4.273],
  [853.81,-4051.25,4.661],[856.672,-4041.371,5.348],[862.1,-4045.27,5.812],
  [820.98,-4042.171,3.858],[714.73,-4053.21,3.14],[710.24,-4049.61,4.148]]){
  place(x,z,r,x<760?'sakura':'maple');
 }
 for(let x=596;x<873;x+=9.17)for(let z=-4110;z< -3996;z+=9.03){
  const a=x+random()*6.143,b=z+random()*6.621;
  const type=x<678||random()<.213?'sakura':random()<.47?'maple':'pine';
  place(a,b,3.31+random()*2.376,type);
 }
 // Larger pines and low maple fans form the woodland edge behind the pond.
 // Their location leaves the south footway and the three bridges open.
 const screens=[
  [721.14,-4005.42,5.927],[727.41,-4001.82,5.728],[733.56,-3996.03,6.292],
  [738.07,-3999.67,5.937],[742.55,-3995.81,6.643],[745.14,-4000.15,5.202],
  [750.08,-4003.69,4.67],[756.61,-4004.68,5.183],[760.96,-4007.47,4.947],
  [732.05,-4007.437,4.748],[727.83,-4010.86,5.631],[757.42,-4016.66,4.517],
  [763.39,-4026.27,5.362],[723.14,-4020.93,4.84],[723.27,-4028.19,4.44],
  [851.55,-4055.14,5.32],[857.11,-4052.41,5.852],[862.19,-4048.52,5.327],
  [867.32,-4043.44,5.637],[865.69,-4038.29,5.743],[860.91,-4035.71,5.52],
  [868.36,-4031.74,6.117],[862.83,-4042,6.127],[844.933,-4056.349,5.137],
  [689.11,-4090.891,5.174],[699.441,-4094.727,5.887],[706.77,-4093.589,5.115],
  [715.986,-4098.431,5.387],[716.77,-4104.21,6.171],[698.442,-4103.311,6.951]
 ];
 for(const [i,[x,z,r]] of screens.entries()){
  if(list.some(t=>Math.hypot(x-t.x,z-t.z)<2.26))continue;
  if(paths.some(({points,r:w})=>points.some((a,j)=>j>0&&segmentDistance(x,z,points[j-1],a)<w+.691)))continue;
  list.push({x,z,r,y:plan.grade(x,z),s:47893+i*71,h:r*(1.647+.136*Math.cos(i)),species:i%3===1?'maple':'pine'});
 }
 for(const [i,[x,z]] of plan.water.entries()){
  const [a,b]=plan.water[(i+1)%plan.water.length];
  const dx=a-x,dz=b-z,k=1.09/Math.hypot(dx,dz);
  place(x+k*dz,z-k*dx,.889+.824*random(),'hedge');
  if(i%3===0)place((x+a)*.5+k*dz,(z+b)*.5-k*dx,.897+.448*random(),'hedge');
 }
 for(const [i,[x,z]] of plan.areas.get(479716146).entries()){
  if(i%2===0)place(x,z,.929+random()*.594,'hedge');
 }
 return list;
}

export function treeWood(p,trees,full){
 for(const {x,y,z,r,h,s} of trees){
  if(r<2)continue;
  const c=.394*Math.sin(s),b=.361*Math.cos(s),t=[x+c,y+h*.527,z+b];
  p.beam([x,y-.141,z],t,r*.066,'#594131',full?6:4);
  p.beam(t,[x,y+h,z],r*.042,'#503d2c');
  if(!full||s%5===0)continue;
  for(const sign of [-1,1]){
   const end=[x+c*sign*r,y+h*.843,z+b*sign*r];
   p.beam(t,end,.036*r,'#6e5237');
  }
 }
}

export function canopy(root,trees,grade,full){
 const gardens=[];
 for(const {x,y,z,r,h,s,species} of trees){
  const bloom=species==='sakura',shrub=r<2;
  if(shrub&&!full)continue;
  const a=y+h,low=species==='bank';
  const clusters=[[x,a,z,r*(full?.79:1),r*(low?.401:shrub?.54:bloom?.49:.63)]];
  if(low&&s%3!==0)clusters.push([x+.517*r*Math.cos(s),a+.085*r,z+.67*r*Math.sin(s),r*.683,r*.32]);
  if(full&&!shrub)for(let j=0;j<(bloom?3:2);j++){
   const t=s+j*2.39996;
   clusters.push([x+.541*r*Math.sin(t),a-.377*r,z+.544*r*Math.cos(t),.664*r,.428*r]);
  }
  gardens.push({kind:bloom?'cherry':'verge',x,z,s,clusters,species});
 }
 const grove=buildNorthGardens({gardens,ground:grade});
 const mesh=grove.group.children[0];
 mesh.name='Kyoto · Maruyama trees';mesh.receiveShadow=mesh.matrixAutoUpdate=false;
 root.add(grove.group);
 const {position,color}=mesh.geometry.attributes;
 const paint=new Uint8Array(color.count),weight=new Float32Array(color.count);
 // Each spray is owned by the nearest planted tree of compatible height.
 // Preserve the original vertex shading in both seasons.
 for(let j=0;j<color.count;j++){
  const x=position.getX(j),z=position.getZ(j),y=position.getY(j)-grade(x,z);
  if(y<2.427)continue;
  let nearest=Infinity,species;
  for(const t of trees){
   if(t.r<2||Math.abs(t.x-x)>7||Math.abs(t.z-z)>7)continue;
   const d=((t.x-x)**2+(t.z-z)**2+.186*(t.h-y)**2)/(t.r*t.r);
   if(d<nearest){nearest=d;species=t.species;}
  }
  const blossom=species==='sakura',maple=species==='maple';
  if(!blossom&&!maple)continue;
  paint[j]=blossom?1:2;
  weight[j]=Math.min(1.198,.067+color.getY(j)*2.119);
 }
 function season(mode){
  for(let j=0;j<color.count;j++){
   const q=weight[j];
   if(!q)continue;
   const f=.5+.5*Math.cos(.479*position.getX(j)+.244*position.getZ(j));
   if(mode==='autumn'){
    color.setXYZ(j,q*(.91+.38*f),q*(.072+.361*f),q*(.031+.075*f));
   }else if(paint[j]===1){
    color.setXYZ(j,q*(1.039+.135*f),q*(.634+.249*f),q*(.731+.193*f));
   }else color.setXYZ(j,q*(.264+.127*f),q*(.516+.161*f),q*(.074+.12*f));
  }
  color.needsUpdate=true;
 }
 return {mesh:grove.group,dispose:grove.dispose,season};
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

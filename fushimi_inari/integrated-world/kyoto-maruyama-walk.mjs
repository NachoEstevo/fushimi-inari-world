import * as THREE from 'three';
import {paving} from './kyoto-north-ground.mjs';
import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {cherry} from './kyoto-maruyama-access.mjs';

export const lamps=[
 [607.41,-4036.83],[632.04,-4040.51],[659.22,-4044.13],[678.76,-4046.74],
 [712.63,-4042.87],[723.96,-4060.36],[730.87,-4048.46],[754.72,-4053.17],
 [782.69,-4042.97],[811.38,-4034.94],[829.92,-4052.63],[853.22,-4037.49],
 [764.19,-4015.11],[754.07,-4087.9],[720.02,-4087.71],[691.42,-4073.44],
 [678.31,-4054.17],[654.25,-4080.13],[628.11,-4088.69],[722.39,-4111.36]
];
export const benches=[
 [610.23,-4037.51,.131],[636.42,-4041.076,.132],[666.23,-4045.33,.132],
 [689.15,-4040.35,3.012],[701.43,-4041.82,3.012],
 [714.331,-4058.73,-1.445],[711.49,-4068.147,-2.212],
 [683.01,-4073.14,.631],[731.36,-4031.79,1.612],[732.23,-4020.21,1.486],
 [756.22,-4030.981,-1.703],[766.392,-4053.19,.037],[797.81,-4047.19,.068],
 [763.93,-4078.14,-2.804],[775.39,-4065.63,.167],[835.27,-4040.94,2.409]
];

// OSM covers the through routes. The additional gravel arc follows
// the fence on the unsurveyed side of the cherry enclosure.
const orchardArc=[[682.138,-4042.704],[678.318,-4049.432],[675.27,-4057.21],
 [674.92,-4063.11],[676.647,-4070.186],[683.119,-4075.3],[689.218,-4077.759]];
const pondLoop=[[720.005,-4052.697],[723.937,-4044.11],[723.641,-4037.91],
 [725.868,-4034.01],[731.05,-4027.81],[730.076,-4019.24],[733.944,-4010.55],
 [739.474,-4005.71],[747.132,-4005.06],[754.06,-4009.764],[754.561,-4019.567],
 [757.791,-4029.63],[762.773,-4039.17],[766.45,-4049.89]];
export function parkWays(source){
 const routes=[];
 function trail(points,r,stone=false){routes.push({points,r,stone});}
 const mapped=new Map(source.paths.map(t=>[t.id,t.points]));
 for(const [id,w] of [[328731585,3.317],[328731586,2.337],[536115195,2.769],[544527133,2.741],
  [544527132,2.377],[544527131,2.62],[328731677,1.153],
  [430590824,2.299],[328731643,1.77],[328731648,1.377],[328731675,1.183],[430590821,1.193],
  [328731672,1.313],[430590818,1.337],[328731670,1.238],[112552671,1.441],
  [328731651,1.197],[328731653,1.171],[328731654,1.568],[328731656,1.254],[328731659,1.236],
  [544527145,1.171],[544527146,1.229],[544527147,1.193],[544527148,1.238],[544527150,1.231],
  [544527149,1.27],[112552673,1.095],[479716125,1.323]]){
  const points=mapped.get('way/'+id).map(([x,,z])=>[x,z]);
  if(id===112552671)points.shift();
  trail(points,w,id===430590824);
 }
 trail(orchardArc,1.367);trail(pondLoop,1.381);
 return routes;
}

export function parkFinish(trees,plan){
 return gardenFinish('Maruyama',588,-4148,305,mark=>{
  for(const {x,z,r} of trees){
   mark(x,z,1.26*r,1.21*r,.645);mark(x,z,.841,.884,.823);
   if(r>2.218)for(let i=0;i<5;i++){
    const a=i*2.39996+z;
    mark(x+r*Math.sin(a),z+r*Math.cos(a),r*.411,r*.378,.322);
   }
  }
  for(const [x,z] of lamps){mark(x,z,1.17,1.24,.868);mark(x,z,4.551,4.931,.05,.617);}
  for(const [x,z,a] of benches)mark(x,z,2.07,1.09,.759,0,a);
  for(const [x,z] of plan.water)mark(x,z,3.827,3.247,.417);
  mark(...cherry,9.71,9.3,.783,.875);
  mark(654.17,-4028,43.76,13.72,.814,.28,.143);
  for(const [x,z] of plan.areas.get(479716147))mark(x,z,2.42,2.18,.44);
  for(const b of plan.bridges)for(const p of [[b.x,b.z],[b.u,b.v]])mark(...p,b.r+1,b.r+1,.634,.131);
 });
}

const lawn=0x73864b,gravel=0xc1ae88,granite=0xbab6a9;
function plant(p,ring,holes,k,h){
 const vectors=a=>a.map(([x,z])=>new THREE.Vector2(x,z));
 const pts=[...ring,...holes.flat()];
 for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(vectors(ring),holes.map(vectors)))p.paint([pts[a],pts[b],pts[c]],h,k);
}
function path(p,{points,r,stone},index){
 // Meet at a shared bisector, with a cap at sharp bends.
 const ends=[];
 let nx=0,nz=0;
 for(let j=0;j<points.length;j++){
  const [x,z]=points[j],next=points[j+1];
  let a=nx,b=nz;
  if(next){
   const d=Math.hypot(next[0]-x,next[1]-z);
   nx=(z-next[1])/d;nz=(next[0]-x)/d;
  }
  if(!j){a=nx;b=nz;}
  const k=r/Math.max(.75,1+a*nx+b*nz);
  ends.push([[x+(a+nx)*k,z+(b+nz)*k],[x-(a+nx)*k,z-(b+nz)*k]]);
 }
 for(let i=1;i<ends.length;i++){
  const [a,b]=ends[i-1],[c,d]=ends[i];
  p.paint([a,b,d,c],.011+.00165*((7*index)%11),stone?granite:gravel);
 }
}

export function gardenFloor(root,material,plan,paths){
 const p=paving(plan.grade);
 const edge=[[594,-4028],[594,-4107],[677,-4111],[722,-4114],[771,-4099],
  [787,-4088],[837,-4087],[880,-4081],[880,-3990],[708,-3990],[708,-4029],[693,-4038]];
 plant(p,edge,[plan.water],lawn,-.012);
 for(const [i,road] of paths.entries())path(p,road,i);
 const picnic=plan.areas.get(479716147);
 plant(p,picnic,[],0x9eab5f,.038);
 const mesh=p.mesh(material,'Kyoto · Maruyama garden paths');
 mesh.receiveShadow=false;mesh.userData.publicWalkSupport=true;
 textureFloor(mesh.geometry);root.add(mesh);return mesh;
}

export function parkBridges(p,plan,full){
 for(const b of plan.bridges){
  const big=b.id===430590820,short=b.id===1560972829;
  const n=big?12:short?2:6;
  function at(j,s,h=0){
   const [x,y,z]=b.point(j/n,s);return [x,y+h,z];
  }
  const r=b.r,side='#958e7e',top='#c9c2ae',beam='#a39b8a';
  for(let j=0;j<n;j++){
   p.quad(at(j,-r),at(j+1,-r),at(j+1,r),at(j,r),j%2?top:'#beb9a8','deck');
   for(const sign of [-1,1]){
    const x=r*sign;
    p.quad(at(j,x,-.41),at(j+1,x,-.41),at(j+1,x),at(j,x),side,'stone');
    p.beam(at(j,x,.109),at(j+1,x,.109),.132,beam);
    if(!short)p.beam(at(j,x,.791),at(j+1,x,.791),.086,top);
    if(big&&full)p.beam(at(j,x,.413),at(j+1,x,.413),.061,beam);
   }
  }
  for(const s of [-1,1])for(let j=0;j<=n;j+=big?2:3){
   const [x,y,z]=at(j,s*r);
   const end=j===0||j===n;
   if(short)continue;
   const w=end?.312:.162,h=end?.956:.838,a=Math.atan2(-b.dz,b.dx);
   p.box(x,y+.47*h,z,w,h,w,side,a);
   if(end)p.box(x,y+h,z,w+.097,.154,w+.097,top,a);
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

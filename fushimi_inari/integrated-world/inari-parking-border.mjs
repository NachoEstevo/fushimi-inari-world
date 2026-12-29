import * as THREE from 'three';
import {forestLeafMaterial,woodlandCrownGeometry} from './forest-leaves.mjs';
import {plantingMesh} from './omotesando-planting.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';
import {entranceAt} from './inari-parking-entry.mjs';

const steel='#363e3c',pale='#e2decd';

function downlight(p,x,y,z,pools){
 pools.push({x,z,nx:0,nz:1,w:.435,power:.64});
 p.beam([x,y-.053,z],[x,y+.671,z],.041,steel,5);
 p.box(x,y+.657,z,.139,.071,.139,steel);
 for(const s of [-1,1]){
  p.panel(x+s*.064,y+.698,z,.133,.062,'lamp','#f9e4bc',s*Math.PI/2);
  p.panel(x,y+.698,z+s*.064,.133,.062,'lamp','#f9e4bc',s===1?0:Math.PI);
 }
 p.box(x,y+.751,z,.157,.063,.157,steel);
}

// Sloped footings and black rail panels, with a gap to allow turns into
// the middle car park. The short retaining wall follows way/1158581157.
function rail(p,ground,a,b,h,dir,lights,solids){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.round(len/1.37);
 const nx=-dz/len,nz=dx/len,rot=Math.atan2(-dz,dx);
 const at=(i,t,k)=>{
  const x=a[0]+dx*i/n+t*nx,z=a[1]+dz*i/n+t*nz;
  return [x,ground(x,z)+k,z];
 };
 for(let i=0;i<=n;i++){
  const [x,y,z]=at(i,0,h);
  p.box(x,y+.509,z,.049,1.101,.055,steel,rot);
  if(i%5===1&&lights){
   const [u,v,w]=at(i,.393*dir,0);
   downlight(p,u,v,w,lights);
  }
  if(!i)continue;
  const left=(u,v)=>at(i-1,u,v),right=(u,v)=>at(i,u,v);
  for(const s of [-.125,.125]){
   p.quad(left(s,-.167),right(s,-.167),right(s,h),left(s,h),pale,'paper',.37,.88);
  }
  p.quad(left(-.125,h),left(.125,h),right(.125,h),right(-.125,h),pale);
  p.quad(left(0,h+.031),right(0,h+.031),right(0,h+1.062),left(0,h+1.062),'#fff','rail');
  p.beam(left(0,h+1.046),right(0,h+1.046),.034,steel);
 }
 for(const i of [0,n])p.quad(at(i,-.125,-.167),at(i,.125,-.167),at(i,.125,h),at(i,-.125,h),pale);
 const y=ground(...a),v=ground(...b);
 solids.push({type:'box',args:[a[0]+dx*.5,a[1]+dz*.5,len*.5,.128,rot,Math.min(y,v)-.18,
  Math.max(y,v)+h+1.054,'jr_parking_rail']});
}

function serviceLine(p,ground){
 const roots=[[-144.814,37.69],[-123.246,37.32],[-100.584,35.731],[-82.761,34.67]];
 const posts=roots.map(([x,z],i)=>[x,ground(x,z)+9.037-i*.05,z]);
 for(const [x,y,z] of posts){
  p.beam([x,y-9.394,z],[x,y,z],.143,'#797670',7,true);
  p.box(x,y-.752,z,.092,.076,1.469,steel);
  for(const v of [-.611,0,.611]){
   p.beam([x,y-.752,z+v],[x,y-.572,z+v],.054,steel,5,true);
  }
  for(const h of [-7.854,-6.937,-3.118,-2.442,-.619])p.beam([x,y+h,z],[x,y+h+.049,z],.159,steel,7);
 }
 for(let i=1;i<posts.length;i++){
  const [x,y,z]=posts[i-1],[u,v,w]=posts[i];
  for(const t of [-.611,0,.611]){
   const f=k=>[x+(u-x)*k,y+(v-y)*k-.583-k*(1-k)*(1.648+t),z+t+(w-z)*k];
   for(let k=0;k<6;k++)p.beam(f(k/6),f((k+1)/6),.018,steel);
  }
 }
}

function cornerPine(g,crowns,x,y,z,h){
 const point=(u,v,w)=>[x+u,y+v*h,z+w];
 g.stem(point(0,-.04,0),point(.063,.976,.05),.071,.027,'#615243',6);
 for(let i=0;i<8;i++){
  const angle=i*2.4,l=.53-.036*i,t=.43+i*.069;
  const end=point(.05+l*Math.sin(angle),t+.071,.04+l*Math.cos(angle));
  g.stem(point(.05,t-.1,.033),end,.028,.015,'#574428');
  crowns.push([end[0],end[1]+.09,end[2],.371,.62+.212*(i%3),.384,angle]);
 }
}

// Several smaller lobes around each scaffold leave gaps to the sky.
function broadleaf(g,crowns,x,y,z,h,r,seed){
 const branch='#655241';
 g.stem([x,y-.188,z],[x+.12,y+h*.78,z-.081],h*.039,.076,branch,7);
 for(let i=0;i<8;i++){
  const t=seed+i*2.4,q=(.926-i*.104)*r;
  const u=x+q*Math.sin(t),v=z+q*Math.cos(t);
  const base=y+h*(.409+i*.054+.076*Math.sin(t*6));
  g.stem([x+.075,base-h*.167,z-.034],[u,base+.521,v],.082,.039,branch);
  crowns.push([u,base+h*.093,v,r*.883,h*(.36+.048*(i%3)),r*.729,t]);
 }
}

export function lotGarden(group,p,surfaces,ground,solids,pools){
 const g=plantingMesh('Inari · clipped corner garden and planted boundary'),crowns=[];
 const base=(x,z)=>ground(x,z)??surfaces.terrainHeight(x,z)-terrainSkinDepth;
 rail(p,base,[-141.29,28.473],[-90.328,25.59],.225,1,pools,solids);
 rail(p,base,[-125.01,35.95],[-101.92,34.58],1.07,-1,pools,solids);
 rail(p,base,[-97.564,35.4],[-63.684,34.175],.64,-1,pools,solids);
 rail(p,base,[-97.564,35.4],[-97.756,49.782],.64,1,false,solids);
 serviceLine(p,base);
 const low=(x,z,index,h=.555,r=.604,w=.453)=>g.shrub(x,base(x,z)-.034,z,r,h,w,
  ['#788736','#617630','#607536','#6a7d35'][index%4],8);
 for(let j=0;j<14;j++)low(-153.14+j*.613,28.212-j*.021,j,.593+.028*Math.sin(j*8),.474,.414);
 for(const [x,z,h]of [[-151.83,26.76,3.971],[-147.746,27.119,4.527],[-146.81,27.04,4.855]]){
  cornerPine(g,crowns,x,base(x,z),z,h);
 }
 for(let j=0;j<5;j++)low(-152.927+j*.696,35.939,j,.742);
 for(let j=0;j<8;j++)low(-153.03+j*.676,37.524,j,1.003,.66,1.311);
 for(let j=0;j<20;j++){
  const x=-148.031+j*.945;
  low(x,38.43,j,1.614,.83,.663);
  low(x,37.677,j+2,.728+.05*Math.cos(j),.811,.463);
 }
 for(let j=0;j<11;j++)low(-153.027,39.077+j*.734,j,1.177,.445,.687);
 for(let j=0;j<39;j++){
  low(-141.086+1.276*j,28.866-.072*j,j,.49,.909,.364);
  low(-124.427+1.417*j,35.415-.047*j,j,.5,.915,.384);
 }
 // Keep branches away from the pedestrian gate at the bicycle apron.
 const trees=[[-147,36.153,5.46,1.45],[-137.336,36.735,6.65,2.6],[-129.11,37.29,5.4,1.7],
  [-123.38,16.882,6.8,2.81],[-104.311,16.971,8.531,3.126],[-99.969,35.743,6.813,2.361],
  [-89.37,15.443,7.872,2.735],[-83.04,20.346,8.367,3.882],[-69.7,14.673,7.013,3.677],
  [-58.06,13.5,7.52,3.711],[-24.44,11.05,8.141,3.83],[-16.79,32.72,8.837,3.65],
  [-16.573,24.311,10.185,4.425],[-12.917,40.42,7.552,3.74],[-13.543,45.93,9.329,3.887],[-82.992,54.45,5.4,1.69]];
 for(const [i,[x,z,h,r]]of trees.entries())broadleaf(g,crowns,x,base(x,z),z,h,r,i);
 for(const [x,z]of [[-146.244,28.449],[-146.81,35.77],[-135.36,35.681],[-128.3,35.47]]){
  downlight(p,x,base(x,z),z,pools);
 }
 const leaves=g.finish();leaves.castShadow=true;group.add(leaves);
 const canopy=new THREE.InstancedMesh(woodlandCrownGeometry(),forestLeafMaterial(),crowns.length);
 canopy.name='Inari · street trees over the visitor lanes';
 const matrix=new THREE.Matrix4(),scale=new THREE.Vector3(),color=new THREE.Color();
 for(const [i,[x,y,z,w,h,d,angle]]of crowns.entries()){
  matrix.makeRotationY(angle).scale(scale.set(w,h,d)).setPosition(x,y,z);
  canopy.setMatrixAt(i,matrix);
  const k=.128*Math.sin(angle*3.914+i*.242);
  canopy.setColorAt(i,color.setRGB(1.21+k,1.372+k,1.044+k));
 }
 canopy.castShadow=true;canopy.receiveShadow=true;group.add(canopy);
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

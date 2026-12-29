import * as THREE from 'three';
import {forestLeafMaterial,woodlandCrownGeometry} from './forest-leaves.mjs';
import {woodlandExclusion,segmentDistance} from './forest-floor.mjs';
import {pathWidth} from '../geography/geo-core.mjs';

// The Kyoto city plan shows a plaster boundary around the approach and the
// north garden, clipped shrubs in the courts, and taller trees to the east.
// https://jmapps.ne.jp/kyotocity_bunka/det.html?data_id=523
function boundary(face,ground,a,b,height){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length;
 const n=Math.ceil(length/2.15);
 for(let j=0;j<n;j++){
  const l=length*j/n,r=length*(j+1)/n;
  const pt=(u,y,out)=>[a[0]+ux*u-uz*out,y,a[1]+uz*u+ux*out];
  const samples=[l,r].map(u=>ground(a[0]+ux*u,a[1]+uz*u));
  if(!samples.every(Number.isFinite))continue;
  const base=Math.min(...samples)-.21,h=(samples[0]+samples[1])*.5+height;
  for(const sign of [-1,1]){
   const panel=(u,v,lo,hi,d,color)=>face([pt(u,lo,d*sign),pt(v,lo,d*sign),pt(v,hi,d*sign),pt(u,hi,d*sign)],color);
   panel(l,r,base,h,.12,0xeaac71);
   panel(l,r,base,h-height+.31,.14,0x79766b);
   panel(l,l+.079,base,h,.15,0x493b32);
   panel(l,r,h-.157,h,.14,0x573e36);
   const roof=(u,out)=>pt(u,h+.165-out*.53,out*sign);
   face([roof(l,.32),roof(r,.32),roof(r,0),roof(l,0)],0x6b7177);
   face([roof(l,.32),roof(r,.32),pt(r,h-.09,.32*sign),pt(l,h-.09,.32*sign)],0x665b50);
   face([pt(l,h+.215,0),pt(r,h+.215,0),pt(r,h+.157,.085*sign),pt(l,h+.157,.085*sign)],0xb4b0a2);
   for(let u=l+.15;u<r-.06;u+=.27){
    face([pt(u,h,.327*sign),pt(u+.038,h+.039,.327*sign),pt(u+.038,h+.202,0),pt(u,h+.166,0)],0xa6a69d);
    face([pt(u+.038,h+.039,.327*sign),pt(u+.074,h,.327*sign),pt(u+.074,h+.166,0),pt(u+.038,h+.202,0)],0x585c58);
   }
  }
  for(const u of [l,r]){
   face([pt(u,base,-.12),pt(u,base,.12),pt(u,h,.12),pt(u,h,-.12)],0x594839);
  }
 }
}

export function ochayaGarden(group,features,face,ground){
 const plants=[],crowns=[],pose=new THREE.Object3D(),geo=woodlandCrownGeometry();
 const buildings=features.buildings.filter(b=>b.points.some(([x,,z])=>x>12&&x<100&&z>16&&z<96));
 const blocked=woodlandExclusion(buildings,.75);
 const paths=(features.paths??[]).flatMap(p=>p.points.slice(1).map((b,i)=>({a:p.points[i],b,tags:p.tags})))
  .filter(({a,b})=>Math.max(a[0],b[0])>17&&Math.min(a[0],b[0])<94&&Math.max(a[2],b[2])>29&&Math.min(a[2],b[2])<87)
  .map(({a,b,tags})=>({a:[a[0],a[2]],b:[b[0],b[2]],r:pathWidth(tags??{})*.5}));
 const nearLane=(x,z,r)=>paths.some(p=>segmentDistance(x,z,p.a,p.b)<p.r+r);
 for(const [a,b]of [
  [[26.79,55.97],[28.69,39.35]],[[28.69,39.35],[29.58,39.44]],
  [[33.11,39.57],[36.83,39.99]],[[36.83,39.99],[36.64,41.95]],
  [[36.86,39.99],[51.71,41.7]],[[51.71,41.7],[51.41,47.74]]
 ]){
  if(![a,b].some(([x,z])=>nearLane(x,z,.49)))boundary(face,ground,a,b,1.68);
 }
 geo.computeBoundingBox();
 function crown(x,y,z,w,h,a){
  pose.position.set(x,y,z);pose.rotation.y=a;pose.scale.set(w,h,w*.84);pose.updateMatrix();
  crowns.push(pose.matrix.clone());
 }
 function branch(a,b,r,t){
  const ring=(point,k,r)=>[point[0]+Math.cos(k*Math.PI/2)*r,point[1],point[2]+Math.sin(k*Math.PI/2)*r];
  for(let i=0;i<4;i++)face([ring(a,i,r),ring(a,i+1,r),ring(b,i+1,t),ring(b,i,t)],0x614e3c);
 }
 function plant(x,z,h,single=false){
  const tree=h>2,seed=x-2.25*z,r=tree?.26:.72;
  if(blocked(x,z)||nearLane(x,z,r+.27))return;
  const support=[[0,0],[-r,0],[r,0],[0,-r],[0,r]].map(([u,v])=>ground(x+u,z+v));
  if(!support.every(Number.isFinite))return;
  const y=support[0],bottom=Math.min(...support)-.13;
  if(tree){
   const fork=[x+.33*Math.cos(seed),y+.42*h,z+.24*Math.sin(seed)];
   branch([x,bottom,z],fork,h*.025,h*.016);
   if(single)for(const sign of [-1,1]){
    const a=seed+sign*1.671,reach=.242*h;
    branch(fork,[x+reach*Math.cos(a),y+h*(.564+sign*.033),z+reach*Math.sin(a)],h*.013,.034);
   }
   for(let i=0;i<(single?1:3);i++){
    const a=seed+2.399*i,w=(single?.55:.29)*h+.24*Math.sin(a);
    const radius=(single?.15:.62)*w;
    const limb=[fork[0]+radius*Math.cos(a),y+h*(single?.79:.61+.165*i),fork[2]+radius*Math.sin(a)];
    branch(fork,limb,h*.015,.03);crown(...limb,w,w*(single?1.1:.72+.16*i),a);
   }
  }else crown(x,bottom-geo.boundingBox.min.y*h,z,h*.97,h,seed);
  plants.push({x,y,z,h,bottom});
 }
 for(const p of [
  [30.66,48.92,4.51],[33.42,44.37,6.23],[33.43,51.53,3.62],
  [40.66,42.64,5.93],[47.24,43.83,4.18],[53.4,45.91,6.78],
  [55.2,54.01,5.4],[63.73,47.03,8.86],[65.08,55.63,6.76],
  [71.67,42.69,5.88],[75.08,53.92,8.01],[80.61,45.83,7.15],
  [68.06,49.52,6.68],[76.21,60.67,8.31],[49.17,61.26,5.78],[60.21,68.22,7.83],[76.85,64.04,7.43]
 ])plant(...p);
 for(const [x,z]of [[30.32,45.81],[33.21,49.65],[34.56,52.57],[35.46,43.65],[42.37,43.74],
  [48.18,43.4],[53.89,49.27],[63.32,43.23],[69.33,45.62],[75.23,43.35]]){
  for(let i=0;i<4;i++)plant(x+Math.sin(i*2.4)*1.21,z+Math.cos(i*2.4)*.82,1.32+.52*Math.cos(x+.91*i));
 }
 // Single crowns on the service lane and behind the two Azumamaro shrines.
 // Extents inferred from the GSI orthophoto and Inishie Japan at 00:33.
 if(features.buildings.some(b=>b.id==='way/305214840')){
  for(const [x,z,h]of [[27.11,36.82,8.74],[20.12,43.52,8.28],[18.65,50.86,6.42],[15.39,79.64,6.18]])plant(x,z,h,true);
 }
 if(!crowns.length){geo.dispose();return {triangles:0,trees:0,shrubs:0,plants};}
 const leaves=new THREE.InstancedMesh(geo,forestLeafMaterial(),crowns.length);
 leaves.name='Ochaya garden evergreen screens';leaves.userData.nearForest=true;
 crowns.forEach((matrix,i)=>{
  leaves.setMatrixAt(i,matrix);
  const tone=Math.sin(i*.77),light=.94+.22*Math.sin(i*2.67);
  leaves.setColorAt(i,new THREE.Color(light*(1+tone*.26),light,light*(1-tone*.29)));
 });
 leaves.computeBoundingSphere();leaves.computeBoundingBox();
 leaves.castShadow=leaves.receiveShadow=true;group.add(leaves);
 const trees=plants.filter(p=>p.h>2).length;
 return {trees,shrubs:plants.length-trees,plants,triangles:crowns.length*geo.attributes.position.count/3};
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

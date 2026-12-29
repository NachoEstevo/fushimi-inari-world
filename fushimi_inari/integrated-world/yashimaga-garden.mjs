import * as THREE from 'three';
import {pathWidth} from '../geography/geo-core.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {insideRing,segmentDistance,woodlandExclusion} from './forest-floor.mjs';
import {woodlandCrownGeometry,forestLeafMaterial} from './forest-leaves.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';

// Small maples beside the tea gallery, with taller woodland enclosing the
// farther stone banks. The terrace and walking bridge keep open sightlines.
// https://maniwa.sakura.ne.jp/work/works-pic/wj2017-fishimiteichouan/wj2017-fishimiteichouan.html
// https://ameblo.jp/shouta09/entry-12601469860.html
export function plantYashimagaGarden(root,ring,features,surfaces,ground,materials){
 const segments=surfaces.segments?.length?surfaces.segments:
  (features.paths??[]).flatMap(p=>p.points.slice(1).map((b,i)=>({a:p.points[i],b,width:pathWidth(p.tags??{})})));
 const lanes=segments.filter(({a,b})=>Math.max(a[0],b[0])>98&&Math.min(a[0],b[0])<195
  &&Math.max(a[2],b[2])> -153&&Math.min(a[2],b[2])< -64)
  .map(({a,b,width})=>({a:[a[0],a[2]],b:[b[0],b[2]],radius:(width??2)/2+.31}));
 const buildings=(features.buildings??[]).filter(b=>b.points.some(([x,,z])=>x>90&&x<190&&z< -52&&z> -160));
 const blocked=woodlandExclusion(buildings,.83),nearRoof=woodlandExclusion(buildings,3.1);
 const group=new THREE.Group();group.name='Yashimaga woodland and planted tea garden';
 const p=staticParts(group),roots=[],crowns=[],pose=new THREE.Object3D();
 const maps=materials.architecturalSurfaceLibrary?.getMaps('timber');
 const bark=new THREE.MeshStandardMaterial({color:maps?'#958778':'#615449',...maps,roughness:.97,bumpScale:.003});
 const geometry=woodlandCrownGeometry();geometry.computeBoundingBox();
 function crown(x,y,z,w,h,yaw,shade){
  pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.set(w,h,w*.88);pose.updateMatrix();
  crowns.push({matrix:pose.matrix.clone(),shade});
 }
 function plant(x,z,seed,tree){
  const nearTea=z> -92,young=nearTea||x>142;
  const r=tree?(x<109?.25:.46):.81;
  if(blocked(x,z)||tree&&nearRoof(x,z)||insideRing(x,z,ring))return;
  if(lanes.some(l=>segmentDistance(x,z,l.a,l.b)<r+l.radius))return;
  if(ring.some((a,j)=>segmentDistance(x,z,a,ring[(j+1)%ring.length])<r))return;
  const support=[[0,0],[-r,0],[r,0],[0,-r],[0,r]].map(([u,v])=>ground(x+u,z+v));
  if(!support.every(Number.isFinite)||Math.max(...support)-Math.min(...support)>.74)return;
  const y=support[0],low=Math.min(...support)-.10;
  const sine=Math.sin(13.6*seed),tone=Math.cos(6.87*seed);
  if(tree){
   if(roots.some(r=>r.tree&&Math.hypot(x-r.x,z-r.z)<3.8))return;
   const h=young?3.61+.89*sine:8.24+1.94*sine;
   const w=young?1.77+.24*tone:2.77+.46*tone;
   const fork=[x+.47*sine,y+h*.36,z+.39*tone];
   p.beam([x,low,z],fork,h*.022,bark,h*.014,6);
   for(let i=0;i<3;i++){
    const a=seed+2.399*i,dx=w*Math.sin(a)*.56,dz=w*Math.cos(a)*.56;
    const q=[fork[0]+dx,y+h*((young?.77:.54)+i*.16),fork[2]+dz];
    p.beam(fork,q,h*.015,bark,.018,4);
    crown(...q,w,w*((young?.78:1)+.17*Math.cos(seed+i)),a,tone*.59+.27*i);
   }
  }else{
   const h=.85+.45*sine;
   crown(x,low-geometry.boundingBox.min.y*h,z,.74+.086*tone,h,seed,tone);
  }
  roots.push({x,y,z,tree,low,r});
 }
 // The dry verge between the west lane and the stone wall is narrow.
 // Use smaller trunks, still checking the full pedestrian and water buffers.
 for(const [x,z]of [[108.27,-128.4],[108.29,-122.3],[108.28,-116.7],[107.73,-109.2],
  [114.34,-125.04],[119.47,-126.3],[123.84,-125.43],[129.38,-127.68],[135.66,-95.78],
  [120.73,-81.36],[124.63,-76.94],[131.61,-74.56],[140.14,-69.63]])plant(x,z,x-z,true);
 const sign=Math.sign(polygonArea(ring));
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  for(let d=.34;d<length;d+=1.84+.52*Math.cos(7*d)){
   const seed=i*1.77+d;
   for(const tree of [true,false]){
    if(tree&&Math.sin(seed*3.14)<.11)continue;
    const offset=sign*(tree?2.84+1.73*Math.cos(seed):1.32+.38*Math.sin(seed));
    plant(a[0]+(dx*d+dz*offset)/length,a[1]+(dz*d-dx*offset)/length,seed,tree);
   }
  }
 }
 const stats=p.flush();
 if(!crowns.length){geometry.dispose();bark.dispose();return {trees:0,shrubs:0,triangles:0};}
 const leaves=new THREE.InstancedMesh(geometry,forestLeafMaterial(),crowns.length);
 leaves.name='Yashimaga layered evergreen foliage';leaves.userData.nearForest=true;
 crowns.forEach(({matrix,shade},i)=>{
  leaves.setMatrixAt(i,matrix);
  const light=.92+.22*Math.sin(2*i);
  leaves.setColorAt(i,new THREE.Color(light*(1+.21*shade),light,light*(1-.33*shade)));
 });
 leaves.computeBoundingSphere();leaves.computeBoundingBox();leaves.castShadow=leaves.receiveShadow=true;
 group.add(leaves);root.add(group);
 const trees=roots.filter(r=>r.tree).length;
 return {trees,shrubs:roots.length-trees,triangles:stats.triangles+crowns.length*geometry.attributes.position.count/3,
  batches:stats.batches+1,roots};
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

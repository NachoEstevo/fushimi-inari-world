import * as THREE from 'three';
import {fitMitsurugiTemizuya} from './mitsurugi-temizuya.mjs';

export const MITSURUGI_CANOPY_ID='way/1270763274';
const NAME='Mapped Mitsurugi open roof';

// OSM establishes an open roof. The plaque and basin follow photographs
// of the canopy by Mitsurugiya. Keep the registered rain mask and eave.
export function buildMappedRoofCanopies(root,features,surfaces,materials={},colliders=[]){
  const previous=root.getObjectByName(NAME);if(previous)return previous.userData;
  const feature=features.buildings?.find(b=>b.id===MITSURUGI_CANOPY_ID);
  if(feature?.tags?.building!=='roof'||feature.points?.length!==5)return {builtIds:[],reason:'mapped-roof-required'};
  const ring=feature.points.slice(0,-1);
  if(!ring.every(p=>p.length===3&&p.every(Number.isFinite)))return {builtIds:[],reason:'finite-roof-footprint-required'};
  const cx=ring.reduce((s,p)=>s+p[0],0)/4,cz=ring.reduce((s,p)=>s+p[2],0)/4;
  const posts=ring.map(p=>[cx+(p[0]-cx)*.78,cz+(p[2]-cz)*.78]);
  const levels=posts.map(p=>surfaces.height(...p));
  if(!levels.every(Number.isFinite))return {builtIds:[],reason:'finite-post-support-required'};
  const roofY=Math.max(...levels)+2.2,group=new THREE.Group();group.name=NAME;
  const roofMaterial=materials.roofMat??new THREE.MeshStandardMaterial({color:'#66645c',roughness:.95});
  const timber=materials.woodMat?.clone()??new THREE.MeshStandardMaterial({roughness:.95});
  timber.color.set(timber.map?'#e2c090':'#986b49');
  const contour=ring.map(p=>new THREE.Vector2(p[0],p[2])),vertices=[];
  for(const triangle of THREE.ShapeUtils.triangulateShape(contour,[])){
    for(const j of [...triangle].reverse())vertices.push(ring[j][0],roofY+.10,ring[j][2]);
    for(const j of triangle)vertices.push(ring[j][0],roofY,ring[j][2]);
  }
  let area=0;for(let i=0;i<4;i++){const a=ring[i],b=ring[(i+1)%4];area+=a[0]*b[2]-b[0]*a[2];}
  for(let i=0;i<4;i++){
    let a=ring[i],b=ring[(i+1)%4];if(area<0)[a,b]=[b,a];
    for(const p of [[a[0],roofY,a[2]],[b[0],roofY+.10,b[2]],[b[0],roofY,b[2]],[a[0],roofY,a[2]],[a[0],roofY+.10,a[2]],[b[0],roofY+.10,b[2]]])vertices.push(...p);
  }
  const uv=[];for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i]-cx,vertices[i+2]-cz);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
  const cover=new THREE.Mesh(geometry,roofMaterial);cover.name='Mapped open canopy roof';cover.castShadow=cover.receiveShadow=true;group.add(cover);
  posts.forEach(([x,z],i)=>{
    const height=roofY-levels[i],post=new THREE.Mesh(new THREE.CylinderGeometry(.068,.078,height,4),timber);
    post.rotation.y=Math.atan2(ring[0][2]-ring[1][2],ring[1][0]-ring[0][0])+Math.PI/4;
    post.position.set(x,levels[i]+height/2,z);post.castShadow=post.receiveShadow=true;group.add(post);
    colliders.push({type:'cylinder',args:[x,z,.078,levels[i],roofY,'mitsurugi_canopy_post']});
  });
  const fittings=fitMitsurugiTemizuya(group,root,ring,cx,cz,Math.max(...levels),surfaces);
  group.userData={built:true,builtIds:[feature.id],sourceFeature:feature.id,roofY,posts,fittings,
    source:'geography/features.json building=roof, Living Kyoto 400_35, DSCN0550',
    limits:'Gable pitch, basin proportions and four inset supports inferred. Same 2.2 m eave datum and rain footprint.'};
  root.add(group);return group.userData;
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

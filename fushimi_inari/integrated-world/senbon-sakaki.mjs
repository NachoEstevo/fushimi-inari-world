import * as THREE from 'three';
import {leafClusterMaterial} from './leaf-cluster.mjs';

const near=(a,b)=>Math.abs(a-b)<1e-6;
const at=(object,x,y,z)=>near(object.position.x,x)&&near(object.position.y,y)&&near(object.position.z,z);

// 01_precinct_map_sign.jpg shows a narrow branched leafy shrub behind the
// bifurcation stone. Its inherited metre envelope remains an estimate, not a
// surveyed botanical reconstruction or a verified species identification.
export function refineSenbonSakaki(object){
 if(!object?.isGroup||object.userData.zone!=='senbon')return null;
 if(object.userData.senbonSakaki)return object.userData.senbonSakaki;
 const pillars=object.children.filter(child=>{
  const p=child.geometry?.parameters;
  return child.isMesh&&child.geometry.type==='BoxGeometry'&&near(p.width,.28)&&near(p.height,1.38)&&near(p.depth,.28)&&at(child,-.15,.69,-2.15);
 });
 const cones=object.children.filter(child=>{
  const p=child.geometry?.parameters;
  return child.isMesh&&child.geometry.type==='ConeGeometry'&&near(p.radius,.45)&&near(p.height,2.15)&&p.radialSegments===8&&at(child,-.15,1.15,-2.75)&&
   child.material?.color?.getHex()===0x244a26&&!child.material.map&&near(child.scale.x,1)&&near(child.scale.y,1)&&near(child.scale.z,1);
 });
 if(pillars.length!==1||cones.length!==1)return null;
 const source=cones[0],envelope=new THREE.Box3().setFromBufferAttribute(source.geometry.attributes.position);
 const geometry=waystoneShrub();
 geometry.computeBoundingBox();
 const center=geometry.boundingBox.getCenter(new THREE.Vector3()),size=geometry.boundingBox.getSize(new THREE.Vector3());
 const targetCenter=envelope.getCenter(new THREE.Vector3()),targetSize=envelope.getSize(new THREE.Vector3());
 geometry.translate(-center.x,-center.y,-center.z);geometry.scale(targetSize.x/size.x,targetSize.y/size.y,targetSize.z/size.z);geometry.translate(targetCenter.x,targetCenter.y,targetCenter.z);
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 // The old mesh and its transform stay put. Its old resources are borrowed;
 // another object may still share them, as with other legacy adapter inputs.
 source.geometry=geometry;source.material=leafClusterMaterial();source.name='Senbon fork leafy shrub';
 const report={refined:true,appearance:'Narrow branched broadleaf shrub visible behind the fork stone',
  source:'references/real_photos_precinct_map/01_precinct_map_sign.jpg',triangles:geometry.attributes.position.count/3,drawMeshes:1,extraLights:0,updateRequired:false,
  limits:'Leaf arrangement and original inferred envelope retained artistically; species and precise dimensions not verified'};
 object.userData.senbonSakaki=report;return report;
}

// The narrow plant has visible, forking lower stems and several layers
// of outward-facing leaves above the marker. Keep the shared cutout
// material and the original 256-triangle budget.
function waystoneShrub(){
 const pos=[],uv=[],colors=[];
 let seed=561;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const vertex=(p,tint,u=.5,v=.5)=>{pos.push(p.x,p.y,p.z);colors.push(...tint);uv.push(u,v);};
 function stem(a,b,width,axis){
  const side=new THREE.Vector3(Math.cos(axis),0,Math.sin(axis));
  const edge=(v,w)=>v.clone().addScaledVector(side,w);
  const l=edge(a,-width),r=edge(a,width),m=edge(b,-width*.54),n=edge(b,width*.54);
  const dark=[.17,.102,.057],lit=[.28,.195,.102];
  for(const p of [l,m,n,l,n,r])vertex(p,p===l||p===m?dark:lit);
 }
 const foot=new THREE.Vector3(0,0,0),top=new THREE.Vector3(-.018,1.93,-.042);
 stem(foot,top,.017,0);stem(foot,top,.015,Math.PI/2);
 for(let b=0;b<14;b++){
  const angle=b*2.4+.23;
  const start=foot.clone().lerp(top,.13+b*.051);
  const radius=.18+.14*Math.sin(b*.24);
  const end=start.clone().add(new THREE.Vector3(Math.cos(angle)*radius,.27+random()*.15,Math.sin(angle)*radius));
  stem(start,end,.009,angle+.94);
  for(let j=0;j<8;j++){
   const root=start.clone().lerp(end,.34+.088*j),spin=angle+(j%2?1:-1)*(.4+random());
   const length=.21+.141*random();
   const along=new THREE.Vector3(Math.cos(spin),1.06-random()*1.62,Math.sin(spin)*.64).multiplyScalar(length);
   const across=new THREE.Vector3(-along.y,.8*along.x,(random()-.5)*length).normalize().multiplyScalar(length*.53);
   const tip=root.clone().add(along),mid=root.clone().lerp(tip,.52);
   const a=mid.clone().add(across),c=mid.clone().sub(across);
   const gain=.81+.79*root.y+random()*.49;
   const dark=[.11*gain,.24*gain,.053*gain],lit=[.21*gain,.41*gain,.092*gain];
   vertex(root,dark,.1,.1);vertex(a,dark,.9,.1);vertex(tip,lit,.9,.9);
   vertex(root,dark,.1,.1);vertex(tip,lit,.9,.9);vertex(c,lit,.1,.9);
  }
 }
 const g=new THREE.BufferGeometry();
 for(const [key,list,size]of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(list,size));
 g.computeVertexNormals();
 return g;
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

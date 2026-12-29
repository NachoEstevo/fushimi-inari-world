import * as THREE from 'three';
import {myobuDimensions as D} from './myobu-layout.mjs';
import {myobuTimber,myobuLacquer} from './myobu-timber.mjs';
import {buildToriiInscriptions} from './torii-inscriptions.mjs?v=mountain-walk-3';
import {integratedTerrainTriangles} from './terrain-triangles.mjs?v=90-shared';

// Sampling the nonlinear terrain-height function alone does not reproduce a
// rendered face. The viewer and gate consume one shared triangle generator.
export function continuationTerrainFootLevels(terrain,anchors,pathDistance,surfaces,feet,radius,terrainPositions){
  const vertices=terrainPositions??integratedTerrainTriangles(terrain,anchors,pathDistance,surfaces.terrainHeight);
  const local=[],pad=radius+.02,minX=Math.min(...feet.map(p=>p.x))-pad,maxX=Math.max(...feet.map(p=>p.x))+pad,
    minZ=Math.min(...feet.map(p=>p.z))-pad,maxZ=Math.max(...feet.map(p=>p.z))+pad;
  for(let i=0;i<vertices.length;i+=9){
    const ax=vertices[i],bx=vertices[i+3],cx=vertices[i+6],az=vertices[i+2],bz=vertices[i+5],cz=vertices[i+8];
    if((ax<minX&&bx<minX&&cx<minX)||(ax>maxX&&bx>maxX&&cx>maxX)||(az<minZ&&bz<minZ&&cz<minZ)||(az>maxZ&&bz>maxZ&&cz>maxZ))continue;
    if(feet.some(p=>Math.max(ax,bx,cx)>=p.x-pad&&Math.min(ax,bx,cx)<=p.x+pad&&Math.max(az,bz,cz)>=p.z-pad&&Math.min(az,bz,cz)<=p.z+pad))local.push(...vertices.slice(i,i+9));
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(local,3));
  const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),mesh=new THREE.Mesh(geometry,material),ray=new THREE.Raycaster();mesh.updateMatrixWorld(true);
  const levels=feet.map(p=>{
    const hits=[];for(let i=-1;i<32;i++){
      const angle=i*Math.PI/16,x=p.x+(i<0?0:radius*Math.cos(angle)),z=p.z+(i<0?0:radius*Math.sin(angle));
      ray.set(new THREE.Vector3(x,1000,z),new THREE.Vector3(0,-1,0));const hit=ray.intersectObject(mesh)[0];if(hit)hits.push(hit.point.y);
    }
    return hits.length===33?Math.min(...hits)-.04:NaN;
  });
  geometry.dispose();material.dispose();return levels;
}

const routeIds=['way/1133055117','way/297888105','way/1133055118','way/1133055119','way/626313768','way/1392716577'];
export function tamayamaContinuationLayout(features){
  const paths=routeIds.map(id=>features.paths?.find(p=>p.id===id));
  if(paths.some(p=>!p||p.points.length<2||!p.points.every(q=>q.every(Number.isFinite))))return null;
  for(let i=1;i<paths.length;i++)if(Math.hypot(paths[i-1].points.at(-1)[0]-paths[i].points[0][0],paths[i-1].points.at(-1)[2]-paths[i].points[0][2])>.02)return null;
  // June 2012 south view shows a separate large gate on this continuation.
  // The joint between the short steps and next landing is a conservative
  // scene station, not an individually mapped or photographically surveyed torii.
  const a=paths[1].points.at(-1),b=paths[2].points.at(-1),dx=b[0]-a[0],dz=b[2]-a[2];
  if(Math.hypot(dx,dz)<1)return null;
  return {center:[a[0],a[2]],yaw:Math.atan2(dx,dz),pillarSpan:5.6,height:5.8,
    routeIds:[...routeIds],sourcePath:paths[2].id,
    reference:'Google StreetView June 2012 panorama MvihcVb0f466FBJebqyECg, south view',
    placementStatus:'Photo-supported distinct south-branch gate; station inferred at mapped short-step/landing junction, not individually mapped',
    dimensionsStatus:'Estimated 5.6 m post span and 5.8 m height; not surveyed'};
}

/** Existing lower western gate and Okumiya/Senbon gates have separate ownership. */
export function buildTamayamaContinuationTorii(root,legacy,features,surfaces,colliders,options={}){
  const name='Tamayama right-turn continuation torii R90',existing=root.getObjectByName(name);
  if(existing)return {built:true,...existing.userData};
  const plan=tamayamaContinuationLayout(features);if(!plan)return {built:false,reason:'unrecognized-route-chain'};
  const [x,z]=plan.center,sx=plan.pillarSpan/(2*D.half);
  // Refuse to add another gate if a future upstream owner already supplies one.
  root.updateMatrixWorld(true);const instance=new THREE.Matrix4(),world=new THREE.Matrix4(),point=new THREE.Vector3();
  for(const mesh of legacy.toriiMeshes??[])if(mesh.isInstancedMesh)for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,instance);world.multiplyMatrices(mesh.matrixWorld,instance);if(Math.abs(world.determinant())<.001)continue;
    point.setFromMatrixPosition(world);if(Math.hypot(point.x-x,point.z-z)<2)return {built:false,reason:'existing-gate-at-station'};
  }
  if(colliders.some(c=>c.type==='cylinder'&&String(c.args.at(-1)).includes('torii')&&Math.hypot(c.args[0]-x,c.args[1]-z)<plan.pillarSpan/2+.65))return {built:false,reason:'existing-static-gate-at-station'};
  const base=surfaces.height(x,z);if(!Number.isFinite(base))return {built:false,reason:'invalid-floor'};
  const radius=.711,feet=[-1,1].map(side=>({
    x:x+Math.cos(plan.yaw)*side*plan.pillarSpan/2,z:z-Math.sin(plan.yaw)*side*plan.pillarSpan/2
  }));
  const sampleStart=performance.now();
  const hasTerrain=!!(options.terrainPositions||options.terrain);
  const levels=hasTerrain?continuationTerrainFootLevels(options.terrain,options.anchors??[],options.pathDistance??(()=>null),surfaces,feet,radius,options.terrainPositions):feet.map(p=>Math.min(base,...[[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]].map(([dx,dz])=>{
    const h=surfaces.terrainHeight?.(p.x+dx,p.z+dz);return Number.isFinite(h)?h-.06:surfaces.height(p.x+dx,p.z+dz);
  })));
  if(!levels.every(Number.isFinite))return {built:false,reason:'invalid-post-seating'};
  // The front reads 奉納 in the southward view (iqK2tg-TxbY, 05:56).
  // Keep the reverse undecorated. Timber, wedges and the two copper
  // courses follow the same broad form as the large gates above Okumiya.
  const {frame,sleeves}=myobuTimber(false);
  const sourceBounds=frame.boundingBox.clone().union(sleeves.boundingBox);
  const sy=(plan.height-.087)/sourceBounds.max.y;
  const group=new THREE.Group();group.name=name;
  group.position.set(x,base+.087,z);group.rotation.y=plan.yaw;group.scale.set(sx,sy,sx);
  const finish=myobuLacquer(legacy.materials);finish.color.set(0xf24c24);
  const lacquer=legacy.materials.blackNemakiMat.clone();
  lacquer.vertexColors=true;lacquer.roughness=.48;
  for(const [geometry,material] of [[frame,finish],[sleeves,lacquer]]){
    const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  }
  const thickness=1.44;
  buildToriiInscriptions(group,[{m:new THREE.Matrix4().makeScale(1,2,1),thickness}],{
    halfSpan:D.half,bottomRadius:D.radius/thickness,topRadius:D.topRadius/thickness,
    bottomY:0,topY:D.head/2,frontOnly:true
  });

  // Each shaft meets its own chamfered granite base. Grade varies across
  // the two sides, including the raised paving above the terrain mesh.
  const {entryStoneMat,stoneMat}=legacy.materials;
  const stone=(entryStoneMat??stoneMat)?.clone()??new THREE.MeshStandardMaterial();
  stone.color.set(0xb7b7ac);stone.roughness=.92;
  let footTriangles=0;
  for(const [i,p] of feet.entries()){
    let contact=base-.04;
    for(let n=0;n<24;n++){
      const a=n*Math.PI/12;
      contact=Math.max(contact,surfaces.height(p.x+radius*Math.sin(a),p.z+radius*Math.cos(a)));
    }
    const mount=p.mount=contact+.158;
    const profile=[[radius,levels[i]],[radius,mount-.132],[.684,mount-.077],
      [.638,mount-.025],[.59,mount],[.52,mount]];
    const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),24);
    const uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*4,geo.attributes.position.getY(j));
    const foot=new THREE.Mesh(geo,stone);
    foot.position.set(p.x,0,p.z);foot.castShadow=foot.receiveShadow=true;
    foot.userData.tamayamaContinuationFoot=true;root.add(foot);
    footTriangles+=geo.index.count/3;
    colliders.push({type:'cylinder',args:[p.x,p.z,radius,levels[i],base+plan.height,'tamayama_continuation_torii']});
  }
  root.add(group);group.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(group);
  let triangles=footTriangles;group.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
  group.userData={...plan,base,templateBounds:{min:sourceBounds.min.toArray(),max:sourceBounds.max.toArray()},footSeating:hasTerrain?'Actual viewer adaptive terrain triangles; 33 ray samples per foot, .04 m buried toe':'Height-function fallback; rendered terrain seating unverified',footSamplingMs:performance.now()-sampleStart,footLevels:levels,posts:feet.map((p,i)=>({...p,radius,bottom:levels[i],top:base+plan.height})),
    geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},triangles,
    provenance:'Distinct gate confirmed by source south view; Myobu-type timber with one front dedication and individual granite shoes as in iqK2tg-TxbY at 05:56. Exact centre, dimensions and foot levels remain source-informed scene estimates. Lower west gate unchanged.'};
  return {built:true,...group.userData};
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

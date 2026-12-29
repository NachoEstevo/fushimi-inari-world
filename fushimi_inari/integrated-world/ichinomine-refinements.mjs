import * as THREE from 'three';
import {replaceSummitMarker} from './ichinomine-elevation-sign.mjs';
import {coursedGranite,graniteTread,terracePaving} from './ichinomine-granite.mjs';
import {toroStones} from './ichinomine-toro.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const KEY='ichinomineRefinement';
const near=(a,b)=>Math.abs(a-b)<.002;
export function riceSheafCrest(ctx,x,y,ink='#f4f0df'){
  ctx.lineWidth=2.2;ctx.fillStyle=ink;
  // Paired ears of rice surround an untouched red centre. Stems, grain and
  // the lower bindings interpret the photographed daki-ine; not traced pixels.
  for(const side of [-1,1])for(const radius of [43,52,61]){
    ctx.beginPath();ctx.arc(x,y,radius,side<0?Math.PI/2+.19:-Math.PI/2+.19,side<0?Math.PI*1.5-.19:Math.PI/2-.19);ctx.stroke();
    for(let i=0;i<10;i++){
      const angle=-1.33+i*2.66/9,cx=x+side*Math.cos(angle)*radius,cy=y+Math.sin(angle)*radius;
      ctx.beginPath();ctx.ellipse(cx,cy,5.5,1.9,side*angle+.58*side,0,Math.PI*2);ctx.fill();
    }
    ctx.beginPath();ctx.moveTo(x+side*radius*.19,y+radius*.98);ctx.lineTo(x+side*(radius*.19+6),y+radius+8);ctx.stroke();
  }
  ctx.beginPath();ctx.arc(x,y,30,0,Math.PI*2);ctx.stroke();
}
function curtainTexture(createCanvas){
  const canvas=createCanvas();canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Ichinomine curtain canvas unavailable');
  ctx.fillStyle='#a91319';ctx.fillRect(0,0,1024,256);
  ctx.strokeStyle='#f4f0df';ctx.lineWidth=3;
  // 2018 frontal reference and jinjafan photograph 105 agree on the pair of
  // rice-sheaf crests. Their ornament and cloth dimensions are not surveyed.
  for(const x of [252,772])riceSheafCrest(ctx,x,151);
  ctx.fillStyle='#f4f0df';ctx.font='bold 40px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('神大廣末',512,52);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function curtainGeometry(width){
  const geometry=new THREE.PlaneGeometry(width,1.08,32,4),p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),bottomWeight=(.54-y)/1.08;
    p.setY(i,y+Math.max(0,1-Math.abs(x)/(width*.5))*.43*bottomWeight);
    p.setZ(i,Math.sin(x*18)*.018);
  }
  geometry.computeVertexNormals();geometry.computeBoundingSphere();return geometry;
}
function box(parts,w,h,d,x,y,z){const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);parts.push(g);}
function batch(group,parts,material,name){
  const geometry=parts.length===1?parts[0]:mergeGeometries(parts);
  if(parts.length>1)for(const part of parts)part.dispose();
  geometry.computeBoundingSphere();const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  return mesh;
}

function weatheredStone(source,name){
  const stone=source.clone();stone.name=name;
  stone.color.set(0xffffff);stone.vertexColors=true;stone.roughness=1;stone.metalness=0;
  return stone;
}

function stoneDetails(object,materials){
  const source=materials.entryStoneMat;if(!source?.clone)return {lanterns:0,stairs:0,dispose(){}};
  const groups=[];
  object.traverse(group=>{
    if(!group.isGroup||!near(Math.abs(group.position.x),3.75)||!near(group.position.z,2.45)||group.children.length!==7)return;
    const expected=[[.62,.45,.62],[.22,1.65,.22],[.68,.14,.68],[.48,.52,.48],[.36,.40,.36],[.86,.24,.86]];
    if(expected.every((d,i)=>{const m=group.children[i],p=m.geometry?.parameters;return m.isMesh&&m.geometry.type==='BoxGeometry'&&near(p.width,d[0])&&near(p.height,d[1])&&near(p.depth,d[2]);})&&group.children[6].geometry?.type==='ConeGeometry')groups.push(group);
  });
  if(groups.length!==2||groups[0].parent!==groups[1].parent||groups[0].position.x*groups[1].position.x>=0)return {lanterns:0,stairs:0,dispose(){}};
  const compound=groups[0].parent,steps=compound.children.filter(mesh=>{const p=mesh.geometry?.parameters;return mesh.isMesh&&mesh.geometry.type==='BoxGeometry'&&near(p.width,4.8)&&near(p.height,.17)&&near(p.depth,.40);});
  const stone=weatheredStone(source,'Ichinomine stair and lantern granite');
  const changed=[],parts=toroStones(),treads=[];
  function replace(mesh,replacement){
    changed.push({mesh,replacement,geometry:mesh.geometry,material:mesh.material});
    mesh.geometry=replacement;mesh.material=stone;
  }
  for(const group of groups)parts.forEach((part,i)=>{if(part)replace(group.children[i],part);});
  if(steps.length===6)steps.sort((a,b)=>a.position.y-b.position.y).forEach((mesh,index)=>{
    replace(mesh,graniteTread(index));
    // A cloned material is absent from the generic paving whitelist. Admit
    // just these walking faces, never the posts or the top of a lantern.
    treads.push({mesh,support:mesh.userData.publicWalkSupport});
    mesh.userData.publicWalkSupport=true;
  });
  return {lanterns:2,stairs:treads.length,dispose(){
    for(const {mesh,replacement,geometry,material} of changed){
      if(mesh.geometry===replacement)mesh.geometry=geometry;
      if(mesh.material===stone)mesh.material=material;
    }
    for(const {mesh,support} of treads)if(mesh.userData.publicWalkSupport===true){
      if(support===undefined)delete mesh.userData.publicWalkSupport;
      else mesh.userData.publicWalkSupport=support;
    }
    for(const g of new Set(changed.map(o=>o.replacement)))g.dispose();
    stone.dispose();
  }};
}

// The frontal and oblique photographs show short coursed retaining returns,
// granite end posts and an OPEN tamagaki behind them, not a tall perimeter wall.
// https://jinjafan.jp/2601658/spots/407/ (photographs 105, 106 and 107).
// Width, course height and concealed depth remain photographic estimates.
// Coordinates belong to the existing worship-canopy owner, above its terrace.
// The existing terrace ends at local z=1.60; even end-post caps stay behind it.
const STONE_RETURNS=Object.freeze([-1,1].flatMap(side=>[
 Object.freeze({x:side*4.6,z:1.36,width:2.12,depth:.38,along:'x'}),
 Object.freeze({x:side*5.46,z:-.5925,width:.38,depth:3.465,along:'z'})
]));
function stoneSideReturns(group,source){
 if(!source?.clone)return null;
 const stone=weatheredStone(source,'Ichinomine weathered granite boundary');
 const {blocks,geometry}=coursedGranite(STONE_RETURNS);
 const mesh=batch(group,[geometry],stone,'Ichinomine low granite side returns');
 const stats={segments:4,blocks,posts:6,draws:1,triangles:mesh.geometry.index?mesh.geometry.index.count/3:mesh.geometry.attributes.position.count/3,newTextures:0};
 const point=new THREE.Vector3(),scale=new THREE.Vector3();
 return {stats,getColliders(){
  group.updateWorldMatrix(true,true);const matrix=group.matrixWorld,e=matrix.elements;
  scale.setFromMatrixScale(matrix);const yaw=Math.atan2(e[8],e[10]);
  const bottom=point.set(0,0,0).applyMatrix4(matrix).y,top=point.set(0,1.48,0).applyMatrix4(matrix).y;
  return STONE_RETURNS.map(wall=>{
   point.set(wall.x,0,wall.z).applyMatrix4(matrix);
   return {type:'box',args:[point.x,point.z,(wall.width+.06)*scale.x/2,(wall.depth+.06)*scale.z/2,yaw,Math.min(bottom,top),Math.max(bottom,top),'ichinomine_stone_boundary']};
  });
 }};
}

// Short granite paving panels on the existing side terrace, outside the
// worship canopy. The photographed stone approach establishes the material;
// side paving joints and panel sizes are an interpretation, not surveyed.
function sideCourtPaving(group,canopy,source){
 const compound=canopy.parent;
 const terrace=compound?.children.find(mesh=>{
  const p=mesh.geometry?.parameters;
  return mesh.isMesh&&mesh.geometry.type==='BoxGeometry'&&near(p.width,13.6)&&near(p.height,1.02)&&near(p.depth,11.5)&&near(mesh.position.y,.51)&&near(mesh.position.z,-5.5);
 });
 // Match the authored terrace and canopy transform before placing any stone.
 if(!terrace||!source?.clone||!near(canopy.position.x,0)||!near(canopy.position.y,1.02)||!near(canopy.position.z,-1.35)||canopy.rotation.x||canopy.rotation.y||canopy.rotation.z||!near(canopy.scale.x,1)||!near(canopy.scale.y,1)||!near(canopy.scale.z,1))return null;
 const stone=weatheredStone(source,'Ichinomine side court granite paving');
 const mesh=batch(group,[terracePaving()],stone,'Ichinomine side terrace paving');
 // Pavement lies directly on the pre-existing terrace; it does not need a
 // second walking surface or any obstruction collider.
 mesh.castShadow=false;
 return {panels:24,draws:1,newColliders:0};
}

function removeUnsourcedSummitTrim(canopy){
  const removed=[],stats={plaque:0,goldBands:0};
  // Neither the 2018 frontal photograph nor jinjafan 105 has this legacy
  // plaque over the cloth inscription or the four bright pillar collars.
  // Match the authored dimensions AND placement, only in this canopy.
  canopy.children.forEach((mesh,index)=>{
    const p=mesh.geometry?.parameters,v=mesh.position;if(!mesh.isMesh||!p)return;
    const plaque=mesh.geometry.type==='BoxGeometry'&&near(p.width,.62)&&near(p.height,1.12)&&near(p.depth,.12)&&near(v.x,0)&&near(v.y,3.43)&&near(v.z,1.872);
    const band=mesh.geometry.type==='CylinderGeometry'&&near(p.radiusTop,.175)&&near(p.radiusBottom,.175)&&near(p.height,.12)&&near(Math.abs(v.x),2.288)&&near(v.y,3.07)&&near(Math.abs(v.z),1.512);
    if(plaque||band){removed.push({mesh,index});stats[plaque?'plaque':'goldBands']++;}
  });
  for(const {mesh} of removed)canopy.remove(mesh);
  return {stats,restore(){
    for(const {mesh,index} of removed)if(mesh.parent===null){
      canopy.add(mesh);canopy.children.splice(canopy.children.indexOf(mesh),1);canopy.children.splice(Math.min(index,canopy.children.length),0,mesh);
    }
  }};
}

// The original canopy and interaction remain owners. The added geometry is an
// interpretation of the photo; source meshes and shared textures are untouched.
export function refineIchinomine(object,materials={}, {createCanvas=()=>document.createElement('canvas')}={}){
  if(!object?.isGroup||object.userData.zone!=='summit')return null;
  if(object.userData[KEY])return object.userData[KEY];
  const candidates=[];
  object.traverse(mesh=>{const p=mesh.geometry?.parameters;
    if(mesh.isMesh&&mesh.geometry.type==='PlaneGeometry'&&near(p.width,4.472)&&near(p.height,1.08)&&mesh.material?.map)candidates.push(mesh);
  });
  if(candidates.length!==1)return null;
  const curtain=candidates[0],canopy=curtain.parent;
  const roof=canopy.children.find(mesh=>{const p=mesh.geometry?.parameters;return mesh.isMesh&&mesh.geometry.type==='BoxGeometry'&&near(p.width,6.65)&&near(p.depth,4.95);});
  if(!roof)return null;
  const texture=curtainTexture(createCanvas),originalGeometry=curtain.geometry,originalMaterial=curtain.material;
  const geometry=curtainGeometry(4.472),material=originalMaterial.clone();material.map=texture;material.color.set('#ffffff');material.roughness=.94;
  curtain.geometry=geometry;curtain.material=material;
  const group=new THREE.Group();group.name='Ichinomine reference details';canopy.add(group);
  const straw=new THREE.MeshStandardMaterial({color:'#b9aa85',roughness:1});
  const ropeGeometry=new THREE.CylinderGeometry(.05,.05,4.55,8);ropeGeometry.rotateZ(Math.PI/2);ropeGeometry.translate(0,3.31,1.64);batch(group,[ropeGeometry],straw,'Shimenawa');
  const tassels=[];for(let i=0;i<7;i++){const part=new THREE.CylinderGeometry(.025,.10,.48,8);part.translate((i-3)*.62,3.05,1.65);tassels.push(part);}
  const tasselMaterial=straw.clone();batch(group,tassels,tasselMaterial,'Seven straw tassels');
  const wood=(materials.vermilionMat?.clone?.()??new THREE.MeshStandardMaterial());wood.map=null;wood.color.set('#30241c');wood.roughness=.95;wood.metalness=0;
  const lattice=[];for(const side of [-1,1]){for(let i=0;i<6;i++)box(lattice,.035,1.3,.045,side*(.35+i*.36),1.05,1.35);for(const y of [.55,1.25,1.7])box(lattice,2.0,.04,.045,side*1.25,y,1.35);}
  batch(group,lattice,wood,'Dark timber lattice');
  const metal=new THREE.MeshStandardMaterial({color:'#7c807d',roughness:.86,metalness:.25});const edges=[];
  for(const side of [-1,1]){box(edges,1.62,.045,.06,side*1.53,.82,1.68);for(const x of [.77,2.29])box(edges,.045,.78,.05,side*x,.43,1.68);}
  box(edges,6.65,.055,.08,0,roof.position.y+.76*.28+.08,2.50);batch(group,edges,metal,'Low handrail and roof edge');
  // Resolve the notice while the pedestal still has its authored signature.
  // Its parent must outlive the static batching of the stone below it.
  const summitNotice=replaceSummitMarker(canopy,createCanvas);
  const stone=stoneDetails(object,materials);
  if(summitNotice)summitNotice.sign.parent.parent.attach(summitNotice.sign);
  const boundary=stoneSideReturns(group,materials.entryStoneMat);
  const paving=sideCourtPaving(group,canopy,materials.entryStoneMat);
  const trim=removeUnsourcedSummitTrim(canopy);
  let disposed=false;
  const result={group,originalGeometry,getColliders:()=>disposed?[]:boundary?.getColliders()??[],stats:{crests:2,tassels:7,...(summitNotice?{summitNotice:summitNotice.source}:{}),extraBatches:group.children.length,lanterns:stone.lanterns,stairs:stone.stairs,...(boundary?{stoneBoundary:boundary.stats}:{}),...(paving?{sideCourtPaving:paving}:{}),...(trim.stats.plaque+trim.stats.goldBands?{referenceCorrections:trim.stats}:{})},dispose(){
    if(disposed)return;disposed=true;group.removeFromParent();
    for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose();}
    if(curtain.geometry===geometry)curtain.geometry=originalGeometry;if(curtain.material===material)curtain.material=originalMaterial;
    geometry.dispose();material.dispose();texture.dispose();stone.dispose();trim.restore();summitNotice?.dispose();if(object.userData[KEY]===result)delete object.userData[KEY];
  }};
  object.userData[KEY]=result;return result;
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

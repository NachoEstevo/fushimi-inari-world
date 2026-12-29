import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {connectPeakBell} from './peak-worship.mjs';

// The survey fits a complete courtyard into 3.21 × 5.05 m. The building needs
// its own dimensions inside it. These scale factors give the 5.65 m legacy
// canopy 2.97 m of eaves and 3.20 m of height above the stone terrace.
const X=.525,Y=.72,Z=.503;

// The automatic scene batcher retains every child of a journal target. Bake
// the fixed frame, including the 24 separate curved edge pieces, by material.
// Keep the two candle cabinets, plaque, cloth and animated suzu independent.
function fitFrame(canopy,beam,metal,materials,keep){
 const batches=staticParts(canopy),wood=beam.material;
 const cedar=materials.architecturalSurfaceLibrary?.getMaps('timber');
 if(cedar){wood.map=cedar.map;wood.color.set('#d8b8a1');}
 wood.vertexColors=true;
 function timber(g,tint){
  const {position:p,normal:n,uv}=g.attributes,colors=[];
  g.computeBoundingBox();
  const size=g.boundingBox.getSize(new THREE.Vector3()),vertical=size.y*Y>size.x*X;
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)*X,h=p.getY(i)*Y,v=p.getZ(i)*Z;
   // Orient the grain along posts or lintels. Darken the underside and
   // the post feet with vertex colour, leaving the streamed cedar unchanged.
   const cross=Math.abs(n.getX(i))>.7?v:u;
   if(vertical)uv.setXY(i,cross,h);
   else uv.setXY(i,Math.abs(n.getY(i))>.7?v:h,cross);
   const light=tint*(h<.19?.76:1)*(n.getY(i)<-.55?.60:1);
   colors.push(light,light,light);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  batches.put(g,wood,false);
 }
 const box=(x,y,z,w,h,d,k=1)=>timber(new THREE.BoxGeometry(w/X,h/Y,d/Z).translate(x/X,y/Y,z/Z),k);
 canopy.updateWorldMatrix(true,true);
 const inverse=canopy.matrixWorld.clone().invert();
 for(const part of [...canopy.children]){
  if(keep.has(part))continue;
  part.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const g=mesh.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld));
   if(mesh.material===wood)timber(g,1);
   else batches.put(g,mesh.material,false);
  });
  part.removeFromParent();
 }
 // Stacked bearings tie the front and back lintels to the previously
 // floating roof. Brass nail heads and projecting rafter ends share batches.
 for(const side of [-1,1]){
  box(0,2.378,.777*side,2.747,.286,.297,.76);
  box(0,2.432,1.029*side,2.957,.124,.178,1.16);
  box(.962*side,2.395,0,.179,.27,2.136);
  for(const k of [-1,1]){
   box(side*.969,2.171,k*.677,.303,.144,.267,.73);
   box(side*.969,2.262,k*.79,.245,.114,.584,1.06);
  }
  for(let i=1;i<=6;i++){
   box(side*(.17+i*.176),2.332,.986,.093,.074,.206,.88);
   batches.put(new THREE.CylinderGeometry(.024,.024,.03,8).rotateX(Math.PI/2)
    .scale(1/X,1/Y,1/Z).translate(side*(.17+i*.176)/X,2.333/Y,1.09/Z),metal);
  }
 }
 box(0,2.549,1.006,1.263,.21,.075);
 box(0,2.698,.997,.614,.15,.083,.85);
 box(0,2.829,1.005,.153,.152,.09);
 // Bridge the gable to the tilted sign in front of the swept copper lip.
 box(0,2.507,1.075,.237,.588,.142,.8);
 box(0,1.858,.732,.037,.663,.035);
 batches.flush();
}

// Use the altar's existing vertex-colour batch, in metres. The old opaque
// green cube hid the emissive lantern completely, even after sunset.
function lantern(lamp,box,sx,sz){
 const housing=lamp.children.find(o=>o.geometry?.parameters?.width===.48);
 const paper=lamp.children.find(o=>o.geometry?.parameters?.width===.36);
 if(!housing||!paper)return;
 lamp.scale.set(.531/sx,.76,.531/sz);
 lamp.position.z=2.35;
 housing.removeFromParent();
 paper.scale.set(1.17,1.24,1.17);
 const x=lamp.position.x*sx,y=lamp.position.y+2.45*.76,z=lamp.position.z*sz;
 const trim=0x24493e,bar=0x413a2c;
 for(const s of [-1,1]){
  box(x,y+s*.188,z,.283,.035,.283,trim);
  for(const k of [-1,1])box(x+s*.122,y,z+k*.122,.028,.369,.028,trim);
  for(const h of [-.098,.098]){
   box(x,y+h,z+s*.119,.231,.013,.016,bar);
   box(x+s*.119,y+h,z,.016,.013,.231,bar);
  }
  box(x,y,z+s*.119,.015,.36,.016,bar);
  box(x+s*.119,y,z,.016,.36,.015,bar);
 }
}

function fitCourt(compound,panels){
 const {x:sx,z:sz}=compound.scale;
 for(const item of compound.children){
  if(item.geometry?.type==='SphereGeometry'&&item.geometry.parameters.radius===.32){
   item.scale.set(.4/sx,.4,.4/sz);
   item.position.y=1.626;
  }
  if(item.isGroup&&item.position.z===2.45)lantern(item,panels.box,sx,sz);
  if(item.name==='Tsurugiishi rock'){
   // The inherited dodecahedron's scale put the new faceted stone 31 cm
   // underground. Seat its low edge on the terrace, clear of the roof.
   item.geometry.computeBoundingBox();
   const {min,max}=item.geometry.boundingBox;
   item.scale.set(1.09,2.98/(max.y-min.y),.925);
   item.position.set(3.05,1.02-min.y*item.scale.y,-5.6);
  }
  if(item.userData.otsukaShape&&item.userData.interactable&&item.position.z===-6.25){
   // Keep the engraved central stele behind the stone torii, below the
   // skyline of the pavilion rather than projecting through its silhouette.
   item.scale.set(1.32,.43,1.22);
   item.position.y=3.06+2.15*.43/2;
  }else if(item.userData.otsukaShape){
   // The surrounding slabs inherit their own tier elevation. Shorten tall
   // ones from the crown only, never from the stone seat below them.
   item.geometry.computeBoundingBox();
   const {min,max}=item.geometry.boundingBox;
   const base=item.position.y+min.y;
   item.scale.y=Math.min(1,(3.85-base)/(max.y-min.y));
   item.position.y=base-min.y*item.scale.y;
  }
 }
}

export function refineMitsurugiPavilion(compound,panels,materials){
 const mapped=compound.parent?.userData.mappedMitsurugi;
 const canopy=compound.children.find(o=>o.isGroup&&o.userData.interactable&&o.position.z===-1.35);
 if(!mapped?.built||mapped.width<3.12||!canopy||canopy.userData.fittedMitsurugi)return;
 const parts=canopy.children;
 const beam=parts.find(o=>o.geometry?.parameters?.width===4.55);
 const gold=parts.find(o=>o.geometry?.parameters?.width===.55);
 const curtain=parts.find(o=>o.geometry?.type==='PlaneGeometry');
 const plaque=parts.find(o=>o.geometry?.parameters?.width===.62);
 const bell=parts.find(o=>o.geometry?.parameters?.radius===.22);
 const rope=parts.find(o=>o.geometry?.parameters?.radiusTop===.055);
 const houses=parts.filter(o=>o.isGroup&&Math.abs(o.position.x)>2);
 if(!beam||!gold||!curtain||!plaque||!bell||!rope||houses.length!==2)return;
 const {x:sx,z:sz}=compound.scale;
 canopy.userData.fittedMitsurugi=true;
 canopy.scale.set(X/sx,Y,Z/sz);
 for(const house of houses){
  house.position.divide(canopy.scale);
  house.scale.divide(canopy.scale);
 }
 // Match the 1024 × 320 maku and 256 × 512 plaque. Hang the brass bell
 // just beneath the cloth, with clearance in front of the offering box.
 const clothHeight=curtain.geometry.parameters.width*X/3.2;
 curtain.scale.y=clothHeight/(1.08*Y);
 curtain.position.set(0,(2.167-.5*clothHeight)/Y,.778/Z);
 plaque.scale.y=.62*X*2/(1.12*Y);
 plaque.position.set(0,2.482/Y,1.15/Z);
 gold.position.set(0,2.853/Y,1.164/Z);
 gold.scale.set(.66,.4,1);
 bell.scale.set(.53/X,.53/Y,.53/Z);
 bell.position.set(0,1.439/Y,.734/Z);
 rope.position.set(0,.833/Y,.734/Z);
 rope.scale.y=1.095/(1.65*Y);
 fitFrame(canopy,beam,gold.material,materials,new Set([curtain,plaque,bell,rope,...houses]));
 fitCourt(compound,panels);
 compound.updateWorldMatrix(true,true);
 // The former floating finial extended the interaction box toward the
 // diagonal path. Aim at the prayer front instead, outside the solid so
 // visibility still checks every intervening wall, including the shrine.
 const nx=Math.sin(mapped.yaw),nz=Math.cos(mapped.yaw),[x,y,z]=mapped.center;
 const front=mapped.depth*.5+.03;
 const data=canopy.userData.interactable;
 data.focus={x:x+front*nx,y:y+1.9,z:z+front*nz,nx,nz,halfWidth:.63};
 data.reach=3.1;
 return ()=>connectPeakBell(canopy,bell,rope);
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

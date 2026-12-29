import * as THREE from 'three';
import {packStaticVectors} from './static-vertex-index.mjs';
import {carAtlas,carAtlasBytes,carUV} from './jr-parked-vehicles-art.mjs';
import {placeChassis,wheelsAndContact} from './jr-parked-vehicles-chassis.mjs';
import {addBody} from './jr-parked-vehicles-shell.mjs';
import {dressVehicle} from './jr-parked-vehicles-trim.mjs';
import {markGlazing} from './glazing-mark.mjs';

// Folded mirrors included. Local +Z is the nose. Dimensions are rounded
// parking envelopes, not manufacturer-specific models or badge designs.
export const parkingVehicleSizes={kei:[1.48,3.40],sedan:[1.76,4.56],van:[1.73,4.72]};
// Rear and front sections store sill Z/Y, glass header Z/Y and roof Z.
const profiles={
 kei:{height:1.79,axles:[-1.26,1.26],radius:.27,face:[.94,.93],pillar:-.02,
  rear:[-1.599,1.02,-1.50,1.674,-1.35],front:[1.171,1.008,.814,1.677,.695],
  paint:['#e7e1d4','#9dc5b8','#deb462','#91b8cd','#923947','#414651']},
 sedan:{height:1.445,axles:[-1.345,1.335],radius:.306,face:[.86,.665],pillar:-.258,
  rear:[-1.635,.96,-.876,1.354,-.705],front:[1.218,.861,.459,1.35,.26],
  paint:['#c3c9cd','#547082','#eeefed','#263b5b','#45484f','#7b3540']},
 van:{height:1.895,axles:[-1.49,1.36],radius:.326,face:[.948,.929],pillar:.168,
  rear:[-2.238,1.055,-2.172,1.762,-2.03],front:[1.699,1.064,.864,1.756,.713],
  paint:['#efefed','#454a53','#b8c1c8','#ebe6dc','#2c4861','#313640']}
};

// Baked in world space, including the slope of each bay. Adjacent faces
// share vertices along rolled panels, but keep sharp seams on the trim.
function surface(contact=false){
 const coords=[],rgba=[],uv=[],indices=[],colors=new Map();
 let frame;
 function vertex([x,y,z,light=1,alpha=1],tint,tile,u,v){
  const {X,Z,s,c,level}=frame;
  coords.push(X+c*x+s*z,level(x,z)+y,Z-s*x+c*z);
  let col=colors.get(tint);
  if(!col){
   col=new THREE.Color(tint).multiplyScalar(255);colors.set(tint,col);
  }
  rgba.push(Math.min(255,Math.round(col.r*light)),Math.min(255,Math.round(col.g*light)),
   Math.min(255,Math.round(col.b*light)),Math.round(alpha*255));
  if(contact)return;
  const [left,bottom,w,h]=carUV[tile];
  uv.push(left+w*(tile==='blank'?.5:u),bottom+h*(tile==='blank'?.5:v));
 }
 // Grid points carry local XYZ, optional brightness, alpha and tile UV.
 function grid(rows,tint='#ffffff',tile='blank'){
  const width=rows[0].length;
  for(let i=0;i<rows.length;i++)for(let j=0;j<width;j++){
   const n=coords.length/3,point=rows[i][j];
   vertex(point,tint,tile,point[5]??j/(width-1),point[6]??i/(rows.length-1));
   if(i&&j)indices.push(n-width-1,n-width,n,n-width-1,n,n-1);
  }
 }
 function quad(a,b,c,d,tint,tile){grid([[a,b],[d,c]],tint,tile);}
 function polygon(ring,tint='#ffffff',tile='blank'){
  const base=coords.length/3;
  for(const [i,p]of ring.entries()){
   vertex(p,tint,tile,p[5]??.5,p[6]??.5);
   if(i>1)indices.push(base,base+i-1,base+i);
  }
 }
 function box(x,y,z,w,h,d,tint){
  const [a,b]=[x-w/2,x+w/2],[lo,hi]=[y-h/2,y+h/2],[l,r]=[z-d/2,z+d/2];
  for(const v of [a,b])quad([v,lo,l],[v,lo,r],[v,hi,r],[v,hi,l],tint);
  for(const v of [l,r])quad([a,lo,v],[b,lo,v],[b,hi,v],[a,hi,v],tint);
  for(const v of [lo,hi])quad([a,v,l],[b,v,l],[b,v,r],[a,v,r],tint);
 }
 function finish(root,material,name,stats){
  const g=new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(rgba),4,true));
  if(!contact){
   g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   g.computeVertexNormals();packStaticVectors(g);
  }
  g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,material);mesh.name='JR Inari · '+name;
  mesh.receiveShadow=!contact;mesh.castShadow=!material.transparent;
  if(contact)mesh.renderOrder=-1;
  root.add(mesh);
  stats.batches++;stats.triangles+=indices.length/3;stats.geometryBytes+=g.index.array.byteLength;
  for(const a of Object.values(g.attributes))stats.geometryBytes+=a.array.byteLength;
 }
 return {grid,quad,polygon,box,finish,setFrame:f=>{frame=f;}};
}

export function buildParkedVehicles(root,places,sharedMap){
 const stats={batches:0,triangles:0,geometryBytes:0,textureBytes:0};
 if(!places.length)return stats;
 const paint=surface(),glass=surface(),contact=surface(true);
 for(const place of places){
  const {kind}=place,model=profiles[kind],seed=Math.abs(Math.trunc(place.seed));
  const [width,length]=parkingVehicleSizes[kind];
  const car={...model,kind,w:width/2,l:length/2,seed,color:model.paint[seed%model.paint.length]};
  const frame=placeChassis(place,car);
  paint.setFrame(frame);glass.setFrame(frame);contact.setFrame(frame);
  wheelsAndContact(paint,contact,car,frame);
  addBody(paint,glass,car);
  dressVehicle(paint,car);
 }
 const face={map:sharedMap??carAtlas(),vertexColors:true,side:THREE.DoubleSide};
 const body=new THREE.MeshStandardMaterial({...face,roughness:.48,metalness:.078});
 const windows=markGlazing(new THREE.MeshStandardMaterial({...face,roughness:.15,transparent:true,depthWrite:false}),'clear','Parked car glazing');
 const shadow=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,
  transparent:true,depthWrite:false,toneMapped:false});
 windows.forceSinglePass=shadow.forceSinglePass=true;
 paint.finish(root,body,'parked cars',stats);
 glass.finish(root,windows,'tinted glass',stats);
 contact.finish(root,shadow,'tire and chassis contact',stats);
 stats.textureBytes=sharedMap?0:carAtlasBytes;
 return stats;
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

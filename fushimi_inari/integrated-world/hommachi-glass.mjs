import * as THREE from 'three';

// Alpha varies across each sheet. The bevel is a few millimetres proud of
// the stock, so the highlight moves past it as the visitor walks by. The
// dark, feathered footprints share this batch and sit below the glazing.
export function counterGlass(){
 const positions=[],colors=[],indices=[];
 const blue=new THREE.Color('#b2d2dd'),glint=new THREE.Color('#fbf8dd'),umber=new THREE.Color('#291d1a');
 function at({mid:[x,z],normal:[nx,nz],floor}){
  function strip(columns,tint){
   let i=positions.length/3;
   for(const [j,pair]of columns.entries()){
    for(const [u,h,v,alpha]of pair){
     positions.push(x+u*nz+v*nx,floor+h,z-u*nx+v*nz);
     colors.push(tint.r,tint.g,tint.b,alpha);
    }
    if(j)indices.push(i-2,i,i+1,i-2,i+1,i-1);
    i+=2;
   }
  }
  function pane(x,y,z,w,h,depth){
   const a=x-w/2,b=x+w/2,t=y+h;
   strip([[a,.19],[a+w*.19,.082],[b-w*.136,.056],[b,.14]].map(([u,k])=>[
    [u,y,z,k],[u,t,z,k+.031]
   ]),blue);
   for(const u of [a,b])if(depth){
    strip([[[u,y,z,.16],[u,t,z,.135]],[[u,y,z-depth,.085],[u,t,z-depth,.12]]],blue);
   }
   // A narrowing diagonal and a fine edge on an otherwise clear pane.
   for(const [s,width,alpha]of [[.165,.053,.107],[.263,.009,.144],[.67,.098,.059]]){
    const left=a+s*w;
    strip([[0,.014],[width*.29,alpha],[width,0]].map(([v,k])=>[
     [left+v*w,y+.013,z+.003,k*.76],[left+v*w+Math.min(w*.108,h*.27),t-.015,z+.003,k]
    ]),glint);
   }
   strip([a,b].map(u=>[[u,y,z+.005,.49],[u,y+.012,z+.005,.029]]),blue);
  }
  function footprint(x,z,w,d){
   for(let i=0;i<3;i++){
    const offset=[-.131,-.026,.037,.185],alpha=[.62,.52,.23,0];
    const p=(j,k)=>[x+[1,1,-1,-1,1][k]*(w/2+offset[j]),.089,z+[1,-1,-1,1,1][k]*(d/2+offset[j]),alpha[j]];
    strip([0,1,2,3,4].map(k=>[p(i,k),p(i+1,k)]),umber);
   }
  }
  return {pane,footprint};
 }
 function attach(group){
  if(!indices.length)return;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Uint8BufferAttribute(colors.map(x=>Math.round(x*255)),4,true));
  geometry.setIndex(indices);
  // Each section has two sides. A single pass avoids blending twice in
  // doorways. Transparent surfaces never write over the merchandise.
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,flatShading:true,
   side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
  const mesh=new THREE.Mesh(geometry,mat);
  mesh.name='Hommachi · cases and counter feet';
  group.add(mesh);
 }
 return {at,attach};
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

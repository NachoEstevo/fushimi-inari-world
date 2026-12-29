import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {facadeDetailData,facadeWeights,installStreetFacadeDetail} from './street-facade-detail.mjs';

const srgb=hex=>new THREE.Color(hex).toArray();

test('colour weights pick timber, plaster, stone and metal from the surface itself',()=>{
 const timber=facadeWeights(srgb('#6a4a30')),plaster=facadeWeights(srgb('#dcd6c6')),stone=facadeWeights(srgb('#91948b')),metal=facadeWeights(srgb('#aab2af'),.7),red=facadeWeights(srgb('#bd3e29'));
 assert.ok(timber.wood>.8&&timber.plaster<.1);
 assert.ok(plaster.plaster>.8&&plaster.wood<.1);
 assert.ok(stone.stone>.5&&stone.wood<.2);
 assert.ok(metal.metal>.9&&metal.stone<.1);
 assert.ok(red.plaster<.1&&red.stone<.1,'painted vermilion keeps only the generic grain');
});

test('the shared detail is tileable, neutral on average and has seams and ribs',()=>{
 const size=64,data=facadeDetailData(size);
 for(let k=0;k<4;k++){
  let sum=0;for(let i=k;i<data.length;i+=4)sum+=data[i];
  const mean=sum/(size*size);assert.ok(mean>95&&mean<150,`channel ${k} mean ${mean}`);
 }
 const at=(x,y,k)=>data[(y*size+x)*4+k];
 // Edges match across the wrap within the per-texel noise.
 let diff=0;for(let y=0;y<size;y++)diff+=Math.abs(at(0,y,1)-at(size-1,y,1));
 assert.ok(diff/size<14,'plaster wraps without a seam');
});

test('only static architecture materials are converted, sharing one texture',()=>{
 const root=new THREE.Group();root.name='root';
 const street=new THREE.Group();street.name='Mapped Urasando merchant corridor';root.add(street);
 const people=new THREE.Group();people.name='Keihan street pedestrians and food attendants';root.add(people);
 const wall=new THREE.MeshStandardMaterial({color:'#d3cbb7'}),stone=new THREE.MeshStandardMaterial({color:'#91948b'}),skin=new THREE.MeshStandardMaterial({color:'#e0b090'});
 const sign=new THREE.MeshStandardMaterial({color:'#ffffff'});sign.map=new THREE.Texture();
 const box=new THREE.BoxGeometry();
 street.add(new THREE.Mesh(box,wall),new THREE.Mesh(box,stone),new THREE.Mesh(box,sign));people.add(new THREE.Mesh(box,skin));
 const shared=new THREE.MeshStandardMaterial({color:'#6a4a30'});street.add(new THREE.Mesh(box,shared));people.add(new THREE.Mesh(box,shared));
 const windows=new THREE.MeshStandardMaterial({name:'Keihan residential windows',color:'#526b6b',roughness:.43}),glossy=new THREE.MeshStandardMaterial({color:'#64706a',roughness:.2});
 street.add(new THREE.Mesh(box,windows),new THREE.Mesh(box,glossy));
 const r=installStreetFacadeDetail(root);
 assert.equal(r.stats.materials,2);assert.equal(r.stats.textures,1);assert.equal(r.stats.extraDraws,0);
 const [a,b]=street.children.slice(0,2).map(m=>m.material);
 assert.ok(a.isNodeMaterial&&b.isNodeMaterial);assert.equal(a.streetFacadeDetailMap,b.streetFacadeDetailMap);
 assert.equal(street.children[2].material,sign,'mapped signs stay');assert.equal(people.children[0].material,skin);
 assert.equal(street.children[3].material,shared,'a material also worn by people is left alone');
 assert.ok(a.color.equals(wall.color));
 assert.equal(street.children[4].material,windows,'window panes keep their glass look');assert.equal(street.children[5].material,glossy,'glossy glazing stays smooth');
 r.dispose();assert.equal(street.children[0].material,wall);
});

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

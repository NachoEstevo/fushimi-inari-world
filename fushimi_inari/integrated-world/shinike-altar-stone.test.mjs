import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildKumatakaStoneTerrace} from './pilgrimage-terraces.mjs';
import {kumatakaRegistrationPlanR97} from './kumataka-registration-r97.mjs';
import {textureTierURL} from './texture-streaming.mjs?v=repair-20261025b';

test('real Shin-ike shrine uses a dedicated carved face on a low fieldstone, clear of the legacy ledge cone',()=>{
 const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
 const root=new THREE.Group(),owner=new THREE.Group();owner.userData.zone='kumataka';
 owner.position.set(545.254396455114,65.89652051629592,-129.16842947649747);owner.rotation.y=-1.162212928391673;root.add(owner);
 const materials={};for(const k of ['stoneMat','entryStoneMat','vermilionMat','blackNemakiMat'])materials[k]=new THREE.MeshStandardMaterial();
 const clusters=new Map();
 for(const i of [0,8,9]){
  const x=-9.2-i%4*1.35,z=-8.5+Math.floor(i/4)*2.5,h=1.10+i%3*.32;
  const marker=new THREE.Mesh(new THREE.BoxGeometry(.56,h,.30),materials.stoneMat);
  marker.position.set(x,h/2+i%4*.18,z);marker.userData.otsukaShape=true;owner.add(marker);
  if(i%3===0){
   const cone=new THREE.Mesh(new THREE.ConeGeometry(.16,.48,6)),bib=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.14,8));
   cone.position.set(x+.42,.38,z);bib.position.set(x+.42,.32,z);owner.add(cone,bib);clusters.set(i,[marker,cone,bib]);
  }
 }
 root.updateMatrixWorld(true);
 const colliders=[],r=buildKumatakaStoneTerrace(root,features,{terrainHeight:()=>66.32},materials,colliders,kumatakaRegistrationPlanR97(features));
 assert.ok(r);assert.deepEqual(r.clearedOfferingLedge,[9]);assert.ok(r.seats.includes(9));
 for(const part of clusters.get(0))assert.equal(part.parent,owner);
 assert.equal(clusters.get(9)[0].parent,owner);for(const part of clusters.get(9).slice(1))assert.equal(part.parent,null);
 assert.equal(colliders.filter(c=>c.args.at(-1)==='shinike_stone_altar').length,1);
 const group=root.getObjectByName('Shin-ike left-hand stone altar'),stone=group.children.find(o=>o.material.name==='Shin-ike twin dedication stone');
 assert.ok(stone?.material.map);assert.notEqual(stone.material,materials.stoneMat);
 const p=stone.geometry.attributes.position,uv=stone.geometry.attributes.uv;
 const box=new THREE.Box3().setFromBufferAttribute(p);
 assert.ok(box.max.y<1.98&&box.min.y<.49);
 assert.ok(box.min.x>-.7&&box.max.x<.7&&box.min.z>-.7&&box.max.z<.3);
 const batch=new THREE.Mesh(stone.geometry,stone.material);
 const hit=(x,y)=>new THREE.Raycaster(new THREE.Vector3(x,y,1),new THREE.Vector3(0,0,-1)).intersectObject(batch)[0];
 assert.ok(hit(0,1.37).uv.x<.622,'the public-facing stone carries the two inscriptions');
 const left=hit(-.46,1.72),right=hit(.46,1.72);
 assert.ok(left.uv.x>.86&&right.uv.x>.86&&right.uv.y-left.uv.y>.78,'the rightmost 金 precedes 光大神 toward the left');
 assert.ok(hit(.46,1.755).uv.x<hit(.46,1.685).uv.x,'plate glyphs stand upright after atlas rotation');
 const upper=hit(0,1.95),lower=hit(0,1.73);
 assert.ok(upper.uv.y>lower.uv.y+.32&&upper.uv.y<.48&&upper.uv.x>.65&&upper.uv.x<.85,'vertical board covers the centre, reading top to bottom');
 let supportTop=-Infinity,markerBase=Infinity,markerTop=-Infinity,crossbarVertices=0,nameVertices=0;
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i),y=p.getY(i),z=p.getZ(i);
  if(Math.abs(z-.168)<1e-5){assert.ok(u>.86);crossbarVertices++;continue;}
  if(Math.abs(z-.173)<1e-5){assert.ok(u>.65&&u<.85&&v<.48);nameVertices++;continue;}
  if(u<.622){markerBase=Math.min(markerBase,y);markerTop=Math.max(markerTop,y);}
  else{
   assert.ok(u>.65&&u<.85&&v>.52,'raw stone UVs stay clear of both nameboards');
   if(y<.80&&z>-.11)supportTop=Math.max(supportTop,y);
  }
 }
 assert.ok(supportTop>=markerBase&&markerTop>1.8);
 assert.equal(crossbarVertices,6);assert.equal(nameVertices,6);
 const source=new URL('../assets/textures/shinike-dedication-v1.webp',import.meta.url).href,balanced=textureTierURL(source,'balanced');
 assert.equal(textureTierURL(source,'high'),balanced);assert.ok(readFileSync(new URL(balanced)).length<20*1024);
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

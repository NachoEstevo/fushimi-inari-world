import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {refineGondenFacade} from './gonden-facade.mjs';
function fixture(){const group=new THREE.Group();group.userData.zone='gonden';const materials=Object.fromEntries(['vermilionMat','blackNemakiMat','goldMat','plasterMat'].map(k=>[k,new THREE.MeshStandardMaterial()]));const add=(w,h,d,y,z=0)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial());mesh.position.set(0,y,z);group.add(mesh);return mesh;};const wall=add(6.2,3.1,4.2,2.25);wall.userData.onInteract=()=>true;add(8.4,.75,6.6,4.15,.25);add(7.4,1.05,.16,.85,2.75);add(7.5,.10,.20,1.4,2.75);add(6.28,.95,4.28,1.45);add(8.6,.28,.46,4.62);return {group,materials,wall};}
const hit=(g,origin,direction)=>{g.updateMatrixWorld(true);return new THREE.Raycaster(new THREE.Vector3(...origin),new THREE.Vector3(...direction),0,20).intersectObject(g,true)[0];};
test('photographed rear has five white closed bays and six red posts while preserving wall interaction identity',()=>{const f=fixture(),callback=f.wall.userData.onInteract;assert.equal(refineGondenFacade(f.group,f.materials),true);assert.equal(f.wall.parent,f.group);assert.equal(f.wall.userData.onInteract,callback);assert.equal(f.wall.material,f.materials.plasterMat);assert.equal(f.group.userData.gondenFacadeR65.rearBays,5);for(let i=0;i<5;i++){const x=-2.48+i*1.24;assert.equal(hit(f.group,[x,2.2,-8],[0,0,1]).object.material,f.materials.plasterMat);}for(let i=0;i<6;i++){const x=-3.1+i*1.24;assert.equal(hit(f.group,[x,2.2,-8],[0,0,1]).object.material,f.materials.vermilionMat);}});
test('opposite side no longer has a plain brown slab and all added structural details fit inherited roof and veranda',()=>{const f=fixture();refineGondenFacade(f.group,f.materials);assert.equal(hit(f.group,[-8,2.2,1],[1,0,0]).object.material,f.materials.plasterMat);assert.equal(hit(f.group,[-8,2.2,0],[1,0,0]).object.material,f.materials.vermilionMat);const profile=z=>{const t=Math.abs(z+.6)/(z>=-.6?4.15:2.45);return 5.45-1.64*(1-(1-t)**2)+.14*t**8;};let upperVertices=0;for(const mesh of f.group.children){const p=mesh.geometry?.attributes.position;if(!p)continue;for(let i=0;i<p.count;i++){const x=p.getX(i)+mesh.position.x,y=p.getY(i)+mesh.position.y,z=p.getZ(i)+mesh.position.z;assert.ok([x,y,z].every(Number.isFinite));if(mesh.material===f.materials.vermilionMat&&x<-3.10&&y>3.85&&Math.abs(z)<=2.1){assert.ok(y<profile(z)-.15);upperVertices++;}if(mesh.material===f.materials.vermilionMat&&z<-2.25){assert.ok(Math.abs(x)<=3.4&&z>=-2.45,'Rear balustrade exceeds retained veranda');}}}assert.ok(upperVertices>50);});
test('refinement remains idempotent and unrelated buildings do not match legacy Gonden signature',()=>{const f=fixture();refineGondenFacade(f.group,f.materials);const count=f.group.children.length;assert.equal(refineGondenFacade(f.group,f.materials),false);assert.equal(f.group.children.length,count);const other=new THREE.Group();other.add(new THREE.Mesh(new THREE.BoxGeometry(3,2,3)));assert.equal(refineGondenFacade(other,f.materials),false);assert.equal(other.children.length,1);});

test('Gonden bark retains shared maps at fine metric courses and veranda owns only its upper finish',()=>{
 const f=fixture(),oldRoof=f.group.children.find(m=>m.geometry?.parameters?.width===8.4);
 const source=oldRoof.material;source.map=new THREE.Texture();source.normalMap=new THREE.Texture();source.roughnessMap=new THREE.Texture();source.normalScale.set(1.4,1.4);
 const veranda=new THREE.Mesh(new THREE.BoxGeometry(6.8,.16,4.8),f.materials.vermilionMat),originalGeometry=veranda.geometry;f.group.add(veranda);
 refineGondenFacade(f.group,f.materials);
 const roof=f.group.children.find(m=>m.material!==source&&m.material?.map===source.map);
 assert.ok(roof);assert.equal(roof.material.normalMap,source.normalMap);assert.equal(roof.material.roughnessMap,source.roughnessMap);
 assert.deepEqual(roof.material.normalScale.toArray(),[.38,.38]);assert.deepEqual(source.normalScale.toArray(),[1.4,1.4]);
 const p=roof.geometry.attributes.position,uv=roof.geometry.attributes.uv;
 for(let i=0;i<p.count;i++){assert.ok(Math.abs(uv.getX(i)-p.getX(i)/1.10)<1e-5);assert.ok(Math.abs(uv.getY(i)-p.getZ(i)/.72)<1e-5);}
 assert.notEqual(veranda.geometry,originalGeometry);assert.equal(veranda.material[0],f.materials.vermilionMat);assert.equal(veranda.geometry.groups.length,2);
});

test('approach balustrade follows the veranda, with open bays, brass sleeves and supported eave ends',()=>{
 const {group,materials,wall}=fixture();
 const veranda=new THREE.Mesh(new THREE.BoxGeometry(6.8,.16,4.8),materials.vermilionMat);
 veranda.position.y=.95;group.add(veranda);
 refineGondenFacade(group,materials);
 const side=(y,z)=>hit(group,[-8,y,z],[1,0,0]);
 const {vermilionMat:red,goldMat:gold}=materials;
 assert.equal(side(1.60,1).object.material,red);
 assert.equal(side(1.60,2.30).object.material,gold);
 assert.equal(side(1.367,2.30).object.material,gold);
 assert.equal(side(1.367,2.48).object.material,red);
 assert.equal(side(1.21,.57).object.material,red);
 assert.equal(side(1.21,.70).object,wall);
 assert.equal(side(.80,1.14).object.material,red);
 assert.equal(side(3.563,2.03).object.material,gold);
 assert.equal(side(3.56,0).object.material,gold);
 assert.equal(side(2.20,1).object,wall);
 const batches=group.children.filter(m=>m.geometry?.type==='BufferGeometry');
 assert.equal(batches.length,6);
 assert.equal(new Set(batches.map(m=>m.material)).size,6);
 assert.ok(batches.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)<=5476+900);
 assert.ok(group.children.every(m=>m.isMesh));
 for(const mesh of batches){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(y<3.4)assert.ok(x>=-3.401,'extends beyond the veranda');
   if(y>3.85&&x<-3.1&&Math.abs(z)<2.1&&mesh.material===red){
    const t=Math.abs(z+.6)/(z>=-.6?4.15:2.45);
    assert.ok(y<5.45-1.64*(1-(1-t)**2)+.14*t**8-.15,'rafter projects through the roof');
   }
  }
 }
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

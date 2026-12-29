import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {appendOkumiyaFoxCarving} from './okumiya-fox-carving.mjs';
import {buildOkumiyaStairLanternsR95,okumiyaStairLanternIds} from './okumiya-stair-lanterns-r95.mjs';
const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
function fixture(){const y=(x,z)=>50+x*.02-z*.03,p=(x,z)=>[x,y(x,z),z];return {root:new THREE.Group(),features,network:{},materials:{stoneMat:new THREE.MeshStandardMaterial(),vermilionMat:new THREE.MeshStandardMaterial(),roofMat:new THREE.MeshStandardMaterial(),woodMat:new THREE.MeshStandardMaterial()},colliders:[],options:{terrainPositions:[...p(108,-30),...p(108,6),...p(123,-30),...p(123,-30),...p(108,6),...p(123,6)]},y};}
const build=f=>buildOkumiyaStairLanternsR95(f.root,f.features,f.network,f.materials,f.colliders,f.options);
test('three surveyed guardian enclosures replace tall blocks at the stairs and Kao gate',()=>{const f=fixture(),before=JSON.stringify(features),r=build(f);assert.deepEqual(r.builtIds,okumiyaStairLanternIds);assert.equal(r.records.length,3);assert.equal(f.colliders.length,3);for(const record of r.records){assert.ok(record.bottom<Math.min(...record.support));assert.ok(record.height<5);assert.ok(record.triangles<3800);}for(const g of f.root.children[0].children){assert.equal(g.children.length,4);const b=new THREE.Box3().setFromObject(g);assert.ok(b.max.y-b.min.y>4.8);assert.ok(b.max.y-b.min.y<5.5);g.traverse(o=>{if(o.isMesh)assert.ok(Array.from(o.geometry.attributes.position.array).every(Number.isFinite));});}assert.equal(JSON.stringify(features),before);assert.equal(build(f),r);assert.equal(f.colliders.length,3);});
test('blank facade underlying fallback is excluded only with positive refined shrine ownership',()=>{const f=fixture(),g=new THREE.Group();g.userData={zone:'okumiya'};f.root.add(g);assert.equal(build(f).builtIds.includes('way/301527733'),false);const good=fixture(),owner=new THREE.Group();owner.userData={zone:'okumiya',okumiyaDetail:{revision:'R69'}};good.root.add(owner);const r=build(good);assert.equal(r.shrineOwner,true);assert.ok(r.builtIds.includes('way/301527733'));});
test('existing source feature owners prevent duplicates and missing triangles never hide blocks',()=>{const f=fixture(),owner=new THREE.Group();owner.userData.sourceFeature=okumiyaStairLanternIds[0];f.root.add(owner);const r=build(f);assert.equal(r.records.length,2);assert.ok(r.builtIds.includes(owner.userData.sourceFeature));assert.equal(f.colliders.length,2);const bad=fixture();bad.options={};assert.deepEqual(build(bad).builtIds,[]);assert.equal(bad.root.children.length,0);});

test('the wire follows the stair and Kao apertures while the original colliders stay on their footprints',()=>{
  const f=fixture(),result=build(f);
  let gauze,carved;
  for(const [i,g] of f.root.children[0].children.entries()){
    const {id,center:[x,y,z],bottom,triangles}=result.records[i];
    const yaw=(id==='way/1051399548'?0:-Math.PI/2)+.06;
    assert.deepEqual(f.colliders[i],{type:'box',args:[x,z,1.03,1.03,yaw,bottom,y+2.1,'okumiya_stair_lantern_'+id]});
    assert.equal(g.rotation.y,yaw);
    const wood=g.children.find(m=>m.material.vertexColors);
    const screen=g.children.find(m=>m.material.transparent);
    if(!gauze){gauze=screen.material;carved=wood.material;}
    assert.equal(screen.material,gauze);assert.equal(wood.material,carved);
    assert.equal(screen.castShadow,false);assert.equal(screen.receiveShadow,false);
    assert.equal(gauze.depthWrite,false);assert.equal(gauze.side,THREE.FrontSide);
    assert.equal(screen.geometry.attributes.position.count,18,'three two-triangle panels');
    const normal=screen.geometry.attributes.normal;
    const sums=new THREE.Vector3(),v=new THREE.Vector3();
    for(let j=0;j<normal.count;j++)sums.add(v.fromBufferAttribute(normal,j));
    sums.normalize().applyQuaternion(g.quaternion);
    assert.ok((id==='way/1051399549'?1:-1)*sums.z>.99,'backboard faces away from the path');
    assert.ok(wood.geometry.index,'preserve shared profile vertices');
    const actual=g.children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
    assert.equal(actual,triangles);
  }
  const levels=gauze.map.mipmaps;
  assert.equal(gauze.map.minFilter,THREE.LinearMipmapLinearFilter);
  assert.equal(levels.at(-1).width,1);
  let previous=1;
  for(const {width,height,data} of levels){
    assert.equal(width,height);
    let sum=0,max=0;
    for(let i=3;i<data.length;i+=4){sum+=data[i];max=Math.max(max,data[i]);}
    const average=sum/(width*height*255);
    assert.ok(average<=previous+.004);
    if(width===128){assert.ok(max>230);assert.ok(average>.06&&average<.25);}
    if(width<=8)assert.equal(sum,0,'the coarse mip tail must fully disappear');
    previous=average;
  }
});

test('the painted ceiling remains visible below the eaves and is not crossed by a solid lintel',()=>{
  const f=fixture();build(f);f.root.updateMatrixWorld();
  for(const g of f.root.children[0].children){
    const origin=g.localToWorld(new THREE.Vector3(.39,2.76,.39));
    const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,1,0));
    const [hit]=ray.intersectObject(g);
    assert.ok(hit?.object.material.vertexColors);
    assert.ok(Math.abs(hit.point.y-g.position.y-3.891)<.001);
    assert.ok(hit.uv.x<.625&&hit.uv.y>.375,'painted portion of the atlas');
  }
});

test('carving clears the wire and ceiling with all paws on the plinth and a raised brush behind',()=>{
  for(const turn of [-Math.PI/2,Math.PI/2,Math.PI]){
    let geo;
    appendOkumiyaFoxCarving(g=>{geo=g;},null,turn);
    geo.rotateY(-turn);geo.computeBoundingBox();
    const {min,max}=geo.boundingBox;
    assert.ok(min.z>-.61&&max.z<.61&&min.x>-.3&&max.x<.3);
    assert.ok(min.y>2.229&&max.y<3.615);
    const {position:p,uv,color}=geo.attributes;
    const contacts=new Set();
    let leftEar=false,rightEar=false,tip=false,bib=false;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      assert.ok(uv.getX(i)>.625&&uv.getX(i)<1&&uv.getY(i)>.25&&uv.getY(i)<1,'grain tile');
      if(y<2.231&&Math.abs(x)>.047&&z>-.069)contacts.add((x>0?'r':'l')+(z>.173?'fore':'hind'));
      if(y>3.586&&x<-.03)leftEar=true;
      if(y>3.586&&x>.03)rightEar=true;
      if(y>3.06&&z<-.29)tip=true;
      if(color.getX(i)>6*color.getY(i))bib=true;
    }
    assert.equal(contacts.size,4);assert.ok(leftEar&&rightEar&&tip);
    assert.equal(bib,turn===Math.PI/2,'red cloth at Byakko');
    const tri=new THREE.Triangle(),indices=geo.index.array;
    for(let i=0;i<indices.length;i+=3){
      tri.a.fromBufferAttribute(p,indices[i]);tri.b.fromBufferAttribute(p,indices[i+1]);tri.c.fromBufferAttribute(p,indices[i+2]);
      assert.ok(tri.getArea()>1e-9);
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

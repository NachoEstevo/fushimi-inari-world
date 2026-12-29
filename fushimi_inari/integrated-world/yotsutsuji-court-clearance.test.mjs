import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {yotsuGrade,yotsuForecourt} from './site-grading.mjs';
import {buildYotsutsuji,shareYotsutsujiGateShadows} from './yotsutsuji.mjs';
import {yotsutsujiWestStairCutout,yotsutsujiCourtPieces,yotsutsujiCourtEdgeIntervals} from './yotsutsuji-court-clearance.mjs';
import {polygonArea,clipConvex} from './entrance-area-surfaces-layout.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const ground=(x,z)=>x>790&&x<808&&z>-226&&z<-207?yotsuGrade(x,z,heightAt(terrain,x,z)):heightAt(terrain,x,z);
const network=makePathSurfaces(features,ground);
function fixture(surfaces=network){
 const root=new THREE.Group(),colliders=[],m=new THREE.MeshStandardMaterial(),legacy={materials:Object.fromEntries(['vermilionMat','roofMat','plasterMat','stoneMat','entryStoneMat','flagstoneMat','blackNemakiMat'].map(k=>[k,m])),torii:{fresh:m,weathered:m,geometry:new THREE.BoxGeometry(.01,.01,.01),blackGeometry:new THREE.BoxGeometry(.01,.01,.01)}};
 buildYotsutsuji(root,legacy,features,ground,colliders,surfaces);root.updateMatrixWorld(true);return {root,colliders,plaza:root.getObjectByName('Yotsutsuji forecourt outside west stair'),support:root.getObjectByName('Yotsutsuji existing court and tread underside R95')};
}
test('actual west-stair witnesses no longer have the forecourt overhead or a masonry curtain across the mouth',()=>{
 const before=JSON.stringify(network.segments),fixed=fixture(),old=fixture({...network,segments:network.segments.filter(s=>s.id!=='way/1052553397')});
 for(const p of [[792.225304,162.099014,-212.091496],[795.7006,163.539358,-212.5234]]){
  const ray=new THREE.Raycaster(new THREE.Vector3(p[0],p[1]+.02,p[2]),new THREE.Vector3(0,1,0),0,2);
  assert.ok(ray.intersectObject(old.plaza).length,'witness must reproduce original slab');assert.equal(ray.intersectObject(fixed.plaza).length,0);
 }
 const lateral=new THREE.Raycaster(new THREE.Vector3(791.5,163.4,-212.1),new THREE.Vector3(1,0,0),0,.8);
 assert.ok(lateral.intersectObject(old.support).length);assert.equal(lateral.intersectObject(fixed.support).length,0);
 for(const s of network.segments.filter(s=>s.id==='way/1052553397'))for(const t of [.1,.5,.9])for(const side of [-.95,0,.95]){
  const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz),x=s.a[0]+dx*t-dz/len*side,z=s.a[2]+dz*t+dx/len*side;
  assert.equal(new THREE.Raycaster(new THREE.Vector3(x,s.ya+.02,z),new THREE.Vector3(0,1,0),0,2).intersectObject(fixed.plaza).length,0);
 }
 assert.deepEqual(fixed.colliders,old.colliders);assert.equal(JSON.stringify(network.segments),before);
 const keep=new THREE.Raycaster(new THREE.Vector3(799,170,-217),new THREE.Vector3(0,-1,0));assert.ok(Math.abs(keep.intersectObject(fixed.plaza)[0].point.y-keep.intersectObject(old.plaza)[0].point.y)<1e-5);
});
test('only the registered west stair and its existing curb skin subtract from the court',()=>{
 const mask=yotsutsujiWestStairCutout(network),pieces=yotsutsujiCourtPieces(yotsuForecourt,mask),area=p=>Math.abs(polygonArea(p));
 assert.ok(mask);assert.ok(Math.abs(pieces.reduce((s,p)=>s+area(p),0)-(area(yotsuForecourt)-area(clipConvex(yotsuForecourt,mask))))<1e-7);
 for(const p of pieces)assert.ok(area(clipConvex(p,mask))<1e-7);
 assert.equal(yotsutsujiWestStairCutout({segments:[]}),null);
 assert.equal(yotsutsujiWestStairCutout({segments:network.segments.map(s=>s.id==='way/1052553397'?{...s,a:[s.a[0]+10,s.a[1],s.a[2]]}:s)}),null);
 assert.deepEqual(yotsutsujiCourtPieces(yotsuForecourt,null),[yotsuForecourt]);
 assert.deepEqual(yotsutsujiCourtEdgeIntervals([792,-220.7],[806,-220.7],mask),[[0,1]]);
});

test('only the two opaque lateral gate paints can reuse their sleeve depth silhouette',()=>{
 const sleeve=new THREE.MeshStandardMaterial(),geometry=new THREE.BoxGeometry(1,2,3);
 const colors=[new THREE.MeshPhysicalMaterial(),new THREE.MeshStandardMaterial(),new THREE.MeshStandardMaterial({alphaTest:.5})];
 const owners=colors.map((paint,i)=>{
  paint.userData.yotsutsujiGatePaint=true;
  const mesh=new THREE.Mesh(geometry,paint);mesh.castShadow=true;mesh.position.set(i*2,i,3);return mesh;
 });
 const unmarked=new THREE.Mesh(geometry,sleeve);unmarked.castShadow=true;
 assert.equal(shareYotsutsujiGateShadows([...owners,unmarked],sleeve),2);
 const color=new THREE.PerspectiveCamera(),sun=new THREE.OrthographicCamera();sun.layers.enable(1);
 for(const owner of owners.slice(0,2)){
  owner.updateMatrixWorld(true);const [caster]=owner.children;
  assert.equal(caster.geometry,geometry);assert.equal(caster.material,sleeve);assert.deepEqual(caster.matrixWorld.elements,owner.matrixWorld.elements);
  assert.equal(color.layers.test(caster.layers),false);assert.equal(sun.layers.test(caster.layers),true);
  assert.equal(owner.castShadow,false);assert.equal(caster.castShadow,true);
 }
 assert.equal(owners[2].children.length,0);assert.ok(owners[2].castShadow&&unmarked.castShadow);
 assert.equal(shareYotsutsujiGateShadows(owners,sleeve),0);
 geometry.dispose();for(const material of [...colors,sleeve])material.dispose();
});

test('Yotsutsuji paint albedos in the release tiers have opaque pixels',()=>{
 const root=new URL('../assets/textures/',import.meta.url);
 for(const rel of ['Torii_Kanji_Column/Torii_Kanji_Column_BaseColor','nanobanana/torii_weathered_kanji_color']){
  const png=readFileSync(new URL(rel+'.png',root));
  assert.equal(png[25],2,'true-color PNG');assert.equal(png.includes(Buffer.from('tRNS')),false,'no transparent color key');
  for(const tier of ['balanced','high']){
   const path=new URL(tier+'/'+rel+'.webp',root);let webp;
   try{webp=readFileSync(path);}catch(error){if(error.code==='ENOENT'&&tier==='high')continue;throw error;}
   assert.equal(webp.toString('ascii',8,16),'WEBPVP8 ','simple lossy WebP has no alpha payload');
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
